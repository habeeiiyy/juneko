from django.conf import settings
from django.db import models


class CoupleSpace(models.Model):
    name = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class CoupleMembership(models.Model):
    ROLE_CHOICES = (
        ("husband", "Husband"),
        ("wife", "Wife"),
        ("partner", "Partner"),
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="memberships",
    )
    space = models.ForeignKey(
        CoupleSpace,
        on_delete=models.CASCADE,
        related_name="memberships",
    )
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default="partner")

    class Meta:
        unique_together = ("space", "user")

    def __str__(self):
        return f"{self.user} in {self.space}"
