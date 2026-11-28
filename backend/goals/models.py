from django.contrib.auth import get_user_model
from django.db import models

from core.models import CoupleSpace

User = get_user_model()


class CoupleGoal(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    category = models.CharField(max_length=100, blank=True)
    priority = models.CharField(max_length=50, blank=True)
    target_date = models.DateField(blank=True, null=True)
    is_completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="goals_created",
    )
    space = models.ForeignKey(
        CoupleSpace,
        on_delete=models.CASCADE,
        related_name="goals",
    )

    def __str__(self):
        return self.title
