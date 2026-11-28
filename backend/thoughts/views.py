from rest_framework import permissions, viewsets

from core.models import CoupleMembership
from core.permissions import IsAuthorOrReadOnly
from .models import Thought
from .serializers import ThoughtSerializer


class ThoughtViewSet(viewsets.ModelViewSet):
    serializer_class = ThoughtSerializer
    permission_classes = [permissions.IsAuthenticated, IsAuthorOrReadOnly]

    def get_queryset(self):
        try:
            membership = CoupleMembership.objects.get(user=self.request.user)
            return Thought.objects.filter(space=membership.space).select_related(
                "author"
            )
        except CoupleMembership.DoesNotExist:
            return Thought.objects.none()

    def perform_create(self, serializer):
        membership = CoupleMembership.objects.get(user=self.request.user)
        serializer.save(author=self.request.user, space=membership.space)
