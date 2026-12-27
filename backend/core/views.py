import math

from django.utils import timezone
from rest_framework import filters, generics, mixins, status, viewsets
from rest_framework.pagination import PageNumberPagination
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import Agenda, Berita, Layanan, Pengurus, PesanMasuk, Profil, TautanTerkait
from .permissions import IsStaffOnly
from .serializers import (
    AgendaSerializer,
    BeritaSerializer,
    CustomTokenObtainPairSerializer,
    LayananSerializer,
    PengurusSerializer,
    PesanMasukKelolaSerializer,
    PesanMasukSerializer,
    ProfilSerializer,
    TautanTerkaitSerializer,
)


class BeritaPagination(PageNumberPagination):
    page_size = 6

    def get_paginated_response(self, data):
        count = self.page.paginator.count
        total_pages = max(1, math.ceil(count / self.page_size))
        return Response(
            {
                "count": count,
                "next": self.page.next_page_number() if self.page.has_next() else None,
                "previous": self.page.previous_page_number() if self.page.has_previous() else None,
                "page": self.page.number,
                "page_size": self.page_size,
                "total_pages": total_pages,
                "results": data,
            }
        )


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class ProfilView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        profil = Profil.objects.first()
        if not profil:
            return Response(
                {"detail": "Profil organisasi belum diisi."},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = ProfilSerializer(profil, context={"request": request})
        return Response(serializer.data)


class PengurusViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    queryset = Pengurus.objects.all()
    serializer_class = PengurusSerializer


class LayananViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    queryset = Layanan.objects.all()
    serializer_class = LayananSerializer
    lookup_field = "slug"


class BeritaViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    serializer_class = BeritaSerializer
    pagination_class = BeritaPagination
    lookup_field = "slug"
    filter_backends = [filters.SearchFilter]
    search_fields = ["judul", "ringkasan", "isi"]

    def get_queryset(self):
        return Berita.objects.terbit()


class AgendaViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    serializer_class = AgendaSerializer

    def get_queryset(self):
        qs = Agenda.objects.all()
        waktu = self.request.query_params.get("waktu")
        now = timezone.now()
        if waktu == "akan-datang":
            return qs.filter(waktu_mulai__gte=now).order_by("waktu_mulai")
        if waktu == "selesai":
            return qs.filter(waktu_mulai__lt=now).order_by("-waktu_mulai")
        return qs.order_by("-waktu_mulai")


class TautanTerkaitViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    queryset = TautanTerkait.objects.all()
    serializer_class = TautanTerkaitSerializer


class PesanMasukCreateView(generics.CreateAPIView):
    permission_classes = [AllowAny]
    queryset = PesanMasuk.objects.all()
    serializer_class = PesanMasukSerializer
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "pesan_masuk"


class KelolaBeritaViewSet(viewsets.ModelViewSet):
    permission_classes = [IsStaffOnly]
    queryset = Berita.objects.all().order_by("-tanggal_terbit", "-id")
    serializer_class = BeritaSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def perform_create(self, serializer):
        penulis = serializer.validated_data.get("penulis") or (
            self.request.user.get_full_name() or self.request.user.username
        )
        serializer.save(penulis=penulis)


class KelolaPesanViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    viewsets.GenericViewSet,
):
    permission_classes = [IsStaffOnly]
    queryset = PesanMasuk.objects.all().order_by("-waktu_kirim")
    serializer_class = PesanMasukKelolaSerializer
    http_method_names = ["get", "patch", "head", "options"]