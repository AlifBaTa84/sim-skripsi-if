import React, { useState } from 'react';
import {
  X,
  KeyRound,
  UserCheck,
  GraduationCap,
  Mail,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowRight,
  Send,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onResetSuccess: (email: string) => void;
}

export const ForgotPasswordModal: React.FC<ForgotPasswordModalProps> = ({
  isOpen,
  onClose,
  onResetSuccess,
}) => {
  const { requestSelfPasswordReset, completeSelfPasswordReset } = useAuth();

  const [step, setStep] = useState<'request' | 'verify' | 'done'>('request');
  const [userType, setUserType] = useState<'dosen' | 'mahasiswa'>('dosen');
  const [identifier, setIdentifier] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Data dari tahap 1 (email tujuan & kode verifikasi)
  const [targetEmail, setTargetEmail] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');
  const [targetName, setTargetName] = useState('');
  const [identifierLabel, setIdentifierLabel] = useState('');
  const [expectedCode, setExpectedCode] = useState('');
  const [senderEmail, setSenderEmail] = useState('alif.finandhita@email.unikom.ac.id');

  // Input tahap 2
  const [codeInput, setCodeInput] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  if (!isOpen) return null;

  const hasMinLength = newPassword.length >= 8;
  const hasUppercase = /[A-Z]/.test(newPassword);
  const hasLowercase = /[a-z]/.test(newPassword);
  const hasSymbol = /[^A-Za-z0-9]/.test(newPassword);

  const handleClose = () => {
    setStep('request');
    setIdentifier('');
    setError(null);
    setCodeInput('');
    setNewPassword('');
    setConfirmPassword('');
    setTargetEmail('');
    setMaskedEmail('');
    setTargetName('');
    setExpectedCode('');
    onClose();
  };

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const res = await requestSelfPasswordReset(identifier, userType);
      if (!res.success || !res.targetEmail || !res.verificationCode) {
        setError(res.error || 'Gagal memproses permintaan reset password.');
        return;
      }

      let mailData: { success?: boolean; error?: string; from?: string } = {};
      try {
        const mailRes = await fetch('/api/send-reset-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            toEmail: res.targetEmail,
            toName: res.targetName,
            userType,
            identifierLabel: res.identifierLabel || identifier,
            verificationCode: res.verificationCode,
          }),
        });
        mailData = await mailRes.json().catch(() => ({}));
        if (!mailRes.ok || !mailData.success) {
          setError(
            mailData.error ||
              'Gagal mengirim email verifikasi. Pastikan server mailer berjalan dan SMTP_PASS pada file .env sudah dikonfigurasi.'
          );
          return;
        }
      } catch {
        setError(
          'Tidak dapat terhubung ke server pengiriman email (/api/send-reset-email). Jalankan "npm run mailer" atau "npm run dev:all".'
        );
        return;
      }

      setTargetEmail(res.targetEmail);
      setMaskedEmail(res.maskedEmail || res.targetEmail);
      setTargetName(res.targetName || '');
      setIdentifierLabel(res.identifierLabel || identifier);
      setExpectedCode(res.verificationCode);
      if (mailData.from) {
        setSenderEmail(mailData.from);
      }
      setStep('verify');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (codeInput.trim() !== expectedCode) {
      setError('Kode verifikasi tidak sesuai dengan yang dikirim ke email Anda.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Konfirmasi password baru tidak cocok.');
      return;
    }

    const res = completeSelfPasswordReset(targetEmail, newPassword);
    if (!res.success) {
      setError(res.error || 'Gagal menyimpan password baru.');
      return;
    }

    setStep('done');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 bg-indigo-50/70 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 leading-tight">
                Reset Password Akun
              </h3>
              <p className="text-xs text-indigo-700 font-medium">
                {step === 'request'
                  ? 'Masukkan NIP (Dosen) atau NIM (Mahasiswa)'
                  : step === 'verify'
                  ? 'Verifikasi kode dari email & buat password baru'
                  : 'Password baru siap digunakan'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {step === 'request' && (
            <form onSubmit={handleRequestSubmit} className="space-y-4">
              {/* Role Selector */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl border border-slate-200/80">
                <button
                  type="button"
                  onClick={() => {
                    setUserType('dosen');
                    setIdentifier('');
                    setError(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
                    userType === 'dosen'
                      ? 'bg-white text-indigo-700 shadow-xs border border-indigo-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Dosen (NIP)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserType('mahasiswa');
                    setIdentifier('');
                    setError(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
                    userType === 'mahasiswa'
                      ? 'bg-white text-emerald-700 shadow-xs border border-emerald-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Mahasiswa (NIM)</span>
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  {userType === 'dosen' ? 'NIP Dosen *' : 'NIM Mahasiswa *'}
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={
                    userType === 'dosen'
                      ? 'Contoh: 41277006025'
                      : 'Contoh: 10120262'
                  }
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-semibold text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
                <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                  Petunjuk beserta kode verifikasi reset password akan dikirimkan ke alamat email akun yang terdaftar pada {userType === 'dosen' ? 'NIP' : 'NIM'} tersebut.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'Mengirim Email...' : 'Kirim Petunjuk ke Email'}</span>
                </button>
              </div>
            </form>
          )}

          {step === 'verify' && (
            <form onSubmit={handleVerifySubmit} className="space-y-4">
              {/* Info Pengiriman Email */}
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-emerald-900">
                  <Mail className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Petunjuk Reset Terkirim ke Email</span>
                </div>
                <p className="text-[11px] text-emerald-800 leading-relaxed">
                  Petunjuk dan kode verifikasi telah dikirim dari{' '}
                  <strong className="font-mono">{senderEmail}</strong> ke email{' '}
                  <strong className="font-mono">{maskedEmail}</strong> untuk akun{' '}
                  <strong>{targetName}</strong> ({identifierLabel}). Silakan periksa kotak masuk atau folder spam Anda.
                </p>
              </div>

              {/* Input Kode Verifikasi */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Kode Verifikasi (6 Digit) *
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="Masukkan 6 digit kode dari email"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-bold tracking-widest text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
              </div>

              {/* Input Password Baru */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Password Baru *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimal 8 karakter..."
                    className="w-full pl-3.5 pr-10 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {newPassword && (
                  <div className="mt-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 grid grid-cols-2 gap-1 text-[11px]">
                    <div className={`flex items-center gap-1 ${hasMinLength ? 'text-emerald-700 font-semibold' : 'text-slate-400'}`}>
                      {hasMinLength ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      <span>Min. 8 Karakter</span>
                    </div>
                    <div className={`flex items-center gap-1 ${hasUppercase ? 'text-emerald-700 font-semibold' : 'text-slate-400'}`}>
                      {hasUppercase ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      <span>Huruf Besar</span>
                    </div>
                    <div className={`flex items-center gap-1 ${hasLowercase ? 'text-emerald-700 font-semibold' : 'text-slate-400'}`}>
                      {hasLowercase ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      <span>Huruf Kecil</span>
                    </div>
                    <div className={`flex items-center gap-1 ${hasSymbol ? 'text-emerald-700 font-semibold' : 'text-slate-400'}`}>
                      {hasSymbol ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      <span>Simbol (!@#)</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Konfirmasi Password */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Konfirmasi Password Baru *
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ketik ulang password baru"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setStep('request');
                    setError(null);
                  }}
                  className="px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  &larr; Ganti NIP/NIM
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Reset Password</span>
                </button>
              </div>
            </form>
          )}

          {step === 'done' && (
            <div className="text-center py-4 space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-900">Password Berhasil Direset!</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Kata sandi baru untuk <strong>{targetName}</strong> (<span className="font-mono">{targetEmail}</span>) telah tersimpan di sistem.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const loginEmail = targetEmail;
                  handleClose();
                  onResetSuccess(loginEmail);
                }}
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors flex items-center justify-center gap-2"
              >
                <span>Login dengan Password Baru</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
