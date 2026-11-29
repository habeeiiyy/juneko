from rest_framework import serializers
from .models import Memory, MemoryPhoto
from core.serializers import UserSerializer

class MemoryPhotoSerializer(serializers.ModelSerializer):
    class Meta:
        model = MemoryPhoto
        fields = ['id', 'image', 'caption', 'display_order', 'created_at']

class MemorySerializer(serializers.ModelSerializer):
    creator_detail = UserSerializer(source='creator', read_only=True)
    photos = MemoryPhotoSerializer(many=True, read_only=True)

    class Meta:
        model = Memory
        fields = ['id', 'title', 'event_date', 'description', 'location', 'created_at', 'updated_at', 'creator', 'creator_detail', 'space', 'photos']
        read_only_fields = ['creator', 'space']

