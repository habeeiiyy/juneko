from rest_framework import viewsets, permissions, filters, status
from rest_framework.response import Response
from rest_framework.decorators import action
from .models import Memory, MemoryPhoto
from .serializers import MemorySerializer, MemoryPhotoSerializer
from core.models import CoupleMembership
from core.permissions import IsCreatorOrReadOnly


class MemoryViewSet(viewsets.ModelViewSet):
    serializer_class = MemorySerializer
    permission_classes = [permissions.IsAuthenticated, IsCreatorOrReadOnly]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["title", "description", "location"]
    ordering_fields = ["event_date", "created_at"]
    ordering = ["-event_date"]

    def get_queryset(self):
        user = self.request.user
        try:
            membership = CoupleMembership.objects.get(user=user)
            space = membership.space
        except CoupleMembership.DoesNotExist:
            return Memory.objects.none()

        return Memory.objects.filter(space=space)

    def perform_create(self, serializer):
        user = self.request.user
        membership = CoupleMembership.objects.get(user=user)
        serializer.save(creator=user, space=membership.space)


class MemoryPhotoViewSet(viewsets.ModelViewSet):
    serializer_class = MemoryPhotoSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        try:
            membership = CoupleMembership.objects.get(user=user)
            return MemoryPhoto.objects.filter(memory__space=membership.space)
        except CoupleMembership.DoesNotExist:
            return MemoryPhoto.objects.none()

    def perform_create(self, serializer):
        memory_id = self.request.data.get("memory")
        try:
            memory = Memory.objects.get(
                id=memory_id, space__memberships__user=self.request.user
            )
            if memory.creator != self.request.user:
                from rest_framework.exceptions import PermissionDenied

                raise PermissionDenied("You can only add photos to your own memories.")
            serializer.save(memory=memory)
        except Memory.DoesNotExist:
            pass  # Or raise permission denied

    def perform_destroy(self, instance):
        if instance.memory.creator != self.request.user:
            from rest_framework.exceptions import PermissionDenied

            raise PermissionDenied("You can only delete photos from your own memories.")
        instance.delete()
