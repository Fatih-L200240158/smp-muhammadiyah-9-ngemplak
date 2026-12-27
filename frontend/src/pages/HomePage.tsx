import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';
import { SafeImage } from '../components/SafeImage';
import { EmptyBlock, ErrorBlock, LoadingBlock } from '../components/StateBlocks';
import { api } from '../lib/api';
import { formatJam, formatTanggal, getDayNum, getMonthShort, getYearNum } from '../lib/format';
import type { Agenda, Berita, Layanan, ProfilOrganisasi } from '../types/api';

interface HomeData {
  profil: ProfilOrganisasi;
  layanan: Layanan[];
  berita: Berita[];
  agenda: Agenda[];
}

export function HomePage() {
  const [data, setData] = useState<HomeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = () => {
    setLoading(true);
    setError(null);
    Promise.all([
      api.getProfil(),
      api.getLayanan(),
      api.getBerita(1),
      api.getAgenda('akan-datang'),
    ])
      .then(([profil, layanan, beritaRes, agenda]) => {
        setData({
          profil,
          layanan: layanan.slice(0, 3),
          berita: beritaRes.results.slice(0, 3),
          agenda: agenda.slice(0, 3),
        });
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Gagal menghubungi server API.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <>
        <PageMeta title="Beranda" />
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-20">
          <LoadingBlock label="Memuat profil SMP Muhammadiyah 9 Ngemplak..." />
        </div>
      </>
    );
  }

  if (error || !data) {
    return (
      <>
        <PageMeta title="Beranda" />
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-20">
          <ErrorBlock
            message={error || 'Data beranda tidak tersedia.'}
            onRetry={loadData}
          />
        </div>
      </>
    );
  }

  const { profil, layanan, berita, agenda } = data;
  const leadNews = berita[0];
  const secondaryNews = berita.slice(1, 3);

  return (
    <>
      <PageMeta
        title="Beranda"
        description={`${profil.nama} (${profil.julukan}) — ${profil.tagline}`}
      />

      {/* Editorial Hero Split */}
      <section className="border-b border-[#DED8CD]">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-12 md:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium tracking-wider uppercase text-[#8A6D2F] mb-4">
                Sawahan, Ngemplak, Boyolali · Sejak 1986
              </p>
              <h1 className="text-4xl md:text-5xl font-medium tracking-tight leading-[1.12] text-[#1C1917] mb-5">
                {profil.nama}
              </h1>
              <p className="font-display italic text-lg md:text-xl text-[#0B3C78] leading-snug mb-5">
                “{profil.tagline}”
              </p>
              <p className="text-[15px] leading-relaxed text-[#57534E] max-w-xl mb-8">
                Lembaga pendidikan menengah pertama Terakreditasi A yang memadukan keunggulan IMTAQ
                dan IPTEK di bawah naungan {profil.organisasi_induk}.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/profil"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B3C78] hover:bg-[#082D5B] transition-colors whitespace-nowrap"
                >
                  Mengenal Sekolah
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/kontak"
                  className="inline-flex items-center px-5 py-2.5 text-sm font-medium text-[#1C1917] border border-[#DED8CD] bg-white hover:border-[#0B3C78] hover:text-[#0B3C78] transition-colors whitespace-nowrap"
                >
                  Hubungi Sekolah
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="w-full overflow-hidden border border-[#DED8CD] bg-[#EBE6DD]">
                <SafeImage
                  src={profil.gambar_utama}
                  alt="Lingkungan halaman dan bangunan SMP Muhammadiyah 9 Ngemplak"
                  className="w-full h-[300px] sm:h-[380px] lg:h-full object-cover"
                  fallbackLabel="Kampus SMP Muhammadiyah 9 Ngemplak"
                />
              </div>
            </div>
          </div>

          {/* Operational Utility Strip */}
          <div className="mt-10 pt-5 border-t border-[#DED8CD] flex flex-wrap items-center justify-between gap-x-8 gap-y-2 text-xs text-[#57534E] tabular-nums">
            <span>
              NPSN <strong className="font-semibold text-[#1C1917]">{profil.npsn}</strong> · Akreditasi{' '}
              <strong className="font-semibold text-[#1C1917]">{profil.akreditasi}</strong>
            </span>
            <span>Jam layanan: {profil.jam_layanan}</span>
            <span>Desa Sawahan, Kec. Ngemplak, Kab. Boyolali</span>
          </div>
        </div>
      </section>

      {/* Three Key Figures Strip */}
      <section className="border-b border-[#DED8CD] bg-white">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            {profil.angka_penting.map((stat, idx) => (
              <div
                key={stat.label}
                className={idx > 0 ? 'md:border-l md:border-[#EBE6DD] md:pl-10' : ''}
              >
                <p className="font-display text-4xl md:text-5xl font-medium text-[#0B3C78] tabular-nums">
                  {stat.nilai}
                </p>
                <p className="text-sm font-semibold text-[#1C1917] mt-2">{stat.label}</p>
                {stat.keterangan && (
                  <p className="text-xs leading-relaxed text-[#57534E] mt-1">{stat.keterangan}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3 Featured Services / Programs */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 md:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#DED8CD] mb-10">
          <div>
            <p className="text-xs font-medium tracking-wider uppercase text-[#8A6D2F] mb-2">
              Program & Layanan
            </p>
            <h2 className="text-2xl md:text-3xl font-medium text-[#1C1917]">
              Pendidikan berkarakter untuk setiap anak
            </h2>
          </div>
          <Link
            to="/layanan"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0B3C78] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Semua layanan
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {layanan.map((item, idx) => (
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
                <p className="text-xs text-[#57534E] mb-2">
                  0{idx + 1}. {item.kategori}
                </p>
                <h3 className="text-xl font-medium text-[#1C1917] leading-snug mb-2 group-hover:text-[#0B3C78] transition-colors">
                  {item.nama}
                </h3>
                <p className="text-sm leading-relaxed text-[#57534E] flex-1">{item.ringkasan}</p>
                <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#0B3C78]">
                  Pelajari program
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3 Latest News — Editorial Asymmetric Hierarchy */}
      <section className="border-t border-b border-[#DED8CD] bg-[#F4F0E8]/60">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 md:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#DED8CD] mb-10">
            <div>
              <p className="text-xs font-medium tracking-wider uppercase text-[#8A6D2F] mb-2">
                Warta Sekolah
              </p>
              <h2 className="text-2xl md:text-3xl font-medium text-[#1C1917]">Berita terbaru</h2>
            </div>
            <Link
              to="/berita"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0B3C78] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Arsip berita
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {berita.length === 0 ? (
            <EmptyBlock title="Belum ada berita terbit" />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
              {leadNews && (
                <Link
                  to={`/berita/${leadNews.slug}`}
                  className="lg:col-span-7 group flex flex-col bg-white border border-[#DED8CD] hover:border-[#0B3C78] transition-colors"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-[#EBE6DD]">
                    <SafeImage
                      src={leadNews.gambar_sampul}
                      alt={leadNews.judul}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-6 md:p-8 flex flex-col flex-1">
                    <p className="text-xs text-[#57534E] mb-2.5 tabular-nums">
                      {leadNews.kategori} · {formatTanggal(leadNews.tanggal_terbit)}
                    </p>
                    <h3 className="text-2xl md:text-3xl font-medium leading-tight text-[#1C1917] group-hover:text-[#0B3C78] transition-colors mb-3">
                      {leadNews.judul}
                    </h3>
                    <p className="text-sm md:text-[15px] leading-relaxed text-[#57534E]">
                      {leadNews.ringkasan}
                    </p>
                  </div>
                </Link>
              )}

              <div className="lg:col-span-5 flex flex-col divide-y divide-[#DED8CD]">
                {secondaryNews.map((item) => (
                  <Link
                    key={item.id}
                    to={`/berita/${item.slug}`}
                    className="group py-6 first:pt-0 last:pb-0 flex gap-5 items-start"
                  >
                    <div className="w-28 sm:w-32 aspect-[4/3] shrink-0 overflow-hidden bg-[#EBE6DD] border border-[#DED8CD]">
                      <SafeImage
                        src={item.gambar_sampul}
                        alt={item.judul}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-[#57534E] mb-1.5 tabular-nums">
                        {item.kategori} · {formatTanggal(item.tanggal_terbit)}
                      </p>
                      <h3 className="text-lg font-medium leading-snug text-[#1C1917] group-hover:text-[#0B3C78] transition-colors mb-1.5">
                        {item.judul}
                      </h3>
                      <p className="text-xs leading-relaxed text-[#57534E] line-clamp-2">
                        {item.ringkasan}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3 Upcoming Agenda */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 pt-16 md:pt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#DED8CD] mb-6">
          <div>
            <p className="text-xs font-medium tracking-wider uppercase text-[#8A6D2F] mb-2">
              Kalender Kegiatan
            </p>
            <h2 className="text-2xl md:text-3xl font-medium text-[#1C1917]">Agenda mendatang</h2>
          </div>
          <Link
            to="/agenda"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0B3C78] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Lihat semua agenda
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {agenda.length === 0 ? (
          <EmptyBlock
            title="Belum ada agenda mendatang"
            description="Agenda kegiatan yang telah terlaksana tetap dapat dilihat di halaman Agenda."
          />
        ) : (
          <div className="divide-y divide-[#DED8CD]">
            {agenda.map((item) => (
              <div
                key={item.id}
                className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start"
              >
                <div className="md:col-span-2 flex md:flex-col items-baseline gap-2 md:gap-0 tabular-nums">
                  <span className="font-display text-3xl font-medium text-[#0B3C78] leading-none">
                    {getDayNum(item.waktu_mulai)}
                  </span>
                  <span className="text-xs font-medium uppercase tracking-wider text-[#57534E] md:mt-1">
                    {getMonthShort(item.waktu_mulai)} {getYearNum(item.waktu_mulai)}
                  </span>
                </div>
                <div className="md:col-span-7">
                  <h3 className="text-lg font-medium text-[#1C1917] leading-snug mb-1">
                    {item.nama_kegiatan}
                  </h3>
                  <p className="text-sm text-[#57534E] leading-relaxed">{item.keterangan}</p>
                </div>
                <div className="md:col-span-3 md:text-right text-xs text-[#57534E] space-y-1 tabular-nums">
                  <p className="font-medium text-[#1C1917]">{formatJam(item.waktu_mulai)}</p>
                  <p>{item.tempat}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
