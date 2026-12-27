import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { PageMeta } from '../components/PageMeta';
import { ErrorBlock, LoadingBlock } from '../components/StateBlocks';
import { ApiError, api } from '../lib/api';
import type { ProfilOrganisasi } from '../types/api';

type FieldErrors = Record<string, string[]>;

export function KontakPage() {
  const [profil, setProfil] = useState<ProfilOrganisasi | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [subjek, setSubjek] = useState('');
  const [pesan, setPesan] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const loadProfil = () => {
    setLoading(true);
    setLoadError(null);
    api
      .getProfil()
      .then(setProfil)
      .catch((err) => setLoadError(err instanceof Error ? err.message : 'Gagal memuat kontak.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProfil();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    setGeneralError(null);
    setSuccess(false);

    try {
      await api.kirimPesan({ nama, email, subjek, pesan });
      setNama('');
      setEmail('');
      setSubjek('');
      setPesan('');
      setSuccess(true);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 400 && err.data && typeof err.data === 'object') {
          const parsed: FieldErrors = {};
          for (const [key, val] of Object.entries(err.data)) {
            if (Array.isArray(val)) {
              parsed[key] = val.map(String);
            }
          }
          setFieldErrors(parsed);
          if (Object.keys(parsed).length === 0) {
            setGeneralError(err.message);
          }
        } else {
          setGeneralError(err.message);
        }
      } else {
        setGeneralError('Tidak dapat mengirim pesan. Periksa koneksi lalu coba lagi.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const renderFieldError = (field: string) => {
    const msgs = fieldErrors[field];
    if (!msgs || msgs.length === 0) return null;
    return <p className="text-xs text-[#9A3412] mt-1.5">{msgs[0]}</p>;
  };

  return (
    <>
      <PageMeta
        title="Kontak"
        description="Alamat, jam layanan, kontak resmi, dan formulir pesan untuk SMP Muhammadiyah 9 Ngemplak."
      />

      <section className="border-b border-[#DED8CD] bg-white">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-14 md:py-16">
          <p className="text-xs font-medium tracking-wider uppercase text-[#8A6D2F] mb-3">
            Layanan Informasi
          </p>
          <h1 className="text-3xl md:text-5xl font-medium tracking-tight text-[#1C1917] mb-3">
            Kontak sekolah
          </h1>
          <p className="text-base text-[#57534E] max-w-2xl">
            Silakan sampaikan pertanyaan seputar profil sekolah, pendaftaran siswa baru, maupun
            jadwal kunjungan melalui formulir di bawah ini.
          </p>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-14 md:py-16">
        {loading ? (
          <LoadingBlock label="Memuat informasi kontak..." />
        ) : loadError || !profil ? (
          <ErrorBlock message={loadError || 'Data kontak tidak tersedia.'} onRetry={loadProfil} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* School Contact Details */}
            <div className="lg:col-span-5 space-y-8">
              <div>
                <h2 className="text-2xl font-medium text-[#1C1917] pb-4 border-b border-[#DED8CD] mb-5">
                  Alamat & kontak resmi
                </h2>
                <dl className="space-y-5 text-sm">
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wider text-[#78716C] mb-1">
                      Alamat
                    </dt>
                    <dd className="text-[#1C1917] leading-relaxed">{profil.alamat}</dd>
                    <a
                      href="https://maps.google.com/?q=SMP+Muhammadiyah+9+Ngemplak+Boyolali"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 mt-2 text-xs font-semibold text-[#0B3C78] hover:underline underline-offset-4"
                    >
                      Buka di Google Maps
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wider text-[#78716C] mb-1">
                      Jam layanan
                    </dt>
                    <dd className="text-[#1C1917]">{profil.jam_layanan}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wider text-[#78716C] mb-1">
                      Telepon
                    </dt>
                    <dd className="text-[#1C1917] tabular-nums">
                      {profil.telepon}
                      {profil.telepon_seluler ? ` / ${profil.telepon_seluler}` : ''}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wider text-[#78716C] mb-1">
                      Email resmi
                    </dt>
                    <dd>
                      <a
                        href={`mailto:${profil.email}`}
                        className="text-[#0B3C78] underline underline-offset-4"
                      >
                        {profil.email}
                      </a>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-7 bg-white border border-[#DED8CD] p-6 md:p-10">
              <h2 className="text-2xl font-medium text-[#1C1917] mb-2">Kirim pesan</h2>
              <p className="text-sm text-[#57534E] mb-8">
                Pesan tersimpan di sistem pengurus dan dibatasi maksimal 5 pesan per jam dari satu
                jaringan.
              </p>

              {success && (
                <div
                  role="status"
                  className="mb-6 p-4 border border-[#0B3C78]/30 bg-[#EDF3FA] text-sm text-[#0B3C78] flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Terima kasih, pesan Anda telah diterima dan akan segera ditinjau oleh pengurus
                    sekolah.
                  </span>
                </div>
              )}

              {generalError && (
                <div
                  role="alert"
                  className="mb-6 p-4 border border-[#9A3412]/30 bg-[#FEF2F2] text-sm text-[#9A3412]"
                >
                  {generalError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="nama"
                      className="block text-xs font-semibold text-[#1C1917] mb-1.5"
                    >
                      Nama lengkap
                    </label>
                    <input
                      id="nama"
                      type="text"
                      value={nama}
                      onChange={(e) => setNama(e.target.value)}
                      placeholder="Contoh: Siti Rahmawati"
                      className="w-full h-11 px-3.5 text-sm bg-[#FBF9F5] border border-[#DED8CD] text-[#1C1917] focus:outline-none focus:border-[#0B3C78]"
                    />
                    {renderFieldError('nama')}
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="block text-xs font-semibold text-[#1C1917] mb-1.5"
                    >
                      Alamat email
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="w-full h-11 px-3.5 text-sm bg-[#FBF9F5] border border-[#DED8CD] text-[#1C1917] focus:outline-none focus:border-[#0B3C78]"
                    />
                    {renderFieldError('email')}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="subjek"
                    className="block text-xs font-semibold text-[#1C1917] mb-1.5"
                  >
                    Subjek
                  </label>
                  <input
                    id="subjek"
                    type="text"
                    value={subjek}
                    onChange={(e) => setSubjek(e.target.value)}
                    placeholder="Contoh: Konsultasi layanan pendidikan inklusi"
                    className="w-full h-11 px-3.5 text-sm bg-[#FBF9F5] border border-[#DED8CD] text-[#1C1917] focus:outline-none focus:border-[#0B3C78]"
                  />
                  {renderFieldError('subjek')}
                </div>

                <div>
                  <label
                    htmlFor="pesan"
                    className="block text-xs font-semibold text-[#1C1917] mb-1.5"
                  >
                    Isi pesan
                  </label>
                  <textarea
                    id="pesan"
                    rows={5}
                    value={pesan}
                    onChange={(e) => setPesan(e.target.value)}
                    placeholder="Tuliskan pesan Anda minimal 20 karakter..."
                    className="w-full p-3.5 text-sm bg-[#FBF9F5] border border-[#DED8CD] text-[#1C1917] focus:outline-none focus:border-[#0B3C78] resize-y"
                  />
                  {renderFieldError('pesan')}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 text-sm font-semibold text-white bg-[#0B3C78] hover:bg-[#082D5B] disabled:opacity-60 transition-colors"
                >
                  {submitting ? 'Mengirim pesan...' : 'Kirim Pesan'}
                </button>
              </form>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
