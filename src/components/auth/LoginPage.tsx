import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { generateCaptchaText } from '../../utils/authValidator';
import { CaptchaCanvas } from './CaptchaCanvas';
import { ForgotPasswordModal } from './ForgotPasswordModal';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from 'lucide-react';

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
            hd?: string;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: 'outline' | 'filled_blue' | 'filled_black';
              size?: 'large' | 'medium' | 'small';
              text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
              shape?: 'rectangular' | 'pill' | 'circle' | 'square';
              width?: number | string;
              locale?: string;
            }
          ) => void;
        };
      };
    };
  }
}

export const LoginPage: React.FC = () => {
  const { login, loginWithGoogle } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [captchaInput, setCaptchaInput] = useState('');
  const [expectedCaptcha, setExpectedCaptcha] = useState(() => generateCaptchaText(5));
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [googleClientId, setGoogleClientId] = useState<string>(
    () => (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim()
  );
  const [isGoogleScriptReady, setIsGoogleScriptReady] = useState(false);
  const googleButtonRef = useRef<HTMLDivElement | null>(null);

  const handleRefreshCaptcha = () => {
    setExpectedCaptcha(generateCaptchaText(5));
    setCaptchaInput('');
  };

  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);

  const handleGoogleCredentialResponse = useCallback(
    async (response: { credential?: string }) => {
      if (!response?.credential) {
        setErrorMessage('Login dengan Google dibatalkan atau token tidak diterima.');
        return;
      }

      setErrorMessage(null);
      setIsGoogleLoading(true);
      try {
        const res = await fetch('/api/auth/google-verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ credential: response.credential }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success || !data.email) {
          setErrorMessage(
            data.error || 'Verifikasi akun Google gagal. Pastikan Anda menggunakan email @email.unikom.ac.id.'
          );
          return;
        }

        const authResult = loginWithGoogle(data.email);
        if (!authResult.success) {
          setErrorMessage(authResult.error || 'Akun Google tidak dapat masuk ke sistem.');
        }
      } catch {
        setErrorMessage(
          'Tidak dapat terhubung ke server verifikasi Google. Pastikan server aplikasi berjalan.'
        );
      } finally {
        setIsGoogleLoading(false);
      }
    },
    [loginWithGoogle]
  );

  // Fallback: ambil Google Client ID dari endpoint backend jika VITE_GOOGLE_CLIENT_ID kosong
  useEffect(() => {
    if (googleClientId) return;
    let active = true;
    fetch('/api/auth/google-config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.clientId) {
          setGoogleClientId(String(data.clientId).trim());
        }
      })
      .catch(() => {
        // abaikan jika backend belum siap
      });
    return () => {
      active = false;
    };
  }, [googleClientId]);

  // Inisialisasi Google Identity Services button
  useEffect(() => {
    if (!googleClientId) return;

    const initGoogle = () => {
      const gis = window.google?.accounts?.id;
      const container = googleButtonRef.current;
      if (!gis || !container) return false;

      gis.initialize({
        client_id: googleClientId,
        hd: 'email.unikom.ac.id',
        callback: handleGoogleCredentialResponse,
      });

      container.innerHTML = '';
      gis.renderButton(container, {
        theme: 'outline',
        size: 'large',
        text: 'signin_with',
        shape: 'rectangular',
        width: container.offsetWidth || 360,
        locale: 'id',
      });
      setIsGoogleScriptReady(true);
      return true;
    };

    if (initGoogle()) return;

    const timer = window.setInterval(() => {
      if (initGoogle()) {
        window.clearInterval(timer);
      }
    }, 250);

    return () => window.clearInterval(timer);
  }, [googleClientId, handleGoogleCredentialResponse]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    setTimeout(() => {
      const result = login(email, password, captchaInput, expectedCaptcha);
      setIsLoading(false);

      if (!result.success) {
        setErrorMessage(result.error || 'Login gagal.');
        handleRefreshCaptcha();
      }
    }, 300);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-indigo-50/40 to-slate-200/60 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200/90 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header: Logo & Nama Aplikasi */}
        <div className="bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 px-6 py-6 text-white relative overflow-hidden">
          <div className="absolute -top-16 -right-16 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white p-1.5 shadow-lg flex items-center justify-center shrink-0 border border-white/20">
              <img
                src="/logo-unikom.png"
                alt="Logo UNIKOM"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight text-white leading-tight">
                SIM SKRIPSI IF UNIKOM
              </h1>
              <p className="text-xs text-indigo-200/90 mt-0.5">
                Sistem Informasi Manajemen Skripsi
              </p>
            </div>
          </div>
        </div>

        {/* Form Login */}
        <div className="p-6 sm:p-7 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              Masuk ke Akun Anda
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Gunakan email dan password terdaftar untuk mengakses sistem
            </p>
          </div>

          {errorMessage && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5 animate-in fade-in duration-150">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <span className="font-bold">Gagal Masuk: </span>
                {errorMessage}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Alamat Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="nama@email.ac.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Kata Sandi (Password)
                </label>
                <button
                  type="button"
                  onClick={() => setIsForgotOpen(true)}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:underline transition-colors"
                >
                  Lupa / Reset Password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Masukkan password Anda"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-11 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  title={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {password && (
                <div className="mt-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5 animate-in fade-in duration-150">
                  <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                    <div className={`flex items-center gap-1.5 font-medium ${hasMinLength ? 'text-emerald-700' : 'text-slate-400'}`}>
                      {hasMinLength ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> : <XCircle className="w-3.5 h-3.5 shrink-0" />}
                      <span>Min. 8 Karakter</span>
                    </div>
                    <div className={`flex items-center gap-1.5 font-medium ${hasUppercase ? 'text-emerald-700' : 'text-slate-400'}`}>
                      {hasUppercase ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> : <XCircle className="w-3.5 h-3.5 shrink-0" />}
                      <span>Huruf Besar (A-Z)</span>
                    </div>
                    <div className={`flex items-center gap-1.5 font-medium ${hasLowercase ? 'text-emerald-700' : 'text-slate-400'}`}>
                      {hasLowercase ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> : <XCircle className="w-3.5 h-3.5 shrink-0" />}
                      <span>Huruf Kecil (a-z)</span>
                    </div>
                    <div className={`flex items-center gap-1.5 font-medium ${hasSymbol ? 'text-emerald-700' : 'text-slate-400'}`}>
                      {hasSymbol ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> : <XCircle className="w-3.5 h-3.5 shrink-0" />}
                      <span>Simbol (!@#$...)</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Captcha */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Verifikasi Captcha *
              </label>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <CaptchaCanvas
                  captchaText={expectedCaptcha}
                  onRefresh={handleRefreshCaptcha}
                  width={150}
                  height={44}
                />
                <div className="flex-1">
                  <input
                    type="text"
                    required
                    autoComplete="off"
                    placeholder="Ketik kode di samping..."
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold tracking-wider text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || isGoogleLoading}
              className="w-full mt-2 py-3 px-4 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-600/25 transition-all hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>{isLoading ? 'Memverifikasi...' : 'Masuk ke Sistem'}</span>
            </button>
          </form>

          {/* Divider & Login dengan Akun Google (Dosen) */}
          <div className="space-y-3">
            <div className="relative flex items-center">
              <div className="flex-grow border-t border-slate-200" />
              <span className="shrink mx-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                atau
              </span>
              <div className="flex-grow border-t border-slate-200" />
            </div>

            {googleClientId ? (
              <div className="space-y-2">
                <div
                  ref={googleButtonRef}
                  className={`w-full flex justify-center min-h-[42px] ${
                    isGoogleLoading ? 'opacity-60 pointer-events-none' : ''
                  }`}
                />
                {!isGoogleScriptReady && (
                  <p className="text-center text-[11px] text-slate-400">
                    Memuat tombol Google Sign-In...
                  </p>
                )}
                {isGoogleLoading && (
                  <p className="text-center text-xs font-medium text-indigo-600">
                    Memverifikasi akun Google dosen...
                  </p>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setErrorMessage(
                    'Login Google belum dikonfigurasi. Isi VITE_GOOGLE_CLIENT_ID pada file .env dengan OAuth 2.0 Client ID dari Google Cloud Console.'
                  )
                }
                className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 transition-colors flex items-center justify-center gap-2.5"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>Masuk dengan Google</span>
              </button>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 text-center text-[11px] text-slate-400">
            © 2025 SIM SKRIPSI IF UNIKOM
          </div>
        </div>
      </div>

      {/* Self-Service Reset Password Modal (NIP Dosen / NIM Mahasiswa) */}
      <ForgotPasswordModal
        isOpen={isForgotOpen}
        onClose={() => setIsForgotOpen(false)}
        onResetSuccess={(resetEmail) => {
          setEmail(resetEmail);
          setPassword('');
          setErrorMessage(null);
          handleRefreshCaptcha();
        }}
      />
    </div>
  );
};
