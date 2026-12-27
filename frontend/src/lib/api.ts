import type {
  Agenda,
  AuthTokenResponse,
  Berita,
  Layanan,
  PaginatedResponse,
  Pengurus,
  PesanMasuk,
  ProfilOrganisasi,
  TautanTerkait,
} from '../types/api';

const BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

function apiUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${BASE_URL}${normalized}`;
}

export class ApiError extends Error {
  status: number;
  data: Record<string, unknown>;

  constructor(status: number, message: string, data: Record<string, unknown> = {}) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

async function parseJsonSafe(res: Response): Promise<Record<string, unknown>> {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return { detail: text };
  }
}

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers = new Headers(options.headers);
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(apiUrl(path), {
    ...options,
    headers,
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const data = await parseJsonSafe(res);
  if (!res.ok) {
    const detail =
      typeof data.detail === 'string'
        ? data.detail
        : `Permintaan gagal dengan kode status ${res.status}.`;
    throw new ApiError(res.status, detail, data);
  }
  return data as T;
}

export const api = {
  getProfil: () => requestJson<ProfilOrganisasi>('/api/profil/'),
  getPengurus: () => requestJson<Pengurus[]>('/api/pengurus/'),
  getLayanan: () => requestJson<Layanan[]>('/api/layanan/'),
  getLayananDetail: (slug: string) =>
    requestJson<Layanan>(`/api/layanan/${encodeURIComponent(slug)}/`),
  getBerita: (page = 1, search = '') => {
    const params = new URLSearchParams();
    params.set('page', String(page));
    if (search.trim()) params.set('search', search.trim());
    return requestJson<PaginatedResponse<Berita>>(`/api/berita/?${params.toString()}`);
  },
  getBeritaDetail: (slug: string) =>
    requestJson<Berita>(`/api/berita/${encodeURIComponent(slug)}/`),
  getAgenda: (waktu?: 'akan-datang' | 'selesai') => {
    const query = waktu ? `?waktu=${encodeURIComponent(waktu)}` : '';
    return requestJson<Agenda[]>(`/api/agenda/${query}`);
  },
  getTautan: () => requestJson<TautanTerkait[]>('/api/tautan/'),
  kirimPesan: (payload: { nama: string; email: string; subjek: string; pesan: string }) =>
    requestJson<PesanMasuk>('/api/pesan/', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Auth
  login: (username: string, password: string) =>
    requestJson<AuthTokenResponse>('/api/auth/token/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  refreshToken: (refresh: string) =>
    requestJson<{ access: string }>('/api/auth/token/refresh/', {
      method: 'POST',
      body: JSON.stringify({ refresh }),
    }),

  // Staff endpoints
  getKelolaBerita: (token: string) => requestJson<Berita[]>('/api/kelola/berita/', {}, token),
  createBerita: (formData: FormData, token: string) =>
    requestJson<Berita>(
      '/api/kelola/berita/',
      {
        method: 'POST',
        body: formData,
      },
      token
    ),
  updateBerita: (id: number, formData: FormData, token: string) =>
    requestJson<Berita>(
      `/api/kelola/berita/${id}/`,
      {
        method: 'PATCH',
        body: formData,
      },
      token
    ),
  deleteBerita: (id: number, token: string) =>
    requestJson<void>(`/api/kelola/berita/${id}/`, { method: 'DELETE' }, token),
  getKelolaPesan: (token: string) => requestJson<PesanMasuk[]>('/api/kelola/pesan/', {}, token),
  tandaiPesanDibaca: (id: number, sudah_dibaca: boolean, token: string) =>
    requestJson<PesanMasuk>(
      `/api/kelola/pesan/${id}/`,
      {
        method: 'PATCH',
        body: JSON.stringify({ sudah_dibaca }),
      },
      token
    ),
};
