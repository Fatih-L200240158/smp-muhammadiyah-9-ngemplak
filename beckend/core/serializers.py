from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import Agenda, Berita, Layanan, Pengurus, PesanMasuk, Profil, TautanTerkait


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        data["user"] = {
            "id": self.user.id,
            "username": self.user.username,
            "nama": self.user.get_full_name() or self.user.username,
            "email": self.user.email,
            "is_staff": self.user.is_staff,
        }
        return data


class ProfilSerializer(serializers.ModelSerializer):
    misi = serializers.SerializerMethodField()
    angka_penting = serializers.SerializerMethodField()

    class Meta:
        model = Profil
        fields = [
            "nama",
            "nama_singkat",
            "julukan",
            "jenis",
            "organisasi_induk",
            "npsn",
            "akreditasi",
            "tagline",
            "tentang",
            "sejarah",
            "visi",
            "misi",
            "alamat",
            "telepon",
            "telepon_seluler",
            "email",
            "website_resmi",
            "jam_layanan",
            "gambar_utama",
            "angka_penting",
        ]

    def get_misi(self, obj):
        return [baris.strip() for baris in obj.misi.splitlines() if baris.strip()]

    def get_angka_penting(self, obj):
        return [
            {
                "label": obj.angka1_label,
                "nilai": obj.angka1_nilai,
                "keterangan": obj.angka1_keterangan,
            },
            {
                "label": obj.angka2_label,
                "nilai": obj.angka2_nilai,
                "keterangan": obj.angka2_keterangan,
            },
            {
                "label": obj.angka3_label,
                "nilai": obj.angka3_nilai,
                "keterangan": obj.angka3_keterangan,
            },
        ]


class PengurusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pengurus
        fields = ["id", "nama", "jabatan", "periode", "foto", "urutan", "catatan_sumber"]


class LayananSerializer(serializers.ModelSerializer):
    class Meta:
        model = Layanan
        fields = ["id", "nama", "slug", "kategori", "ringkasan", "deskripsi", "gambar", "urutan"]


class BeritaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = [
            "id",
            "judul",
            "slug",
            "kategori",
            "ringkasan",
            "isi",
            "gambar_sampul",
            "tanggal_terbit",
            "status",
            "penulis",
            "kredit_foto",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "slug", "created_at", "updated_at"]

    def validate_judul(self, value):
        value = value.strip()
        if len(value) < 5:
            raise serializers.ValidationError("Judul berita minimal 5 karakter.")
        return value

    def validate_ringkasan(self, value):
        value = value.strip()
        if len(value) < 10:
            raise serializers.ValidationError("Ringkasan berita minimal 10 karakter.")
        return value

    def validate_isi(self, value):
        value = value.strip()
        if len(value) < 30:
            raise serializers.ValidationError("Isi berita minimal 30 karakter.")
        return value


class AgendaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agenda
        fields = [
            "id",
            "nama_kegiatan",
            "waktu_mulai",
            "waktu_selesai",
            "tempat",
            "keterangan",
            "penyelenggara",
        ]


class PesanMasukSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim", "sudah_dibaca"]
        read_only_fields = ["id", "waktu_kirim", "sudah_dibaca"]

    def validate_nama(self, value):
        value = value.strip()
        if len(value) < 3:
            raise serializers.ValidationError("Nama lengkap minimal 3 karakter.")
        return value

    def validate_subjek(self, value):
        value = value.strip()
        if len(value) < 4:
            raise serializers.ValidationError("Subjek pesan minimal 4 karakter.")
        return value

    def validate_pesan(self, value):
        value = value.strip()
        if len(value) < 20:
            raise serializers.ValidationError("Isi pesan minimal 20 karakter.")
        return value


class PesanMasukKelolaSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim", "sudah_dibaca"]
        read_only_fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim"]


class TautanTerkaitSerializer(serializers.ModelSerializer):
    class Meta:
        model = TautanTerkait
        fields = ["id", "nama", "url", "urutan"]