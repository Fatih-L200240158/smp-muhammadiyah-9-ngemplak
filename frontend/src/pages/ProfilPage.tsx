import { useEffect, useState } from 'react';
import { PageMeta } from '../components/PageMeta';
import { SafeImage } from '../components/SafeImage';
import { ErrorBlock, LoadingBlock } from '../components/StateBlocks';
import { api } from '../lib/api';
import type { Pengurus, ProfilOrganisasi } from '../types/api';

export function ProfilPage() {
  const [profil, setProfil] = useState<ProfilOrganisasi | null>(null);
  const [pengurus, setPengurus] = useState<Pengurus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    setError(null);
    Promise.all([api.getProfil(), api.getPengurus()])
      .then(([p, pg]) => {
        setProfil(p);
        setPengurus(pg);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Gagal memuat profil.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <>
        <PageMeta title="Profil" />
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-20">
          <LoadingBlock label="Memuat profil dan struktur pimpinan..." />
        </div>
      </>
    );
  }

  if (error || !profil) {
    return (
      <>
        <PageMeta title="Profil" />
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-20">
          <ErrorBlock message={error || 'Profil tidak tersedia.'} onRetry={load} />
        </div>
      </>
    );
  }

  return (
    <>
      <PageMeta
        title="Profil"
        description={`Sejarah, visi, misi, dan susunan pimpinan ${profil.nama}`}
      />

      {/* Page Header */}
      <section className="border-b border-[#DED8CD] bg-white">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-14 md:py-16">
          <p className="text-xs font-medium tracking-wider uppercase text-[#8A6D2F] mb-3">
            Profil Institusi · {profil.jenis}
          </p>
          <h1 className="text-3xl md:text-5xl font-medium tracking-tight text-[#1C1917] max-w-3xl mb-5">
            {profil.nama}
          </h1>
          <p className="text-base md:text-lg leading-relaxed text-[#57534E] max-w-2xl">
            {profil.tentang}
          </p>
        </div>
      </section>

      {/* Main Editorial Content — History & Facts */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-14 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="text-2xl md:text-3xl font-medium text-[#1C1917]">Sejarah singkat</h2>
            <div className="space-y-5 text-[15px] leading-[1.8] text-[#1C1917]/90 max-w-prose">
              {profil.sejarah.split('\n\n').map((para, idx) => (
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
          </div>

          <aside className="lg:col-span-5 border border-[#DED8CD] bg-white p-6 md:p-8">
            <h3 className="text-lg font-medium text-[#1C1917] pb-4 border-b border-[#EBE6DD] mb-4">
              Identitas satuan pendidikan
            </h3>
            <dl className="divide-y divide-[#EBE6DD] text-sm">
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#57534E]">Nama resmi</dt>
                <dd className="text-right font-medium text-[#1C1917]">{profil.nama}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#57534E]">Nama akrab</dt>
                <dd className="text-right font-medium text-[#1C1917]">{profil.julukan}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#57534E]">NPSN</dt>
                <dd className="text-right font-medium text-[#1C1917] tabular-nums">{profil.npsn}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#57534E]">Akreditasi</dt>
                <dd className="text-right font-medium text-[#0B3C78]">{profil.akreditasi}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#57534E]">Naungan</dt>
                <dd className="text-right font-medium text-[#1C1917]">{profil.organisasi_induk}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#57534E]">Referensi resmi</dt>
                <dd className="text-right">
                  <a
                    href={profil.website_resmi}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#0B3C78] underline underline-offset-4"
                  >
                    Kemendikdasmen
                  </a>
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      {/* Visi & Misi */}
      <section className="border-t border-b border-[#DED8CD] bg-[#F4F0E8]/60">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 md:py-20">
          <div className="max-w-3xl mb-12 pb-10 border-b border-[#DED8CD]">
            <p className="text-xs font-medium tracking-wider uppercase text-[#8A6D2F] mb-3">
              Visi Sekolah
            </p>
            <blockquote className="font-display italic text-2xl md:text-4xl text-[#0B3C78] leading-snug">
              “{profil.visi}”
            </blockquote>
          </div>

          <div>
            <p className="text-xs font-medium tracking-wider uppercase text-[#8A6D2F] mb-6">
              Misi Sekolah
            </p>
            <ol className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
              {profil.misi.map((item, idx) => (
                <li key={idx} className="flex gap-4 items-baseline border-b border-[#DED8CD]/70 pb-5">
                  <span className="font-display text-xl font-medium text-[#8A6D2F] tabular-nums shrink-0">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <span className="text-[15px] leading-relaxed text-[#1C1917]">{item}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Leadership Cards */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 pt-16 md:pt-20">
        <div className="pb-6 border-b border-[#DED8CD] mb-10">
          <p className="text-xs font-medium tracking-wider uppercase text-[#8A6D2F] mb-2">
            Struktur Pimpinan
          </p>
          <h2 className="text-2xl md:text-3xl font-medium text-[#1C1917]">
            Pengurus & pimpinan sekolah
          </h2>
          <p className="text-sm text-[#57534E] mt-2 max-w-2xl">
            Nama kepala sekolah diambil dari situs resmi sekolah. Slot jabatan struktural lainnya
            sengaja tidak dikarang dan siap dilengkapi setelah konfirmasi langsung dengan pengurus.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {pengurus.map((item) => {
            const initials = item.nama
              .split(' ')
              .slice(0, 2)
              .map((w) => w[0])
              .join('')
              .toUpperCase();

            return (
              <div
                key={item.id}
                className="bg-white border border-[#DED8CD] flex flex-col overflow-hidden"
              >
                {item.foto ? (
                  <div className="aspect-[4/3] bg-[#EBE6DD] overflow-hidden">
                    <SafeImage
                      src={item.foto}
                      alt={item.nama}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                ) : (
                  <div className="aspect-[4/3] bg-[#EDF3FA] flex items-center justify-center border-b border-[#EBE6DD]">
                    <span className="font-display text-3xl text-[#0B3C78]">{initials}</span>
                  </div>
                )}
                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-xs text-[#8A6D2F] mb-1 tabular-nums">{item.periode}</p>
                  <h3 className="text-base font-semibold text-[#1C1917] leading-snug mb-1">
                    {item.nama}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#57534E]">{item.jabatan}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
