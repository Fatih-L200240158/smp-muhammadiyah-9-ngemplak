import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';
import { SafeImage } from '../components/SafeImage';
import { ErrorBlock, LoadingBlock } from '../components/StateBlocks';
import { ApiError, api } from '../lib/api';
import { formatTanggal } from '../lib/format';
import type { Berita } from '../types/api';
import { NotFoundPage } from './NotFoundPage';

export function BeritaDetailPage() {
  const { slug = '' } = useParams();
  const [article, setArticle] = useState<Berita | null>(null);
  const [related, setRelated] = useState<Berita[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    setError(null);

    Promise.all([api.getBeritaDetail(slug), api.getBerita(1)])
      .then(([detail, list]) => {
        if (!active) return;
        setArticle(detail);
        setRelated(list.results.filter((b) => b.slug !== slug).slice(0, 3));
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 404) {
          setNotFound(true);
        } else {
          setError(err instanceof Error ? err.message : 'Gagal memuat artikel.');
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
      <div className="max-w-[820px] mx-auto px-5 md:px-8 py-20">
        <LoadingBlock label="Memuat berita..." />
      </div>
    );
  }

  if (notFound) {
    return <NotFoundPage />;
  }

  if (error || !article) {
    return (
      <div className="max-w-[820px] mx-auto px-5 md:px-8 py-20">
        <ErrorBlock message={error || 'Berita tidak tersedia.'} />
      </div>
    );
  }

  return (
    <>
      <PageMeta title={article.judul} description={article.ringkasan} />

      <article className="max-w-[820px] mx-auto px-5 md:px-8 py-12 md:py-16">
        <Link
          to="/berita"
          className="inline-flex items-center gap-1.5 text-sm text-[#57534E] hover:text-[#0B3C78] mb-8"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Kembali ke arsip berita
        </Link>

        <header className="mb-8">
          <p className="text-xs text-[#57534E] mb-3 tabular-nums">
            {article.kategori} · {formatTanggal(article.tanggal_terbit)} · {article.penulis}
          </p>
          <h1 className="text-3xl md:text-5xl font-medium tracking-tight leading-[1.14] text-[#1C1917] mb-4">
            {article.judul}
          </h1>
          <p className="text-base md:text-lg text-[#57534E] leading-relaxed">{article.ringkasan}</p>
        </header>

        <figure className="mb-10">
          <div className="aspect-[16/10] overflow-hidden border border-[#DED8CD] bg-[#EBE6DD]">
            <SafeImage
              src={article.gambar_sampul}
              alt={article.judul}
              className="w-full h-full object-cover"
            />
          </div>
          {article.kredit_foto && (
            <figcaption className="text-xs text-[#78716C] mt-2 italic">
              {article.kredit_foto}
            </figcaption>
          )}
        </figure>

        <div className="max-w-prose space-y-5 text-[16px] leading-[1.82] text-[#1C1917]/90">
          {article.isi.split('\n\n').map((para, idx) => (
            <p
              key={idx}
              className={
                idx === 0
                  ? 'first-letter:float-left first-letter:font-display first-letter:text-5xl first-letter:leading-none first-letter:pr-3 first-letter:pt-1 first-letter:text-[#0B3C78]'
                  : ''
              }
            >
              {para}
            </p>
          ))}
        </div>

        {related.length > 0 && (
          <section className="mt-16 pt-10 border-t border-[#DED8CD]">
            <h2 className="text-xl font-medium text-[#1C1917] mb-6">Berita lainnya</h2>
            <div className="divide-y divide-[#DED8CD]">
              {related.map((item) => (
                <Link
                  key={item.id}
                  to={`/berita/${item.slug}`}
                  className="group py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2"
                >
                  <h3 className="text-base font-medium text-[#1C1917] group-hover:text-[#0B3C78] transition-colors">
                    {item.judul}
                  </h3>
                  <span className="text-xs text-[#78716C] shrink-0 tabular-nums">
                    {formatTanggal(item.tanggal_terbit)}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  );
}
