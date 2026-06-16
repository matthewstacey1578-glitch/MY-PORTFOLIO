from django.contrib import admin
from django.contrib import messages
from .email_delivery import deliver_contact_message
from .models import ContactMessage, ChatSession, ChatMessage, IdeaSubmission

@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = [
        'name',
        'email',
        'delivery_status',
        'delivered_at',
        'created_at',
        'is_read',
    ]
    list_filter = ['delivery_status', 'is_read', 'created_at']
    search_fields = ['name', 'email', 'message']
    readonly_fields = [
        'created_at',
        'delivery_status',
        'delivery_error',
        'delivered_at',
    ]
    date_hierarchy = 'created_at'
    actions = ['retry_email_delivery']

    @admin.action(description='Retry email delivery')
    def retry_email_delivery(self, request, queryset):
        delivered = sum(
            1 for contact in queryset if deliver_contact_message(contact)
        )
        failed = queryset.count() - delivered
        self.message_user(
            request,
            f'Delivered: {delivered}. Failed: {failed}.',
            level=messages.SUCCESS if failed == 0 else messages.WARNING,
        )

@admin.register(ChatSession)
class ChatSessionAdmin(admin.ModelAdmin):
    list_display = ['session_id', 'created_at', 'last_active']
    search_fields = ['session_id']

@admin.register(ChatMessage)
class ChatMessageAdmin(admin.ModelAdmin):
    list_display = ['session', 'role', 'content_preview', 'created_at']
    list_filter = ['role', 'created_at']

    def content_preview(self, obj):
        return obj.content[:100] + '...' if len(obj.content) > 100 else obj.content
    content_preview.short_description = 'Content'


@admin.register(IdeaSubmission)
class IdeaSubmissionAdmin(admin.ModelAdmin):
    list_display = [
        'id',
        'title',
        'subject_person',
        'submitted_by_name',
        'status',
        'created_at',
    ]
    list_filter = ['status', 'created_at']
    search_fields = [
        'title',
        'details',
        'subject_person',
        'submitted_by_name',
        'submitted_by_email',
    ]
    list_editable = ['status']
    readonly_fields = ['session', 'created_at', 'updated_at']
    date_hierarchy = 'created_at'
