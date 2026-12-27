from datetime import date, timedelta

from django.contrib.auth.models import User
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Agenda, Berita, Layanan, Pengurus, PesanMasuk, Profil, TautanTerkait


class SchoolAPITests(APITestCase):
    def setUp(self):
        self.profil = Profil.objects.create(
            nama="SMP Muhammadiyah 9 Ngemplak",
            nama_singkat="SMP Muh 9 Ngemplak",
            jenis=Profil.JenisOrganisasi.AUM_PENDIDIKAN,
            organisasi_induk="PCM Ngemplak",
            tagline="Unggul dalam IMTAQ dan IPTEK",
            tentang="Sekolah Muhammadiyah di Ngemplak.",
            sejarah="Berdiri 8 Agustus 1986.",
            visi="Generasi muslim unggul.",
            misi="Menanamkan iman\nMembentuk akhlak",
            alamat="Desa Sawahan, Ngemplak, Boyolali",
            telepon="(0271) 726611",
            email="smp.muh9ngemplak@gmail.com",
            angka1_label="Siswa",
            angka1_nilai="200",
            angka2_label="Guru",
            angka2_nilai="14",
            angka3_label="Berdiri",
            angka3_nilai="1986",
        )
        Pengurus.objects.create(nama="Jaka Sutrisna", jabatan="Kepala Sekolah", periode="2026", urutan=1)
        Layanan.objects.create(nama="Tahfidz", ringkasan="Program hafalan.", deskripsi="Detail tahfidz.", urutan=1)
        Agenda.objects.create(
            nama_kegiatan="Apel Semester Genap",
            waktu_mulai=timezone.now() + timedelta(days=5),
            tempat="Halaman",
            keterangan="Apel pagi.",
        )
        TautanTerkait.objects.create(nama="PP Muhammadiyah", url="https://muhammadiyah.or.id", urutan=1)

        self.berita_terbit = Berita.objects.create(
            judul="Berita Resmi Terbit",
            ringkasan="Ringkasan berita resmi terbit.",
            isi="Isi berita resmi terbit yang panjang dan informatif sekali.",
            tanggal_terbit=date.today(),
            status="terbit",
        )
        self.berita_draf = Berita.objects.create(
            judul="Berita Masih Draf",
            ringkasan="Ringkasan berita masih draf.",
            isi="Isi berita draf yang tidak boleh tampil ke halaman publik.",
            tanggal_terbit=date.today(),
            status="draf",
        )
        self.berita_masa_depan = Berita.objects.create(
            judul="Berita Masa Depan",
            ringkasan="Ringkasan berita tanggal depan.",
            isi="Isi berita bertanggal masa depan belum boleh tampil ke publik.",
            tanggal_terbit=date.today() + timedelta(days=7),
            status="terbit",
        )

        self.staff_user = User.objects.create_user(
            username="staf", password="PasswordKuat123!", is_staff=True
        )
        self.normal_user = User.objects.create_user(
            username="biasa", password="PasswordKuat123!", is_staff=False
        )

    def _get_token(self, username, password):
        res = self.client.post("/api/auth/token/", {"username": username, "password": password}, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        return res.data["access"]

    def test_semua_endpoint_publik_200(self):
        for url in [
            "/api/profil/",
            "/api/pengurus/",
            "/api/layanan/",
            "/api/berita/",
            "/api/agenda/?waktu=akan-datang",
            "/api/tautan/",
            "/api/schema/",
        ]:
            res = self.client.get(url)
            self.assertEqual(res.status_code, status.HTTP_200_OK, msg=url)

    def test_berita_draf_dan_masa_depan_disembunyikan(self):
        res_list = self.client.get("/api/berita/")
        self.assertEqual(res_list.status_code, status.HTTP_200_OK)
        slugs = [item["slug"] for item in res_list.data["results"]]
        self.assertIn(self.berita_terbit.slug, slugs)
        self.assertNotIn(self.berita_draf.slug, slugs)
        self.assertNotIn(self.berita_masa_depan.slug, slugs)

        self.assertEqual(self.client.get(f"/api/berita/{self.berita_draf.slug}/").status_code, 404)
        self.assertEqual(self.client.get(f"/api/berita/{self.berita_masa_depan.slug}/").status_code, 404)

    def test_kirim_pesan_valid_201(self):
        res = self.client.post(
            "/api/pesan/",
            {
                "nama": "Budi Santoso",
                "email": "budi@example.com",
                "subjek": "Tanya pendaftaran",
                "pesan": "Assalamu'alaikum, saya ingin menanyakan jadwal pendaftaran siswa baru tahun ajaran depan.",
            },
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(PesanMasuk.objects.count(), 1)

    def test_kirim_pesan_tidak_valid_400(self):
        res = self.client.post(
            "/api/pesan/",
            {"nama": "A", "email": "salah", "subjek": "Hi", "pesan": "terlalu pendek"},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("pesan", res.data)

    def test_kelola_berita_tanpa_token_401(self):
        res = self.client.get("/api/kelola/berita/")
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_kelola_berita_non_staf_403(self):
        token = self._get_token("biasa", "PasswordKuat123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        res = self.client.get("/api/kelola/berita/")
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

    def test_kelola_berita_staf_create_201_dan_slug_unik(self):
        token = self._get_token("staf", "PasswordKuat123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        payload = {
            "judul": "Berita Resmi Terbit",
            "kategori": "Pengumuman",
            "ringkasan": "Ringkasan berita baru dengan judul sama.",
            "isi": "Isi berita baru yang cukup panjang untuk lulus validasi serializer.",
            "status": "draf",
        }
        res = self.client.post("/api/kelola/berita/", payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertNotEqual(res.data["slug"], self.berita_terbit.slug)