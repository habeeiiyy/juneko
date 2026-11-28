from rest_framework import serializers
from .models import Letter
from core.serializers import UserSerializer

class LetterSerializer(serializers.ModelSerializer):
    sender_detail = UserSerializer(source='sender', read_only=True)
    recipient_detail = UserSerializer(source='recipient', read_only=True)

    class Meta:
        model = Letter
        fields = ['id', 'title', 'body', 'occasion', 'status', 'created_at', 'updated_at', 'sent_at', 'read_at', 'sender', 'sender_detail', 'recipient', 'recipient_detail', 'space']
        read_only_fields = ['sender', 'space', 'status', 'sent_at', 'read_at', 'recipient']
