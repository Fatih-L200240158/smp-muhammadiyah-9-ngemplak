import { ArrowUpRight, Menu, X } from 'lucide-react';
import { ReactNode, useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import type { ProfilOrganisasi, TautanTerkait } from '../types/api';

const NAV_ITEMS = [
  { to: '/profil', label: 'Profil' },
  { to: '/layanan', label: 'Layanan' },
  { to: '/berita', label: 'Berita' },
  { to: '/agenda', label: 'Agenda' },
  { to: '/kontak', label: 'Kontak' },
];

export function Layout({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profil, setProfil] = useState<ProfilOrganisasi | null>(null);
  const [tautan, setTautan] = useState<TautanTerkait[]>([]);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let active = true;
    Promise.all([api.getProfil(), api.getTautan()])
      .then(([p, t]) => {
        if (!active) return;
        setProfil(p);
        setTautan(t);
      })
      .catch(() => {
        // Footer falls back gracefully when API is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917]">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-[#DED8CD]">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <Link
            to="/"
            className="font-display text-lg md:text-xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0"
          >
            SMP Muh 9 Ngemplak
          </Link>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `py-1 transition-colors whitespace-nowrap shrink-0 border-b ${
                    isActive
                      ? 'text-[#0B3C78] border-[#0B3C78]'
                      : 'border-transparent hover:text-[#1C1917] hover:border-[#DED8CD]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Single primary action (plus mobile menu toggle on small screens) */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to={isAuthenticated ? '/kelola' : '/masuk'}
              className="hidden md:inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-[#0B3C78] hover:bg-[#082D5B] transition-colors whitespace-nowrap shrink-0"
            >
              {isAuthenticated ? 'Dashboard' : 'Kelola'}
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Tutup menu' : 'Buka menu navigasi'}
              aria-expanded={menuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#1C1917] border border-[#DED8CD] bg-white"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {menuOpen && (
          <nav
            aria-label="Navigasi mobile"
            className="md:hidden border-t border-[#DED8CD] bg-[#FBF9F5] px-5 py-4 space-y-1"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `block py-3 text-sm font-medium border-b border-[#EBE6DD] ${
                    isActive ? 'text-[#0B3C78]' : 'text-[#1C1917]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-3">
              <Link
                to={isAuthenticated ? '/kelola' : '/masuk'}
                className="flex items-center justify-center w-full py-3 text-sm font-semibold text-white bg-[#0B3C78] hover:bg-[#082D5B] transition-colors"
              >
                {isAuthenticated ? 'Dashboard Pengurus' : 'Masuk Pengurus'}
              </Link>
            </div>
          </nav>
        )}
      </header>

      {/* Main page view */}
      <main className="flex-1">{children}</main>

      {/* Institutional Footer */}
      <footer className="border-t border-[#DED8CD] bg-[#F4F0E8] text-[#1C1917] mt-20">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#DED8CD]">
            {/* School identity & logo */}
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-3.5">
                <img
                  src="/src/assets/muhammadiyah.svg"
                  alt="Logo Muhammadiyah"
                  className="w-11 h-11 object-contain shrink-0"
                />
                <div>
                  <p className="font-display text-lg font-semibold leading-tight text-[#1C1917]">
                    {profil?.nama || 'SMP Muhammadiyah 9 Ngemplak'}
                  </p>
                  <p className="text-xs text-[#57534E] mt-0.5">
                    {profil?.organisasi_induk || 'PCM Ngemplak — PDM Kabupaten Boyolali'}
                  </p>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-[#57534E] max-w-md">
                {profil?.alamat ||
                  'Sawahan, RT 01 / RW 01, Desa Sawahan, Kec. Ngemplak, Kab. Boyolali, Jawa Tengah 57375'}
              </p>
              <p className="text-xs text-[#57534E] tabular-nums">
                Telp. {profil?.telepon || '(0271) 726611'}
                {profil?.telepon_seluler ? ` · ${profil.telepon_seluler}` : ''}
                {' · '}
                <a
                  href={`mailto:${profil?.email || 'smp.muh9ngemplak@gmail.com'}`}
                  className="underline decoration-[#DED8CD] underline-offset-4 hover:text-[#0B3C78]"
                >
                  {profil?.email || 'smp.muh9ngemplak@gmail.com'}
                </a>
              </p>
            </div>

            {/* Site navigation */}
            <div className="md:col-span-3 space-y-3">
              <h2 className="font-sans text-xs font-semibold tracking-wider uppercase text-[#57534E]">
                Navigasi
              </h2>
              <ul className="space-y-2 text-sm text-[#1C1917]">
                <li>
                  <Link to="/" className="hover:text-[#0B3C78] transition-colors">
                    Beranda
                  </Link>
                </li>
                {NAV_ITEMS.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className="hover:text-[#0B3C78] transition-colors">
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <a
                    href="/api/docs/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#0B3C78] transition-colors"
                  >
                    Dokumentasi API
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>

            {/* Related links from API */}
            <div className="md:col-span-4 space-y-3">
              <h2 className="font-sans text-xs font-semibold tracking-wider uppercase text-[#57534E]">
                Tautan Terkait
              </h2>
              <ul className="space-y-2 text-sm text-[#1C1917]">
                {tautan.length > 0 ? (
                  tautan.map((item) => (
                    <li key={item.id}>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-start gap-1 hover:text-[#0B3C78] transition-colors"
                      >
                        <span>{item.nama}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 mt-1 shrink-0 text-[#78716C]" aria-hidden="true" />
                      </a>
                    </li>
                  ))
                ) : (
                  <li>
                    <a
                      href="https://muhammadiyah.or.id"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#0B3C78]"
                    >
                      Pimpinan Pusat Muhammadiyah
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </div>

          {/* Mandatory disclaimer & attribution per Tugas 2 specification */}
          <div className="pt-8 space-y-2 text-xs leading-relaxed text-[#57534E]">
            <p className="text-[#1C1917] font-medium">
              Website ini dibuat sebagai proyek tugas kuliah Pemrograman Web berbasis Framework
              (TIF1336) dan bukan website resmi SMP Muhammadiyah 9 Ngemplak. Data referensi sekolah
              dapat dilihat melalui{' '}
              <a
                href="https://referensi.data.kemendikdasmen.go.id/pendidikan/npsn/20308513"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-4 hover:text-[#0B3C78]"
              >
                Kemendikdasmen (NPSN 20308513)
              </a>
              .
            </p>
            <p>
              Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via{' '}
              <a
                href="https://commons.wikimedia.org/wiki/File:Muhammadiyah.svg"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-4 hover:text-[#0B3C78]"
              >
                Wikimedia Commons
              </a>
              , lisensi CC BY-SA 4.0. Foto ilustrasi arsitektural pada prototipe ini dihasilkan untuk
              kebutuhan demonstrasi dan wajib diganti dokumentasi resmi berizin sekolah sebelum
              publikasi akhir.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
