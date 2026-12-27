from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    AgendaViewSet,
    BeritaViewSet,
    CustomTokenObtainPairView,
    KelolaBeritaViewSet,
    KelolaPesanViewSet,
    LayananViewSet,
    PengurusViewSet,
    PesanMasukCreateView,
    ProfilView,
    TautanTerkaitViewSet,
)

router = DefaultRouter()
router.register("pengurus", PengurusViewSet, basename="pengurus")
router.register("layanan", LayananViewSet, basename="layanan")
router.register("berita", BeritaViewSet, basename="berita")
router.register("agenda", AgendaViewSet, basename="agenda")
router.register("tautan", TautanTerkaitViewSet, basename="tautan")
router.register("kelola/berita", KelolaBeritaViewSet, basename="kelola-berita")
router.register("kelola/pesan", KelolaPesanViewSet, basename="kelola-pesan")

urlpatterns = [
    path("profil/", ProfilView.as_view(), name="profil"),
    path("pesan/", PesanMasukCreateView.as_view(), name="pesan-create"),
    path("auth/token/", CustomTokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("", include(router.urls)),
]