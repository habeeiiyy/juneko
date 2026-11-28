from rest_framework import serializers
from .models import CoupleGoal
from core.serializers import UserSerializer

class CoupleGoalSerializer(serializers.ModelSerializer):
    created_by_detail = UserSerializer(source='created_by', read_only=True)

    class Meta:
        model = CoupleGoal
        fields = ['id', 'title', 'description', 'category', 'priority', 'target_date', 'is_completed', 'completed_at', 'created_at', 'updated_at', 'created_by', 'created_by_detail', 'space']
        read_only_fields = ['created_by', 'space', 'completed_at']
