import React, { useState, useEffect } from 'react';
import {
  X,
  Send,
  MessageCircle,
  Phone,
  User,
  GraduationCap,
  History,
  CheckCircle,
  XCircle,
  Clock,
  Trash2,
  RotateCcw,
  BookOpen,
  Sparkles,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Copy,
  Check,
  RefreshCw
} from 'lucide-react';
import {
  NotificationHistoryEntry,
  ContactEntry,
  ClassEntry,
  INITIAL_CONTACTS,
  INITIAL_CLASSES
} from '../data/adminTypes';

interface UserNotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  notificationHistory: NotificationHistoryEntry[];
  onNotificationLogged: (entry: Omit<NotificationHistoryEntry, 'id' | 'createdAt'>) => void;
  onDeleteNotificationHistory?: (id: string) => void;
}

export const UserNotificationModal: React.FC<UserNotificationModalProps> = ({
  isOpen,
  onClose,
  notificationHistory,
  onNotificationLogged,
  onDeleteNotificationHistory
}) => {
  // Navigation: Kirim Notifikasi vs Riwayat Notifikasi
  const [activeTab, setActiveTab] = useState<'SEND' | 'HISTORY'>('SEND');

  // 1. Pilih WhatsApp atau Telegram
  const [channel, setChannel] = useState<'WHATSAPP' | 'TELEGRAM' | 'BOTH'>('BOTH');

  // 2. Masukkan nama dan kelas
  const [senderName, setSenderName] = useState<string>(() => {
    try {
      return localStorage.getItem('mpl_notify_sender_name') || 'Yaudin';
    } catch {
      return 'Yaudin';
    }
  });

  const [senderClass, setSenderClass] = useState<string>(() => {
    try {
      return localStorage.getItem('mpl_notify_sender_class') || '7A-SEN';
    } catch {
      return '7A-SEN';
    }
  });

  // 3. Masukkan nomor HP & Nama penerima
  const [recipientPhone, setRecipientPhone] = useState<string>('081213986335');
  const [recipientName, setRecipientName] = useState<string>('Ahmad Faisal Pratama');

  // 4. Tulis pesan
  const [message, setMessage] = useState<string>(
    'Halo! Mengingatkan jadwal pertandingan MPL ID Season 18 hari ini. Mohon hadir tepat waktu di MPL Arena XO Hall.'
  );

  // 5. Kontak Tersimpan (Pilih kontak penerima)
  const [contacts, setContacts] = useState<ContactEntry[]>(() => {
    try {
      const saved = localStorage.getItem('mpl_saved_contacts');
      return saved ? (JSON.parse(saved) as ContactEntry[]) : INITIAL_CONTACTS;
    } catch {
      return INITIAL_CONTACTS;
    }
  });

  const [classList] = useState<ClassEntry[]>(() => {
    try {
      const saved = localStorage.getItem('mpl_class_list');
      return saved ? (JSON.parse(saved) as ClassEntry[]) : INITIAL_CLASSES;
    } catch {
      return INITIAL_CLASSES;
    }
  });

  const [selectedContactId, setSelectedContactId] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);
  const [isRestartingBot, setIsRestartingBot] = useState<boolean>(false);
  const [botStatus, setBotStatus] = useState<{
    status: string;
    isConnected: boolean;
    localStatus: string;
    fonnteConfigured: boolean;
    userNumber: string | null;
    errorMessage: string | null;
  }>({
    status: 'INITIALIZING',
    isConnected: false,
    localStatus: 'INITIALIZING',
    fonnteConfigured: false,
    userNumber: null,
    errorMessage: null
  });
  const [telegramStatus, setTelegramStatus] = useState<{
    configured: boolean;
    botReady: boolean;
    chatReady: boolean;
    chatIdConfigured?: boolean;
    botUsername: string | null;
    chatTitle: string | null;
    error: string | null;
  }>({
    configured: false,
    botReady: false,
    chatReady: false,
    botUsername: null,
    chatTitle: null,
    error: null
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [manualWhatsAppUrl, setManualWhatsAppUrl] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;

    const fetchBotStatus = async () => {
      try {
        const response = await fetch('/api/whatsapp-bot/status');
        if (response.ok && active) {
          setBotStatus(await response.json());
        } else if (active) {
          setBotStatus((current) => ({
            ...current,
            status: 'UNAVAILABLE',
            isConnected: false,
            localStatus: 'UNAVAILABLE',
            fonnteConfigured: false,
            userNumber: null
          }));
        }
      } catch {
        if (active) {
          setBotStatus((current) => ({
            ...current,
            status: 'UNAVAILABLE',
            isConnected: false,
            localStatus: 'UNAVAILABLE',
            fonnteConfigured: false,
            userNumber: null
          }));
        }
      }
    };

    fetchBotStatus();
    const interval = setInterval(fetchBotStatus, 3000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const fetchTelegramStatus = async () => {
      try {
        const response = await fetch('/api/telegram-notifications/status');
        if (response.ok && active) {
          setTelegramStatus(await response.json());
        } else if (active) {
          setTelegramStatus({
            configured: false,
            botReady: false,
            chatReady: false,
            botUsername: null,
            chatTitle: null,
            error: 'Server Telegram tidak tersedia.'
          });
        }
      } catch {
        if (active) {
          setTelegramStatus({
            configured: false,
            botReady: false,
            chatReady: false,
            botUsername: null,
            chatTitle: null,
            error: 'Tidak dapat menghubungi server Telegram.'
          });
        }
      }
    };
    fetchTelegramStatus();
    const interval = setInterval(fetchTelegramStatus, 15000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [isOpen]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => {
      setToastMessage(null);
      setManualWhatsAppUrl(null);
    }, manualWhatsAppUrl ? 12000 : 3500);
    return () => clearTimeout(timer);
  }, [toastMessage, manualWhatsAppUrl]);

  if (!isOpen) return null;

  const handleRestartBot = async () => {
    setIsRestartingBot(true);
    try {
      const response = await fetch('/api/whatsapp-bot/restart', { method: 'POST' });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setToastMessage(data.error || 'Gagal memulai ulang bot WhatsApp.');
        return;
      }
      setBotStatus(data);
      setToastMessage('Bot WhatsApp dimulai ulang. Tunggu QR muncul untuk menghubungkan akun.');
    } catch {
      setToastMessage('Tidak dapat menghubungi server untuk memulai ulang bot WhatsApp.');
    } finally {
      setIsRestartingBot(false);
    }
  };

  // Handle pilih kontak penerima
  const handleSelectContact = (contactId: string) => {
    setSelectedContactId(contactId);
    if (!contactId) return;

    const matched = contacts.find((c) => c.id === contactId);
    if (matched) {
      setRecipientPhone(matched.phone);
      setRecipientName(matched.name);
      if (matched.classId) {
        setSenderClass(matched.classId);
      }
      setToastMessage(`Kontak "${matched.name}" berhasil dipilih!`);
    }
  };

  // Quick message templates
  const quickTemplates = [
    {
      title: 'Jadwal Hari Ini',
      text: 'Halo {nama}! Mengingatkan jadwal pertandingan MPL ID Season 18 hari ini. Jangan sampai ketinggalan serunya live match!'
    },
    {
      title: 'Ajakan Nobar',
      text: 'Hai {nama}! Ayo nobar MPL ID Season 18 bareng teman-teman kelas {kelas}. Mulai pukul 15:00 WIB di MPL Arena XO Hall.'
    },
    {
      title: 'Tiket & Akses Gate',
      text: 'Halo {nama}! Tiket MPL ID Season 18 Anda telah siap. Harap siapkan barcode / kode booking saat scan di Gate XO Hall.'
    },
    {
      title: 'Update Klasemen',
      text: 'Info MPL ID Season 18: Klasemen pekan ini semakin sengit! Cek posisi tim favorit Anda di website resmi MPL ID S18.'
    }
  ];

  const handleApplyQuickTemplate = (templateText: string) => {
    const formatted = templateText
      .replace(/{nama}/g, recipientName || 'Sobat')
      .replace(/{kelas}/g, senderClass || '7A-SEN')
      .replace(/{no_hp}/g, recipientPhone || '08xx');
    setMessage(formatted);
    setToastMessage('Template pesan berhasil diterapkan!');
  };

  // Format pesan final
  const buildFormattedMessage = () => {
    return [
      `📢 *NOTIFIKASI RESMI MPL ID S18*`,
      `👤 *Nama:* ${senderName.trim()}`,
      `🏫 *Kelas:* ${senderClass.trim()}`,
      `📱 *No. HP:* ${recipientPhone.trim()}${recipientName.trim() ? ` (${recipientName.trim()})` : ''}`,
      `─────────────────────`,
      `💬 *Pesan:*`,
      message.trim()
    ].join('\n');
  };

  // 6. Kirim notifikasi
  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!recipientPhone.trim()) {
      setToastMessage('Nomor HP penerima wajib diisi.');
      return;
    }
    if (!message.trim()) {
      setToastMessage('Pesan notifikasi tidak boleh kosong.');
      return;
    }
    if (!senderName.trim()) {
      setToastMessage('Nama pengirim wajib diisi.');
      return;
    }
    setIsSending(true);
    setManualWhatsAppUrl(null);

    // Save sender identity to localStorage for future use
    try {
      localStorage.setItem('mpl_notify_sender_name', senderName.trim());
      localStorage.setItem('mpl_notify_sender_class', senderClass.trim());
    } catch {}

    const cleanDigits = recipientPhone.replace(/\D/g, '');
    const cleanPhone = cleanDigits.startsWith('0')
      ? `62${cleanDigits.slice(1)}`
      : cleanDigits.startsWith('62')
        ? cleanDigits
        : `62${cleanDigits}`;

    const formattedText = buildFormattedMessage();
    const sentChannels: string[] = [];
    const failures: string[] = [];
    let whatsappFallbackUrl: string | null = null;
    const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(formattedText)}`;
    const recordResult = (targetChannel: 'WHATSAPP' | 'TELEGRAM', status: 'SENT' | 'FAILED') => {
      onNotificationLogged({
        channel: targetChannel,
        senderName: senderName.trim(),
        senderClass: senderClass.trim(),
        recipientPhone: recipientPhone.trim(),
        recipientName: recipientName.trim(),
        status,
        message: message.trim()
      });
    };

    try {
      if (channel === 'WHATSAPP' || channel === 'BOTH') {
        if (!botStatus.isConnected && !botStatus.fonnteConfigured) {
          whatsappFallbackUrl = whatsappUrl;
          if (channel === 'WHATSAPP') {
            window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
            sentChannels.push('WhatsApp (Manual)');
            recordResult('WHATSAPP', 'SENT');
          } else {
            failures.push('Bot WhatsApp belum terhubung.');
            recordResult('WHATSAPP', 'FAILED');
          }
        } else {
          try {
            const response = await fetch('/api/whatsapp-bot/send', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                to: cleanPhone,
                message: formattedText,
                senderName: senderName.trim(),
                senderClass: senderClass.trim(),
                recipientName: recipientName.trim()
              }),
              signal: typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal
                ? AbortSignal.timeout(60000)
                : undefined
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok || !data.success) {
              throw new Error(data.error || 'Bot WhatsApp gagal mengirim pesan.');
            }
            sentChannels.push('WhatsApp');
            recordResult('WHATSAPP', 'SENT');
          } catch (error) {
            const errorMessage = error instanceof Error && error.name === 'TimeoutError'
              ? 'Waktu tunggu pengiriman habis. Periksa koneksi Fonnte dan server WhatsApp.'
              : error instanceof Error
                ? error.message
                : 'gagal mengirim pesan.';
            failures.push(`WhatsApp: ${errorMessage}`);
            whatsappFallbackUrl = whatsappUrl;
            recordResult('WHATSAPP', 'FAILED');
          }
        }
      }

      if (channel === 'TELEGRAM' || channel === 'BOTH') {
        try {
          const response = await fetch('/api/telegram-notifications', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'DIRECT_MESSAGE',
              senderName: senderName.trim(),
              senderClass: senderClass.trim(),
              recipientPhone: recipientPhone.trim(),
              recipientName: recipientName.trim(),
              message: message.trim()
            })
          });
          const data = await response.json().catch(() => ({}));
          if (!response.ok || !data.success) {
            throw new Error(data.error || 'Bot Telegram gagal mengirim pesan.');
          }
          sentChannels.push('Telegram');
          recordResult('TELEGRAM', 'SENT');
        } catch (error) {
          failures.push(`Telegram: ${error instanceof Error ? error.message : 'gagal mengirim pesan.'}`);
          recordResult('TELEGRAM', 'FAILED');
        }
      }
    } finally {
      setIsSending(false);
    }

    const summary = sentChannels.length
      ? `Terkirim via ${sentChannels.join(' & ')}.`
      : whatsappFallbackUrl
        ? 'Pengiriman otomatis gagal. Pesan siap dikirim manual lewat WhatsApp.'
        : 'Pesan tidak berhasil dikirim.';
    setManualWhatsAppUrl(whatsappFallbackUrl);
    setToastMessage([summary, ...failures].join(' '));
  };

  // Re-send / Load from history
  const handleResendFromHistory = (item: NotificationHistoryEntry) => {
    if (item.recipientPhone) setRecipientPhone(item.recipientPhone);
    if (item.recipientName) setRecipientName(item.recipientName);
    if (item.senderName) setSenderName(item.senderName);
    if (item.senderClass) setSenderClass(item.senderClass);
    if (item.message) setMessage(item.message);
    if (item.channel === 'WHATSAPP' || item.channel === 'TELEGRAM') {
      setChannel(item.channel);
    }
    setActiveTab('SEND');
    setToastMessage('Data notifikasi dimuat kembali ke formulir pengiriman.');
  };

  // Copy text helper
  const handleCopyText = (text: string, id: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
      setToastMessage('Pesan disalin ke clipboard!');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-1.5 sm:p-4 bg-black/85 backdrop-blur-md">
      <div className="relative flex max-h-[96dvh] w-full max-w-3xl flex-col rounded-2xl sm:rounded-3xl border border-slate-700/80 bg-gradient-to-b from-[#131926] via-[#0d121c] to-[#090d14] text-slate-100 shadow-2xl overflow-hidden animate-in fade-in duration-200">
        
        {/* Floating Toast */}
        {toastMessage && (
          <div role="status" className="absolute left-2 right-2 top-2 z-50 mx-auto flex max-w-xl flex-wrap items-center justify-center gap-2 rounded-xl bg-amber-500 px-3 py-2 text-center text-xs font-bold text-black shadow-2xl sm:left-1/2 sm:right-auto sm:top-4 sm:-translate-x-1/2 sm:flex-nowrap sm:px-4">
            <CheckCircle className="w-4 h-4" />
            <span>{toastMessage}</span>
            {manualWhatsAppUrl && (
              <a
                href={manualWhatsAppUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg bg-emerald-700 px-3 py-1.5 font-bold text-white hover:bg-emerald-800"
              >
                Buka WhatsApp
              </a>
            )}
          </div>
        )}

        {/* Modal Header */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-800/80 px-3 py-3 sm:px-6 sm:py-5 bg-slate-900/60">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="flex -space-x-2">
              <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/30">
                <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5 fill-white" />
              </div>
              <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500 text-white shadow-lg shadow-sky-500/30">
                <Send className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-white" />
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1 sm:gap-2">
                <h3 className="font-display font-extrabold text-sm sm:text-lg leading-tight text-white">
                  Kirim Notifikasi Pengguna
                </h3>
                <span className="shrink-0 rounded bg-amber-400 px-1.5 py-0.5 text-[9px] sm:px-2 sm:text-[10px] font-black uppercase text-black">
                  MPL S18
                </span>
              </div>
              <p className="mt-0.5 text-[10px] leading-snug sm:text-xs text-slate-400">
                Pilih WhatsApp / Telegram, isi data, pilih kontak, dan kirim notifikasi secara instan.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="shrink-0 rounded-xl bg-slate-800/80 p-1.5 sm:p-2 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Tutup Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation: Kirim Notifikasi vs Riwayat Notifikasi */}
        <div className="flex shrink-0 gap-2 overflow-x-auto border-b border-slate-800/80 bg-slate-950/40 px-2 pt-2 text-xs sm:px-6 sm:pt-3 [&>button]:shrink-0">
          <button
            onClick={() => setActiveTab('SEND')}
            className={`whitespace-nowrap pb-2.5 px-2 sm:pb-3 sm:px-3 font-bold border-b-2 flex items-center gap-2 cursor-pointer transition-all ${
              activeTab === 'SEND'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Kirim Notifikasi</span>
          </button>

          <button
            onClick={() => setActiveTab('HISTORY')}
            className={`whitespace-nowrap pb-2.5 px-2 sm:pb-3 sm:px-3 font-bold border-b-2 flex items-center gap-2 cursor-pointer transition-all ${
              activeTab === 'HISTORY'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Lihat Riwayat Notifikasi</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-800 text-[10px] font-mono text-slate-300">
              {notificationHistory.length}
            </span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 sm:p-6 space-y-5 sm:space-y-6">

          {/* TAB 1: FORM PENGIRIMAN NOTIFIKASI */}
          {activeTab === 'SEND' && (
            <form onSubmit={handleSendNotification} className="space-y-5">
              
              {/* 1. Pilih WhatsApp atau Telegram */}
              <div>
                <label className="text-xs font-bold text-slate-300 mb-2 flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-[10px] font-black text-black">
                    1
                  </span>
                  <span>Pilih Saluran Pengiriman (WhatsApp atau Telegram):</span>
                </label>
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
                  <button
                    type="button"
                    onClick={() => setChannel('WHATSAPP')}
                    className={`flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 px-2 sm:py-3 sm:px-3 rounded-xl border text-[11px] sm:text-xs font-bold cursor-pointer transition-all ${
                      channel === 'WHATSAPP'
                        ? 'border-emerald-500 bg-emerald-950/60 text-emerald-300 ring-2 ring-emerald-500/40 shadow-lg shadow-emerald-950'
                        : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-white'
                    }`}
                  >
                    <MessageCircle className="w-4 h-4 shrink-0 text-emerald-400 fill-emerald-400/20" />
                    <span>WhatsApp</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setChannel('TELEGRAM')}
                    className={`flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 px-2 sm:py-3 sm:px-3 rounded-xl border text-[11px] sm:text-xs font-bold cursor-pointer transition-all ${
                      channel === 'TELEGRAM'
                        ? 'border-sky-500 bg-sky-950/60 text-sky-300 ring-2 ring-sky-500/40 shadow-lg shadow-sky-950'
                        : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-white'
                    }`}
                  >
                    <Send className="w-4 h-4 shrink-0 text-sky-400" />
                    <span>Telegram</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setChannel('BOTH')}
                    className={`flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 px-2 sm:py-3 sm:px-3 rounded-xl border text-[11px] sm:text-xs font-bold cursor-pointer transition-all ${
                      channel === 'BOTH'
                        ? 'border-amber-500 bg-amber-950/60 text-amber-300 ring-2 ring-amber-500/40 shadow-lg shadow-amber-950'
                        : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-white'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 shrink-0 text-amber-400" />
                    <span>Keduanya</span>
                  </button>
                </div>
                <p className="mt-2 text-[11px] text-slate-400">
                  WhatsApp dikirim ke nomor penerima. Telegram dikirim ke chat ID bot yang dikonfigurasi di server.
                </p>
              </div>

              {(channel === 'TELEGRAM' || channel === 'BOTH') && (
                <div className="rounded-xl border border-sky-500/20 bg-sky-950/20 p-3 text-xs">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className={telegramStatus.configured && telegramStatus.botReady && telegramStatus.chatReady
                        ? 'font-semibold text-sky-300'
                        : 'font-semibold text-amber-300'}>
                        {telegramStatus.configured && telegramStatus.botReady && telegramStatus.chatReady
                          ? `Telegram siap${telegramStatus.chatTitle ? `: ${telegramStatus.chatTitle}` : ''}`
                          : 'Telegram belum siap'}
                      </p>
                      <p className="mt-1 text-slate-400">
                        {telegramStatus.error || 'Mengecek bot dan chat admin...'}
                      </p>
                    </div>
                    <Send className="h-4 w-4 shrink-0 text-sky-400" />
                  </div>
                  {!telegramStatus.chatReady && (
                    <>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <a
                          href={`https://web.telegram.org/k/#@${telegramStatus.botUsername || 'enyeng_icall_bot'}`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1.5 rounded-lg border border-sky-500/30 bg-sky-950/40 px-3 py-2 text-xs font-semibold text-sky-300 hover:bg-sky-900/50"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Buka Telegram Web
                        </a>
                        <a
                          href={`https://t.me/${telegramStatus.botUsername || 'enyeng_icall_bot'}?start=connect`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Buka aplikasi Telegram
                        </a>
                      </div>
                      <p className="mt-2 text-slate-400">
                        Masuk ke Telegram jika diminta, lalu tekan Start. Chat akan tersambung otomatis; tidak perlu memasukkan Chat ID.
                      </p>
                    </>
                  )}
                </div>
              )}

              {(channel === 'WHATSAPP' || channel === 'BOTH') && (
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-start gap-2 text-xs">
                      <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                      <div>
                        {botStatus.localStatus === 'CONNECTED' ? (
                          <p className="font-semibold text-emerald-300">
                            WhatsApp terhubung{botStatus.userNumber ? `: +${botStatus.userNumber}` : ''}
                          </p>
                        ) : botStatus.fonnteConfigured ? (
                          <p className="font-semibold text-emerald-300">
                            WhatsApp otomatis aktif (Fonnte API)
                          </p>
                        ) : botStatus.status === 'UNAVAILABLE' ? (
                          <p className="font-semibold text-amber-300">
                            Mode WhatsApp Manual (wa.me)
                          </p>
                        ) : (
                          <p className="font-semibold text-slate-300">
                            Bot WhatsApp belum terhubung ({botStatus.status})
                          </p>
                        )}
                      </div>
                    </div>
                    {!botStatus.isConnected && botStatus.status !== 'UNAVAILABLE' && (
                      <button
                        type="button"
                        onClick={handleRestartBot}
                        disabled={isRestartingBot}
                        className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-50"
                      >
                        <RefreshCw className={`h-3.5 w-3.5 ${isRestartingBot ? 'animate-spin' : ''}`} />
                        Mulai ulang
                      </button>
                    )}
                  </div>
                  {botStatus.errorMessage && (
                    <p className="mt-2 text-xs text-rose-300">{botStatus.errorMessage}</p>
                  )}
                  {botStatus.status === 'UNAVAILABLE' && (
                    <p className="mt-2 text-xs text-slate-400">
                      Server bot WhatsApp tidak tersedia di hosting ini. Pesan WhatsApp akan dibuka langsung lewat aplikasi WhatsApp (wa.me).
                    </p>
                  )}
                </div>
              )}

              {/* 2. Masukkan Nama dan Kelas */}
              <div>
                <label className="text-xs font-bold text-slate-300 mb-2 flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-[10px] font-black text-black">
                    2
                  </span>
                  <span>Masukkan Nama Pengirim dan Kelas:</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                    <input
                      type="text"
                      required
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="Nama Pengirim (contoh: Yaudin)"
                      className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
                    />
                  </div>

                  <div className="relative">
                    <GraduationCap className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                    <input
                      type="text"
                      required
                      value={senderClass}
                      onChange={(e) => setSenderClass(e.target.value)}
                      placeholder="Identitas Kelas (contoh: 7A-SEN)"
                      list="class-suggestions"
                      className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
                    />
                    <datalist id="class-suggestions">
                      {classList.map((cls) => (
                        <option key={cls.id} value={cls.code}>
                          {cls.name}
                        </option>
                      ))}
                    </datalist>
                  </div>
                </div>
              </div>

              {/* 3. Pilih Kontak Penerima atau Masukkan No. HP */}
              <div>
                <label className="text-xs font-bold text-slate-300 mb-2 flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-[10px] font-black text-black">
                    3
                  </span>
                  <span>Pilih Kontak Penerima & Nomor HP Tujuan:</span>
                </label>

                {/* Dropdown Kontak Tersimpan */}
                <div className="mb-3">
                  <select
                    value={selectedContactId}
                    onChange={(e) => handleSelectContact(e.target.value)}
                    className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl px-3 py-2.5 text-xs text-amber-300 font-semibold focus:outline-none focus:border-amber-400 cursor-pointer"
                  >
                    <option value="">-- Pilih dari Kontak Tersimpan ({contacts.length} kontak) --</option>
                    {contacts.map((c) => (
                      <option key={c.id} value={c.id}>
                        👤 {c.name} — {c.phone} ({c.classId || 'Umum'})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Nomor HP & Nama Penerima Manual */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                    <input
                      type="tel"
                      required
                      value={recipientPhone}
                      onChange={(e) => setRecipientPhone(e.target.value)}
                      placeholder="Nomor HP Penerima (contoh: 081213986335)"
                      className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white font-mono placeholder-slate-500 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
                    />
                  </div>

                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                    <input
                      type="text"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="Nama Penerima (opsional, contoh: Faisal)"
                      className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
                    />
                  </div>
                </div>
              </div>

              {/* 4. Tulis Pesan */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-[10px] font-black text-black">
                      4
                    </span>
                    <span>Tulis Pesan Notifikasi:</span>
                  </label>
                  <span className="text-[11px] text-slate-500">
                    {message.length} karakter
                  </span>
                </div>

                {/* Quick Template Chips */}
                <div className="flex flex-wrap gap-1.5 mb-2">
                  <span className="text-[10px] text-slate-400 flex items-center gap-1 mr-1">
                    <BookOpen className="w-3 h-3 text-amber-400" />
                    <span>Template Cepat:</span>
                  </span>
                  {quickTemplates.map((t, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleApplyQuickTemplate(t.text)}
                      className="px-2 py-0.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white text-[10px] font-medium transition-colors cursor-pointer border border-slate-700/60"
                    >
                      {t.title}
                    </button>
                  ))}
                </div>

                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ketik isi pesan notifikasi di sini..."
                  className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 leading-relaxed"
                />
              </div>

              {/* Live Preview Balon Pesan */}
              <div className="rounded-2xl border border-slate-800 bg-[#090d14] p-3 text-xs">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  Pratinjau Pesan yang Akan Diterima:
                </span>
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3 text-emerald-200 font-mono text-[11px] whitespace-pre-wrap leading-relaxed shadow-inner">
                  {buildFormattedMessage()}
                </div>
              </div>

              {/* 5. Kirim Notifikasi Button */}
              <div className="space-y-2.5">
                <button
                  type="submit"
                  disabled={isSending}
                  className={`w-full py-3.5 px-4 rounded-xl font-display font-extrabold text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-lg transition-all ${
                    channel === 'WHATSAPP'
                      ? 'bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-black shadow-emerald-500/20'
                      : channel === 'TELEGRAM'
                        ? 'bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white shadow-sky-500/20'
                        : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black shadow-amber-500/20'
                  }`}
                >
                  <Send className="w-4 h-4 shrink-0" />
                  <span>
                    {isSending
                      ? 'Mengirim Notifikasi...'
                      : `Kirim Notifikasi via ${
                          channel === 'WHATSAPP'
                            ? 'WhatsApp'
                            : channel === 'TELEGRAM'
                              ? 'Telegram'
                              : 'WhatsApp & Telegram'
                        }`}
                  </span>
                </button>

                {manualWhatsAppUrl && (
                  <a
                    href={manualWhatsAppUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-3 px-4 rounded-xl border border-emerald-500/40 bg-emerald-950/60 hover:bg-emerald-900/70 text-emerald-200 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all"
                  >
                    <ExternalLink className="w-4 h-4 shrink-0" />
                    <span>Buka Aplikasi WhatsApp Sekarang (wa.me)</span>
                  </a>
                )}
              </div>

            </form>
          )}

          {/* TAB 2: LIHAT RIWAYAT NOTIFIKASI */}
          {activeTab === 'HISTORY' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-display font-bold text-sm text-white flex items-center gap-2">
                    <History className="w-4 h-4 text-amber-400" />
                    <span>Daftar Riwayat Notifikasi Pengguna</span>
                  </h4>
                  <p className="text-xs text-slate-400">
                    Seluruh notifikasi yang pernah Anda kirimkan tercatat secara otomatis di bawah ini.
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-amber-400 bg-amber-400/10 px-2 py-1 rounded-lg border border-amber-400/20">
                  Total: {notificationHistory.length}
                </span>
              </div>

              {notificationHistory.length === 0 ? (
                <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-800 text-slate-500 flex items-center justify-center mx-auto">
                    <History className="w-6 h-6" />
                  </div>
                  <h5 className="font-bold text-white text-sm">Belum Ada Riwayat Notifikasi</h5>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    Anda belum pernah mengirim notifikasi. Buka tab "Kirim Notifikasi" untuk mengirim notifikasi pertama Anda.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('SEND')}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold transition-colors cursor-pointer"
                  >
                    Kirim Notifikasi Sekarang
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {notificationHistory.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4 space-y-2.5 hover:border-slate-700 transition-colors"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase flex items-center gap-1 ${
                              item.channel === 'WHATSAPP'
                                ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                                : 'bg-sky-950 text-sky-400 border border-sky-500/30'
                            }`}
                          >
                            {item.channel === 'WHATSAPP' ? (
                              <MessageCircle className="w-3 h-3" />
                            ) : (
                              <Send className="w-3 h-3" />
                            )}
                            <span>{item.channel}</span>
                          </span>

                          <span className="text-slate-400 font-mono text-[11px] flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(item.createdAt).toLocaleString('id-ID', {
                              dateStyle: 'short',
                              timeStyle: 'short'
                            })}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {item.status === 'SENT' ? (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 text-[10px] font-bold border border-emerald-500/40 flex items-center gap-1">
                              <CheckCircle className="w-3 h-3 text-emerald-400" />
                              <span>Terkirim</span>
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-rose-950/80 text-rose-300 text-[10px] font-bold border border-rose-500/40 flex items-center gap-1">
                              <XCircle className="w-3 h-3 text-rose-400" />
                              <span>Gagal</span>
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => handleResendFromHistory(item)}
                            title="Muat ke Formulir Pengiriman"
                            className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleCopyText(item.message, item.id)}
                            title="Salin Pesan"
                            className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                          >
                            {copiedId === item.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {onDeleteNotificationHistory && (
                            <button
                              type="button"
                              onClick={() => onDeleteNotificationHistory(item.id)}
                              title="Hapus riwayat ini"
                              className="p-1 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Detail pengirim & penerima */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] bg-slate-950/50 rounded-xl p-2.5 border border-slate-800/60">
                        <div>
                          <span className="text-slate-500">Pengirim:</span>{' '}
                          <span className="text-white font-medium">
                            {item.senderName || 'Yaudin'}
                          </span>{' '}
                          <span className="text-amber-400/90 font-mono">
                            ({item.senderClass || '7A-SEN'})
                          </span>
                        </div>

                        <div>
                          <span className="text-slate-500">Penerima:</span>{' '}
                          <span className="text-white font-medium">
                            {item.recipientName || 'Penerima'}
                          </span>{' '}
                          <span className="text-sky-300 font-mono">
                            {item.recipientPhone || item.bookingCode || '-'}
                          </span>
                        </div>
                      </div>

                      {/* Pesan */}
                      <p className="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed pl-1">
                        {item.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="flex shrink-0 flex-col items-start justify-between gap-2 border-t border-slate-800/80 bg-slate-900/60 px-3 py-2.5 text-[10px] sm:flex-row sm:items-center sm:px-6 sm:py-4 sm:text-xs">
          <div className="flex items-center gap-2 text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Integrasi Resmi WhatsApp Web & Telegram API MPL ID S18</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer font-bold"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};

