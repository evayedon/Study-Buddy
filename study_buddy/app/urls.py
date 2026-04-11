from django.urls import path
from . import views

urlpatterns = [
    # Auth
    path('register/', views.register, name='register'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),

    # Dashboard
    path('dashboard/', views.dashboard, name='dashboard'),

    # Profile
    path('profile/', views.profile, name='profile'),

    # Users
    path('users/', views.list_users, name='list_users'),

    # Subjects
    path('subjects/', views.subjects, name='subjects'),

    # Study Sessions
    path('sessions/', views.sessions, name='sessions'),
    path('sessions/<int:session_id>/', views.session_detail, name='session_detail'),
    path('sessions/<int:session_id>/messages/', views.session_messages, name='session_messages'),

    # Connections
    path('connect/<int:user_id>/', views.send_request, name='send_request'),
    path('connect/accept/<int:request_id>/', views.accept_request, name='accept_request'),
    path('connect/decline/<int:request_id>/', views.decline_request, name='decline_request'),
    path('connections/', views.my_connections, name='my_connections'),
]
