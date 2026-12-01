import React, { useState, useEffect } from 'react';
import { X, Lock, Eye, EyeOff, LogIn } from 'lucide-react';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: () => void;
}

interface AdminAccount {
  email: string;
  password: string;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Bersihkan form saat modal dibuka
  useEffect(() => {
    if (isOpen) {
      setError('');
      setSuccessMsg('');
      setShowPassword(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const DEFAULT_ADMIN: AdminAccount = { email: 'admin@mpl.id', password: 'admin123' };

  const getStoredAccounts = (): AdminAccount[] => {
    const list: AdminAccount[] = [{ ...DEFAULT_ADMIN }];
    try {
      const raw = localStorage.getItem('mpl_admin_accounts');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          parsed.forEach((acc: any) => {
            if (acc && typeof acc.email === 'string' && typeof acc.password === 'string') {
              const cleanMail = acc.email.trim().toLowerCase();
              if (!list.some(a => a.email.toLowerCase() === cleanMail)) {
                list.push({ email: cleanMail, password: acc.password.trim() });
              }
            }
          });
        }
      }
      // Cek legacy single credential jika ada
      const legacyRaw = localStorage.getItem('mpl_admin_credentials');
      if (legacyRaw) {
        const legacy = JSON.parse(legacyRaw);
        if (legacy?.email && legacy?.password) {
          const cleanMail = String(legacy.email).trim().toLowerCase();
          if (!list.some(a => a.email.toLowerCase() === cleanMail)) {
            list.push({ email: cleanMail, password: String(legacy.password).trim() });
          }
        }
      }
    } catch {
      // Abaikan error parse
    }
    return list;
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();

    if (!cleanEmail || !cleanPass) {
      setError('Silakan masukkan email dan kata sandi Anda.');
      return;
    }

    const accounts = getStoredAccounts();

    // Cek kecocokan dengan master admin default atau akun tersimpan lainnya
    const isMasterAdmin = (cleanEmail === DEFAULT_ADMIN.email && cleanPass === DEFAULT_ADMIN.password);
    const matchedAccount = isMasterAdmin
      ? DEFAULT_ADMIN
      : accounts.find(
          (acc) => acc.email.toLowerCase() === cleanEmail && acc.password === cleanPass
        );

    if (!matchedAccount) {
      setError('Email atau kata sandi tidak cocok. Silakan coba lagi.');
      return;
    }

    // Pastikan akun tersimpan di localStorage
    try {
      localStorage.setItem('mpl_admin_accounts', JSON.stringify(accounts));
    } catch {
      // Abaikan jika localStorage dibatasi
    }

    localStorage.setItem(
      'mpl_current_admin',
      JSON.stringify({ name: 'Operator', email: matchedAccount.email })
    );

    setSuccessMsg('Verifikasi berhasil! Membuka Dashboard...');
    setTimeout(() => {
      onLoginSuccess();
    }, 600);
  };

  const handleFillDefault = () => {
    setEmail(DEFAULT_ADMIN.email);
    setPassword(DEFAULT_ADMIN.password);
    setError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#101624] border border-amber-500/40 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden relative">
        
        {/* Glow decoration */}
        <div className="absolute top-0 right-0 w-36 h-36 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-red-600 flex items-center justify-center text-black font-black text-lg shadow-md shadow-amber-500/30">
              <Lock className="w-5 h-5 text-black" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-extrabold text-base text-white">
                  Portal Operator MPL ID
                </h3>
                <span className="bg-amber-400 text-black text-[9px] font-black px-1.5 py-0.5 rounded uppercase">
                  Login
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Masuk ke panel manajemen pertandingan & turnamen
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 pt-4 space-y-4">
          {error && (
            <div className="p-3 bg-red-950/60 border border-red-500/50 rounded-xl text-xs text-red-300 flex items-center gap-2">
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-950/60 border border-emerald-500/50 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-3.5">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1.5">Email Operator Turnamen:</label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1.5">Kata Sandi (Password):</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi..."
                className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl px-3.5 py-2.5 pr-10 text-xs focus:outline-none focus:border-amber-500 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-amber-500/25 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            <span>Masuk ke Dashboard Operator</span>
          </button>
          </form>

          {/* Quick Demo Credentials */}
          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
            <span>Akun Default: <strong className="text-amber-400">admin@mpl.id</strong> / <strong className="text-amber-400">admin123</strong></span>
            <button
              type="button"
              onClick={handleFillDefault}
              className="text-amber-400 hover:text-amber-300 underline font-semibold cursor-pointer"
            >
              Isi Otomatis
            </button>
          </div>

      </div>
    </div>
    </div>
  );
};
