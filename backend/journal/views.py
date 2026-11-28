from rest_framework import permissions, viewsets

from core.models import CoupleMembership
from core.permissions import IsAuthorOrReadOnly
from .models import JournalEntry
from .serializers import JournalEntrySerializer


class JournalEntryViewSet(viewsets.ModelViewSet):
    serializer_class = JournalEntrySerializer
    permission_classes = [permissions.IsAuthenticated, IsAuthorOrReadOnly]

    def get_queryset(self):
        try:
            membership = CoupleMembership.objects.get(user=self.request.user)
            return JournalEntry.objects.filter(space=membership.space).select_related(
                "author"
            )
        except CoupleMembership.DoesNotExist:
            return JournalEntry.objects.none()

    def perform_create(self, serializer):
        membership = CoupleMembership.objects.get(user=self.request.user)
        serializer.save(author=self.request.user, space=membership.space)
