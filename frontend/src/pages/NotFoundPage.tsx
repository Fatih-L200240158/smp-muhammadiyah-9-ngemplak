import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';

export function NotFoundPage() {
  return (
    <>
      <PageMeta title="Halaman Tidak Ditemukan" />
      <div className="max-w-[720px] mx-auto px-5 md:px-8 py-24 text-center">
        <p className="text-xs font-medium tracking-wider uppercase text-[#8A6D2F] mb-3 tabular-nums">
          404
        </p>
        <h1 className="text-3xl md:text-5xl font-medium text-[#1C1917] mb-4">
          Halaman tidak ditemukan
        </h1>
        <p className="text-[15px] text-[#57534E] leading-relaxed max-w-md mx-auto mb-8">
          Alamat yang Anda buka tidak tersedia, mungkin telah dipindahkan atau tautan yang diikuti
          sudah tidak berlaku.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B3C78] hover:bg-[#082D5B] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Kembali ke Beranda
        </Link>
      </div>
    </>
  );
}
