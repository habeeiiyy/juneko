from django.contrib.auth import get_user_model
from django.db import models

from core.models import CoupleSpace

User = get_user_model()


class Thought(models.Model):
    VISIBILITY_CHOICES = (
        ("PRIVATE", "Just for me"),
        ("SHARED", "Share with us"),
    )

    title = models.CharField(max_length=255, blank=True)
    body = models.TextField()
    visibility = models.CharField(
        max_length=10,
        choices=VISIBILITY_CHOICES,
        default="SHARED",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    author = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="thoughts",
    )
    space = models.ForeignKey(
        CoupleSpace,
        on_delete=models.CASCADE,
        related_name="thoughts",
    )

    def __str__(self):
        return self.title or self.body[:40]
