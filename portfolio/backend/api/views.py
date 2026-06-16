import logging
import requests
import uuid
from django.conf import settings
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.response import Response
from .idea_capture import (
    extract_subject_person,
    is_idea_cancellation,
    is_idea_capture_request,
    is_idea_invitation,
    parse_idea_capture,
    parse_pending_idea,
)
from .email_delivery import deliver_contact_message
from .models import ContactMessage, ChatSession, ChatMessage, IdeaSubmission
from .portfolio_bot import portfolio_bot
from .serializers import (
    ContactMessageSerializer,
    ChatRequestSerializer,
    IdeaSubmissionSerializer,
)

logger = logging.getLogger(__name__)

# ==================== CONTACT API ====================

@api_view(['POST'])
@permission_classes([AllowAny])
def contact_view(request):
    serializer = ContactMessageSerializer(data=request.data)
    if serializer.is_valid():
        contact = serializer.save()

        if deliver_contact_message(contact):
            return Response(
                {
                    'message': (
                        'Message delivered successfully. Matthew will reply '
                        'to the email address you provided.'
                    ),
                    'delivered': True,
                },
                status=status.HTTP_201_CREATED,
            )

        return Response(
            {
                'message': (
                    'Your message was saved, but email delivery is not '
                    'available right now. Please email Matthew directly at '
                    f'{settings.CONTACT_EMAIL}.'
                ),
                'delivered': False,
                'saved': True,
            },
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ==================== COZE API INTEGRATION ====================

def chat_with_coze(message, history=None):
    """Send message to Coze API v2."""
    api_key = settings.COZE_API_KEY
    bot_id = settings.COZE_BOT_ID
    api_url = settings.COZE_API_URL

    if not api_key or not bot_id:
        return None

    headers = {
        'Authorization': f'Bearer {api_key}',
        'Content-Type': 'application/json',
    }

    # Build conversation history for Coze
    messages = []
    if history:
        for msg in history:
            role = msg.get('role', 'user')
            content = msg.get('content', '')
            if role == 'assistant':
                role = 'assistant'
            messages.append({
                'role': role,
                'content': content,
                'content_type': 'text'
            })

    # Add current message
    messages.append({
        'role': 'user',
        'content': message,
        'content_type': 'text'
    })

    payload = {
        'bot_id': bot_id,
        'user': 'matthew-portfolio-user',
        'query': message,
        'chat_history': messages,
        'stream': False,
    }

    try:
        response = requests.post(
            api_url,
            headers=headers,
            json=payload,
            timeout=30
        )
        response.raise_for_status()
        data = response.json()

        # Extract response from Coze format
        if 'messages' in data and len(data['messages']) > 0:
            for msg in data['messages']:
                if msg.get('type') == 'answer':
                    return msg.get('content', '')

        if 'answer' in data:
            return data['answer']

        return data.get('content', 'I apologize, but I could not process that request.')

    except requests.exceptions.RequestException as error:
        logger.warning('Coze API request failed: %s', error)
        return None


# ==================== DIFY API INTEGRATION ====================

def chat_with_dify(message, conversation_id='', history=None):
    """Send message to Dify API."""
    api_key = settings.DIFY_API_KEY
    api_url = settings.DIFY_API_URL

    if not api_key:
        return None, conversation_id

    headers = {
        'Authorization': f'Bearer {api_key}',
        'Content-Type': 'application/json',
    }

    payload = {
        'inputs': {},
        'query': message,
        'response_mode': 'blocking',
        'conversation_id': conversation_id,
        'user': 'matthew-portfolio-user',
    }

    try:
        response = requests.post(
            api_url,
            headers=headers,
            json=payload,
            timeout=60
        )
        response.raise_for_status()
        data = response.json()

        answer = data.get('answer', '')
        new_conversation_id = data.get('conversation_id', conversation_id)

        return answer, new_conversation_id

    except requests.exceptions.RequestException as error:
        logger.warning('Dify API request failed: %s', error)
        return None, conversation_id


# ==================== CHAT API ====================

@api_view(['POST'])
@permission_classes([AllowAny])
def chat_view(request):
    serializer = ChatRequestSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    message = serializer.validated_data.get('message', '')
    history = serializer.validated_data.get('history', [])

    # Get or create session
    session_id = request.session.get('chat_session_id')
    if not session_id:
        session_id = str(uuid.uuid4())
        request.session['chat_session_id'] = session_id

    session, _ = ChatSession.objects.get_or_create(session_id=session_id)

    # Save user message
    ChatMessage.objects.create(session=session, role='user', content=message)

    pending_idea = request.session.get('pending_idea')

    if pending_idea and is_idea_cancellation(message):
        request.session.pop('pending_idea', None)
        response_text = 'No problem. I cancelled that idea submission and did not save anything.'
        ChatMessage.objects.create(session=session, role='assistant', content=response_text)
        return Response({
            'response': response_text,
            'source': 'local-action',
            'action': {'type': 'idea_cancelled'},
        })

    if pending_idea:
        captured_idea = parse_pending_idea(
            message,
            subject_person=pending_idea.get('subject_person', ''),
        )
        if not captured_idea:
            response_text = (
                'I am still waiting for the idea details. Describe what should be built, '
                'who it helps, and the main goal. You can also say "cancel the idea".'
            )
            ChatMessage.objects.create(session=session, role='assistant', content=response_text)
            return Response({
                'response': response_text,
                'source': 'local-action',
                'action': {'type': 'idea_details_required'},
            })
    else:
        captured_idea = parse_idea_capture(message)

    if captured_idea:
        idea = IdeaSubmission.objects.create(
            session=session,
            subject_person=captured_idea.subject_person,
            title=captured_idea.title,
            details=captured_idea.details,
            submitted_by_name=captured_idea.submitted_by_name,
            submitted_by_email=captured_idea.submitted_by_email,
        )
        person_text = (
            f' for {idea.subject_person}' if idea.subject_person else ''
        )
        response_text = (
            f'Saved idea #{idea.id}{person_text}: "{idea.title}". '
            'Matthew can review it in the private idea inbox.'
        )
        request.session.pop('pending_idea', None)
        ChatMessage.objects.create(
            session=session,
            role='assistant',
            content=response_text,
        )
        return Response({
            'response': response_text,
            'source': 'local-action',
            'action': {
                'type': 'idea_saved',
                'idea_id': idea.id,
            },
        })

    if is_idea_invitation(message) or is_idea_capture_request(message):
        request.session['pending_idea'] = {
            'subject_person': extract_subject_person(message),
        }
        response_text = (
            'Absolutely. Tell me the idea and I will save it for Matthew to review. '
            'Describe what you want to build, who it is for, and the main goal.'
        )
        ChatMessage.objects.create(
            session=session,
            role='assistant',
            content=response_text,
        )
        return Response({
            'response': response_text,
            'source': 'local-action',
            'action': {'type': 'idea_details_required'},
        })

    # Try AI providers in order
    response_text = None
    response_source = 'local'
    provider = settings.CHAT_PROVIDER.lower()

    if provider == 'coze':
        response_text = chat_with_coze(message, history)
        if response_text:
            response_source = 'coze'
    elif provider == 'dify':
        conversation_id = request.session.get('dify_conversation_id', '')
        response_text, new_conversation_id = chat_with_dify(message, conversation_id, history)
        if new_conversation_id:
            request.session['dify_conversation_id'] = new_conversation_id
        if response_text:
            response_source = 'dify'

    # Use the grounded local assistant when no external provider is configured or available.
    if not response_text:
        response_text = portfolio_bot(message, history)

    # Save assistant message
    ChatMessage.objects.create(session=session, role='assistant', content=response_text)

    return Response({'response': response_text, 'source': response_source})


@api_view(['GET'])
@permission_classes([IsAdminUser])
def idea_list(request):
    ideas = IdeaSubmission.objects.select_related('session').all()
    status_filter = request.query_params.get('status')
    if status_filter:
        ideas = ideas.filter(status=status_filter)

    serializer = IdeaSubmissionSerializer(ideas, many=True)
    return Response(serializer.data)


@api_view(['GET', 'PATCH'])
@permission_classes([IsAdminUser])
def idea_detail(request, idea_id):
    try:
        idea = IdeaSubmission.objects.get(pk=idea_id)
    except IdeaSubmission.DoesNotExist:
        return Response(
            {'detail': 'Idea not found.'},
            status=status.HTTP_404_NOT_FOUND,
        )

    if request.method == 'PATCH':
        serializer = IdeaSubmissionSerializer(
            idea,
            data=request.data,
            partial=True,
        )
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    return Response(IdeaSubmissionSerializer(idea).data)


# ==================== HEALTH CHECK ====================

@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    provider = settings.CHAT_PROVIDER.lower()
    provider_configured = (
        bool(settings.COZE_API_KEY and settings.COZE_BOT_ID)
        if provider == 'coze'
        else bool(settings.DIFY_API_KEY)
        if provider == 'dify'
        else False
    )

    return Response({
        'status': 'healthy',
        'service': 'Matthew Stacey Portfolio API',
        'version': '1.0.0',
        'chat': {
            'provider': provider,
            'external_configured': provider_configured,
            'local_fallback': True,
        },
    })
