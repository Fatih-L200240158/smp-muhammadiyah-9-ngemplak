from datetime import date, datetime

from django.core.management.base import BaseCommand
from django.utils import timezone

from core.models import Agenda, Berita, Layanan, Pengurus, PesanMasuk, Profil, TautanTerkait


class Command(BaseCommand):
    help = "Mengisi data awal SMP Muhammadiyah 9 Ngemplak secara idempoten."

    def handle(self, *args, **options):
        if not Profil.objects.exists():
            Profil.objects.create(
                nama="SMP Muhammadiyah 9 Ngemplak",
                nama_singkat="SMP Muh 9 Ngemplak",
                julukan="SMP Muh 9 Ngemplak",
                jenis=Profil.JenisOrganisasi.AUM_PENDIDIKAN,
                organisasi_induk="PCM Ngemplak — PDM Kabupaten Boyolali",
                npsn="20308513",
                akreditasi="A",
                tagline="Unggul dalam IMTAQ dan IPTEK, Berakhlak Mulia, Cerdas, dan Bertanggung Jawab",
                tentang=(
                    "SMP Muhammadiyah 9 Ngemplak adalah Amal Usaha Muhammadiyah di bidang "
                    "pendidikan menengah pertama yang berlokasi di Desa Sawahan, Kecamatan "
                    "Ngemplak, Kabupaten Boyolali, Jawa Tengah. Terakreditasi A dan berdiri "
                    "sejak 8 Agustus 1986."
                ),
                sejarah=(
                    "SMP Muhammadiyah 9 Ngemplak mulai berdiri dan menyelenggarakan pendidikan "
                    "pada tanggal 8 Agustus 1986 berdasarkan SK Pendirian A/1-068/1986, disusul "
                    "SK Operasional 86/103.8.4/P-87 tertanggal 9 Februari 1987.\n\n"
                    "Di bawah naungan Persyarikatan Muhammadiyah (PCM Ngemplak dan PDM Kabupaten "
                    "Boyolali), sekolah terus meningkatkan mutu pembelajaran hingga meraih status "
                    "Terakreditasi A (SK No. 220/BAP-SM/X/2016)."
                ),
                visi=(
                    "Membentuk generasi muslim yang unggul dalam IMTAQ dan IPTEK, berakhlak "
                    "mulia, cerdas, terampil, serta bertanggung jawab."
                ),
                misi="\n".join(
                    [
                        "Menanamkan keimanan dan ketakwaan melalui pembiasaan ibadah harian, literasi Al-Qur’an, dan pembinaan tahfidz.",
                        "Melaksanakan pembelajaran aktif dan bermutu untuk mengembangkan potensi akademik serta keterampilan abad ke-21.",
                        "Membentuk karakter peserta didik yang berakhlak mulia, disiplin, peduli, dan bertanggung jawab.",
                        "Mengembangkan minat dan bakat melalui ekstrakurikuler Tapak Suci, Hizbul Wathan, seni tari, dan lomba rumpun bahasa.",
                        "Menumbuhkan jiwa kepemimpinan melalui organisasi Ikatan Pelajar Muhammadiyah (IPM).",
                    ]
                ),
                alamat="Sawahan, RT 01 / RW 01, Desa Sawahan, Kec. Ngemplak, Kab. Boyolali, Jawa Tengah 57375",
                telepon="(0271) 726611",
                email="smp.muh9ngemplak@gmail.com",
                website_resmi="https://referensi.data.kemendikdasmen.go.id/pendidikan/npsn/20308513",
                jam_layanan="Senin–Sabtu, 07.00–13.30 WIB",
                angka1_label="Peserta Didik",
                angka1_nilai="150–290",
                angka1_keterangan="Rentang data referensi (konfirmasi angka Dapodik terkini ke sekolah)",
                angka2_label="Guru & Pendidik",
                angka2_nilai="11–15",
                angka2_keterangan="Tenaga pendidik profesional (konfirmasi angka terkini)",
                angka3_label="Tahun Berdiri",
                angka3_nilai="1986",
                angka3_keterangan="Terakreditasi A · Berdiri 8 Agustus 1986",
            )

        pengurus_data = [
            (1, "Jaka Sutrisna", "Kepala Sekolah", "Data Referensi Sekolah", "daftarsekolah.net"),
            (2, "Wakil Kepala Bidang Kurikulum", "Struktur Pimpinan (Konfirmasi ke sekolah)", "2025/2026", ""),
            (3, "Wakil Kepala Bidang Kesiswaan & ISMUBA", "Struktur Pimpinan (Konfirmasi ke sekolah)", "2025/2026", ""),
            (4, "Koordinator Tahfidz & Kepanduan", "Pembinaan Karakter (Konfirmasi ke sekolah)", "2025/2026", ""),
        ]
        for urutan, nama, jabatan, periode, sumber in pengurus_data:
            Pengurus.objects.get_or_create(
                urutan=urutan,
                defaults={
                    "nama": nama,
                    "jabatan": jabatan,
                    "periode": periode,
                    "catatan_sumber": sumber,
                },
            )

        layanan_data = [
            (
                1,
                "Pembinaan Tahfidz & Literasi Al-Qur’an",
                "Program Keagamaan",
                "Pembiasaan membaca, memahami, dan menghafal Al-Qur’an hingga agenda Wisuda Tahfidz.",
                "Pembinaan Al-Qur’an menjadi pilar penguatan IMTAQ di SMP Muhammadiyah 9 Ngemplak, mulai dari tahsin bacaan hingga setoran hafalan berkala dan Wisuda Tahfidz.",
            ),
            (
                2,
                "Weekend Class & Penguatan Karakter (P5)",
                "Program Sekolah",
                "Penguatan proyek karakter P5, kemandirian, serta kegiatan Islamic Fun Camping.",
                "Selain pembelajaran reguler, sekolah melaksanakan proyek P5, weekend class, dan kegiatan luar ruang seperti Islamic Fun Camping.",
            ),
            (
                3,
                "Tapak Suci Putera Muhammadiyah",
                "Ekstrakurikuler",
                "Seni bela diri pencak silat khas Muhammadiyah yang membentuk kebugaran, sportivitas, dan akhlak.",
                "Tapak Suci melatih ketangguhan fisik, mental, kepercayaan diri, serta pengendalian diri peserta didik di bawah bimbingan pelatih resmi.",
            ),
            (
                4,
                "Seni Tari Tradisional & Rumpun Bahasa",
                "Minat & Bakat",
                "Ekspresi seni budaya seperti Tari Ratoh Jaroe serta ajang lomba rumpun bahasa.",
                "Siswa didorong mengembangkan kreativitas seni budaya dan keterampilan komunikasi melalui latihan tari tradisional dan kompetisi bahasa.",
            ),
            (
                5,
                "Kepanduan Hizbul Wathan (HW)",
                "Ekstrakurikuler",
                "Pembinaan kedisiplinan, kepemimpinan, kerja tim, dan kemandirian pelajar.",
                "Hizbul Wathan membentuk karakter mandiri, tangguh, dan suka menolong melalui baris-berbaris, tali-temali, jelajah alam, serta perkemahan.",
            ),
            (
                6,
                "Ikatan Pelajar Muhammadiyah (IPM)",
                "Organisasi Siswa",
                "Wadah kaderisasi pelajar untuk melatih organisasi, Fortasi ramah anak, dan pengabdian sosial.",
                "IPM menjadi motor penggerak kegiatan kesiswaan seperti Fortasi/MPLS ramah anak bersama IPM Boyolali, classmeeting, dan kajian pelajar.",
            ),
        ]
        for urutan, nama, kategori, ringkasan, deskripsi in layanan_data:
            Layanan.objects.get_or_create(
                nama=nama,
                defaults={
                    "kategori": kategori,
                    "ringkasan": ringkasan,
                    "deskripsi": deskripsi,
                    "urutan": urutan,
                },
            )

        berita_data = [
            (
                "Peringatan Milad ke-40: Empat Dekade Mengabdi di Ngemplak",
                "Sejarah",
                date(2026, 8, 8),
                "terbit",
                "Sejak berdiri 8 Agustus 1986, SMP Muhammadiyah 9 Ngemplak konsisten mengabdi di bidang pendidikan di Boyolali.",
                "Tanggal 8 Agustus menjadi tonggak bersejarah bagi SMP Muhammadiyah 9 Ngemplak yang berdiri sejak 1986 berdasarkan SK Pendirian A/1-068/1986.\n\nMomentum Milad ke-40 menjadi ajang rasa syukur dan penguatan kolaborasi antara guru, siswa, orang tua, serta Persyarikatan Muhammadiyah di Kecamatan Ngemplak.",
            ),
            (
                "MPLS dan Fortasi Ramah Anak Bersama IPM Boyolali",
                "Kegiatan Sekolah",
                date(2026, 7, 18),
                "terbit",
                "Peserta didik baru disambut melalui rangkaian MPLS dan Fortasi yang ramah anak dan edukatif.",
                "SMP Muhammadiyah 9 Ngemplak menyelenggarakan MPLS yang dirangkaikan dengan Fortasi berkolaborasi dengan IPM Boyolali.\n\nKegiatan dirancang ramah anak agar siswa baru nyaman mengenal lingkungan belajar, guru, serta pilihan ekstrakurikuler.",
            ),
            (
                "Wisuda Tahfidz: Apresiasi Capaian Hafalan Al-Qur’an Siswa",
                "Keagamaan",
                date(2026, 6, 16),
                "terbit",
                "Penghargaan bagi peserta didik yang menuntaskan target hafalan Al-Qur’an dalam program tahfidz.",
                "Sebagai wujud komitmen memperkuat IMTAQ, sekolah menyelenggarakan Wisuda Tahfidz bersama orang tua/wali murid untuk mengapresiasi ketekunan siswa dalam menghafal Al-Qur’an.",
            ),
            (
                "Islamic Fun Camping dan Penguatan Kepanduan Hizbul Wathan",
                "Kesiswaan",
                date(2026, 5, 18),
                "terbit",
                "Perkemahan edukatif melatih kemandirian, kerja sama, dan kedisiplinan bernuansa Islami.",
                "Kegiatan Islamic Fun Camping bersama pembina Hizbul Wathan menghadirkan permainan edukatif, keterampilan lapangan, ibadah berjamaah, dan refleksi karakter.",
            ),
            (
                "Penampilan Seni Tari Ratoh Jaroe dan Lomba Rumpun Bahasa",
                "Prestasi",
                date(2026, 4, 29),
                "terbit",
                "Kreativitas siswa ditampilkan melalui seni tari tradisional dan kompetisi rumpun bahasa.",
                "Siswa SMP Muhammadiyah 9 Ngemplak aktif menyalurkan bakat seni melalui penampilan Tari Ratoh Jaroe dan mengasah keterampilan komunikasi melalui perlombaan rumpun bahasa.",
            ),
            (
                "Penguatan Proyek P5 dan Pembinaan Weekend Class",
                "Akademik",
                date(2026, 4, 12),
                "terbit",
                "Pembelajaran diperkaya proyek penguatan karakter P5 serta kegiatan weekend class.",
                "Sekolah mengintegrasikan Proyek Penguatan Profil Pelajar Pancasila (P5) dan pendampingan akhir pekan agar prestasi akademik dan non-akademik siswa berkembang seimbang.",
            ),
            (
                "Pondok Ramadhan dan Classmeeting Mengisi Akhir Semester",
                "Kesiswaan",
                date(2026, 3, 20),
                "terbit",
                "Pembinaan ibadah bersama di bulan suci dan ajang sportivitas antar-kelas.",
                "Pondok Ramadhan dan classmeeting menjadi agenda tahunan yang mempererat kebersamaan warga sekolah sekaligus menumbuhkan semangat ibadah dan sportivitas.",
            ),
            (
                "Draf Persiapan Penerimaan Murid Baru Tahun Ajaran 2027/2028",
                "Pengumuman",
                date(2026, 12, 20),
                "draf",
                "Rancangan internal informasi pendaftaran calon peserta didik baru (belum dipublikasikan).",
                "Dokumen ini berstatus draf dan hanya terlihat oleh pengurus staf melalui dashboard /kelola sebelum diterbitkan.",
            ),
        ]
        for judul, kategori, tgl, status, ringkasan, isi in berita_data:
            Berita.objects.get_or_create(
                judul=judul,
                defaults={
                    "kategori": kategori,
                    "tanggal_terbit": tgl,
                    "status": status,
                    "ringkasan": ringkasan,
                    "isi": isi,
                    "penulis": "Redaksi Sekolah",
                },
            )

        tz = timezone.get_current_timezone()
        agenda_data = [
            (
                "Awal Masuk Pembelajaran Semester Genap 2026/2027",
                timezone.make_aware(datetime(2027, 1, 4, 7, 0), tz),
                "Kampus SMP Muhammadiyah 9 Ngemplak, Sawahan",
                "Apel pagi, pembiasaan ibadah bersama, dan pemaparan rencana belajar semester genap.",
                "Sekolah",
            ),
            (
                "Latihan Gabungan Tapak Suci & Hizbul Wathan",
                timezone.make_aware(datetime(2027, 1, 16, 8, 0), tz),
                "Halaman SMP Muhammadiyah 9 Ngemplak",
                "Pembinaan keterampilan kepanduan dan bela diri bagi anggota kelas VII dan VIII.",
                "Bidang Kesiswaan",
            ),
            (
                "Persiapan Pondok Ramadhan & Pembinaan Tahfidz",
                timezone.make_aware(datetime(2027, 2, 6, 8, 0), tz),
                "Ruang Pertemuan SMP Muh 9 Ngemplak",
                "Koordinasi jadwal tadarus, setoran hafalan Al-Qur’an, dan bakti sosial Ramadhan.",
                "Tim ISMUBA & IPM",
            ),
            (
                "Peringatan Milad ke-40 SMP Muhammadiyah 9 Ngemplak",
                timezone.make_aware(datetime(2026, 8, 8, 8, 0), tz),
                "Desa Sawahan, Ngemplak, Boyolali",
                "Refleksi empat dekade pengabdian pendidikan sejak 8 Agustus 1986.",
                "Keluarga Besar Sekolah",
            ),
            (
                "MPLS & Fortasi Ramah Anak",
                timezone.make_aware(datetime(2026, 7, 15, 7, 30), tz),
                "Kampus SMP Muhammadiyah 9 Ngemplak",
                "Pengenalan lingkungan sekolah bersama IPM Boyolali bagi siswa baru.",
                "Panitia MPLS & IPM",
            ),
            (
                "Wisuda Tahfidz & Literasi Al-Qur’an",
                timezone.make_aware(datetime(2026, 6, 14, 8, 0), tz),
                "Aula SMP Muhammadiyah 9 Ngemplak",
                "Apresiasi capaian hafalan Al-Qur’an siswa bersama orang tua/wali.",
                "Tim ISMUBA",
            ),
        ]
        for nama_kegiatan, waktu, tempat, ket, penyelenggara in agenda_data:
            Agenda.objects.get_or_create(
                nama_kegiatan=nama_kegiatan,
                defaults={
                    "waktu_mulai": waktu,
                    "tempat": tempat,
                    "keterangan": ket,
                    "penyelenggara": penyelenggara,
                },
            )

        tautan_data = [
            (1, "Data Referensi Kemendikdasmen (NPSN 20308513)", "https://referensi.data.kemendikdasmen.go.id/pendidikan/npsn/20308513"),
            (2, "Pimpinan Pusat Muhammadiyah", "https://muhammadiyah.or.id"),
            (3, "PWM Jawa Tengah", "https://jateng.muhammadiyah.or.id"),
        ]
        for urutan, nama, url in tautan_data:
            TautanTerkait.objects.get_or_create(
                url=url,
                defaults={"nama": nama, "urutan": urutan},
            )

        if not PesanMasuk.objects.exists():
            PesanMasuk.objects.create(
                nama="Rina Kusumawardhani",
                email="rina.example@example.com",
                subjek="Pertanyaan jadwal pendaftaran siswa baru",
                pesan="Assalamu’alaikum, saya ingin menanyakan informasi jadwal dan berkas pendaftaran peserta didik baru di SMP Muhammadiyah 9 Ngemplak.",
                sudah_dibaca=False,
            )

        self.stdout.write(self.style.SUCCESS("Seed data SMP Muhammadiyah 9 Ngemplak selesai!"))