from rest_framework import generics, permissions

from .models import CoupleMembership
from .serializers import UserSerializer


class CurrentUserView(generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user


def get_user_space(user):
    membership = (
        CoupleMembership.objects.filter(user=user).select_related("space").first()
    )
    return membership.space if membership else None
