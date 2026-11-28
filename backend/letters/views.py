from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response

from core.models import CoupleMembership
from core.permissions import IsAuthorOrReadOnly
from .models import Letter
from .serializers import LetterSerializer


class LetterViewSet(viewsets.ModelViewSet):
    serializer_class = LetterSerializer
    permission_classes = [permissions.IsAuthenticated, IsAuthorOrReadOnly]

    def get_queryset(self):
        try:
            membership = CoupleMembership.objects.get(user=self.request.user)
            return Letter.objects.filter(space=membership.space).select_related(
                "sender", "recipient"
            )
        except CoupleMembership.DoesNotExist:
            return Letter.objects.none()

    def get_partner_user(self, user):
        membership = (
            CoupleMembership.objects.filter(user=user).select_related("space").first()
        )
        if not membership:
            return None
        partner_membership = (
            CoupleMembership.objects.filter(space=membership.space)
            .exclude(user=user)
            .first()
        )
        return partner_membership.user if partner_membership else user

    def perform_create(self, serializer):
        membership = CoupleMembership.objects.get(user=self.request.user)
        recipient = self.get_partner_user(self.request.user)
        serializer.save(
            sender=self.request.user, recipient=recipient, space=membership.space
        )

    @action(detail=False, methods=["get"])
    def received(self, request):
        queryset = self.get_queryset().filter(recipient=request.user)
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["get"])
    def sent(self, request):
        queryset = self.get_queryset().filter(sender=request.user)
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=["post"])
    def mark_read(self, request, pk=None):
        letter = self.get_object()
        if letter.recipient != request.user:
            raise PermissionDenied("You can only mark your own letters as read.")
        letter.read_at = timezone.now()
        letter.save(update_fields=["read_at"])
        return Response(self.get_serializer(letter).data)

    @action(detail=True, methods=["post"])
    def send_letter(self, request, pk=None):
        letter = self.get_object()
        if letter.sender != request.user:
            raise PermissionDenied("You can only send your own letters.")
        letter.status = "SENT"
        if not letter.sent_at:
            letter.sent_at = timezone.now()
        letter.save(update_fields=["status", "sent_at"])
        return Response(self.get_serializer(letter).data)
