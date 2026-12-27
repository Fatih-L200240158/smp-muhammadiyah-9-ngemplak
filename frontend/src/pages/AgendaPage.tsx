import { useEffect, useState } from 'react';
import { PageMeta } from '../components/PageMeta';
import { EmptyBlock, ErrorBlock, LoadingBlock } from '../components/StateBlocks';
import { api } from '../lib/api';
import { formatJam, formatTanggalHari, getDayNum, getMonthShort, getYearNum } from '../lib/format';
import type { Agenda } from '../types/api';

function AgendaRow({ item, past = false }: { item: Agenda; past?: boolean }) {
  return (
    <div className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start">
      <div className="md:col-span-2 flex md:flex-col items-baseline gap-2 md:gap-0 tabular-nums">
        <span
          className={`font-display text-3xl font-medium leading-none ${
            past ? 'text-[#78716C]' : 'text-[#0B3C78]'
          }`}
        >
          {getDayNum(item.waktu_mulai)}
        </span>
        <span className="text-xs font-medium uppercase tracking-wider text-[#57534E] md:mt-1">
          {getMonthShort(item.waktu_mulai)} {getYearNum(item.waktu_mulai)}
        </span>
      </div>
      <div className="md:col-span-7">
        <h3 className="text-lg font-medium text-[#1C1917] leading-snug mb-1.5">
          {item.nama_kegiatan}
        </h3>
        <p className="text-sm leading-relaxed text-[#57534E]">{item.keterangan}</p>
        {item.penyelenggara && (
          <p className="text-xs text-[#78716C] mt-2">Penyelenggara: {item.penyelenggara}</p>
        )}
      </div>
      <div className="md:col-span-3 md:text-right text-xs text-[#57534E] space-y-1 tabular-nums">
        <p className="font-medium text-[#1C1917]">{formatTanggalHari(item.waktu_mulai)}</p>
        <p>{formatJam(item.waktu_mulai)}</p>
        <p>{item.tempat}</p>
      </div>
    </div>
  );
}

export function AgendaPage() {
  const [akanDatang, setAkanDatang] = useState<Agenda[]>([]);
  const [selesai, setSelesai] = useState<Agenda[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    setError(null);
    Promise.all([api.getAgenda('akan-datang'), api.getAgenda('selesai')])
      .then(([upcoming, past]) => {
        setAkanDatang(upcoming);
        setSelesai(past);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Gagal memuat agenda.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <>
      <PageMeta
        title="Agenda"
        description="Jadwal kegiatan mendatang dan arsip agenda yang telah terlaksana di SMP Muhammadiyah 9 Ngemplak."
      />

      <section className="border-b border-[#DED8CD] bg-white">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-14 md:py-16">
          <p className="text-xs font-medium tracking-wider uppercase text-[#8A6D2F] mb-3">
            Kalender Sekolah
          </p>
          <h1 className="text-3xl md:text-5xl font-medium tracking-tight text-[#1C1917] mb-3">
            Agenda kegiatan
          </h1>
          <p className="text-base text-[#57534E] max-w-2xl">
            Jadwal akademik, kesiswaan, pembinaan karakter, serta arsip kegiatan yang telah
            dilaksanakan bersama warga sekolah.
          </p>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-14 md:py-16 space-y-16">
        {loading ? (
          <LoadingBlock label="Memuat agenda kegiatan..." />
        ) : error ? (
          <ErrorBlock message={error} onRetry={load} />
        ) : (
          <>
            {/* Upcoming */}
            <section>
              <div className="pb-4 border-b border-[#DED8CD] mb-2">
                <h2 className="text-2xl font-medium text-[#1C1917]">Akan datang</h2>
                <p className="text-xs text-[#57534E] mt-1 tabular-nums">
                  {akanDatang.length} kegiatan terjadwal (urut terdekat)
                </p>
              </div>
              {akanDatang.length === 0 ? (
                <div className="mt-6">
                  <EmptyBlock title="Belum ada agenda mendatang" />
                </div>
              ) : (
                <div className="divide-y divide-[#DED8CD]">
                  {akanDatang.map((item) => (
                    <AgendaRow key={item.id} item={item} />
                  ))}
                </div>
              )}
            </section>

            {/* Past */}
            <section>
              <div className="pb-4 border-b border-[#DED8CD] mb-2">
                <h2 className="text-2xl font-medium text-[#1C1917]">Sudah terlaksana</h2>
                <p className="text-xs text-[#57534E] mt-1 tabular-nums">
                  {selesai.length} kegiatan terdokumentasi (urut terbaru)
                </p>
              </div>
              {selesai.length === 0 ? (
                <div className="mt-6">
                  <EmptyBlock title="Belum ada arsip agenda selesai" />
                </div>
              ) : (
                <div className="divide-y divide-[#DED8CD]">
                  {selesai.map((item) => (
                    <AgendaRow key={item.id} item={item} past />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </>
  );
}
