from django.db import models
from django.contrib.auth.models import User
from core.models import CoupleSpace

class JournalEntry(models.Model):
    VISIBILITY_CHOICES = (
        ('private', 'Just for me'),
        ('shared', 'Shared with us'),
    )

    space = models.ForeignKey(CoupleSpace, on_delete=models.CASCADE, related_name='journal_entries')
    author = models.ForeignKey(User, on_delete=models.CASCADE, related_name='journal_entries')
    title = models.CharField(max_length=255)
    body = models.TextField()
    visibility = models.CharField(max_length=10, choices=VISIBILITY_CHOICES, default='shared')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title

