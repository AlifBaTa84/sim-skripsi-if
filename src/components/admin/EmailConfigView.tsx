import React, { useEffect, useState } from 'react';
import {
  Mail,
  Server,
  KeyRound,
  Send,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Save,
  RefreshCw,
  ShieldCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';

interface EmailConfigState {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  fromName: string;
  logoUrl: string;
  pass: string;
  hasPassword: boolean;
  updatedAt: string | null;
}

const DEFAULT_LOGO_URL =
  'https://feb.unikom.ac.id/wp-content/uploads/2025/10/logo-unikom-baru.jpeg';

export const EmailConfigView: React.FC = () => {
  const [config, setConfig] = useState<EmailConfigState>({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    user: 'alif.finandhita@email.unikom.ac.id',
    fromName: 'Admin SIM-SKRIPSI IF UNIKOM',
    logoUrl: DEFAULT_LOGO_URL,
    pass: '',
    hasPassword: false,
    updatedAt: null,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [serverOnline, setServerOnline] = useState<boolean | null>(null);

  const [testRecipient, setTestRecipient] = useState('');
  const [saveFeedback, setSaveFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [testFeedback, setTestFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
    detail?: string;
  } | null>(null);

  const loadConfig = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/email-config');
      if (!res.ok) {
        throw new Error('Server mailer mengembalikan status error.');
      }
      const data = await res.json();
      if (data.success && data.config) {
        setServerOnline(true);
        setConfig((prev) => ({
          ...prev,
          host: data.config.host || 'smtp.gmail.com',
          port: Number(data.config.port || 465),
          secure: Boolean(data.config.secure),
          user: data.config.user || '',
          fromName: data.config.fromName || 'Admin SIM-SKRIPSI IF UNIKOM',
          logoUrl: data.config.logoUrl ?? DEFAULT_LOGO_URL,
          pass: '',
          hasPassword: Boolean(data.config.hasPassword),
          updatedAt: data.config.updatedAt || null,
        }));
        if (!testRecipient && data.config.user) {
          setTestRecipient(data.config.user);
        }
      }
    } catch {
      setServerOnline(false);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadConfig();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyPreset = (preset: 'gmail-ssl' | 'gmail-tls') => {
    if (preset === 'gmail-ssl') {
      setConfig((prev) => ({
        ...prev,
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
      }));
    } else {
      setConfig((prev) => ({
        ...prev,
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
      }));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveFeedback(null);

    if (!config.host.trim() || !config.port || !config.user.trim()) {
      setSaveFeedback({
        type: 'error',
        message: 'SMTP Host, Port, dan Alamat Email Pengirim wajib diisi.',
      });
      return;
    }

    if (!config.hasPassword && !config.pass.trim()) {
      setSaveFeedback({
        type: 'error',
        message: 'Masukkan Password / Google App Password SMTP terlebih dahulu.',
      });
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch('/api/email-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          host: config.host.trim(),
          port: Number(config.port),
          secure: config.secure,
          user: config.user.trim(),
          fromName: config.fromName.trim(),
          logoUrl: config.logoUrl.trim(),
          pass: config.pass.trim() ? config.pass : undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setSaveFeedback({
          type: 'error',
          message: data.error || 'Gagal menyimpan konfigurasi email.',
        });
        return;
      }

      setServerOnline(true);
      setConfig((prev) => ({
        ...prev,
        pass: '',
        hasPassword: Boolean(data.config?.hasPassword ?? true),
        updatedAt: data.config?.updatedAt || new Date().toISOString(),
      }));
      setSaveFeedback({
        type: 'success',
        message: 'Konfigurasi email SMTP berhasil disimpan dan langsung aktif.',
      });
    } catch {
      setServerOnline(false);
      setSaveFeedback({
        type: 'error',
        message: 'Tidak dapat terhubung ke server mailer. Pastikan "npm run mailer" atau "npm run dev:all" berjalan.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleTest = async (sendEmail: boolean) => {
    setTestFeedback(null);

    if (sendEmail && !testRecipient.trim()) {
      setTestFeedback({
        type: 'error',
        message: 'Masukkan alamat email tujuan untuk mengirim email uji coba.',
      });
      return;
    }

    setIsTesting(true);
    try {
      const res = await fetch('/api/test-email-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          host: config.host.trim(),
          port: Number(config.port),
          secure: config.secure,
          user: config.user.trim(),
          fromName: config.fromName.trim(),
          logoUrl: config.logoUrl.trim(),
          pass: config.pass.trim() ? config.pass : undefined,
          testRecipient: sendEmail ? testRecipient.trim() : undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setTestFeedback({
          type: 'error',
          message: data.error || 'Pengujian konfigurasi SMTP gagal.',
        });
        return;
      }

      setServerOnline(true);
      setTestFeedback({
        type: 'success',
        message: data.message || 'Konfigurasi SMTP valid.',
        detail: data.messageId ? `Message ID: ${data.messageId}` : undefined,
      });
    } catch {
      setServerOnline(false);
      setTestFeedback({
        type: 'error',
        message: 'Tidak dapat terhubung ke server mailer (/api/test-email-config). Jalankan "npm run mailer" atau "npm run dev:all".',
      });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header & Status Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Konfigurasi Email Pengirim (SMTP)
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Atur parameter server SMTP dan alamat email pengirim untuk pengiriman notifikasi &amp; kode verifikasi reset password secara real-time.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {serverOnline === true && (
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${
                  config.hasPassword
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
              >
                <Wifi className="w-3.5 h-3.5" />
                {config.hasPassword ? 'SMTP Terkonfigurasi' : 'Password Belum Diisi'}
              </span>
            )}
            {serverOnline === false && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                <WifiOff className="w-3.5 h-3.5" />
                Server Mailer Offline
              </span>
            )}
            <button
              type="button"
              onClick={loadConfig}
              disabled={isLoading}
              className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50"
              title="Muat ulang status konfigurasi"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {serverOnline === false && (
          <div className="mt-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Server Mailer belum berjalan.</p>
              <p className="mt-0.5 text-rose-700">
                Jalankan <code className="px-1.5 py-0.5 bg-white rounded border border-rose-200 font-mono">npm run mailer</code> atau{' '}
                <code className="px-1.5 py-0.5 bg-white rounded border border-rose-200 font-mono">npm run dev:all</code> di terminal agar konfigurasi dapat disimpan dan diuji.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Form Parameter SMTP */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-5"
        >
          <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-800">Parameter Server &amp; Akun Pengirim</h3>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => applyPreset('gmail-ssl')}
                className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 transition-colors"
              >
                Preset Gmail SSL (465)
              </button>
              <button
                type="button"
                onClick={() => applyPreset('gmail-tls')}
                className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 transition-colors"
              >
                Preset Gmail TLS (587)
              </button>
            </div>
          </div>

          {saveFeedback && (
            <div
              className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                saveFeedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {saveFeedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              )}
              <span>{saveFeedback.message}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Alamat Email Pengirim (SMTP User) *
              </label>
              <input
                type="email"
                required
                value={config.user}
                onChange={(e) => setConfig((prev) => ({ ...prev, user: e.target.value }))}
                placeholder="alif.finandhita@email.unikom.ac.id"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-mono"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Nama Tampilan Pengirim
              </label>
              <input
                type="text"
                value={config.fromName}
                onChange={(e) => setConfig((prev) => ({ ...prev, fromName: e.target.value }))}
                placeholder="Admin SIM-SKRIPSI IF UNIKOM"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                URL Logo Header Email (Publik HTTPS)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="url"
                  value={config.logoUrl}
                  onChange={(e) => setConfig((prev) => ({ ...prev, logoUrl: e.target.value }))}
                  placeholder={DEFAULT_LOGO_URL}
                  className="flex-1 px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-mono"
                />
                {config.logoUrl.trim() && (
                  <div className="w-10 h-10 rounded-xl border border-slate-200 bg-white p-1 flex items-center justify-center shrink-0 overflow-hidden">
                    <img
                      src={config.logoUrl.trim()}
                      alt="Preview Logo"
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Menggunakan URL publik agar logo tampil di header email tanpa menjadi file attachment.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                SMTP Host *
              </label>
              <input
                type="text"
                required
                value={config.host}
                onChange={(e) => setConfig((prev) => ({ ...prev, host: e.target.value }))}
                placeholder="smtp.gmail.com"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                SMTP Port *
              </label>
              <input
                type="number"
                required
                value={config.port}
                onChange={(e) => {
                  const portVal = Number(e.target.value || 465);
                  setConfig((prev) => ({
                    ...prev,
                    port: portVal,
                    secure: portVal === 465 ? true : portVal === 587 ? false : prev.secure,
                  }));
                }}
                placeholder="465"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-mono"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Password / Google App Password *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={config.pass}
                  onChange={(e) => setConfig((prev) => ({ ...prev, pass: e.target.value }))}
                  placeholder={
                    config.hasPassword
                      ? 'Tersimpan aman — isi hanya jika ingin mengganti password'
                      : 'Masukkan 16 karakter Google App Password'
                  }
                  className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  title={showPassword ? 'Sembunyikan' : 'Tampilkan'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={config.secure}
                  onChange={(e) => setConfig((prev) => ({ ...prev, secure: e.target.checked }))}
                  className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span className="text-xs font-medium text-slate-700">
                  Gunakan koneksi SSL/TLS langsung (direkomendasikan untuk port 465; matikan untuk STARTTLS port 587)
                </span>
              </label>
            </div>
          </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <div className="text-[11px] text-slate-400">
              {config.updatedAt
                ? `Terakhir diperbarui: ${new Date(config.updatedAt).toLocaleString('id-ID')}`
                : 'Menggunakan konfigurasi bawaan / .env'}
            </div>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Menyimpan...' : 'Simpan Konfigurasi'}</span>
            </button>
          </div>
        </form>

        {/* Panel Uji Coba Konfigurasi */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-800">Uji Coba Konfigurasi</h3>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Pastikan parameter SMTP dan kredensial sudah benar dengan menguji koneksi atau mengirim email uji coba secara real-time.
            </p>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Email Tujuan Uji Coba
              </label>
              <input
                type="email"
                value={testRecipient}
                onChange={(e) => setTestRecipient(e.target.value)}
                placeholder="penerima@email.unikom.ac.id"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono"
              />
            </div>

            {testFeedback && (
              <div
                className={`p-3 rounded-xl border text-xs space-y-1 ${
                  testFeedback.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                <div className="flex items-start gap-2 font-semibold">
                  {testFeedback.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <span>{testFeedback.message}</span>
                </div>
                {testFeedback.detail && (
                  <p className="pl-6 text-[11px] font-mono text-emerald-700 break-all">
                    {testFeedback.detail}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-2.5">
            <button
              type="button"
              onClick={() => handleTest(true)}
              disabled={isTesting}
              className="w-full px-4 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isTesting ? 'Menguji & Mengirim...' : 'Kirim Email Uji Coba'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleTest(false)}
              disabled={isTesting}
              className="w-full px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Verifikasi Koneksi SMTP Saja</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
