export interface AngkaPenting {
  label: string;
  nilai: string;
  keterangan?: string;
}

export interface ProfilOrganisasi {
  nama: string;
  nama_singkat: string;
  julukan: string;
  jenis: string;
  organisasi_induk: string;
  npsn: string;
  akreditasi: string;
  tagline: string;
  tentang: string;
  sejarah: string;
  visi: string;
  misi: string[];
  alamat: string;
  telepon: string;
  telepon_seluler?: string;
  email: string;
  website_resmi: string;
  jam_layanan: string;
  gambar_utama: string;
  angka_penting: AngkaPenting[];
}

export interface Pengurus {
  id: number;
  nama: string;
  jabatan: string;
  periode: string;
  foto: string | null;
  urutan: number;
  catatan_sumber?: string;
}

export interface Layanan {
  id: number;
  nama: string;
  slug: string;
  kategori: string;
  ringkasan: string;
  deskripsi: string;
  gambar: string | null;
  urutan: number;
}

export type StatusBerita = 'draf' | 'terbit';

export interface Berita {
  id: number;
  judul: string;
  slug: string;
  kategori: string;
  ringkasan: string;
  isi: string;
  gambar_sampul: string | null;
  tanggal_terbit: string;
  status: StatusBerita;
  penulis: string;
  kredit_foto?: string;
  created_at: string;
  updated_at: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: number | null;
  previous: number | null;
  page: number;
  page_size: number;
  total_pages: number;
  results: T[];
}

export interface Agenda {
  id: number;
  nama_kegiatan: string;
  waktu_mulai: string;
  waktu_selesai?: string;
  tempat: string;
  keterangan: string;
  penyelenggara?: string;
}

export interface PesanMasuk {
  id: number;
  nama: string;
  email: string;
  subjek: string;
  pesan: string;
  waktu_kirim: string;
  sudah_dibaca: boolean;
}

export interface TautanTerkait {
  id: number;
  nama: string;
  url: string;
  urutan: number;
}

export interface AuthTokenResponse {
  access: string;
  refresh: string;
  user: {
    id: number;
    username: string;
    nama: string;
    email: string;
    is_staff: boolean;
  };
}
