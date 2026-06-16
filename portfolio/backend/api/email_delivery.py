import logging

from django.conf import settings
from django.core.mail import EmailMessage
from django.utils import timezone

from .models import ContactMessage


logger = logging.getLogger(__name__)


def email_is_configured() -> bool:
    return bool(
        settings.EMAIL_HOST
        and settings.EMAIL_HOST_USER
        and settings.EMAIL_HOST_PASSWORD
        and settings.CONTACT_EMAIL
    )


def deliver_contact_message(contact: ContactMessage) -> bool:
    if not email_is_configured():
        contact.delivery_status = ContactMessage.DELIVERY_UNCONFIGURED
        contact.delivery_error = 'SMTP credentials are not configured.'
        contact.save(update_fields=['delivery_status', 'delivery_error'])
        return False

    email = EmailMessage(
        subject=f'Portfolio collaboration request from {contact.name}',
        body=(
            f'Name: {contact.name}\n'
            f'Email: {contact.email}\n'
            f'Submitted: {contact.created_at:%Y-%m-%d %H:%M UTC}\n\n'
            f'Message:\n{contact.message}\n'
        ),
        from_email=settings.DEFAULT_FROM_EMAIL,
        to=[settings.CONTACT_EMAIL],
        reply_to=[contact.email],
        headers={
            'X-Portfolio-Contact-ID': str(contact.id),
        },
    )

    try:
        delivered = email.send(fail_silently=False)
    except Exception as error:
        logger.exception(
            'Contact email delivery failed for message %s',
            contact.id,
        )
        contact.delivery_status = ContactMessage.DELIVERY_FAILED
        contact.delivery_error = str(error)[:1000]
        contact.save(update_fields=['delivery_status', 'delivery_error'])
        return False

    if delivered != 1:
        contact.delivery_status = ContactMessage.DELIVERY_FAILED
        contact.delivery_error = 'The email backend did not confirm delivery.'
        contact.save(update_fields=['delivery_status', 'delivery_error'])
        return False

    contact.delivery_status = ContactMessage.DELIVERY_SENT
    contact.delivery_error = ''
    contact.delivered_at = timezone.now()
    contact.save(
        update_fields=[
            'delivery_status',
            'delivery_error',
            'delivered_at',
        ]
    )
    return True
