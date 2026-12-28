# Website SMP Muhammadiyah 9 Ngemplak
Tugas 2 Pemrograman Web berbasis Framework (TIF1336). Bukan website resmi sekolah.

## Anggota dan Kontribusi
| Nama | NIM | Kontribusi |
|---|---|---|
| Ahmad Fatih Alfarisi | L200240158 | Docker, deployment, domain |
| Muhammad Attamar Chadafi | L200240152 | Backend, frontend, data |

## Objek
SMP Muhammadiyah 9 Ngemplak · AUM Pendidikan · Ngemplak, Boyolali · Induk: PCM Ngemplak

## Sumber Data
| Data | Sumber | Tanggal diambil |
|---|---|---|
| Profil, visi, misi | [Instagram @smpmuh9ngemplak](https://www.instagram.com/smpmuh9ngemplak) | 28 Desember 2026 |
| Layanan/ekstrakurikuler | Postingan Instagram @NAMA_AKUN ([tautan](URL_POSTINGAN)) | 28 Desember 2026 |
| Berita dan agenda | Postingan Instagram @NAMA_AKUN ([tautan](URL_POSTINGAN)) | 28 Desember 2026 |
| Foto kegiatan | Instagram @NAMA_AKUN | 28 Desember 2026 |
Izin foto/data: ... (nama pengurus, atau "belum ada")

## Kode yang Dipakai Ulang
Tidak ada

## Arsitektur
```mermaid
flowchart LR
  B[Browser] --> FE["Frontend Vite React<br/>Vercel: ngemplakfatuyattuy.web.id"]
  FE --> API["Django REST API<br/>Vercel"]
  API --> DB[(Supabase PostgreSQL)]
  API --> S[(Supabase Storage)]
```

## Menjalankan dengan Docker
```bash
docker compose up --build
docker compose exec api uv run python manage.py seed_data
docker compose exec api uv run python manage.py createsuperuser
```

## Menjalankan tanpa Docker
```bash
cd backend
uv sync
uv run python manage.py migrate
uv run python manage.py seed_data
uv run python manage.py runserver

cd frontend   # terminal baru, dari root
npm ci
npm run dev
```

## URL Produksi
- Frontend: https://ngemplakfatuyattuy.web.id
- API: https://smp-muhammadiyah-9-yogyakarta.vercel.app/api/
- Dokumentasi API: https://smp-muhammadiyah-9-yogyakarta.vercel.app/api/docs/

## Platform dan Alasan
- Vercel: gratis, mendukung Vite dan Django, deploy otomatis dari GitHub.
- Supabase: PostgreSQL dan penyimpanan gambar dalam satu layanan.

## Domain dan DNS
- Registrar: Exabytes
- Domain: ngemplakfatuyattuy.web.id (berlaku 23/12/2026 - 23/12/2027)
- Nameserver: dns1-parking.masterweb.com, dns2-parking.masterweb.com

| Type | Name | Value |
|---|---|---|
| A | @ | 216.198.79.1 |
| CNAME | www | ngemplakfatuyattuy.web.id |

## Environment Variable
`backend/.env.example` dan `frontend/.env.example`.

| Variabel | Keterangan |
|---|---|
| SECRET_KEY | Kunci rahasia Django |
| DEBUG | False di produksi |
| ALLOWED_HOSTS | Domain API yang diizinkan |
| CSRF_TRUSTED_ORIGINS | Domain API dengan https:// |
| CORS_ALLOWED_ORIGINS | Domain frontend yang diizinkan |
| DATABASE_URL | Koneksi PostgreSQL Supabase (kosong = SQLite) |
| S3_ACCESS_KEY_ID | Access key Supabase Storage |
| S3_SECRET_ACCESS_KEY | Secret key Supabase Storage |
| S3_ENDPOINT_URL | Endpoint S3 Supabase |
| S3_REGION_NAME | Region bucket |
| S3_BUCKET_NAME | Nama bucket (media) |
| SUPABASE_PROJECT_REF | ID project untuk URL gambar |
| VITE_API_URL | URL backend (dipakai frontend) |

## Penyimpanan Token
Token JWT disimpan di `localStorage`. Risikonya bisa dicuri lewat serangan XSS.
Access token berlaku 2 jam dan diperbarui dengan refresh token (7 hari).
Jika refresh token kedaluwarsa, pengguna harus login ulang.

## Akun Demo
Dikirim Melalui Classroom.