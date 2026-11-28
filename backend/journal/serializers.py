from rest_framework import serializers
from .models import JournalEntry
from core.serializers import UserSerializer

class JournalEntrySerializer(serializers.ModelSerializer):
    author_detail = UserSerializer(source='author', read_only=True)

    class Meta:
        model = JournalEntry
        fields = ['id', 'title', 'body', 'visibility', 'created_at', 'updated_at', 'author', 'author_detail', 'space']
        read_only_fields = ['author', 'space']
