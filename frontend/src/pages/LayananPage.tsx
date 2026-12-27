import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';
import { SafeImage } from '../components/SafeImage';
import { EmptyBlock, ErrorBlock, LoadingBlock } from '../components/StateBlocks';
import { api } from '../lib/api';
import type { Layanan } from '../types/api';

export function LayananPage() {
  const [items, setItems] = useState<Layanan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    setError(null);
    api
      .getLayanan()
      .then(setItems)
      .catch((err) => setError(err instanceof Error ? err.message : 'Gagal memuat daftar layanan.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <>
      <PageMeta
        title="Layanan & Program"
        description="Program pembinaan tahfidz, literasi Al-Qur'an, kepanduan, bela diri Tapak Suci, seni, dan ekstrakurikuler SMP Muhammadiyah 9 Ngemplak."
      />

      <section className="border-b border-[#DED8CD] bg-white">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-14 md:py-16">
          <p className="text-xs font-medium tracking-wider uppercase text-[#8A6D2F] mb-3">
            Layanan & Program
          </p>
          <h1 className="text-3xl md:text-5xl font-medium tracking-tight text-[#1C1917] max-w-3xl mb-4">
            Ruang tumbuh akademik, karakter, dan keislaman
          </h1>
          <p className="text-base leading-relaxed text-[#57534E] max-w-2xl">
            Program pembinaan Al-Qur’an, pengembangan bakat seni dan bahasa, kepanduan Hizbul
            Wathan, Tapak Suci, serta kaderisasi pelajar Muhammadiyah.
          </p>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-14 md:py-16">
        {loading ? (
          <LoadingBlock label="Memuat daftar layanan dan program..." />
        ) : error ? (
          <ErrorBlock message={error} onRetry={load} />
        ) : items.length === 0 ? (
          <EmptyBlock title="Belum ada layanan atau program terdaftar" />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {items.map((item, idx) => (
              <Link
                key={item.id}
                to={`/layanan/${item.slug}`}
                className="group flex flex-col bg-white border border-[#DED8CD] hover:border-[#0B3C78] transition-colors"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#EBE6DD] border-b border-[#EBE6DD]">
                  <SafeImage
                    src={item.gambar}
                    alt={item.nama}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <p className="text-xs text-[#57534E] mb-2 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}. {item.kategori}
                  </p>
                  <h2 className="text-xl font-medium text-[#1C1917] leading-snug mb-2 group-hover:text-[#0B3C78] transition-colors">
                    {item.nama}
                  </h2>
                  <p className="text-sm leading-relaxed text-[#57534E] flex-1">{item.ringkasan}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B3C78]">
                    Lihat detail
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
