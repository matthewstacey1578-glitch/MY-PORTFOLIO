import re
from dataclasses import dataclass


CAPTURE_PATTERNS = (
    r'\bsave (?:this |the )?(?:idea|suggestion|request|proposal)\b',
    r'\brecord (?:this |the )?(?:idea|suggestion|request|proposal)\b',
    r'\bremember (?:this |the )?(?:idea|suggestion|request|proposal)\b',
    r'\bcapture (?:this |the )?(?:idea|suggestion|request|proposal)\b',
    r'\bnote (?:this |the )?(?:idea|suggestion|request|proposal)\b',
    r'^\s*(?:idea|suggestion|proposal)\s*:',
    r'\bi have an idea\b',
)

IDEA_INVITATION_PATTERNS = (
    r'\bi have an idea\b.*\b(?:can|may|am)\s+i\b.*\b(?:tell|share|say)\b',
    r'\bcan i (?:tell|share) (?:you )?(?:an|my) idea\b',
    r'\bmay i (?:tell|share) (?:you )?(?:an|my) idea\b',
    r'\bi want to (?:tell|share) (?:you )?(?:an|my) idea\b',
)

CANCEL_PATTERNS = (
    r'\bnever mind\b',
    r'\bnevermind\b',
    r'\bcancel (?:it|that|the idea)\b',
    r'\bforget (?:it|that|the idea)\b',
    r'\bdon\'?t save (?:it|that)\b',
)

PERSON_PATTERNS = (
    r'\b(?:for|about|regarding)\s+([A-Z][A-Za-z\'-]*(?:\s+[A-Z][A-Za-z\'-]*){0,2})(?=\s*[:,.-]|\s+(?:to|who|that|needs|wants)\b)',
    r'\bperson\s*:\s*([^,;:\n]+)',
)

SUBMITTER_NAME_PATTERN = r'\b(?:my name is|from)\s+([A-Z][A-Za-z\'-]*(?:\s+[A-Z][A-Za-z\'-]*){0,2})'
EMAIL_PATTERN = r'\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b'


@dataclass(frozen=True)
class CapturedIdea:
    title: str
    details: str
    subject_person: str = ''
    submitted_by_name: str = ''
    submitted_by_email: str = ''


def is_idea_capture_request(message: str) -> bool:
    return any(re.search(pattern, message, flags=re.IGNORECASE) for pattern in CAPTURE_PATTERNS)


def is_idea_invitation(message: str) -> bool:
    return any(
        re.search(pattern, message, flags=re.IGNORECASE)
        for pattern in IDEA_INVITATION_PATTERNS
    )


def is_idea_cancellation(message: str) -> bool:
    return any(
        re.search(pattern, message, flags=re.IGNORECASE)
        for pattern in CANCEL_PATTERNS
    )


def _extract_subject_person(message: str) -> str:
    for pattern in PERSON_PATTERNS:
        match = re.search(pattern, message)
        if match:
            person = match.group(1).strip(' ,.:;-')
            if person.lower() not in {'me', 'him', 'her', 'them', 'someone', 'a person'}:
                return person
    return ''


def extract_subject_person(message: str) -> str:
    return _extract_subject_person(message)


def _extract_submitter_name(message: str) -> str:
    match = re.search(SUBMITTER_NAME_PATTERN, message)
    return match.group(1).strip(' ,.:;-') if match else ''


def _clean_details(message: str) -> str:
    details = message.strip()
    details = re.sub(
        r'^\s*(?:please\s+)?(?:save|record|remember|capture|note)\s+(?:this\s+|the\s+)?'
        r'(?:idea|suggestion|request|proposal)\s*',
        '',
        details,
        flags=re.IGNORECASE,
    )
    details = re.sub(
        r'^\s*(?:i have an idea|idea|suggestion|proposal)\s*(?:for\s+[^:]+)?\s*:\s*',
        '',
        details,
        flags=re.IGNORECASE,
    )
    details = re.sub(
        r'^\s*i have an idea\s+(?:to|about)\s+',
        '',
        details,
        flags=re.IGNORECASE,
    )
    details = re.sub(r'^\s*(?:for|about|regarding)\s+[^:]+:\s*', '', details, flags=re.IGNORECASE)
    return details.strip(' .:-')


def _make_title(details: str, subject_person: str) -> str:
    first_line = re.split(r'[.!?\n]', details, maxsplit=1)[0].strip()
    words = first_line.split()
    title = ' '.join(words[:12])
    if len(words) > 12:
        title += '...'
    if not title:
        title = f'Idea for {subject_person}' if subject_person else 'Chatbot idea submission'
    return title[:200]


def parse_idea_capture(message: str) -> CapturedIdea | None:
    if not is_idea_capture_request(message) or is_idea_invitation(message):
        return None

    details = _clean_details(message)
    if len(details) < 8:
        return None

    subject_person = _extract_subject_person(message)
    email_match = re.search(EMAIL_PATTERN, message, flags=re.IGNORECASE)
    submitted_by_email = email_match.group(0) if email_match else ''

    return CapturedIdea(
        title=_make_title(details, subject_person),
        details=details,
        subject_person=subject_person,
        submitted_by_name=_extract_submitter_name(message),
        submitted_by_email=submitted_by_email,
    )


def parse_pending_idea(
    message: str,
    subject_person: str = '',
) -> CapturedIdea | None:
    details = message.strip(' .:-')
    if len(details) < 12 or len(details.split()) < 4:
        return None

    question_starters = (
        'what ', 'which ', 'who ', 'where ', 'when ', 'why ', 'how ',
        'tell me ', 'can you ', 'could you ', 'do you ',
    )
    if details.lower().startswith(question_starters) or details.endswith('?'):
        return None

    email_match = re.search(EMAIL_PATTERN, message, flags=re.IGNORECASE)
    return CapturedIdea(
        title=_make_title(details, subject_person),
        details=details,
        subject_person=subject_person,
        submitted_by_name=_extract_submitter_name(message),
        submitted_by_email=email_match.group(0) if email_match else '',
    )
