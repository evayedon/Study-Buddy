from rest_framework import serializers
from django.contrib.auth.models import User
from .models import UserProfile, StudySession, Message, Subject, ConnectionRequest


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email']


class UserProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    email = serializers.CharField(source='user.email', read_only=True)
    user_id = serializers.IntegerField(source='user.id', read_only=True)

    class Meta:
        model = UserProfile
        fields = ['user_id', 'username', 'email', 'bio', 'created_at']


class SubjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subject
        fields = '__all__'


class StudySessionSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    participants_info = UserSerializer(source='participants', many=True, read_only=True)

    class Meta:
        model = StudySession
        fields = ['id', 'subject', 'subject_name', 'participants', 'participants_info',
                  'scheduled_at', 'duration_mins', 'notes']


class MessageSerializer(serializers.ModelSerializer):
    sender_username = serializers.CharField(source='sender.username', read_only=True)

    class Meta:
        model = Message
        fields = ['id', 'sender', 'sender_username', 'session', 'content', 'timestamp', 'is_read']


class ConnectionRequestSerializer(serializers.ModelSerializer):
    sender_username = serializers.CharField(source='sender.username', read_only=True)
    receiver_username = serializers.CharField(source='receiver.username', read_only=True)

    class Meta:
        model = ConnectionRequest
        fields = ['id', 'sender', 'sender_username', 'receiver', 'receiver_username', 'status', 'created_at']
