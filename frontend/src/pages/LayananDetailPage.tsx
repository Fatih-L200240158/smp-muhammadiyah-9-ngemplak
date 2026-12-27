import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';
import { SafeImage } from '../components/SafeImage';
import { ErrorBlock, LoadingBlock } from '../components/StateBlocks';
import { ApiError, api } from '../lib/api';
import type { Layanan } from '../types/api';
import { NotFoundPage } from './NotFoundPage';

export function LayananDetailPage() {
  const { slug = '' } = useParams();
  const [item, setItem] = useState<Layanan | null>(null);
  const [lainnya, setLainnya] = useState<Layanan[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    setError(null);

    Promise.all([api.getLayananDetail(slug), api.getLayanan()])
      .then(([detail, all]) => {
        if (!active) return;
        setItem(detail);
        setLainnya(all.filter((x) => x.slug !== slug).slice(0, 3));
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 404) {
          setNotFound(true);
        } else {
          setError(err instanceof Error ? err.message : 'Gagal memuat detail layanan.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-[1000px] mx-auto px-5 md:px-8 py-20">
        <LoadingBlock label="Memuat rincian program..." />
      </div>
    );
  }

  if (notFound) {
    return <NotFoundPage />;
  }

  if (error || !item) {
    return (
      <div className="max-w-[1000px] mx-auto px-5 md:px-8 py-20">
        <ErrorBlock message={error || 'Program tidak tersedia.'} />
      </div>
    );
  }

  return (
    <>
      <PageMeta title={item.nama} description={item.ringkasan} />

      <article className="max-w-[1000px] mx-auto px-5 md:px-8 py-12 md:py-16">
        <Link
          to="/layanan"
          className="inline-flex items-center gap-1.5 text-sm text-[#57534E] hover:text-[#0B3C78] mb-8"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Kembali ke semua layanan
        </Link>

        <header className="mb-8">
          <p className="text-xs font-medium tracking-wider uppercase text-[#8A6D2F] mb-3">
            {item.kategori}
          </p>
          <h1 className="text-3xl md:text-5xl font-medium tracking-tight text-[#1C1917] leading-tight mb-4">
            {item.nama}
          </h1>
          <p className="text-base md:text-lg text-[#57534E] leading-relaxed max-w-2xl">
            {item.ringkasan}
          </p>
        </header>

        <div className="aspect-[16/9] overflow-hidden border border-[#DED8CD] bg-[#EBE6DD] mb-10">
          <SafeImage src={item.gambar} alt={item.nama} className="w-full h-full object-cover" />
        </div>

        <div className="max-w-prose space-y-5 text-[15px] md:text-base leading-[1.8] text-[#1C1917]/90">
          {item.deskripsi.split('\n\n').map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        {lainnya.length > 0 && (
          <section className="mt-16 pt-10 border-t border-[#DED8CD]">
            <h2 className="text-xl font-medium text-[#1C1917] mb-6">Program & layanan lainnya</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {lainnya.map((other) => (
                <Link
                  key={other.id}
                  to={`/layanan/${other.slug}`}
                  className="group bg-white border border-[#DED8CD] hover:border-[#0B3C78] p-5 transition-colors"
                >
                  <p className="text-xs text-[#57534E] mb-1">{other.kategori}</p>
                  <h3 className="text-base font-medium text-[#1C1917] group-hover:text-[#0B3C78] leading-snug">
                    {other.nama}
                  </h3>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  );
}
