import { Check, Eye, LogOut, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';
import { SafeImage } from '../components/SafeImage';
import { EmptyBlock, ErrorBlock, LoadingBlock } from '../components/StateBlocks';
import { useAuth } from '../context/AuthContext';
import { ApiError, api } from '../lib/api';
import { formatTanggal, formatTanggalWaktuSingkat } from '../lib/format';
import type { Berita, PesanMasuk, StatusBerita } from '../types/api';

type TabKey = 'berita' | 'pesan';
type FieldErrors = Record<string, string[]>;

export function KelolaPage() {
  const { accessToken, user, isAuthenticated, logout, refreshAccess } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<TabKey>('berita');
  const [beritaList, setBeritaList] = useState<Berita[]>([]);
  const [pesanList, setPesanList] = useState<PesanMasuk[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Berita editor state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [judul, setJudul] = useState('');
  const [kategori, setKategori] = useState('Kegiatan Sekolah');
  const [tanggalTerbit, setTanggalTerbit] = useState(new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState<StatusBerita>('terbit');
  const [ringkasan, setRingkasan] = useState('');
  const [isi, setIsi] = useState('');
  const [kreditFoto, setKreditFoto] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [formErrors, setFormErrors] = useState<FieldErrors>({});
  const [formErrorBanner, setFormErrorBanner] = useState<string | null>(null);

  // Inline delete confirm (no window.confirm)
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/masuk', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const callWithAuth = useCallback(
    async <T,>(fn: (token: string) => Promise<T>): Promise<T> => {
      if (!accessToken) {
        navigate('/masuk', { replace: true });
        throw new Error('Sesi tidak tersedia.');
      }
      try {
        return await fn(accessToken);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          const newToken = await refreshAccess();
          if (newToken) {
            return await fn(newToken);
          }
          navigate('/masuk', { replace: true });
        }
        throw err;
      }
    },
    [accessToken, navigate, refreshAccess]
  );

  const loadAll = useCallback(() => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    Promise.all([
      callWithAuth((t) => api.getKelolaBerita(t)),
      callWithAuth((t) => api.getKelolaPesan(t)),
    ])
      .then(([beritaRes, pesanRes]) => {
        setBeritaList(beritaRes);
        setPesanList(pesanRes);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Gagal memuat data dashboard.');
      })
      .finally(() => setLoading(false));
  }, [accessToken, callWithAuth]);

  useEffect(() => {
    if (isAuthenticated) {
      loadAll();
    }
  }, [isAuthenticated, loadAll]);

  const openCreateForm = () => {
    setEditingId(null);
    setJudul('');
    setKategori('Kegiatan Sekolah');
    setTanggalTerbit(new Date().toISOString().slice(0, 10));
    setStatus('draf');
    setRingkasan('');
    setIsi('');
    setKreditFoto('');
    setSelectedFile(null);
    setFormErrors({});
    setFormErrorBanner(null);
    setEditorOpen(true);
  };

  const openEditForm = (item: Berita) => {
    setEditingId(item.id);
    setJudul(item.judul);
    setKategori(item.kategori);
    setTanggalTerbit(item.tanggal_terbit);
    setStatus(item.status);
    setRingkasan(item.ringkasan);
    setIsi(item.isi);
    setKreditFoto(item.kredit_foto || '');
    setSelectedFile(null);
    setFormErrors({});
    setFormErrorBanner(null);
    setEditorOpen(true);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setSelectedFile(file);
  };

  const handleSaveBerita = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormErrors({});
    setFormErrorBanner(null);

    const fd = new FormData();
    fd.append('judul', judul.trim());
    fd.append('kategori', kategori.trim());
    fd.append('tanggal_terbit', tanggalTerbit);
    fd.append('status', status);
    fd.append('ringkasan', ringkasan.trim());
    fd.append('isi', isi.trim());
    fd.append('kredit_foto', kreditFoto.trim());
    if (selectedFile) {
      fd.append('gambar_sampul', selectedFile);
    }

    try {
      if (editingId) {
        await callWithAuth((t) => api.updateBerita(editingId, fd, t));
        setFeedback('Berita berhasil diperbarui.');
      } else {
        await callWithAuth((t) => api.createBerita(fd, t));
        setFeedback('Berita baru berhasil ditambahkan.');
      }
      setEditorOpen(false);
      loadAll();
    } catch (err) {
      if (err instanceof ApiError && err.status === 400) {
        const parsed: FieldErrors = {};
        for (const [key, val] of Object.entries(err.data)) {
          if (Array.isArray(val)) parsed[key] = val.map(String);
        }
        setFormErrors(parsed);
        if (Object.keys(parsed).length === 0) setFormErrorBanner(err.message);
      } else {
        setFormErrorBanner(err instanceof Error ? err.message : 'Gagal menyimpan berita.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBerita = async (id: number) => {
    try {
      await callWithAuth((t) => api.deleteBerita(id, t));
      setConfirmDeleteId(null);
      setFeedback('Berita telah dihapus.');
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus berita.');
    }
  };

  const handleToggleRead = async (item: PesanMasuk) => {
    try {
      const updated = await callWithAuth((t) => api.tandaiPesanDibaca(item.id, !item.sudah_dibaca, t));
      setPesanList((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui status pesan.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/masuk', { replace: true });
  };

  const unreadCount = pesanList.filter((p) => !p.sudah_dibaca).length;

  const renderFieldError = (field: string) => {
    const msgs = formErrors[field];
    if (!msgs || msgs.length === 0) return null;
    return <p className="text-xs text-[#9A3412] mt-1">{msgs[0]}</p>;
  };

  if (!isAuthenticated) return null;

  return (
    <>
      <PageMeta title="Dashboard Pengurus" />

      <section className="border-b border-[#DED8CD] bg-white">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium tracking-wider uppercase text-[#8A6D2F] mb-2">
                Panel Pengelolaan · {user?.nama}
              </p>
              <h1 className="text-3xl font-medium text-[#1C1917]">Dashboard pengurus</h1>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#1C1917] border border-[#DED8CD] bg-[#FBF9F5] hover:border-[#9A3412] hover:text-[#9A3412] transition-colors self-start sm:self-auto whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Keluar
            </button>
          </div>

          {/* Interactive segmented tab controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 mt-8 pt-6 border-t border-[#EBE6DD]">
            <div className="inline-flex items-center gap-1 p-1 bg-[#F4F0E8] border border-[#DED8CD]">
              <button
                type="button"
                onClick={() => setTab('berita')}
                className={`px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap tabular-nums ${
                  tab === 'berita'
                    ? 'bg-white text-[#0B3C78]'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Kelola Berita ({beritaList.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('pesan')}
                className={`px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap tabular-nums ${
                  tab === 'pesan'
                    ? 'bg-white text-[#0B3C78]'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Pesan Masuk ({unreadCount} belum dibaca)
              </button>
            </div>

            {tab === 'berita' && (
              <button
                type="button"
                onClick={openCreateForm}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B3C78] hover:bg-[#082D5B] transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Tambah Berita
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-10">
        {feedback && (
          <div
            role="status"
            className="mb-6 px-4 py-3 border border-[#0B3C78]/30 bg-[#EDF3FA] text-sm text-[#0B3C78] flex items-center justify-between gap-4"
          >
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Tutup pemberitahuan"
              className="text-[#0B3C78] hover:opacity-70"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {loading ? (
          <LoadingBlock label="Memuat data pengelolaan..." />
        ) : error ? (
          <ErrorBlock message={error} onRetry={loadAll} />
        ) : tab === 'berita' ? (
          beritaList.length === 0 ? (
            <EmptyBlock title="Belum ada berita" description="Klik Tambah Berita untuk mulai menulis." />
          ) : (
            <div className="bg-white border border-[#DED8CD] overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="border-b border-[#DED8CD] bg-[#FBF9F5] text-xs font-semibold text-[#57534E]">
                    <th className="py-3.5 px-5">Berita</th>
                    <th className="py-3.5 px-4">Tanggal Terbit</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBE6DD] text-sm">
                  {beritaList.map((item) => (
                    <tr key={item.id} className="hover:bg-[#FBF9F5]/60">
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-4">
                          <div className="w-16 aspect-[4/3] shrink-0 overflow-hidden bg-[#EBE6DD] border border-[#DED8CD]">
                            <SafeImage
                              src={item.gambar_sampul}
                              alt={item.judul}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-[#1C1917] leading-snug line-clamp-2">
                              {item.judul}
                            </p>
                            <p className="text-xs text-[#78716C] mt-0.5">{item.kategori}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-xs text-[#57534E] whitespace-nowrap tabular-nums">
                        {formatTanggal(item.tanggal_terbit)}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap text-xs font-medium">
                        <span
                          className={
                            item.status === 'terbit' ? 'text-[#0B3C78]' : 'text-[#8A6D2F]'
                          }
                        >
                          {item.status === 'terbit' ? 'Terbit' : 'Draf'}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        {confirmDeleteId === item.id ? (
                          <div className="inline-flex items-center gap-2">
                            <span className="text-xs text-[#9A3412]">Hapus?</span>
                            <button
                              type="button"
                              onClick={() => handleDeleteBerita(item.id)}
                              className="px-2.5 py-1 text-xs font-semibold text-white bg-[#9A3412] hover:bg-[#7C2D12]"
                            >
                              Ya
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1 text-xs border border-[#DED8CD] text-[#57534E]"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-2">
                            {item.status === 'terbit' && (
                              <Link
                                to={`/berita/${item.slug}`}
                                target="_blank"
                                aria-label={`Lihat ${item.judul}`}
                                className="p-2 text-[#57534E] hover:text-[#0B3C78] border border-transparent hover:border-[#DED8CD]"
                              >
                                <Eye className="w-4 h-4" />
                              </Link>
                            )}
                            <button
                              type="button"
                              onClick={() => openEditForm(item)}
                              aria-label={`Ubah ${item.judul}`}
                              className="p-2 text-[#57534E] hover:text-[#0B3C78] border border-transparent hover:border-[#DED8CD]"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              aria-label={`Hapus ${item.judul}`}
                              className="p-2 text-[#57534E] hover:text-[#9A3412] border border-transparent hover:border-[#DED8CD]"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : pesanList.length === 0 ? (
          <EmptyBlock title="Belum ada pesan masuk" />
        ) : (
          <div className="space-y-4">
            {pesanList.map((item) => (
              <div
                key={item.id}
                className={`border p-6 transition-colors ${
                  item.sudah_dibaca
                    ? 'bg-white border-[#DED8CD]'
                    : 'bg-[#EDF3FA]/50 border-[#0B3C78]/40'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-3 border-b border-[#EBE6DD]">
                  <div>
                    <p className="text-xs text-[#57534E] mb-1 tabular-nums">
                      <span
                        className={
                          item.sudah_dibaca ? 'text-[#78716C]' : 'font-semibold text-[#0B3C78]'
                        }
                      >
                        {item.sudah_dibaca ? 'Sudah dibaca' : 'Belum dibaca'}
                      </span>
                      {' · '}
                      {formatTanggalWaktuSingkat(item.waktu_kirim)}
                    </p>
                    <h2 className="text-lg font-medium text-[#1C1917]">{item.subjek}</h2>
                    <p className="text-xs text-[#57534E] mt-0.5">
                      {item.nama} ·{' '}
                      <a href={`mailto:${item.email}`} className="underline underline-offset-4">
                        {item.email}
                      </a>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleRead(item)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#DED8CD] bg-white text-[#1C1917] hover:border-[#0B3C78] hover:text-[#0B3C78] whitespace-nowrap self-start shrink-0"
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    {item.sudah_dibaca ? 'Tandai Belum Dibaca' : 'Tandai Sudah Dibaca'}
                  </button>
                </div>
                <p className="text-sm leading-relaxed text-[#1C1917] mt-4 whitespace-pre-line">
                  {item.pesan}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Berita Create / Edit Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="editor-title"
        >
          <div className="bg-white border border-[#DED8CD] w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 md:p-8">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EBE6DD] mb-6">
              <h2 id="editor-title" className="text-2xl font-medium text-[#1C1917]">
                {editingId ? 'Ubah berita' : 'Tambah berita baru'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label="Tutup form"
                className="p-1.5 text-[#57534E] hover:text-[#1C1917]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formErrorBanner && (
              <div className="mb-4 p-3 border border-[#9A3412]/30 bg-[#FEF2F2] text-xs text-[#9A3412]">
                {formErrorBanner}
              </div>
            )}

            <form onSubmit={handleSaveBerita} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Judul berita
                </label>
                <input
                  type="text"
                  required
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  className="w-full h-10 px-3 text-sm bg-[#FBF9F5] border border-[#DED8CD] focus:outline-none focus:border-[#0B3C78]"
                />
                {renderFieldError('judul')}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                    Kategori
                  </label>
                  <input
                    type="text"
                    value={kategori}
                    onChange={(e) => setKategori(e.target.value)}
                    className="w-full h-10 px-3 text-sm bg-[#FBF9F5] border border-[#DED8CD] focus:outline-none focus:border-[#0B3C78]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                    Tanggal terbit
                  </label>
                  <input
                    type="date"
                    required
                    value={tanggalTerbit}
                    onChange={(e) => setTanggalTerbit(e.target.value)}
                    className="w-full h-10 px-3 text-sm bg-[#FBF9F5] border border-[#DED8CD] focus:outline-none focus:border-[#0B3C78]"
                  />
                  {renderFieldError('tanggal_terbit')}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as StatusBerita)}
                    className="w-full h-10 px-3 text-sm bg-[#FBF9F5] border border-[#DED8CD] focus:outline-none focus:border-[#0B3C78]"
                  >
                    <option value="draf">Draf (Disembunyikan)</option>
                    <option value="terbit">Terbit (Publik)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Ringkasan singkat
                </label>
                <textarea
                  rows={2}
                  required
                  value={ringkasan}
                  onChange={(e) => setRingkasan(e.target.value)}
                  className="w-full p-3 text-sm bg-[#FBF9F5] border border-[#DED8CD] focus:outline-none focus:border-[#0B3C78]"
                />
                {renderFieldError('ringkasan')}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Isi berita
                </label>
                <textarea
                  rows={6}
                  required
                  value={isi}
                  onChange={(e) => setIsi(e.target.value)}
                  placeholder="Pisahkan antar paragraf dengan baris kosong..."
                  className="w-full p-3 text-sm bg-[#FBF9F5] border border-[#DED8CD] focus:outline-none focus:border-[#0B3C78]"
                />
                {renderFieldError('isi')}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                    Gambar sampul (JPG/PNG/WebP, maks 4 MB)
                  </label>
                  <label className="flex items-center gap-2 h-10 px-3 text-xs border border-[#DED8CD] bg-[#FBF9F5] cursor-pointer hover:border-[#0B3C78]">
                    <Upload className="w-4 h-4 text-[#57534E] shrink-0" aria-hidden="true" />
                    <span className="truncate text-[#57534E]">
                      {selectedFile ? selectedFile.name : 'Pilih berkas gambar...'}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                  {renderFieldError('gambar_sampul')}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                    Kredit foto (opsional)
                  </label>
                  <input
                    type="text"
                    value={kreditFoto}
                    onChange={(e) => setKreditFoto(e.target.value)}
                    placeholder="Contoh: Dokumentasi SMP Muh 9 Ngemplak"
                    className="w-full h-10 px-3 text-sm bg-[#FBF9F5] border border-[#DED8CD] focus:outline-none focus:border-[#0B3C78]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#EBE6DD]">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="px-4 py-2 text-xs font-semibold border border-[#DED8CD] text-[#57534E] hover:text-[#1C1917]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#0B3C78] hover:bg-[#082D5B] disabled:opacity-60"
                >
                  {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Simpan Berita'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
