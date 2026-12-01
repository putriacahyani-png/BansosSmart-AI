import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Icon, SyntheticBadge, WarningBanner } from '../components/Shared';

type SimState = 'normal' | 'failed' | 'expired';

export function LoginPage() {
  const { login, demoUsers } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('dian');
  const [password, setPassword] = useState('password123');
  const [showPass, setShowPass] = useState(false);
  const [simState, setSimState] = useState<SimState>('normal');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (simState === 'failed') {
      setErrorMsg('Username atau kata sandi salah');
      return;
    }
    setSubmitting(true);
    try {
      const user = await login(username, password);
      const routes: Record<string, string> = {
        operator: '/dashboard',
        verifikator: '/verifications',
        validator: '/decisions/BS-2026-00802',
        admin: '/admin/criteria',
        pimpinan: '/executive',
        auditor: '/admin/audit-logs',
      };
      navigate(routes[user.role] || '/dashboard');
    } catch (err: any) {
      setErrorMsg(err.message || 'Username atau kata sandi salah');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4 lg:p-8">
      <div className="w-full max-w-[1160px] overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest shadow-lg grid grid-cols-1 lg:grid-cols-12">
        {/* Left Brand Panel (5 cols) */}
        <div className="lg:col-span-5 bg-primary text-on-primary p-6 lg:p-10 flex flex-col justify-between gap-8">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-DEFAULT bg-white/15">
                  <Icon name="shield_person" className="text-[24px]" />
                </span>
                <div>
                  <div className="text-lg font-bold leading-tight">BansosSmart AI</div>
                  <div className="text-xs text-white/80">Dinas Sosial Provinsi Lampung</div>
                </div>
              </div>
              <SyntheticBadge light />
            </div>

            <div className="space-y-3 pt-2">
              <h1 className="text-2xl lg:text-3xl font-bold leading-tight">
                Pendukung keputusan bantuan sosial yang transparan dan dapat diaudit
              </h1>
              <p className="text-sm text-white/85 leading-relaxed">
                Sistem informasi terstruktur untuk pengelolaan usulan, pemeriksaan kelengkapan berkas,
                verifikasi lapangan, dan pencatatan keputusan berbasis kendali manusia.
              </p>
            </div>

            <ul className="space-y-3 pt-2 text-sm">
              <li className="flex items-start gap-2.5">
                <Icon name="verified_user" className="text-[20px] text-primary-container shrink-0 mt-0.5" />
                <span>Keputusan tetap di tangan petugas dan pejabat berwenang</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Icon name="history" className="text-[20px] text-primary-container shrink-0 mt-0.5" />
                <span>Setiap aktivitas penting dan perubahan tercatat di audit log</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Icon name="lock" className="text-[20px] text-primary-container shrink-0 mt-0.5" />
                <span>Data pribadi dilindungi dengan penyamaran identitas internal</span>
              </li>
            </ul>
          </div>

          <div className="rounded-md bg-white/10 border border-white/20 p-3.5 text-xs text-white/90 leading-relaxed">
            <span className="font-semibold block mb-1">Catatan Prinsip Skor:</span>
            Skor ini alat bantu urutan pemeriksaan, bukan keputusan kelayakan.
          </div>
        </div>

        {/* Right Login Form Panel (7 cols) */}
        <div className="lg:col-span-7 p-6 lg:p-10 flex flex-col justify-center">
          <div className="max-w-md mx-auto w-full space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-on-surface">Masuk ke Sistem</h2>
              <p className="mt-1 text-sm text-on-surface-variant">
                Gunakan akun petugas sesuai peran dan wilayah kewenangan Anda.
              </p>
            </div>

            {/* Simulasi State Tabs */}
            <div>
              <div className="text-xs font-medium text-on-surface-variant mb-1.5">Simulasi State Layar Masuk:</div>
              <div className="grid grid-cols-3 gap-1.5 rounded-DEFAULT bg-surface-container p-1" role="tablist">
                {(
                  [
                    ['normal', 'Normal'],
                    ['failed', 'Gagal Masuk'],
                    ['expired', 'Sesi Berakhir'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={simState === key}
                    onClick={() => {
                      setSimState(key);
                      setErrorMsg(key === 'failed' ? 'Username atau kata sandi salah' : '');
                    }}
                    className={`rounded-sm py-1.5 text-xs font-semibold transition-colors ${
                      simState === key
                        ? 'bg-surface-container-lowest text-primary shadow-sm'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {simState === 'expired' ? (
              <div role="status" className="flex items-start gap-2.5 rounded-md border border-blue-scale-2 bg-info-container p-3 text-sm text-on-info-container">
                <Icon name="schedule" className="text-[20px] text-info shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Sesi Berakhir: </span>
                  Demi keamanan data pribadi, sesi Anda telah berakhir otomatis. Silakan masuk kembali.
                </div>
              </div>
            ) : null}

            {(errorMsg || simState === 'failed') ? (
              <WarningBanner icon="error" title="Gagal Masuk">
                {errorMsg || 'Username atau kata sandi salah'}
              </WarningBanner>
            ) : null}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="username" className="block text-sm font-semibold text-on-surface mb-1.5">
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-DEFAULT border border-outline-variant bg-surface-container-low px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="Masukkan username petugas"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-on-surface mb-1.5">
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-DEFAULT border border-outline-variant bg-surface-container-low px-3.5 py-2.5 pr-24 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="Masukkan kata sandi"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-sm px-2 py-1 text-xs font-semibold text-primary hover:bg-primary-container"
                  >
                    {showPass ? 'Sembunyikan' : 'Tampilkan'}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-on-surface-variant">Lupa kata sandi? Hubungi admin dinas</span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-DEFAULT bg-primary py-2.5 px-4 text-sm font-semibold text-on-primary hover:bg-secondary disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {submitting ? 'Memeriksa Kredensial...' : 'Masuk'}
              </button>
            </form>

            {/* Quick Demo Role Pills */}
            <div className="rounded-md border border-outline-variant bg-surface-container-low p-3.5">
              <div className="text-xs font-semibold text-on-surface mb-2">
                Petunjuk Peran (Klik untuk isi cepat demo — kata sandi: <code className="font-mono">password123</code>)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {demoUsers
                  .filter((u) => u.username !== 'op_lamsel')
                  .map((u) => (
                    <button
                      key={u.username}
                      type="button"
                      onClick={() => {
                        setUsername(u.username);
                        setPassword('password123');
                        setSimState('normal');
                        setErrorMsg('');
                      }}
                      className={`rounded-full px-2.5 py-1 text-xs font-medium border transition-colors ${
                        username === u.username
                          ? 'bg-primary-container border-primary text-primary font-semibold'
                          : 'bg-white border-outline-variant text-on-surface-variant hover:border-primary'
                      }`}
                    >
                      {u.roleLabel.split('/')[0].trim()} ({u.username})
                    </button>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
