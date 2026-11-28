from django.contrib.auth import get_user_model
from django.db import models

from core.models import CoupleSpace

User = get_user_model()


class Letter(models.Model):
    STATUS_CHOICES = (
        ("DRAFT", "Draft"),
        ("SENT", "Sent"),
    )

    title = models.CharField(max_length=255)
    body = models.TextField()
    occasion = models.CharField(max_length=255, blank=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default="DRAFT")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    sent_at = models.DateTimeField(blank=True, null=True)
    read_at = models.DateTimeField(blank=True, null=True)
    recipient = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="letters_received",
    )
    sender = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="letters_sent",
    )
    space = models.ForeignKey(
        CoupleSpace,
        on_delete=models.CASCADE,
        related_name="letters",
    )

    def __str__(self):
        return self.title
