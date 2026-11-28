from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from goals.views import CoupleGoalViewSet
from journal.views import JournalEntryViewSet
from letters.views import LetterViewSet
from memories.views import MemoryPhotoViewSet, MemoryViewSet
from thoughts.views import ThoughtViewSet
from .views import CurrentUserView

router = DefaultRouter()
router.register(r"journal", JournalEntryViewSet, basename="journal")
router.register(r"memories", MemoryViewSet, basename="memories")
router.register(r"memory-photos", MemoryPhotoViewSet, basename="memory-photos")
router.register(r"letters", LetterViewSet, basename="letters")
router.register(r"goals", CoupleGoalViewSet, basename="goals")
router.register(r"thoughts", ThoughtViewSet, basename="thoughts")

urlpatterns = [
    path("auth/me/", CurrentUserView.as_view(), name="current-user"),
    path("auth/token/", TokenObtainPairView.as_view(), name="token-obtain-pair"),
    path("auth/token/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("", include(router.urls)),
]
