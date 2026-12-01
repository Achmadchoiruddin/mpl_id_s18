import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import {
  Send,
  MessageCircle,
  QrCode,
  CheckCircle,
  AlertCircle,
  Copy,
  ExternalLink,
  RefreshCw,
  X,
} from 'lucide-react';
interface WhatsAppQRCodeProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WhatsAppQRCode: React.FC<WhatsAppQRCodeProps> = ({
  isOpen,
  onClose
}) => {
  const [phoneNumber, setPhoneNumber] = useState<string>('081213986335');
  const [message, setMessage] = useState<string>(
    'Halo! Notifikasi dari MPL Indonesia Season 18. Mohon konfirmasi kehadiran Anda.'
  );
  const [deliveryMethod, setDeliveryMethod] = useState<'BOT' | 'AUTO_REPLY'>('BOT');
  const [botStatus, setBotStatus] = useState<{
    isConnected: boolean;
    userNumber: string | null;
    autoReplyTrigger: string;
    status: string;
    qrCodeDataUrl: string | null;
    errorMessage: string | null;
  }>({
    isConnected: false,
    userNumber: null,
    autoReplyTrigger: 'INFO MPL',
    status: 'STOPPED',
    qrCodeDataUrl: null,
    errorMessage: null,
  });
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({
    type: null,
    message: '',
  });
  const qrContainerRef = useRef<HTMLDivElement>(null);
  const qrSizeClass = deliveryMethod === 'AUTO_REPLY' ? 'w-32 h-32' : 'w-44 h-44';

  const getWhatsAppApiUrl = () => window.location.port === '3000'
    ? `${window.location.protocol}//${window.location.hostname}:3001`
    : '';

  const getWhatsAppLink = () => {
    let cleanPhone = deliveryMethod === 'AUTO_REPLY'
      ? botStatus.userNumber || ''
      : phoneNumber.replace(/\D/g, '');
    if (deliveryMethod === 'AUTO_REPLY' && !botStatus.isConnected) {
      throw new Error('Hubungkan WhatsApp biasa sebagai perangkat tertaut terlebih dahulu.');
    }
    if (cleanPhone.startsWith('0')) cleanPhone = `62${cleanPhone.slice(1)}`;
    else if (!cleanPhone.startsWith('62')) cleanPhone = `62${cleanPhone}`;
    if (cleanPhone.length < 10 || cleanPhone.length > 15) {
      throw new Error('Masukkan nomor WhatsApp yang valid, termasuk kode negara.');
    }
    const url = new URL(`https://wa.me/${cleanPhone}`);
    url.searchParams.set('text', deliveryMethod === 'AUTO_REPLY' ? botStatus.autoReplyTrigger : message);
    return url.toString();
  };

  // Generate QR code as data URL
  const generateQRCode = async () => {
    if (!qrContainerRef.current) return;
    setIsGenerating(true);
    try {
      const url = getWhatsAppLink();
      const dataUrl = await QRCode.toDataURL(url, {
        width: 480,
        margin: 4,
        color: {
          dark: '#000000',
          light: '#ffffff',
        },
      });
      setQrDataUrl(dataUrl);
      setStatus({ type: null, message: '' });
    } catch (error) {
      setQrDataUrl('');
      setStatus({
        type: 'error',
        message: 'Gagal generate QR code: ' + (error as Error).message,
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // Send through the linked server bot; wa.me links cannot send without confirmation.
  const sendWhatsAppNotification = async () => {
    setIsSending(true);
    try {
      const cleanPhone = phoneNumber.replace(/\D/g, '');
      const normalizedPhone = cleanPhone.startsWith('0')
        ? `62${cleanPhone.slice(1)}`
        : cleanPhone.startsWith('62')
          ? cleanPhone
          : `62${cleanPhone}`;
      if (!/^62\d{8,13}$/.test(normalizedPhone)) {
        throw new Error('Masukkan nomor WhatsApp yang valid.');
      }
      if (!message.trim()) {
        throw new Error('Pesan notifikasi tidak boleh kosong.');
      }
      const response = await fetch(`${getWhatsAppApiUrl()}/api/whatsapp-bot/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: normalizedPhone,
          message: message.trim()
        })
      });
      const data = await response.json().catch(() => {
        throw new Error('Respons server bot tidak valid. Pastikan server WhatsApp berjalan.');
      });
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Bot WhatsApp gagal mengirim pesan.');
      }
      setStatus({ type: 'success', message: `Pesan berhasil dikirim melalui Bot WhatsApp ke +${normalizedPhone}.` });
    } catch (error) {
      setStatus({
        type: 'error',
        message: error instanceof Error ? error.message : 'Gagal mengirim pesan melalui bot WhatsApp.',
      });
    } finally {
      setIsSending(false);
    }
  };

  // Copy WhatsApp link to clipboard
  const copyWhatsAppLink = async () => {
    try {
      const link = getWhatsAppLink();
      await navigator.clipboard.writeText(link);
      setStatus({ type: 'success', message: 'Link WhatsApp disalin ke clipboard!' });
    } catch {
      setStatus({ type: 'error', message: 'Nomor WhatsApp tidak valid atau link gagal disalin.' });
    }
  };

  const openWhatsAppChat = () => {
    try {
      window.open(getWhatsAppLink(), '_blank', 'noopener,noreferrer');
    } catch (error) {
      setStatus({
        type: 'error',
        message: error instanceof Error ? error.message : 'Chat WhatsApp tidak dapat dibuka.'
      });
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    let restartRequested = false;
    const fetchBotStatus = async () => {
      try {
        const response = await fetch(`${getWhatsAppApiUrl()}/api/whatsapp-bot/status`);
        if (!response.ok) throw new Error('Status bot WhatsApp tidak dapat dibaca.');
        const data = await response.json();
        if (active) {
          setBotStatus({
            isConnected: data.isConnected === true,
            userNumber: typeof data.userNumber === 'string' ? data.userNumber : null,
            autoReplyTrigger: typeof data.autoReplyTrigger === 'string' ? data.autoReplyTrigger : 'INFO MPL',
            status: typeof data.status === 'string' ? data.status : 'STOPPED',
            qrCodeDataUrl: typeof data.qrCodeDataUrl === 'string' ? data.qrCodeDataUrl : null,
            errorMessage: typeof data.errorMessage === 'string' ? data.errorMessage : null,
          });
          if (data.status === 'STOPPED' && !restartRequested) {
            restartRequested = true;
            void fetch(`${getWhatsAppApiUrl()}/api/whatsapp-bot/restart`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
            }).catch(() => {});
          }
        }
      } catch {
        if (active) setBotStatus((current) => ({
          ...current,
          isConnected: false,
          userNumber: null,
          status: 'DISCONNECTED',
          qrCodeDataUrl: null,
        }));
      }
    };
    void fetchBotStatus();
    const interval = window.setInterval(fetchBotStatus, 3000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [isOpen]);

  // Clear status after delay
  useEffect(() => {
    if (status.type) {
      const timer = setTimeout(() => setStatus({ type: null, message: '' }), 4000);
      return () => clearTimeout(timer);
    }
  }, [status]);

  // Generate QR on mount and when inputs change
  useEffect(() => {
    if (isOpen) void generateQRCode();
  }, [
    isOpen,
    phoneNumber,
    message,
    deliveryMethod,
    botStatus.isConnected,
    botStatus.userNumber,
    botStatus.autoReplyTrigger
  ]);

  if (!isOpen) return null;
  const displayedQrDataUrl = botStatus.qrCodeDataUrl || qrDataUrl;
  const isPairingQr = !botStatus.isConnected && Boolean(botStatus.qrCodeDataUrl);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div
        className="bg-[#0b0e14] border border-slate-700 rounded-2xl p-6 md:p-8 w-full max-w-md shadow-2xl shadow-black/50 animate-in fade-in zoom-in duration-300"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-white mb-1">
              QR Code WhatsApp
            </h2>
            <p className="text-sm text-slate-400">
              {deliveryMethod === 'AUTO_REPLY'
                ? 'Gunakan WhatsApp biasa yang sudah tertaut; tidak perlu akun bisnis.'
                : 'Kirim otomatis lewat bot WhatsApp, atau scan QR untuk membuka chat.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* QR Code Display */}
        <div className="relative flex flex-col items-center mb-6">
          <div
            className="relative p-3 bg-white rounded-xl border border-slate-200"
            ref={qrContainerRef}
          >
            {isPairingQr && displayedQrDataUrl ? (
              <img
                src={displayedQrDataUrl}
                alt="QR Code untuk menghubungkan WhatsApp"
                className={`block rounded-lg ${qrSizeClass} max-w-full object-contain`}
              />
            ) : isGenerating ? (
              <div className={`flex ${qrSizeClass} items-center justify-center`}>
                <RefreshCw className="w-5 h-5 text-emerald-500 animate-spin" />
              </div>
            ) : displayedQrDataUrl ? (
              <img
                src={displayedQrDataUrl}
                alt={isPairingQr ? 'QR Code untuk menghubungkan WhatsApp' : 'QR Code untuk membuka chat WhatsApp'}
                className={`block rounded-lg ${qrSizeClass} max-w-full object-contain`}
              />
            ) : (
              <div className={`flex ${qrSizeClass} items-center justify-center`}>
                <QrCode className="w-8 h-8 text-slate-400" />
              </div>
            )}
          </div>

          <p className="mt-3 text-xs text-slate-500 text-center">
            {isPairingQr
              ? 'Buka WhatsApp di HP, masuk ke Perangkat Tertaut, lalu pindai QR ini untuk menghubungkan bot secara otomatis.'
              : botStatus.status === 'INITIALIZING'
                ? 'Menyiapkan QR WhatsApp. Jangan tutup halaman ini.'
                : botStatus.errorMessage
                  ? botStatus.errorMessage
                  : deliveryMethod === 'AUTO_REPLY'
              ? botStatus.isConnected && botStatus.userNumber
                ? `Scan QR untuk membuka WhatsApp dengan pesan "${botStatus.autoReplyTrigger}" terisi. Tekan Kirim agar bot membalas.`
                : 'Bot WhatsApp belum terhubung. Hubungkan akun biasa melalui Perangkat Tertaut terlebih dahulu.'
              : 'QR hanya membuka chat dengan pesan terisi. Untuk mengirim otomatis, gunakan tombol di bawah dan pastikan bot WhatsApp sudah tertaut.'}
          </p>
        </div>

        {/* Input Fields */}
        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Metode Pengiriman
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDeliveryMethod('BOT')}
                className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                  deliveryMethod === 'BOT'
                    ? 'border-emerald-500 bg-emerald-950/50 text-emerald-300'
                    : 'border-slate-600 bg-slate-800 text-slate-400'
                }`}
              >
                Kirim via Bot
              </button>
              <button
                type="button"
                onClick={() => setDeliveryMethod('AUTO_REPLY')}
                className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                  deliveryMethod === 'AUTO_REPLY'
                    ? 'border-sky-500 bg-sky-950/50 text-sky-300'
                    : 'border-slate-600 bg-slate-800 text-slate-400'
                }`}
              >
                QR Balas Otomatis
              </button>
            </div>
            {deliveryMethod === 'AUTO_REPLY' && (
              <p className="mt-2 text-[11px] text-slate-400">
                Pakai akun WhatsApp biasa. Balasan dikirim hanya saat menerima kata pemicu dari QR.
              </p>
            )}
          </div>

          {deliveryMethod === 'BOT' && <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Nomor WhatsApp
            </label>
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="08123456789"
              className="w-full px-3 py-2.5 rounded-lg bg-slate-800 border border-slate-600 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder-slate-500"
            />
          </div>}

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              {deliveryMethod === 'AUTO_REPLY' ? 'Kata Pemicu Balasan Otomatis' : 'Pesan Notifikasi'}
            </label>
            <textarea
              value={deliveryMethod === 'AUTO_REPLY' ? botStatus.autoReplyTrigger : message}
              onChange={(e) => setMessage(e.target.value)}
              readOnly={deliveryMethod === 'AUTO_REPLY'}
              rows={3}
              placeholder={deliveryMethod === 'AUTO_REPLY' ? 'Kata pemicu diatur di server' : 'Ketik pesan notifikasi...'}
              className="w-full px-3 py-2.5 rounded-lg bg-slate-800 border border-slate-600 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder-slate-500 resize-none"
            />
          </div>

          {deliveryMethod === 'AUTO_REPLY' && (
            <p className="text-[11px] text-slate-400">
              Pindai QR, lalu tekan Kirim satu kali di WhatsApp. Bot akan menjawab pesan dengan kata pemicu tersebut.
            </p>
          )}
        </div>

        {/* Status Message */}
        {status.type && (
          <div className={`mb-4 px-3 py-2 rounded-lg text-xs font-medium ${
            status.type === 'success'
              ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-300'
              : 'bg-rose-500/10 border border-rose-500/20 text-rose-400'
          }`}>
            <div className="flex items-center gap-2">
              {status.type === 'success' ? (
                <CheckCircle className="w-3.5 h-3.5" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5" />
              )}
              {status.message}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={deliveryMethod === 'AUTO_REPLY' ? openWhatsAppChat : sendWhatsAppNotification}
            disabled={isSending || (deliveryMethod === 'AUTO_REPLY' && !botStatus.isConnected)}
            className={`w-full py-3 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50 ${
              isSending
                ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-500 hover:to-teal-500 shadow-lg shadow-emerald-950/30'
            }`}
          >
            {isSending ? (
              <>
                <Send className="w-4 h-4 animate-spin" />
                Mengirim...
              </>
            ) : (
              <>
                <MessageCircle className="w-4 h-4" />
                {deliveryMethod === 'AUTO_REPLY' ? 'Buka Chat WhatsApp' : 'Kirim Otomatis'}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={copyWhatsAppLink}
            className="w-full py-3 rounded-lg bg-slate-800 border border-slate-600 text-slate-300 font-bold text-sm flex items-center justify-center gap-2 hover:bg-slate-700 hover:border-slate-500 transition-colors"
          >
            <Copy className="w-4 h-4" />
            Salin Link
          </button>
        </div>

        {/* Footer Info */}
        <div className="mt-6 pt-4 border-t border-slate-800/50 flex items-center justify-between text-xs">
          <span className="text-slate-500">
            Format: 628xxxxxxx (kode negara Indonesia)
          </span>
          <button
            type="button"
            onClick={() => {
              openWhatsAppChat();
            }}
            className="flex items-center gap-1 text-sky-400 hover:text-sky-300 transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            Buka di Browser
          </button>
        </div>
      </div>
    </div>
  );
};