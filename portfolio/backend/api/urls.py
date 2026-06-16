from django.urls import path
from . import views

urlpatterns = [
    path('contact/', views.contact_view, name='contact'),
    path('chat/', views.chat_view, name='chat'),
    path('ideas/', views.idea_list, name='idea-list'),
    path('ideas/<int:idea_id>/', views.idea_detail, name='idea-detail'),
    path('health/', views.health_check, name='health'),
]
