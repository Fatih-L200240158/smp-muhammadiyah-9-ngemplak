import { FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../lib/api';

export function MasukPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/kelola', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await login(username.trim(), password);
      navigate('/kelola', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Gagal terhubung ke layanan autentikasi.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageMeta
        title="Masuk Pengurus"
        description="Halaman autentikasi pengurus untuk mengelola berita dan pesan masuk SMP Muhammadiyah 9 Ngemplak."
      />

      <section className="max-w-[460px] mx-auto px-5 py-16 md:py-24">
        <div className="bg-white border border-[#DED8CD] p-8">
          <p className="text-xs font-medium tracking-wider uppercase text-[#8A6D2F] mb-2">
            Portal Pengurus
          </p>
          <h1 className="text-3xl font-medium text-[#1C1917] mb-2">Masuk ke dashboard</h1>
          <p className="text-sm text-[#57534E] leading-relaxed mb-8">
            Gunakan akun staf sekolah untuk mengelola berita (termasuk draf) dan meninjau pesan
            masuk dari masyarakat.
          </p>

          {error && (
            <div
              role="alert"
              className="mb-5 p-3.5 border border-[#9A3412]/30 bg-[#FEF2F2] text-xs text-[#9A3412]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="username"
                className="block text-xs font-semibold text-[#1C1917] mb-1.5"
              >
                Nama pengguna atau email
              </label>
              <input
                id="username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="pengurus"
                className="w-full h-11 px-3.5 text-sm bg-[#FBF9F5] border border-[#DED8CD] text-[#1C1917] focus:outline-none focus:border-[#0B3C78]"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold text-[#1C1917] mb-1.5"
              >
                Kata sandi
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="w-full h-11 px-3.5 text-sm bg-[#FBF9F5] border border-[#DED8CD] text-[#1C1917] focus:outline-none focus:border-[#0B3C78]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 mt-2 text-sm font-semibold text-white bg-[#0B3C78] hover:bg-[#082D5B] disabled:opacity-60 transition-colors"
            >
              {submitting ? 'Memverifikasi...' : 'Masuk'}
            </button>
          </form>

          <p className="mt-6 pt-5 border-t border-[#EBE6DD] text-xs leading-relaxed text-[#78716C]">
            Token akses disimpan di <code className="font-mono text-[#57534E]">localStorage</code>{' '}
            peramban agar sesi tetap aktif saat halaman dimuat ulang. Keluar setelah selesai
            bekerja di perangkat bersama.
          </p>
        </div>
      </section>
    </>
  );
}
