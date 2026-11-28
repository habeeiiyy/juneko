from rest_framework import serializers
from .models import Thought
from core.serializers import UserSerializer

class ThoughtSerializer(serializers.ModelSerializer):
    author_detail = UserSerializer(source='author', read_only=True)

    class Meta:
        model = Thought
        fields = ['id', 'title', 'body', 'visibility', 'created_at', 'updated_at', 'author', 'author_detail', 'space']
        read_only_fields = ['author', 'space']
