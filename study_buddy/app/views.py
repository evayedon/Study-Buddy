from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.permissions import IsAuthenticated
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from .models import UserProfile, StudySession, Subject, ConnectionRequest, Message
from .serializer import (UserProfileSerializer, SubjectSerializer,
                         StudySessionSerializer, MessageSerializer,
                         ConnectionRequestSerializer, UserSerializer)


# ─── AUTH ────────────────────────────────────────────────────────────────────

@api_view(['POST'])
def register(request):
    username = request.data.get('username')
    email = request.data.get('email')
    password = request.data.get('password')

    if not username or not email or not password:
        return Response({'error': 'All fields are required'}, status=status.HTTP_400_BAD_REQUEST)

    if User.objects.filter(username=username).exists():
        return Response({'error': 'Username already exists'}, status=status.HTTP_400_BAD_REQUEST)

    if User.objects.filter(email=email).exists():
        return Response({'error': 'Email already in use'}, status=status.HTTP_400_BAD_REQUEST)

    user = User.objects.create_user(username=username, email=email, password=password)
    UserProfile.objects.create(user=user)

    token = RefreshToken.for_user(user)
    return Response({
        'username': user.username,
        'email': user.email,
        'refresh': str(token),
        'access': str(token.access_token),
    }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
def login_view(request):
    username = request.data.get('username')
    password = request.data.get('password')

    if not username or not password:
        return Response({'error': 'All fields are required'}, status=status.HTTP_400_BAD_REQUEST)

    user = authenticate(request, username=username, password=password)
    if user is not None:
        token = RefreshToken.for_user(user)
        return Response({
            'message': 'Login successful',
            'refresh': str(token),
            'access': str(token.access_token),
        }, status=status.HTTP_200_OK)
    return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)


@api_view(['POST'])
def logout_view(request):
    refresh_token = request.data.get('refresh')
    if not refresh_token:
        return Response({'error': 'Refresh token required'}, status=status.HTTP_400_BAD_REQUEST)
    try:
        token = RefreshToken(refresh_token)
        token.blacklist()
        return Response({'message': 'Logout successful'}, status=status.HTTP_200_OK)
    except Exception:
        return Response({'error': 'Invalid token'}, status=status.HTTP_400_BAD_REQUEST)


# ─── DASHBOARD ───────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard(request):
    profile = UserProfile.objects.get(user=request.user)
    sessions = StudySession.objects.filter(participants=request.user)
    pending_requests = ConnectionRequest.objects.filter(
        receiver=request.user, status='pending'
    )
    return Response({
        'profile': UserProfileSerializer(profile).data,
        'sessions': StudySessionSerializer(sessions, many=True).data,
        'pending_requests': ConnectionRequestSerializer(pending_requests, many=True).data,
    })


# ─── PROFILE ─────────────────────────────────────────────────────────────────

@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
def profile(request):
    profile = UserProfile.objects.get(user=request.user)

    if request.method == 'GET':
        return Response(UserProfileSerializer(profile).data)

    if request.method == 'PUT':
        bio = request.data.get('bio', profile.bio)
        profile.bio = bio
        profile.save()
        return Response(UserProfileSerializer(profile).data)


# ─── USERS (search / list for connections) ───────────────────────────────────

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def list_users(request):
    search = request.query_params.get('search', '')
    users = User.objects.exclude(id=request.user.id)
    if search:
        users = users.filter(username__icontains=search)
    return Response(UserSerializer(users, many=True).data)


# ─── SUBJECTS ────────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def subjects(request):
    category = request.query_params.get('category')
    level = request.query_params.get('level')
    qs = Subject.objects.all()
    if category:
        qs = qs.filter(category=category)
    if level:
        qs = qs.filter(level=level)
    return Response(SubjectSerializer(qs, many=True).data)


