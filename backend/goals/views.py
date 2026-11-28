from rest_framework import permissions, viewsets

from core.models import CoupleMembership
from core.permissions import IsAuthorOrReadOnly
from .models import CoupleGoal
from .serializers import CoupleGoalSerializer


class CoupleGoalViewSet(viewsets.ModelViewSet):
    serializer_class = CoupleGoalSerializer
    permission_classes = [permissions.IsAuthenticated, IsAuthorOrReadOnly]

    def get_queryset(self):
        try:
            membership = CoupleMembership.objects.get(user=self.request.user)
            return CoupleGoal.objects.filter(space=membership.space).select_related(
                "created_by"
            )
        except CoupleMembership.DoesNotExist:
            return CoupleGoal.objects.none()

    def perform_create(self, serializer):
        membership = CoupleMembership.objects.get(user=self.request.user)
        serializer.save(created_by=self.request.user, space=membership.space)
