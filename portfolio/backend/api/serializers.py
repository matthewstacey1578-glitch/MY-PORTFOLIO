from rest_framework import serializers
from .models import ContactMessage, IdeaSubmission

class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ['id', 'name', 'email', 'message', 'created_at']
        read_only_fields = ['id', 'created_at']

class ChatMessageSerializer(serializers.Serializer):
    role = serializers.ChoiceField(choices=['user', 'assistant'])
    content = serializers.CharField(max_length=10000)

class ChatRequestSerializer(serializers.Serializer):
    message = serializers.CharField(required=True, max_length=2000, trim_whitespace=True)
    history = ChatMessageSerializer(many=True, required=False)

class ChatResponseSerializer(serializers.Serializer):
    response = serializers.CharField()


class IdeaSubmissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = IdeaSubmission
        fields = [
            'id',
            'subject_person',
            'title',
            'details',
            'submitted_by_name',
            'submitted_by_email',
            'status',
            'reviewer_notes',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