# ─── STUDY SESSIONS ──────────────────────────────────────────────────────────

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def sessions(request):
    if request.method == 'GET':
        qs = StudySession.objects.filter(participants=request.user)
        return Response(StudySessionSerializer(qs, many=True).data)

    if request.method == 'POST':
        subject_id = request.data.get('subject')
        scheduled_at = request.data.get('scheduled_at')
        duration = request.data.get('duration_mins', 60)
        notes = request.data.get('notes', '')

        if not subject_id or not scheduled_at:
            return Response({'error': 'subject and scheduled_at are required'},
                            status=status.HTTP_400_BAD_REQUEST)

        try:
            subject = Subject.objects.get(id=subject_id)
        except Subject.DoesNotExist:
            return Response({'error': 'Subject not found'}, status=status.HTTP_404_NOT_FOUND)

        session = StudySession.objects.create(
            subject=subject,
            scheduled_at=scheduled_at,
            duration_mins=duration,
            notes=notes,
        )
        session.participants.add(request.user)
        return Response(StudySessionSerializer(session).data, status=status.HTTP_201_CREATED)


@api_view(['GET', 'DELETE'])
@permission_classes([IsAuthenticated])
def session_detail(request, session_id):
    try:
        session = StudySession.objects.get(id=session_id)
    except StudySession.DoesNotExist:
        return Response({'error': 'Session not found'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(StudySessionSerializer(session).data)

    if request.method == 'DELETE':
        session.delete()
        return Response({'message': 'Session deleted'}, status=status.HTTP_200_OK)


# ─── CONNECTION REQUESTS ─────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def send_request(request, user_id):
    try:
        receiver = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

    if receiver == request.user:
        return Response({'error': 'Cannot connect with yourself'}, status=status.HTTP_400_BAD_REQUEST)

    conn, created = ConnectionRequest.objects.get_or_create(
        sender=request.user,
        receiver=receiver,
        defaults={'status': 'pending'},
    )
    if not created:
        return Response({'message': 'Request already sent'}, status=status.HTTP_200_OK)
    return Response({'message': 'Connection request sent'}, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def accept_request(request, request_id):
    try:
        conn = ConnectionRequest.objects.get(id=request_id, receiver=request.user)
    except ConnectionRequest.DoesNotExist:
        return Response({'error': 'Request not found'}, status=status.HTTP_404_NOT_FOUND)
    conn.status = 'active'
    conn.save()
    return Response({'message': 'Connection accepted'}, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def decline_request(request, request_id):
    try:
        conn = ConnectionRequest.objects.get(id=request_id, receiver=request.user)
    except ConnectionRequest.DoesNotExist:
        return Response({'error': 'Request not found'}, status=status.HTTP_404_NOT_FOUND)
    conn.status = 'inactive'
    conn.save()
    return Response({'message': 'Connection declined'}, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_connections(request):
    connections = ConnectionRequest.objects.filter(
        status='active'
    ).filter(
        sender=request.user
    ) | ConnectionRequest.objects.filter(
        status='active'
    ).filter(
        receiver=request.user
    )
    return Response(ConnectionRequestSerializer(connections, many=True).data)


# ─── MESSAGES ────────────────────────────────────────────────────────────────

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def session_messages(request, session_id):
    try:
        session = StudySession.objects.get(id=session_id)
    except StudySession.DoesNotExist:
        return Response({'error': 'Session not found'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        # Mark messages as read
        Message.objects.filter(session=session, is_read=False).exclude(
            sender=request.user).update(is_read=True)
        messages = Message.objects.filter(session=session).order_by('timestamp')
        return Response(MessageSerializer(messages, many=True).data)

    if request.method == 'POST':
        content = request.data.get('content', '').strip()
        if not content:
            return Response({'error': 'Message content required'}, status=status.HTTP_400_BAD_REQUEST)
        msg = Message.objects.create(sender=request.user, session=session, content=content)
        return Response(MessageSerializer(msg).data, status=status.HTTP_201_CREATED)
