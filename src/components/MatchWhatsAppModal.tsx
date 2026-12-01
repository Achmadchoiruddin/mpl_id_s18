import React, { useState, useEffect } from 'react';
import { Match, Team } from '../data/mplData';
import { TeamLogoAsset } from './TeamLogo';
import {
  X,
  Send,
  MessageCircle,
  Phone,
  QrCode,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Clock,
  MapPin,
  Calendar,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { NotificationHistoryEntry } from '../data/adminTypes';

interface MatchWhatsAppModalProps {
  isOpen: boolean;
  match: Match | null;
  teams: Record<string, Team>;
  onClose: () => void;
  onNotificationLogged?: (entry: Omit<NotificationHistoryEntry, 'id' | 'createdAt'>) => void;
}

export const MatchWhatsAppModal: React.FC<MatchWhatsAppModalProps> = ({
  isOpen,
  match,
  teams,
  onClose,
  onNotificationLogged
}) => {
  // Input form state
  const [phone, setPhone] = useState<string>(() => {
    try {
      return localStorage.getItem('mpl_user_wa_phone') || '081213986335';
    } catch {
      return '081213986335';
    }
  });

  const [recipientName, setRecipientName] = useState<string>(() => {
    try {
      return localStorage.getItem('mpl_user_wa_name') || 'Sobat MPL';
    } catch {
      return 'Sobat MPL';
    }
  });

  const [customNote, setCustomNote] = useState<string>('');
  const [showQrCode, setShowQrCode] = useState<boolean>(false);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [successInfo, setSuccessInfo] = useState<{
    sent: boolean;
    chatId?: string;
    messageId?: string;
    targetPhone?: string;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // WhatsApp Bot State
  const [botStatus, setBotStatus] = useState<{
    status: 'STOPPED' | 'INITIALIZING' | 'SCAN_QR' | 'AUTHENTICATED' | 'CONNECTED' | 'DISCONNECTED';
    isConnected: boolean;
    qrCodeDataUrl: string | null;
    userNumber: string | null;
    pushname: string | null;
    errorMessage: string | null;
  }>({
    status: 'INITIALIZING',
    isConnected: false,
    qrCodeDataUrl: null,
    userNumber: null,
    pushname: null,
    errorMessage: null
  });

  const [isRefreshingBot, setIsRefreshingBot] = useState<boolean>(false);

  // Polling WhatsApp Bot Status
  useEffect(() => {
    if (!isOpen) return;
    let active = true;

    const fetchBotStatus = async () => {
      try {
        const response = await fetch('/api/whatsapp-bot/status');
        if (response.ok && active) {
          const data = await response.json();
          setBotStatus(data);
        }
      } catch {}
    };

    fetchBotStatus();
    const interval = setInterval(fetchBotStatus, 3000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [isOpen]);

  if (!isOpen || !match) return null;

  const teamA = teams[match.teamAId];
  const teamB = teams[match.teamBId];

  // Build formatted message
  const buildMessage = () => {
    const nameStr = recipientName.trim() ? `Halo *${recipientName.trim()}*, ` : 'Halo! ';
    const lines = [
      `🎟️ *PENGINGAT JADWAL MPL ID SEASON 18*`,
      `${nameStr}ini pengingat jadwal laga seru MPL Indonesia Season 18:`,
      ``,
      `⚔️ *Laga:* *${teamA?.name || match.teamAId}* vs *${teamB?.name || match.teamBId}*`,
      match.matchTitle ? `🔥 *Rivalitas:* ${match.matchTitle}` : '',
      `🗓️ *Hari & Tanggal:* ${match.date}`,
      `⏰ *Pukul:* ${match.time} WIB`,
      `🏆 *Babak:* Week ${match.week} · Day ${match.day} (Best of 3)`,
      `📍 *Venue:* MPL Arena XO Hall, Jl. Tanjung Duren Barat, Jakarta Barat`,
      customNote.trim() ? `📝 *Catatan:* ${customNote.trim()}` : '',
      ``,
      `🔥 Ayo dukung tim favoritmu dan rasakan atmosfer panggung MPL Arena!`,
      `━━━━━━━━━━━━━━━━━━`,
      `_Pesan dikirim via Bot WhatsApp Resmi MPL ID S18 (wa.js)_`
    ].filter(Boolean);

    return lines.join('\n');
  };

  const cleanPhoneNumber = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (digits.startsWith('0')) {
      return `62${digits.slice(1)}`;
    }
    if (digits.startsWith('62')) {
      return digits;
    }
    return `62${digits}`;
  };

  const handleRestartBot = async () => {
    setIsRefreshingBot(true);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/whatsapp-bot/restart', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setBotStatus(data);
      }
    } catch {
      setErrorMessage('Gagal memulai ulang WhatsApp Bot.');
    } finally {
      setIsRefreshingBot(false);
    }
  };

  const handleSendViaBot = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!phone.trim()) {
      setErrorMessage('Nomor WhatsApp tujuan wajib diisi.');
      return;
    }

    const cleanPhone = cleanPhoneNumber(phone.trim());
    if (cleanPhone.length < 10) {
      setErrorMessage('Nomor WhatsApp tidak valid.');
      return;
    }

    try {
      localStorage.setItem('mpl_user_wa_phone', phone.trim());
      localStorage.setItem('mpl_user_wa_name', recipientName.trim());
    } catch {}

    const text = buildMessage();
    setIsSending(true);
    setErrorMessage(null);
    setSuccessInfo(null);

    try {
      const response = await fetch('/api/whatsapp-bot/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: cleanPhone,
          message: text
        })
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.success) {
        setSuccessInfo({
          sent: true,
          chatId: data.chatId,
          messageId: data.messageId,
          targetPhone: cleanPhone
        });

        if (onNotificationLogged) {
          onNotificationLogged({
            channel: 'WHATSAPP',
            senderName: botStatus.pushname ? `${botStatus.pushname} (wa.js)` : 'Bot WA MPL ID',
            senderClass: `Match-W${match.week}D${match.day}`,
            recipientName: recipientName.trim() || 'Pengunjung MPL',
            recipientPhone: phone.trim(),
            message: text,
            status: 'SENT'
          });
        }
      } else {
        setErrorMessage(data.error || 'Gagal mengirim pesan melalui WhatsApp Bot.');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Terjadi gangguan jaringan saat mengirim ke WhatsApp Bot.');
    } finally {
      setIsSending(false);
    }
  };

  const handleSendViaDirectLink = () => {
    const cleanPhone = cleanPhoneNumber(phone.trim());
    const text = buildMessage();
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');

    if (onNotificationLogged) {
      onNotificationLogged({
        channel: 'WHATSAPP',
        senderName: 'Pengunjung (Direct wa.me)',
        senderClass: `Match-W${match.week}D${match.day}`,
        recipientName: recipientName.trim() || 'Pengunjung MPL',
        recipientPhone: phone.trim(),
        message: text,
        status: 'SENT'
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-xl bg-gradient-to-b from-[#131b2c] via-[#0f1420] to-[#0a0d14] border border-amber-500/30 rounded-2xl shadow-2xl text-slate-100 overflow-hidden my-6">
        
        {/* Top Glow & Accent */}
        <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-amber-500 to-emerald-500" />

        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-extrabold text-base sm:text-lg text-white">
                  Notifikasi WA Sendiri (wa.js)
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase tracking-wider">
                  WhatsApp Web
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Kirim pengingat jadwal laga ke WhatsApp nomor kita secara langsung
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          
          {/* 1. Match Banner Preview */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-bold text-amber-400">Week {match.week} · Day {match.day}</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-500" />
                {match.date}, {match.time} WIB
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 py-2">
              {/* Team A */}
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center p-1 flex-shrink-0">
                  {teamA && <TeamLogoAsset logo={teamA.logo} alt={teamA.name} className="w-full h-full" />}
                </div>
                <div className="truncate">
                  <p className="font-bold text-sm text-white truncate">{teamA?.name || match.teamAId}</p>
                  <p className="text-[11px] text-slate-400">Rank #{teamA?.standing.rank ?? '-'}</p>
                </div>
              </div>

              {/* VS */}
              <div className="px-3 py-1 rounded-md bg-slate-800/80 border border-slate-700 text-xs font-black text-amber-400 flex-shrink-0">
                VS
              </div>

              {/* Team B */}
              <div className="flex items-center justify-end gap-2 flex-1 min-w-0 text-right">
                <div className="truncate">
                  <p className="font-bold text-sm text-white truncate">{teamB?.name || match.teamBId}</p>
                  <p className="text-[11px] text-slate-400">Rank #{teamB?.standing.rank ?? '-'}</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center p-1 flex-shrink-0">
                  {teamB && <TeamLogoAsset logo={teamB.logo} alt={teamB.name} className="w-full h-full" />}
                </div>
              </div>
            </div>

            <div className="mt-2 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3 text-red-400" />
                MPL Arena XO Hall, Jakarta Barat
              </span>
              <span className="text-amber-400 font-semibold uppercase">BO3 Regular Season</span>
            </div>
          </div>

          {/* 2. WhatsApp Bot Live Status Bar */}
          <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs">
                {botStatus.isConnected ? (
                  <>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="font-bold text-emerald-400">
                      Bot WA Aktif: +{botStatus.userNumber} {botStatus.pushname ? `(${botStatus.pushname})` : ''}
                    </span>
                  </>
                ) : botStatus.status === 'SCAN_QR' ? (
                  <>
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping" />
                    <span className="font-bold text-amber-400">Bot WA Siap · Perlu Scan QR Code</span>
                  </>
                ) : (
                  <>
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
                    <span className="font-semibold text-slate-300">Status Bot: {botStatus.status}</span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                {(botStatus.status === 'SCAN_QR' || botStatus.qrCodeDataUrl) && (
                  <button
                    type="button"
                    onClick={() => setShowQrCode((prev) => !prev)}
                    className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-amber-300 flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>{showQrCode ? 'Tutup QR' : 'Scan QR'}</span>
                    {showQrCode ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleRestartBot}
                  disabled={isRefreshingBot}
                  title="Mulai Ulang Bot WhatsApp"
                  className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingBot ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {/* QR Code Collapsible View */}
            {showQrCode && botStatus.qrCodeDataUrl && (
              <div className="mt-2 p-4 bg-white rounded-xl text-center shadow-lg">
                <p className="text-xs font-bold text-slate-900 mb-2">
                  Pindai QR ini di WhatsApp HP Anda: Perangkat Tertaut &gt; Tautkan Perangkat
                </p>
                <img
                  src={botStatus.qrCodeDataUrl}
                  alt="QR Code WhatsApp Bot"
                  className="w-48 h-48 mx-auto rounded border border-slate-300"
                />
                <p className="text-[11px] text-slate-500 mt-2">
                  Setelah di-scan, bot akan langsung otomatis terhubung dan siap kirim!
                </p>
              </div>
            )}
          </div>

          {/* 3. Form Input: No Kita & Nama */}
          <form onSubmit={handleSendViaBot} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1 flex items-center justify-between">
                <span>Nomor WhatsApp Tujuan (No Kita / Penerima):</span>
                <span className="text-[10px] text-emerald-400 font-normal">Wajib diisi</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-emerald-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Contoh: 081213986335 atau 6281213986335"
                  className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 focus:border-emerald-500 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none transition-colors"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Nama Anda / Penerima:
                </label>
                <input
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Contoh: Ahmad / Sobat MPL"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 focus:border-emerald-500 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Catatan Tambahan (Opsional):
                </label>
                <input
                  type="text"
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="Contoh: Jangan lupa nonton bareng!"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 focus:border-emerald-500 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Preview Box */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Preview Pesan WhatsApp yang Akan Dikirim:
              </label>
              <div className="p-3 rounded-lg bg-slate-950/90 border border-slate-800 text-slate-300 font-mono text-[11px] whitespace-pre-wrap leading-relaxed max-h-36 overflow-y-auto">
                {buildMessage()}
              </div>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-red-300 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold">{errorMessage}</p>
                  {!botStatus.isConnected && (
                    <p className="mt-1 text-[11px] text-red-200">
                      Tips: Anda dapat menghubungkan bot dengan klik <b>"Scan QR"</b> di atas, atau gunakan tombol fallback <b>"Kirim via wa.me"</b> di bawah.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Success Message */}
            {successInfo?.sent && (
              <div className="p-3 rounded-lg bg-emerald-950/70 border border-emerald-500/50 text-emerald-300 text-xs flex items-start gap-2 animate-fadeIn">
                <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Notifikasi Berhasil Dikirim via WhatsApp Bot!</p>
                  <p className="text-[11px] text-emerald-200 mt-0.5">
                    Pesan telah diteruskan ke nomor <b>+{successInfo.targetPhone}</b> via wa.js. Periksa WhatsApp HP Anda sekarang!
                  </p>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row gap-2">
              <button
                type="submit"
                disabled={isSending}
                className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/50 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSending ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Mengirim via Bot WA...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Kirim via Bot WhatsApp (wa.js)</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleSendViaDirectLink}
                className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                title="Kirim menggunakan WhatsApp Web atau Aplikasi WhatsApp Anda"
              >
                <ExternalLink className="w-4 h-4 text-emerald-400" />
                <span>Kirim via wa.me</span>
              </button>
            </div>
          </form>

        </div>

        {/* Footer info */}
        <div className="p-3 bg-slate-950 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Integrasi Langsung whatsapp-web.js (wa.js)
          </span>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
