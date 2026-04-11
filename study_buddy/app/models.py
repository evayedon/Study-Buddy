from django.db import models
from django.contrib.auth.models import User


class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    bio = models.CharField(max_length=1000, blank=True, null=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.user.username


class Subject(models.Model):
    CATEGORY_CHOICES = [
        ('sciences', 'Sciences'),
        ('humanities', 'Humanities'),
        ('languages', 'Languages'),
        ('business', 'Business & Social Sciences'),
        ('arts', 'Arts & Technology'),
    ]

    LEVEL_CHOICES = [
        ('primary', 'Primary / JHS'),
        ('high_school', 'SHS / High School'),
        ('university', 'University'),
    ]

    name = models.CharField(max_length=100)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    level = models.CharField(max_length=50, choices=LEVEL_CHOICES)

    def __str__(self):
        return self.name


class ConnectionRequest(models.Model):
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('inactive', 'Inactive'),
        ('pending', 'Pending'),
    ]

    sender = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name='sent_requests')
    receiver = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name='received_requests')
    status = models.CharField(
        max_length=20, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.sender} -> {self.receiver} ({self.status})"


class StudySession(models.Model):
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE)
    participants = models.ManyToManyField(User, related_name='study_sessions')
    scheduled_at = models.DateTimeField()
    duration_mins = models.PositiveIntegerField(default=60)
    notes = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"{self.subject.name} at {self.scheduled_at}"


class Message(models.Model):
    sender = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name='sent_messages')
    session = models.ForeignKey(
        StudySession, on_delete=models.CASCADE, related_name='messages')
    content = models.CharField(max_length=1000, default="", blank=True)
    timestamp = models.DateTimeField(auto_now=True)
    is_read = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.sender.username}: {self.content[:30]}"
