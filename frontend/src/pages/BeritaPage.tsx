import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';
import { SafeImage } from '../components/SafeImage';
import { EmptyBlock, ErrorBlock, LoadingBlock } from '../components/StateBlocks';
import { api } from '../lib/api';
import { formatTanggal } from '../lib/format';
import type { Berita, PaginatedResponse } from '../types/api';

export function BeritaPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Number(searchParams.get('page') || 1) || 1);
  const query = searchParams.get('q') || '';

  const [inputValue, setInputValue] = useState(query);
  const [data, setData] = useState<PaginatedResponse<Berita> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setInputValue(query);
  }, [query]);

  const load = () => {
    setLoading(true);
    setError(null);
    api
      .getBerita(page, query)
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Gagal memuat berita.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, query]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams();
    const trimmed = inputValue.trim();
    if (trimmed) next.set('q', trimmed);
    next.set('page', '1');
    setSearchParams(next);
  };

  const clearSearch = () => {
    setInputValue('');
    setSearchParams({});
  };

  const goToPage = (target: number) => {
    const next = new URLSearchParams();
    if (query) next.set('q', query);
    next.set('page', String(target));
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <PageMeta
        title="Berita"
        description="Kabar terbaru, kegiatan kesiswaan, prestasi, dan pengumuman resmi SMP Muhammadiyah 9 Ngemplak."
      />

      <section className="border-b border-[#DED8CD] bg-white">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-14 md:py-16">
          <p className="text-xs font-medium tracking-wider uppercase text-[#8A6D2F] mb-3">
            Warta Sekolah
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-3xl md:text-5xl font-medium tracking-tight text-[#1C1917] mb-3">
                Berita & arsip kegiatan
              </h1>
              <p className="text-base text-[#57534E] max-w-xl">
                Publikasi kegiatan akademik, pembinaan tahfidz, prestasi peserta didik, dan
                pengumuman SMP Muhammadiyah 9 Ngemplak.
              </p>
            </div>

            <form
              onSubmit={handleSearch}
              className="flex items-stretch w-full md:w-[360px] shrink-0"
              role="search"
            >
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Cari judul atau isi berita..."
                  aria-label="Cari berita"
                  className="w-full h-11 pl-9 pr-8 text-sm bg-[#FBF9F5] border border-[#DED8CD] border-r-0 text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#0B3C78]"
                />
                {inputValue && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    aria-label="Bersihkan pencarian"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#1C1917]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="px-4 h-11 text-xs font-semibold text-white bg-[#0B3C78] hover:bg-[#082D5B] transition-colors whitespace-nowrap shrink-0"
              >
                Cari
              </button>
            </form>
          </div>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-12 md:py-16">
        {query && !loading && data && (
          <div className="flex items-center justify-between gap-4 pb-6 mb-8 border-b border-[#EBE6DD] text-sm text-[#57534E]">
            <span>
              Menampilkan <strong className="text-[#1C1917] tabular-nums">{data.count}</strong> hasil
              untuk “<span className="text-[#1C1917]">{query}</span>”
            </span>
            <button
              type="button"
              onClick={clearSearch}
              className="text-xs font-semibold text-[#0B3C78] hover:underline underline-offset-4 whitespace-nowrap"
            >
              Tampilkan semua
            </button>
          </div>
        )}

        {loading ? (
          <LoadingBlock label="Memuat berita..." />
        ) : error ? (
          <ErrorBlock message={error} onRetry={load} />
        ) : !data || data.results.length === 0 ? (
          <EmptyBlock
            title={query ? 'Tidak ada berita yang cocok' : 'Belum ada berita terbit'}
            description={
              query
                ? 'Coba gunakan kata kunci pencarian lain.'
                : 'Berita yang diterbitkan pengurus akan muncul di halaman ini.'
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {data.results.map((item) => (
                <Link
                  key={item.id}
                  to={`/berita/${item.slug}`}
                  className="group flex flex-col bg-white border border-[#DED8CD] hover:border-[#0B3C78] transition-colors"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#EBE6DD] border-b border-[#EBE6DD]">
                    <SafeImage
                      src={item.gambar_sampul}
                      alt={item.judul}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <p className="text-xs text-[#57534E] mb-2 tabular-nums">
                      {item.kategori} · {formatTanggal(item.tanggal_terbit)}
                    </p>
                    <h2 className="text-xl font-medium leading-snug text-[#1C1917] group-hover:text-[#0B3C78] transition-colors mb-2.5">
                      {item.judul}
                    </h2>
                    <p className="text-sm leading-relaxed text-[#57534E] flex-1 line-clamp-3">
                      {item.ringkasan}
                    </p>
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {data.total_pages > 1 && (
              <nav
                aria-label="Navigasi halaman berita"
                className="mt-14 pt-6 border-t border-[#DED8CD] flex items-center justify-between gap-4"
              >
                <p className="text-xs text-[#57534E] tabular-nums">
                  Halaman {data.page} dari {data.total_pages} · Total {data.count} berita
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!data.previous}
                    onClick={() => data.previous && goToPage(data.previous)}
                    className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-medium border border-[#DED8CD] bg-white text-[#1C1917] disabled:opacity-40 disabled:cursor-not-allowed hover:border-[#0B3C78]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Sebelumnya
                  </button>
                  <button
                    type="button"
                    disabled={!data.next}
                    onClick={() => data.next && goToPage(data.next)}
                    className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-medium border border-[#DED8CD] bg-white text-[#1C1917] disabled:opacity-40 disabled:cursor-not-allowed hover:border-[#0B3C78]"
                  >
                    Berikutnya
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </nav>
            )}
          </>
        )}
      </section>
    </>
  );
}
