import React, { useState, useEffect } from 'react';
import {
  NotificationHistoryEntry,
  ContactEntry,
  ClassEntry,
  MessageTemplate,
  UserAccount,
  NotificationSettings,
  INITIAL_CONTACTS,
  INITIAL_CLASSES,
  INITIAL_TEMPLATES,
  INITIAL_USERS,
  INITIAL_SETTINGS
} from '../data/adminTypes';
import {
  MessageSquare,
  MessageCircle,
  Send,
  Phone,
  User,
  GraduationCap,
  Copy,
  Check,
  RotateCcw,
  Plus,
  Trash2,
  Search,
  BookOpen,
  Folder,
  BarChart3,
  Settings,
  Edit3,
  UserCheck,
  UserX,
  Shield,
  FileDown,
  Eye,
  FileText,
  Loader2,
  ExternalLink,
  Activity,
  CheckCircle,
  XCircle,
  Layers,
  X,
  QrCode,
  Smartphone,
  RefreshCw,
  Zap
} from 'lucide-react';

interface NotificationManagerProps {
  notificationHistory: NotificationHistoryEntry[];
  onNotificationLogged: (entry: Omit<NotificationHistoryEntry, 'id' | 'createdAt'>) => void;
  onClearNotificationHistory?: () => void;
  onDeleteNotificationHistory?: (id: string) => void;
  showNotification: (message: string) => void;
}

export const NotificationManager: React.FC<NotificationManagerProps> = ({
  notificationHistory,
  onNotificationLogged,
  onClearNotificationHistory,
  onDeleteNotificationHistory,
  showNotification
}) => {
  // Navigation Sub-tab
  const [activeSubTab, setActiveSubTab] = useState<
    'STATS' | 'SENDER' | 'WA_BOT' | 'CONTACTS' | 'CLASSES' | 'TEMPLATES' | 'HISTORY' | 'SETTINGS' | 'USERS'
  >('STATS');

  // Bot WhatsApp State (whatsapp.js)
  const [waBotStatus, setWaBotStatus] = useState<{
    status: 'STOPPED' | 'INITIALIZING' | 'SCAN_QR' | 'AUTHENTICATED' | 'CONNECTED' | 'DISCONNECTED';
    isConnected: boolean;
    localStatus: string;
    fonnteConfigured: boolean;
    qrCodeDataUrl: string | null;
    userNumber: string | null;
    pushname: string | null;
    lastConnectedAt: string | null;
    errorMessage: string | null;
  }>({
    status: 'INITIALIZING',
    isConnected: false,
    localStatus: 'INITIALIZING',
    fonnteConfigured: false,
    qrCodeDataUrl: null,
    userNumber: null,
    pushname: null,
    lastConnectedAt: null,
    errorMessage: null
  });
  const [waBotLoading, setWaBotLoading] = useState(false);
  const [testRecipient, setTestRecipient] = useState('081213986335');
  const [testMessage, setTestMessage] = useState('Halo! Ini pesan uji coba dari Bot WhatsApp MPL ID Season 18.');
  const [testSending, setTestSending] = useState(false);

  // ── QR countdown timer (60 detik, reset tiap QR baru)
  const [qrCountdown, setQrCountdown] = useState(60);
  const [notifStats, setNotifStats] = useState<{
    total: string; sent: string; failed: string;
    via_bot: string; unique_recipients: string; last_sent_at: string | null;
  } | null>(null);

  useEffect(() => {
    let active = true;
    const fetchStatus = async () => {
      try {
        const res = await fetch('/api/whatsapp-bot/status');
        if (res.ok) {
          const data = await res.json();
          if (active) setWaBotStatus(data);
        }
      } catch {}
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 3000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  // ── Reset countdown setiap QR baru muncul
  useEffect(() => {
    if (waBotStatus.status === 'SCAN_QR') {
      setQrCountdown(60);
      const timer = setInterval(() => {
        setQrCountdown((prev) => {
          if (prev <= 1) { clearInterval(timer); return 0; }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [waBotStatus.qrCodeDataUrl]);

  // ── Ambil statistik notifikasi dari DB
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/whatsapp-bot/notif-stats');
        if (res.ok) {
          const json = await res.json();
          if (json.success) setNotifStats(json.data);
        }
      } catch {}
    };
    fetchStats();
    const si = setInterval(fetchStats, 15000);
    return () => clearInterval(si);
  }, []);

  const handleRestartBot = async () => {
    setWaBotLoading(true);
    try {
      const res = await fetch('/api/whatsapp-bot/restart', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setWaBotStatus(data);
        showNotification('Bot WhatsApp berhasil dimulai ulang!');
      }
    } catch {
      showNotification('Gagal memulai ulang Bot WhatsApp.');
    } finally {
      setWaBotLoading(false);
    }
  };

  const handleLogoutBot = async () => {
    if (!window.confirm('Putuskan sesi WhatsApp Bot ini? Anda harus scan QR code lagi untuk menghubungkannya.')) return;
    setWaBotLoading(true);
    try {
      const res = await fetch('/api/whatsapp-bot/logout', { method: 'POST' });
      if (res.ok) {
        showNotification('Sesi WhatsApp berhasil diputuskan.');
        const statusRes = await fetch('/api/whatsapp-bot/status');
        if (statusRes.ok) setWaBotStatus(await statusRes.json());
      }
    } catch {
      showNotification('Gagal memutuskan sesi WhatsApp.');
    } finally {
      setWaBotLoading(false);
    }
  };

  const handleSendBotTest = async () => {
    if (!testRecipient.trim()) {
      alert('Masukkan nomor WhatsApp tujuan (contoh: 0812xxxxxxxx)');
      return;
    }
    setTestSending(true);
    try {
      const res = await fetch('/api/whatsapp-bot/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: testRecipient.trim(), message: testMessage.trim() })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showNotification(`Pesan uji coba berhasil terkirim ke ${testRecipient}!`);
        onNotificationLogged({
          channel: 'WHATSAPP',
          senderName: 'Bot WhatsApp (No Kita)',
          senderClass: 'S18-BOT',
          recipientName: 'Uji Coba No Kita',
          recipientPhone: testRecipient,
          message: testMessage,
          status: 'SENT'
        });
      } else {
        showNotification(`Gagal: ${data.error || 'Terjadi kesalahan'}`);
      }
    } catch (err: any) {
      showNotification(`Gagal kirim pesan: ${err?.message || 'Error jaringan'}`);
    } finally {
      setTestSending(false);
    }
  };

  // 1. Notification Sender State
  const [notifyChannel, setNotifyChannel] = useState<'WHATSAPP' | 'TELEGRAM' | 'BOTH'>('BOTH');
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
  const [recipientPhone, setRecipientPhone] = useState<string>('081213986335');
  const [recipientName, setRecipientName] = useState<string>('Ahmad Faisal Pratama');
  const [notifyMessage, setNotifyMessage] = useState<string>(
    'Halo! Mengingatkan jadwal pertandingan MPL ID Season 18 hari ini. Mohon hadir tepat waktu di MPL Arena XO Hall.'
  );
  const [isSendingCustomNotification, setIsSendingCustomNotification] = useState<boolean>(false);
  const [copiedNotificationId, setCopiedNotificationId] = useState<string | null>(null);

  // 2. Contacts State (Tambah, Edit, Hapus Kontak)
  const [contacts, setContacts] = useState<ContactEntry[]>(() => {
    try {
      const saved = localStorage.getItem('mpl_saved_contacts');
      return saved ? (JSON.parse(saved) as ContactEntry[]) : INITIAL_CONTACTS;
    } catch {
      return INITIAL_CONTACTS;
    }
  });
  const [isAddContactOpen, setIsAddContactOpen] = useState<boolean>(false);
  const [editingContact, setEditingContact] = useState<ContactEntry | null>(null);
  const [newContactName, setNewContactName] = useState<string>('');
  const [newContactClass, setNewContactClass] = useState<string>('7A-SEN');
  const [newContactPhone, setNewContactPhone] = useState<string>('');
  const [newContactNotes, setNewContactNotes] = useState<string>('');
  const [contactSearchQuery, setContactSearchQuery] = useState<string>('');
  const [contactClassFilter, setContactClassFilter] = useState<string>('ALL');

  // 3. Class List State (Kelola Daftar Kelas)
  const [classList, setClassList] = useState<ClassEntry[]>(() => {
    try {
      const saved = localStorage.getItem('mpl_class_list');
      return saved ? (JSON.parse(saved) as ClassEntry[]) : INITIAL_CLASSES;
    } catch {
      return INITIAL_CLASSES;
    }
  });
  const [isAddClassOpen, setIsAddClassOpen] = useState<boolean>(false);
  const [editingClass, setEditingClass] = useState<ClassEntry | null>(null);
  const [newClassCode, setNewClassCode] = useState<string>('');
  const [newClassName, setNewClassName] = useState<string>('');
  const [newClassCoordinator, setNewClassCoordinator] = useState<string>('');
  const [newClassPhone, setNewClassPhone] = useState<string>('');
  const [newClassDescription, setNewClassDescription] = useState<string>('');
  const [classSearchQuery, setClassSearchQuery] = useState<string>('');

  // 4. Message Templates State (Kelola Template Pesan)
  const [messageTemplates, setMessageTemplates] = useState<MessageTemplate[]>(() => {
    try {
      const saved = localStorage.getItem('mpl_message_templates');
      return saved ? (JSON.parse(saved) as MessageTemplate[]) : INITIAL_TEMPLATES;
    } catch {
      return INITIAL_TEMPLATES;
    }
  });
  const [isAddTemplateOpen, setIsAddTemplateOpen] = useState<boolean>(false);
  const [editingTemplate, setEditingTemplate] = useState<MessageTemplate | null>(null);
  const [newTemplateTitle, setNewTemplateTitle] = useState<string>('');
  const [newTemplateCategory, setNewTemplateCategory] = useState<'MATCH' | 'CLASS' | 'TICKET' | 'ANNOUNCEMENT'>('MATCH');
  const [newTemplateContent, setNewTemplateContent] = useState<string>('');
  const [templateSearchQuery, setTemplateSearchQuery] = useState<string>('');

  // 5. User Accounts State (Kelola Akun Pengguna)
  const [userAccounts, setUserAccounts] = useState<UserAccount[]>(() => {
    try {
      const saved = localStorage.getItem('mpl_user_accounts');
      return saved ? (JSON.parse(saved) as UserAccount[]) : INITIAL_USERS;
    } catch {
      return INITIAL_USERS;
    }
  });
  const [isAddUserOpen, setIsAddUserOpen] = useState<boolean>(false);
  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);
  const [newUserName, setNewUserName] = useState<string>('');
  const [newUserUsername, setNewUserUsername] = useState<string>('');
  const [newUserEmail, setNewUserEmail] = useState<string>('');
  const [newUserRole, setNewUserRole] = useState<'SUPER_ADMIN' | 'OPERATOR' | 'CLASS_COORDINATOR'>('OPERATOR');
  const [userSearchQuery, setUserSearchQuery] = useState<string>('');

  // 6. Settings State (Pengaturan WhatsApp dan Telegram)
  const [notifySettings, setNotifySettings] = useState<NotificationSettings>(() => {
    try {
      const saved = localStorage.getItem('mpl_notify_settings');
      if (saved) {
        const safeSettings = {
          ...INITIAL_SETTINGS,
          ...(JSON.parse(saved) as NotificationSettings),
          telegramBotToken: '',
          telegramChatId: ''
        };
        localStorage.setItem('mpl_notify_settings', JSON.stringify(safeSettings));
        return safeSettings;
      }
      return INITIAL_SETTINGS;
    } catch {
      return INITIAL_SETTINGS;
    }
  });
  const [isTestingTelegram, setIsTestingTelegram] = useState<boolean>(false);
  const [telegramTestStatus, setTelegramTestStatus] = useState<'SUCCESS' | 'FAILED' | null>(null);
  const [telegramStatus, setTelegramStatus] = useState<{
    configured: boolean;
    botReady: boolean;
    chatReady: boolean;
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
  useEffect(() => {
    if (notifyChannel === 'WHATSAPP') return;
    let active = true;
    const fetchTelegramStatus = async () => {
      try {
        const response = await fetch('/api/telegram-notifications/status');
        if (!response.ok) throw new Error('Status Telegram tidak dapat dibaca.');
        const data = await response.json();
        if (active) {
          setTelegramStatus({
            configured: data.configured === true,
            botReady: data.botReady === true,
            chatReady: data.chatReady === true,
            botUsername: typeof data.botUsername === 'string' ? data.botUsername : null,
            chatTitle: typeof data.chatTitle === 'string' ? data.chatTitle : null,
            error: typeof data.error === 'string' ? data.error : null
          });
        }
      } catch {
        if (active) {
          setTelegramStatus((current) => ({
            ...current,
            chatReady: false,
            error: 'Tidak dapat menghubungi server Telegram.'
          }));
        }
      }
    };
    void fetchTelegramStatus();
    const interval = window.setInterval(fetchTelegramStatus, 15000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [notifyChannel]);

  // 7. Delivery History State (Melihat Seluruh Riwayat Pengiriman)
  const [historyDetailModal, setHistoryDetailModal] = useState<NotificationHistoryEntry | null>(null);
  const [historyStatusFilter, setHistoryStatusFilter] = useState<'ALL' | 'SENT' | 'FAILED'>('ALL');
  const [historyChannelFilter, setHistoryChannelFilter] = useState<'ALL' | 'WHATSAPP' | 'TELEGRAM'>('ALL');
  const [historySearchQuery, setHistorySearchQuery] = useState<string>('');

  // --- STATS CALCULATIONS ---
  const totalNotifications = notificationHistory.length;
  const whatsappSent = notificationHistory.filter((n) => n.channel === 'WHATSAPP').length;
  const telegramSent = notificationHistory.filter((n) => n.channel === 'TELEGRAM').length;
  const totalSuccess = notificationHistory.filter((n) => n.status === 'SENT').length;
  const totalFailed = notificationHistory.filter((n) => n.status === 'FAILED').length;
  const successRate = totalNotifications > 0 ? Math.round((totalSuccess / totalNotifications) * 100) : 100;

  // --- HANDLERS: SEND NOTIFICATION ---
  const handleSendCustomNotification = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!recipientPhone.trim()) {
      showNotification('Nomor HP penerima wajib diisi.');
      return;
    }
    if (!notifyMessage.trim()) {
      showNotification('Pesan notifikasi tidak boleh kosong.');
      return;
    }
    if (!senderName.trim()) {
      showNotification('Nama pengirim wajib diisi.');
      return;
    }

    setIsSendingCustomNotification(true);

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

    const formattedMessage = [
      `📢 *NOTIFIKASI RESMI MPL ID S18*`,
      `👤 *Nama:* ${senderName.trim()}`,
      `🏫 *Kelas:* ${senderClass.trim()}`,
      `📱 *No. HP:* ${recipientPhone.trim()}${recipientName.trim() ? ` (${recipientName.trim()})` : ''}`,
      `─────────────────────`,
      `💬 *Pesan:*`,
      notifyMessage.trim()
    ].join('\n');

    const sentChannels: string[] = [];
    const manualChannels: string[] = [];
    const failures: string[] = [];
    const canSendInBackground = waBotStatus.isConnected || waBotStatus.fonnteConfigured;
    const whatsappFallbackWindow =
      !canSendInBackground && (notifyChannel === 'WHATSAPP' || notifyChannel === 'BOTH')
        ? window.open('about:blank', '_blank')
        : null;
    const recordResult = (channel: 'WHATSAPP' | 'TELEGRAM', status: 'SENT' | 'FAILED') => {
      onNotificationLogged({
        channel,
        senderName: senderName.trim(),
        senderClass: senderClass.trim(),
        recipientPhone: recipientPhone.trim(),
        recipientName: recipientName.trim(),
        status,
        message: notifyMessage.trim()
      });
    };

    try {
      if (notifyChannel === 'WHATSAPP' || notifyChannel === 'BOTH') {
        try {
          const response = await fetch('/api/whatsapp-bot/send-and-log', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              to: cleanPhone,
              message: formattedMessage,
              senderName: senderName.trim(),
              senderClass: senderClass.trim(),
              recipientName: recipientName.trim()
            }),
            signal: AbortSignal.timeout(60000)
          });
          const data = await response.json().catch(() => ({}));
          if (!response.ok || !data.success) {
            throw new Error(data.error || 'Bot WhatsApp gagal mengirim pesan.');
          }
          sentChannels.push('WhatsApp');
          whatsappFallbackWindow?.close();
          recordResult('WHATSAPP', 'SENT');
        } catch (error) {
          const errorMessage = error instanceof Error && error.name === 'TimeoutError'
            ? 'Waktu tunggu pengiriman habis. Periksa koneksi WhatsApp/Fonnte.'
            : error instanceof Error
              ? error.message
              : 'gagal mengirim pesan.';
          failures.push(`WhatsApp: ${errorMessage}`);
          const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(formattedMessage)}`;
          if (whatsappFallbackWindow && !whatsappFallbackWindow.closed) {
            whatsappFallbackWindow.location.replace(whatsappUrl);
            manualChannels.push('WhatsApp Web dibuka; tekan Kirim di WhatsApp');
          }
          recordResult('WHATSAPP', 'FAILED');
        }
      }

      if (notifyChannel === 'TELEGRAM' || notifyChannel === 'BOTH') {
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
              message: notifyMessage.trim()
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
      setIsSendingCustomNotification(false);
    }

    const summary = sentChannels.length
      ? `Terkirim via ${sentChannels.join(' & ')}.`
      : 'Pesan tidak berhasil dikirim.';
    showNotification([summary, ...manualChannels, ...failures].join(' '));
  };

  const handleResendHistoryItem = (entry: NotificationHistoryEntry) => {
    if (entry.recipientPhone) setRecipientPhone(entry.recipientPhone);
    if (entry.recipientName) setRecipientName(entry.recipientName);
    if (entry.senderName) setSenderName(entry.senderName);
    if (entry.senderClass) setSenderClass(entry.senderClass);
    if (entry.message) setNotifyMessage(entry.message);
    if (entry.channel === 'WHATSAPP' || entry.channel === 'TELEGRAM') {
      setNotifyChannel(entry.channel);
    }
    setActiveSubTab('SENDER');
    showNotification('Data notifikasi dimuat ke formulir pengiriman.');
  };

  const handleCopyMessage = (text: string, id: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
      setCopiedNotificationId(id);
      setTimeout(() => setCopiedNotificationId(null), 2500);
      showNotification('Isi notifikasi disalin ke clipboard.');
    }
  };

  // --- HANDLERS: CONTACTS ---
  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName.trim() || !newContactPhone.trim()) {
      showNotification('Nama kontak dan No. HP wajib diisi.');
      return;
    }
    if (editingContact) {
      const updated = contacts.map((c) =>
        c.id === editingContact.id
          ? {
              ...c,
              name: newContactName.trim(),
              classId: newContactClass.trim() || '7A-SEN',
              phone: newContactPhone.trim(),
              notes: newContactNotes.trim()
            }
          : c
      );
      setContacts(updated);
      try {
        localStorage.setItem('mpl_saved_contacts', JSON.stringify(updated));
      } catch {}
      setEditingContact(null);
      showNotification(`Kontak "${newContactName}" berhasil diperbarui.`);
    } else {
      const newEntry: ContactEntry = {
        id: `ct-${Date.now()}`,
        name: newContactName.trim(),
        classId: newContactClass.trim() || '7A-SEN',
        phone: newContactPhone.trim(),
        notes: newContactNotes.trim(),
        createdAt: new Date().toISOString()
      };
      const updated = [newEntry, ...contacts];
      setContacts(updated);
      try {
        localStorage.setItem('mpl_saved_contacts', JSON.stringify(updated));
      } catch {}
      showNotification(`Kontak "${newEntry.name}" berhasil disimpan.`);
    }
    setNewContactName('');
    setNewContactPhone('');
    setNewContactNotes('');
    setIsAddContactOpen(false);
  };

  const handleStartEditContact = (c: ContactEntry) => {
    setEditingContact(c);
    setNewContactName(c.name);
    setNewContactClass(c.classId);
    setNewContactPhone(c.phone);
    setNewContactNotes(c.notes || '');
    setIsAddContactOpen(true);
  };

  const handleDeleteContact = (id: string, name: string) => {
    if (!confirm(`Hapus kontak "${name}" dari Daftar Kontak?`)) return;
    const updated = contacts.filter((c) => c.id !== id);
    setContacts(updated);
    try {
      localStorage.setItem('mpl_saved_contacts', JSON.stringify(updated));
    } catch {}
    showNotification(`Kontak "${name}" dihapus dari Daftar Kontak.`);
  };

  const handleSelectContact = (c: ContactEntry) => {
    setRecipientPhone(c.phone);
    setRecipientName(c.name);
    if (c.classId) setSenderClass(c.classId);
    setActiveSubTab('SENDER');
    showNotification(`Kontak terpilih: ${c.name} (${c.phone}).`);
  };

  // --- HANDLERS: CLASS LIST ---
  const handleSaveClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassCode.trim() || !newClassName.trim()) {
      showNotification('Kode kelas dan nama kelas wajib diisi.');
      return;
    }
    const cleanCode = newClassCode.trim().toUpperCase();
    if (editingClass) {
      const updated = classList.map((cls) =>
        cls.id === editingClass.id
          ? {
              ...cls,
              code: cleanCode,
              name: newClassName.trim(),
              coordinator: newClassCoordinator.trim() || 'Koordinator',
              phone: newClassPhone.trim(),
              description: newClassDescription.trim()
            }
          : cls
      );
      setClassList(updated);
      try {
        localStorage.setItem('mpl_class_list', JSON.stringify(updated));
      } catch {}
      setEditingClass(null);
      showNotification(`Kelas "${cleanCode}" berhasil diperbarui.`);
    } else {
      if (classList.some((c) => c.code === cleanCode)) {
        showNotification(`Kode kelas "${cleanCode}" sudah terdaftar.`);
        return;
      }
      const newEntry: ClassEntry = {
        id: `cls-${Date.now()}`,
        code: cleanCode,
        name: newClassName.trim(),
        coordinator: newClassCoordinator.trim() || 'Koordinator',
        phone: newClassPhone.trim(),
        description: newClassDescription.trim(),
        createdAt: new Date().toISOString()
      };
      const updated = [...classList, newEntry];
      setClassList(updated);
      try {
        localStorage.setItem('mpl_class_list', JSON.stringify(updated));
      } catch {}
      showNotification(`Kelas "${newEntry.code}" berhasil ditambahkan.`);
    }
    setNewClassCode('');
    setNewClassName('');
    setNewClassCoordinator('');
    setNewClassPhone('');
    setNewClassDescription('');
    setIsAddClassOpen(false);
  };

  const handleStartEditClass = (cls: ClassEntry) => {
    setEditingClass(cls);
    setNewClassCode(cls.code);
    setNewClassName(cls.name);
    setNewClassCoordinator(cls.coordinator);
    setNewClassPhone(cls.phone || '');
    setNewClassDescription(cls.description || '');
    setIsAddClassOpen(true);
  };

  const handleDeleteClass = (id: string, code: string) => {
    if (classList.length <= 1) {
      showNotification('Minimal harus ada 1 kelas aktif terdaftar.');
      return;
    }
    if (!confirm(`Hapus kelas "${code}" dari sistem?`)) return;
    const updated = classList.filter((cls) => cls.id !== id);
    setClassList(updated);
    try {
      localStorage.setItem('mpl_class_list', JSON.stringify(updated));
    } catch {}
    showNotification(`Kelas "${code}" dihapus.`);
  };

  const handleSelectClassForNotification = (cls: ClassEntry) => {
    setSenderClass(cls.code);
    if (cls.phone) setRecipientPhone(cls.phone);
    if (cls.coordinator) setRecipientName(cls.coordinator);
    setActiveSubTab('SENDER');
    showNotification(`Kelas "${cls.code}" dipilih untuk pengiriman notifikasi.`);
  };

  // --- HANDLERS: TEMPLATES ---
  const handleSaveTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTemplateTitle.trim() || !newTemplateContent.trim()) {
      showNotification('Judul dan isi template pesan wajib diisi.');
      return;
    }
    if (editingTemplate) {
      const updated = messageTemplates.map((tpl) =>
        tpl.id === editingTemplate.id
          ? {
              ...tpl,
              title: newTemplateTitle.trim(),
              category: newTemplateCategory,
              content: newTemplateContent.trim()
            }
          : tpl
      );
      setMessageTemplates(updated);
      try {
        localStorage.setItem('mpl_message_templates', JSON.stringify(updated));
      } catch {}
      setEditingTemplate(null);
      showNotification(`Template "${newTemplateTitle}" berhasil diperbarui.`);
    } else {
      const newEntry: MessageTemplate = {
        id: `tpl-${Date.now()}`,
        title: newTemplateTitle.trim(),
        category: newTemplateCategory,
        content: newTemplateContent.trim(),
        createdAt: new Date().toISOString()
      };
      const updated = [newEntry, ...messageTemplates];
      setMessageTemplates(updated);
      try {
        localStorage.setItem('mpl_message_templates', JSON.stringify(updated));
      } catch {}
      showNotification(`Template "${newEntry.title}" berhasil dibuat.`);
    }
    setNewTemplateTitle('');
    setNewTemplateContent('');
    setIsAddTemplateOpen(false);
  };

  const handleStartEditTemplate = (tpl: MessageTemplate) => {
    setEditingTemplate(tpl);
    setNewTemplateTitle(tpl.title);
    setNewTemplateCategory(tpl.category);
    setNewTemplateContent(tpl.content);
    setIsAddTemplateOpen(true);
  };

  const handleDeleteTemplate = (id: string, title: string) => {
    if (!confirm(`Hapus template "${title}"?`)) return;
    const updated = messageTemplates.filter((tpl) => tpl.id !== id);
    setMessageTemplates(updated);
    try {
      localStorage.setItem('mpl_message_templates', JSON.stringify(updated));
    } catch {}
    showNotification(`Template "${title}" dihapus.`);
  };

  const handleApplyTemplate = (tpl: MessageTemplate) => {
    const formatted = tpl.content
      .replaceAll('{nama}', recipientName || 'Pengguna')
      .replaceAll('{kelas}', senderClass || '7A-SEN')
      .replaceAll('{no_hp}', recipientPhone || '-');
    setNotifyMessage(formatted);
    setActiveSubTab('SENDER');
    showNotification(`Template "${tpl.title}" diterapkan ke formulir.`);
  };

  // --- HANDLERS: USER ACCOUNTS ---
  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserUsername.trim() || !newUserEmail.trim()) {
      showNotification('Nama, username, dan email wajib diisi.');
      return;
    }
    if (editingUser) {
      const updated = userAccounts.map((u) =>
        u.id === editingUser.id
          ? {
              ...u,
              name: newUserName.trim(),
              username: newUserUsername.trim(),
              email: newUserEmail.trim(),
              role: newUserRole
            }
          : u
      );
      setUserAccounts(updated);
      try {
        localStorage.setItem('mpl_user_accounts', JSON.stringify(updated));
      } catch {}
      setEditingUser(null);
      showNotification(`Akun pengguna "${newUserName}" berhasil diperbarui.`);
    } else {
      if (userAccounts.some((u) => u.username.toLowerCase() === newUserUsername.trim().toLowerCase())) {
        showNotification(`Username "${newUserUsername}" sudah digunakan.`);
        return;
      }
      const newEntry: UserAccount = {
        id: `usr-${Date.now()}`,
        name: newUserName.trim(),
        username: newUserUsername.trim().toLowerCase(),
        email: newUserEmail.trim(),
        role: newUserRole,
        status: 'ACTIVE',
        lastLogin: 'Baru Dibuat',
        createdAt: new Date().toISOString().split('T')[0]
      };
      const updated = [newEntry, ...userAccounts];
      setUserAccounts(updated);
      try {
        localStorage.setItem('mpl_user_accounts', JSON.stringify(updated));
      } catch {}
      showNotification(`Akun pengguna "${newEntry.name}" berhasil ditambahkan.`);
    }
    setNewUserName('');
    setNewUserUsername('');
    setNewUserEmail('');
    setIsAddUserOpen(false);
  };

  const handleStartEditUser = (user: UserAccount) => {
    setEditingUser(user);
    setNewUserName(user.name);
    setNewUserUsername(user.username);
    setNewUserEmail(user.email);
    setNewUserRole(user.role);
    setIsAddUserOpen(true);
  };

  const handleDeleteUser = (id: string, name: string) => {
    if (userAccounts.length <= 1) {
      showNotification('Minimal harus ada 1 akun admin aktif.');
      return;
    }
    if (!confirm(`Hapus akun pengguna "${name}"?`)) return;
    const updated = userAccounts.filter((u) => u.id !== id);
    setUserAccounts(updated);
    try {
      localStorage.setItem('mpl_user_accounts', JSON.stringify(updated));
    } catch {}
    showNotification(`Akun "${name}" berhasil dihapus.`);
  };

  const handleToggleUserStatus = (id: string) => {
    const updated = userAccounts.map((u) =>
      u.id === id ? { ...u, status: u.status === 'ACTIVE' ? ('INACTIVE' as const) : ('ACTIVE' as const) } : u
    );
    setUserAccounts(updated);
    try {
      localStorage.setItem('mpl_user_accounts', JSON.stringify(updated));
    } catch {}
    showNotification('Status akun pengguna diperbarui.');
  };

  // --- HANDLERS: SETTINGS ---
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem('mpl_notify_settings', JSON.stringify(notifySettings));
      localStorage.setItem('mpl_notify_sender_name', notifySettings.defaultSenderName);
      localStorage.setItem('mpl_notify_sender_class', notifySettings.defaultSenderClass);
      setSenderName(notifySettings.defaultSenderName);
      setSenderClass(notifySettings.defaultSenderClass);
    } catch {}
    showNotification('Pengaturan notifikasi berhasil disimpan. Kredensial Telegram tetap di konfigurasi server.');
  };

  const handleTestTelegramConnection = async () => {
    setIsTestingTelegram(true);
    setTelegramTestStatus(null);
    try {
      const response = await fetch('/api/telegram-notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'DIRECT_MESSAGE',
          senderName: notifySettings.defaultSenderName || 'Sistem Uji MPL',
          senderClass: notifySettings.defaultSenderClass || 'TEST-PING',
          recipientPhone: '08123456789',
          recipientName: 'Uji Koneksi Telegram',
          message: '🔔 Tes koneksi berhasil! Bot Telegram admin MPL ID Season 18 terhubung dengan lancar.'
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Tes Telegram gagal. Periksa konfigurasi server.');
      }
      setTelegramTestStatus('SUCCESS');
      showNotification('Tes Telegram berhasil terkirim ke chat admin.');
    } catch (error) {
      setTelegramTestStatus('FAILED');
      showNotification(
        error instanceof Error
          ? `Tes Telegram gagal: ${error.message}`
          : 'Koneksi ke endpoint Telegram gagal. Pastikan server aktif.'
      );
    } finally {
      setIsTestingTelegram(false);
    }
  };

  // --- HANDLERS: CSV EXPORT ---
  const handleExportHistoryToCsv = () => {
    if (notificationHistory.length === 0) {
      showNotification('Tidak ada riwayat untuk diekspor.');
      return;
    }
    const headers = ['ID', 'Waktu', 'Kanal', 'Pengirim', 'Kelas', 'Penerima', 'No_HP', 'Pesan', 'Status'];
    const rows = notificationHistory.map((item) => [
      `"${item.id}"`,
      `"${new Date(item.createdAt).toLocaleString('id-ID')}"`,
      `"${item.channel}"`,
      `"${(item.senderName || '').replaceAll('"', '""')}"`,
      `"${(item.senderClass || '').replaceAll('"', '""')}"`,
      `"${(item.recipientName || '').replaceAll('"', '""')}"`,
      `"${item.recipientPhone || item.bookingCode || ''}"`,
      `"${item.message.replaceAll('"', '""').replaceAll('\n', ' ')}"`,
      `"${item.status}"`
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `riwayat_notifikasi_mpl_s18_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showNotification('Riwayat notifikasi berhasil diekspor ke file CSV.');
  };

  return (
    <div className="space-y-6">
      
      {/* Top Main Navigation Header */}
      <div className="rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-900 via-[#101726] to-[#1a1528] p-3 sm:p-5 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="flex items-center gap-2.5 font-display text-lg font-bold text-white">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-emerald-500 to-sky-500 text-black shadow-md">
                <MessageSquare className="h-4 w-4" />
              </div>
              <span>Pusat Notifikasi & Manajemen Operator MPL ID S18</span>
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Statistik pengiriman, pengiriman WhatsApp & Telegram, kelola kontak, daftar kelas, template pesan, riwayat ekspor, pengaturan API, dan akun pengguna.
            </p>
          </div>

          {/* Sub-Tab Navigation Bar */}
          <div className="flex w-full lg:w-auto items-center gap-1.5 overflow-x-auto rounded-xl bg-slate-900/90 p-1.5 border border-slate-800 text-xs [&>button]:shrink-0">
            <button
              type="button"
              onClick={() => setActiveSubTab('STATS')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                activeSubTab === 'STATS'
                  ? 'bg-amber-500 text-black shadow'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Statistik</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('SENDER')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                activeSubTab === 'SENDER'
                  ? 'bg-emerald-500 text-black shadow'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>Kirim Notifikasi</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('WA_BOT')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                activeSubTab === 'WA_BOT'
                  ? 'bg-emerald-600 text-white shadow ring-2 ring-emerald-400'
                  : 'text-emerald-400 hover:text-white hover:bg-emerald-950/40 border border-emerald-500/30'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Bot WhatsApp (QR)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('CONTACTS')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                activeSubTab === 'CONTACTS'
                  ? 'bg-sky-500 text-black shadow'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Kontak ({contacts.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('CLASSES')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                activeSubTab === 'CLASSES'
                  ? 'bg-indigo-500 text-white shadow'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Kelas ({classList.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('TEMPLATES')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                activeSubTab === 'TEMPLATES'
                  ? 'bg-purple-500 text-white shadow'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Template ({messageTemplates.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('HISTORY')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                activeSubTab === 'HISTORY'
                  ? 'bg-amber-500 text-black shadow'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Folder className="w-3.5 h-3.5" />
              <span>Riwayat ({notificationHistory.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('SETTINGS')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                activeSubTab === 'SETTINGS'
                  ? 'bg-teal-500 text-black shadow'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Pengaturan</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('USERS')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                activeSubTab === 'USERS'
                  ? 'bg-rose-500 text-white shadow'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Akun Pengguna ({userAccounts.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 1. SUB-TAB: STATISTIK NOTIFIKASI */}
      {/* ============================================================== */}
      {activeSubTab === 'STATS' && (
        <div className="space-y-6">
          
          {/* 4 Main Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#101624] border border-slate-800 rounded-2xl p-5 shadow-lg relative overflow-hidden">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Notifikasi</p>
                  <h4 className="text-3xl font-display font-extrabold text-white mt-1">{totalNotifications}</h4>
                </div>
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <BarChart3 className="w-6 h-6" />
                </div>
              </div>
              <p className="text-[11px] text-emerald-400 mt-3 flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>{totalSuccess} terkirim berhasil ({successRate}%)</span>
              </p>
            </div>

            <div className="bg-[#101624] border border-slate-800 rounded-2xl p-5 shadow-lg relative overflow-hidden">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Kanal WhatsApp</p>
                  <h4 className="text-3xl font-display font-extrabold text-emerald-400 mt-1">{whatsappSent}</h4>
                </div>
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <MessageCircle className="w-6 h-6" />
                </div>
              </div>
              <p className="text-[11px] text-slate-400 mt-3">
                {totalNotifications > 0 ? Math.round((whatsappSent / totalNotifications) * 100) : 0}% dari seluruh pengiriman
              </p>
            </div>

            <div className="bg-[#101624] border border-slate-800 rounded-2xl p-5 shadow-lg relative overflow-hidden">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Kanal Telegram</p>
                  <h4 className="text-3xl font-display font-extrabold text-sky-400 mt-1">{telegramSent}</h4>
                </div>
                <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
                  <Send className="w-6 h-6" />
                </div>
              </div>
              <p className="text-[11px] text-slate-400 mt-3">
                {totalNotifications > 0 ? Math.round((telegramSent / totalNotifications) * 100) : 0}% dari seluruh pengiriman
              </p>
            </div>

            <div className="bg-[#101624] border border-slate-800 rounded-2xl p-5 shadow-lg relative overflow-hidden">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Tingkat Keberhasilan</p>
                  <h4 className="text-3xl font-display font-extrabold text-amber-400 mt-1">{successRate}%</h4>
                </div>
                <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <Activity className="w-6 h-6" />
                </div>
              </div>
              <p className="text-[11px] text-slate-400 mt-3">
                {totalFailed} gagal / kendala jaringan
              </p>
            </div>
          </div>

          {/* Secondary Stats & Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Distribution Bar & Data Counts */}
            <div className="bg-[#101624] border border-slate-800 rounded-2xl p-5 space-y-4">
              <h4 className="font-display font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-400" />
                <span>Distribusi Kanal Pengiriman</span>
              </h4>

              <div className="space-y-3">
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span className="flex items-center gap-1.5"><MessageCircle className="w-3.5 h-3.5 text-emerald-400" /> WhatsApp</span>
                    <span className="font-bold text-white">{whatsappSent} ({totalNotifications > 0 ? Math.round((whatsappSent / totalNotifications) * 100) : 0}%)</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all"
                      style={{ width: `${totalNotifications > 0 ? (whatsappSent / totalNotifications) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span className="flex items-center gap-1.5"><Send className="w-3.5 h-3.5 text-sky-400" /> Telegram</span>
                    <span className="font-bold text-white">{telegramSent} ({totalNotifications > 0 ? Math.round((telegramSent / totalNotifications) * 100) : 0}%)</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-sky-500 rounded-full transition-all"
                      style={{ width: `${totalNotifications > 0 ? (telegramSent / totalNotifications) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-800 text-center">
                <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-semibold">Kontak</span>
                  <span className="text-base font-bold text-sky-300 font-mono">{contacts.length}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-semibold">Kelas</span>
                  <span className="text-base font-bold text-amber-300 font-mono">{classList.length}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-semibold">Template</span>
                  <span className="text-base font-bold text-purple-300 font-mono">{messageTemplates.length}</span>
                </div>
              </div>
            </div>

            {/* Recent 5 Notifications */}
            <div className="lg:col-span-2 bg-[#101624] border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <h4 className="font-display font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2">
                  <Activity className="w-4 h-4 text-sky-400" />
                  <span>Aktivitas Pengiriman Terakhir</span>
                </h4>
                <button
                  type="button"
                  onClick={() => setActiveSubTab('HISTORY')}
                  className="text-[11px] text-amber-400 hover:underline cursor-pointer"
                >
                  Lihat Semua ({notificationHistory.length})
                </button>
              </div>

              {notificationHistory.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  Belum ada catatan aktivitas pengiriman notifikasi.
                </div>
              ) : (
                <div className="space-y-2">
                  {notificationHistory.slice(0, 5).map((entry) => (
                    <div
                      key={entry.id}
                      className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase shrink-0 ${
                            entry.channel === 'WHATSAPP'
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/50'
                              : 'bg-sky-950 text-sky-300 border border-sky-800/50'
                          }`}
                        >
                          {entry.channel}
                        </span>
                        <div className="min-w-0">
                          <p className="text-white font-semibold truncate text-[11px]">
                            {entry.recipientName || entry.recipientPhone || 'Penerima'} · <span className="text-slate-400 font-normal">{entry.message}</span>
                          </p>
                          <span className="text-[10px] text-slate-500">
                            {new Date(entry.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded font-bold shrink-0 bg-emerald-950 text-emerald-400 border border-emerald-800/40">
                        {entry.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Quick Actions Footer */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setActiveSubTab('SENDER')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Kirim Notifikasi Baru</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSubTab('TEMPLATES')}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1.5 cursor-pointer border border-slate-700"
                >
                  <FileText className="w-3.5 h-3.5 text-purple-400" />
                  <span>Kelola Template Pesan</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSubTab('SETTINGS')}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1.5 cursor-pointer border border-slate-700"
                >
                  <Settings className="w-3.5 h-3.5 text-teal-400" />
                  <span>Pengaturan API</span>
                </button>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ============================================================== */}
      {/* 2. SUB-TAB: FORM KIRIM NOTIFIKASI */}
      {/* ============================================================== */}
      {activeSubTab === 'SENDER' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Form Kirim (7 cols) */}
          <div className="lg:col-span-7 bg-[#101624] border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4 text-emerald-400" />
                <h4 className="font-display font-bold text-white text-sm uppercase tracking-wide">
                  Formulir Pengiriman Notifikasi
                </h4>
              </div>
              <span className="text-[11px] text-slate-400">
                Pilih kanal WhatsApp atau Telegram
              </span>
            </div>

            <form onSubmit={handleSendCustomNotification} className="space-y-4">
              
              {/* Kanal Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Pilih Kanal Notifikasi:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setNotifyChannel('WHATSAPP')}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 text-xs font-bold transition-all cursor-pointer ${
                      notifyChannel === 'WHATSAPP'
                        ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300 shadow-lg shadow-emerald-950/50'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <MessageCircle className="w-5 h-5 text-emerald-400" />
                    <span>WhatsApp</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNotifyChannel('TELEGRAM')}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 text-xs font-bold transition-all cursor-pointer ${
                      notifyChannel === 'TELEGRAM'
                        ? 'bg-sky-950/80 border-sky-500 text-sky-300 shadow-lg shadow-sky-950/50'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Send className="w-5 h-5 text-sky-400" />
                    <span>Telegram</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNotifyChannel('BOTH')}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 text-xs font-bold transition-all cursor-pointer ${
                      notifyChannel === 'BOTH'
                        ? 'bg-gradient-to-r from-emerald-950 to-sky-950 border-amber-500 text-amber-300 shadow-lg'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-1">
                      <MessageCircle className="w-4 h-4 text-emerald-400" />
                      <Send className="w-4 h-4 text-sky-400" />
                    </div>
                    <span>Keduanya</span>
                  </button>
                </div>
                <p className="mt-2 text-[11px] text-slate-400">
                  WhatsApp dikirim ke nomor penerima. Telegram dikirim ke chat ID bot yang dikonfigurasi di server.
                </p>
              </div>

              {(notifyChannel === 'TELEGRAM' || notifyChannel === 'BOTH') && (
                <div className="rounded-xl border border-sky-500/25 bg-sky-950/20 p-3 text-xs">
                  <p className={`font-semibold ${telegramStatus.chatReady ? 'text-emerald-300' : 'text-amber-300'}`}>
                    {telegramStatus.chatReady
                      ? `Telegram siap${telegramStatus.chatTitle ? `: ${telegramStatus.chatTitle}` : ''}`
                      : 'Telegram belum tersambung ke chat tujuan'}
                  </p>
                  <p className="mt-1 text-slate-400">
                    {telegramStatus.chatReady
                      ? 'Pesan akan dikirim otomatis ke chat Telegram ini saat tombol kirim ditekan.'
                      : telegramStatus.error || 'Buka bot Telegram dan mulai chat agar notifikasi dapat dikirim.'}
                  </p>
                  {!telegramStatus.chatReady && (
                    <div className="mt-3">
                      <div className="flex flex-wrap gap-2">
                        <a
                          href={`https://web.telegram.org/k/#@${telegramStatus.botUsername || 'enyeng_icall_bot'}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex rounded-lg border border-sky-500/30 bg-sky-950/50 px-3 py-2 font-semibold text-sky-300 hover:bg-sky-900/50"
                        >
                          Buka Telegram Web
                        </a>
                        <a
                          href={`https://t.me/${telegramStatus.botUsername || 'enyeng_icall_bot'}?start=connect`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-semibold text-slate-200 hover:bg-slate-800"
                        >
                          Buka aplikasi Telegram
                        </a>
                      </div>
                      <p className="mt-2 text-slate-400">
                        Masuk ke Telegram jika diminta, lalu tekan Start. Chat akan tersambung otomatis; tidak perlu memasukkan Chat ID.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Baris Nama & Kelas */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-1 text-xs font-semibold text-slate-300 mb-1">
                    <User className="w-3.5 h-3.5 text-amber-400" />
                    <span>Nama (Nama Pengirim):</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Contoh: Yaudin / Operator MPL"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1 text-xs font-semibold text-slate-300 mb-1">
                    <GraduationCap className="w-3.5 h-3.5 text-amber-400" />
                    <span>Kelas (Identitas Kelas):</span>
                  </label>
                  <div className="flex gap-1.5">
                    <select
                      value={senderClass}
                      onChange={(e) => setSenderClass(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      {classList.map((cls) => (
                        <option key={cls.id} value={cls.code}>
                          {cls.code} — {cls.name}
                        </option>
                      ))}
                      <option value="LAINNYA">Kelas Lainnya / Manual</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Baris No. HP & Nama Penerima */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="flex items-center gap-1 text-xs font-semibold text-slate-300">
                    <Phone className="w-3.5 h-3.5 text-emerald-400" />
                    <span>No. HP (Nomor Penerima):</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setActiveSubTab('CONTACTS')}
                    className="inline-flex items-center gap-1 text-[11px] text-sky-400 hover:text-sky-300 underline cursor-pointer"
                  >
                    <BookOpen className="w-3 h-3" />
                    <span>Pilih dari Daftar Kontak ({contacts.length})</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="tel"
                    required
                    value={recipientPhone}
                    onChange={(e) => setRecipientPhone(e.target.value)}
                    placeholder="Contoh: 081213986335 / 62812..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white font-mono placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Nama Penerima (Opsional)"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Kolom Pesan */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="flex items-center gap-1 text-xs font-semibold text-slate-300">
                    <FileText className="w-3.5 h-3.5 text-amber-400" />
                    <span>Pesan (Kolom Menulis Notifikasi):</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setActiveSubTab('TEMPLATES')}
                    className="text-[11px] text-purple-400 hover:text-purple-300 underline cursor-pointer"
                  >
                    Buka Template ({messageTemplates.length})
                  </button>
                </div>
                <textarea
                  rows={4}
                  required
                  value={notifyMessage}
                  onChange={(e) => setNotifyMessage(e.target.value)}
                  placeholder="Tulis pesan notifikasi di sini..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 resize-none leading-relaxed"
                />
              </div>

              {/* Template Cepat */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Template Cepat:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {messageTemplates.slice(0, 4).map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => handleApplyTemplate(tpl)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 text-[10px] text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700 cursor-pointer"
                    >
                      {tpl.title}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setNotifyMessage('')}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 text-[10px] text-rose-300 hover:bg-rose-950 border border-rose-900 cursor-pointer"
                  >
                    Kosongkan
                  </button>
                </div>
              </div>

              {/* Tombol Kirim */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSendingCustomNotification}
                  className={`w-full py-3 px-4 rounded-xl font-display font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer disabled:opacity-60 disabled:cursor-wait ${
                    notifyChannel === 'WHATSAPP'
                      ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white shadow-emerald-950/50'
                      : notifyChannel === 'TELEGRAM'
                        ? 'bg-gradient-to-r from-sky-600 to-sky-500 hover:from-sky-500 hover:to-sky-400 text-white shadow-sky-950/50'
                        : 'bg-gradient-to-r from-emerald-600 via-amber-500 to-sky-600 hover:opacity-95 text-black shadow-amber-950/50'
                  }`}
                >
                  {isSendingCustomNotification ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Memproses Pengiriman...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>
                        Kirim Notifikasi melalui {notifyChannel === 'BOTH' ? 'WhatsApp & Telegram' : notifyChannel}
                      </span>
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>

          {/* Right Column: Preview & Contacts (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            
            {/* Live Message Bubble Preview */}
            <div className="bg-[#121927] border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                  Pratinjau Pesan Notifikasi
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-amber-400 font-mono font-bold">
                  {notifyChannel}
                </span>
              </div>

              <div className="rounded-xl bg-[#0b101b] border border-slate-800 p-4 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-[10px] text-emerald-400 font-bold border-b border-slate-800/80 pb-1.5">
                  <span>📢 NOTIFIKASI RESMI MPL ID S18</span>
                </div>
                <div className="space-y-1 text-slate-300 text-[11px]">
                  <div><span className="text-slate-500 font-semibold">Nama:</span> <span className="font-bold text-white">{senderName || '—'}</span></div>
                  <div><span className="text-slate-500 font-semibold">Kelas:</span> <span className="text-amber-400 font-mono">{senderClass || '—'}</span></div>
                  <div><span className="text-slate-500 font-semibold">No. HP:</span> <span className="text-sky-300 font-mono">{recipientPhone || '—'}</span> {recipientName ? `(${recipientName})` : ''}</div>
                </div>
                <div className="pt-2 border-t border-slate-800/80">
                  <p className="text-white whitespace-pre-wrap leading-relaxed text-[11px]">
                    {notifyMessage || 'Tulis pesan notifikasi di sebelah kiri...'}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                <span>Status: Siap Kirim</span>
                <button
                  type="button"
                  onClick={() => handleCopyMessage(notifyMessage, 'preview')}
                  className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                  <span>Salin Pesan</span>
                </button>
              </div>
            </div>

            {/* Quick Contacts Widget */}
            <div className="bg-[#121927] border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-sky-400" />
                  <h5 className="font-bold text-white text-xs">Pilih Kontak Cepat</h5>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSubTab('CONTACTS')}
                  className="text-[11px] text-amber-400 hover:underline cursor-pointer"
                >
                  Kelola Kontak ({contacts.length})
                </button>
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {contacts.slice(0, 4).map((c) => (
                  <div
                    key={c.id}
                    onClick={() => handleSelectContact(c)}
                    className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                      recipientPhone === c.phone
                        ? 'bg-sky-950/40 border-sky-500/80'
                        : 'bg-slate-900/60 border-slate-800 hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-white truncate">{c.name}</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-amber-400 font-mono">
                          {c.classId}
                        </span>
                      </div>
                      <p className="text-[11px] text-sky-300 font-mono">{c.phone}</p>
                    </div>
                    <span className="text-[10px] px-2 py-1 rounded bg-slate-800 text-slate-300 hover:bg-emerald-700 hover:text-white shrink-0 ml-2">
                      {recipientPhone === c.phone ? '✓ Terpilih' : 'Pilih'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ============================================================== */}
      {/* 3. SUB-TAB: KELOLA KONTAK (TAMBAH, EDIT, HAPUS) */}
      {/* ============================================================== */}
      {/* 2.5 SUB-TAB: BOT WHATSAPP (whatsapp.js) */}
      {/* ============================================================== */}
      {activeSubTab === 'WA_BOT' && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="bg-[#101624] border border-emerald-500/30 rounded-2xl p-5 sm:p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    WhatsApp.js Engine
                  </span>
                  <span className="text-xs text-slate-400">Node.js · WhatsApp Web Multi-Device</span>
                </div>
                <h4 className="text-xl sm:text-2xl font-black font-display text-white">
                  Bot Notifikasi WhatsApp (whatsapp.js)
                </h4>
                <p className="text-xs text-slate-400 mt-1 max-w-2xl">
                  Hubungkan WhatsApp dari HP Anda (no kita) dengan memindai QR Code di bawah. Bot ini akan otomatis mengirimkan tiket pertandingan, pembaruan skor, dan broadcast pesan resmi MPL ID Season 18 langsung ke penonton.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRestartBot}
                  disabled={waBotLoading}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-2 border border-slate-700 cursor-pointer transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${waBotLoading ? 'animate-spin' : ''}`} />
                  <span>Muat Ulang Bot / QR</span>
                </button>
              </div>
            </div>
          </div>

          {/* Main Grid: QR / Connection Card + Test Messenger */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Card: QR Code & Status (7 cols) */}
            <div className="lg:col-span-7 bg-[#101624] border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <QrCode className="w-5 h-5 text-emerald-400" />
                  <h5 className="font-bold text-white text-sm uppercase tracking-wide">
                    Status Sambungan Bot WhatsApp
                  </h5>
                </div>
                
                {waBotStatus.localStatus === 'CONNECTED' ? (
                  <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    Terhubung (+{waBotStatus.userNumber})
                  </span>
                ) : waBotStatus.status === 'SCAN_QR' ? (
                  <span className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                    Menunggu Pindai QR
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-slate-800 text-slate-400 text-xs font-bold">
                    {waBotStatus.status}
                  </span>
                )}
              </div>

              {/* Connected State */}
              {waBotStatus.isConnected ? (
                <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-950/40 via-slate-900 to-slate-900 border border-emerald-500/40 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/40 shadow-lg">
                    <CheckCircle className="w-8 h-8 text-emerald-400" />
                  </div>
                  <div>
                    <h6 className="text-lg font-black text-white">Bot WhatsApp Siap Mengirim Notifikasi!</h6>
                    <p className="text-xs text-slate-300 mt-1">
                      Nomor HP Pengirim (No Kita): <strong className="text-emerald-400 text-sm font-mono font-bold">+{waBotStatus.userNumber}</strong>
                      {waBotStatus.pushname ? ` (${waBotStatus.pushname})` : ''}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Setiap pemesanan tiket resmi MPL S18 dan notifikasi admin akan otomatis dikirimkan melalui nomor ini.
                    </p>
                  </div>

                  <div className="pt-2 flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleLogoutBot}
                      disabled={waBotLoading}
                      className="px-4 py-2 rounded-xl bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-800/60 text-xs font-bold cursor-pointer transition-colors flex items-center gap-2"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Putuskan Tautan Sesi</span>
                    </button>
                  </div>
                </div>
              ) : waBotStatus.status === 'SCAN_QR' && waBotStatus.qrCodeDataUrl ? (
                /* QR Code Display matching Whiteboard */
                <div className="space-y-5 text-center">
                  <div className="p-4 bg-white rounded-2xl inline-block shadow-2xl border-4 border-emerald-500/40">
                    <img
                      src={waBotStatus.qrCodeDataUrl}
                      alt="QR Code WhatsApp Bot"
                      className="w-64 h-64 mx-auto rounded-lg"
                    />
                  </div>

                  <div className="max-w-md mx-auto text-left bg-slate-900/80 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
                    <div className="font-bold text-amber-400 flex items-center gap-1.5">
                      <Smartphone className="w-4 h-4" />
                      <span>Petunjuk Menghubungkan (Sesuai Diagram Papan Tulis):</span>
                    </div>
                    <ol className="list-decimal list-inside space-y-1 text-slate-300">
                      <li>Buka aplikasi WhatsApp di HP Anda (<strong>no kita</strong>).</li>
                      <li>Ketuk <strong>Menu (titik tiga)</strong> di kanan atas atau <strong>Pengaturan</strong>.</li>
                      <li>Pilih <strong>Perangkat Tertaut</strong> &gt; ketuk <strong>Tautkan Perangkat</strong>.</li>
                      <li>Arahkan kamera HP ke gambar QR Code di atas.</li>
                    </ol>
                    <p className="text-[11px] text-slate-400 pt-1">
                      💡 Setelah berhasil dipindai, bot akan otomatis tersambung permanen dan siap mengirim notifikasi.
                    </p>
                  </div>
                </div>
              ) : (
                /* Initializing / Loading State */
                <div className="py-12 text-center space-y-3">
                  <Loader2 className="w-8 h-8 text-emerald-400 animate-spin mx-auto" />
                  <p className="text-sm font-bold text-white">Memuat WhatsApp Bot Engine...</p>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    Mempersiapkan sesi browser headless untuk menghasilkan QR Code login WhatsApp Web. Mohon tunggu beberapa saat.
                  </p>
                  <button
                    type="button"
                    onClick={handleRestartBot}
                    className="mt-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
                  >
                    Coba Refresh QR Lagi
                  </button>
                </div>
              )}
            </div>

            {/* Right Card: Quick Test Messenger (5 cols) */}
            <div className="lg:col-span-5 bg-[#101624] border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                <Zap className="w-5 h-5 text-amber-400" />
                <h5 className="font-bold text-white text-sm uppercase tracking-wide">
                  Uji Coba Kirim Pesan (No Kita)
                </h5>
              </div>

              <p className="text-xs text-slate-400">
                Kirim pesan uji coba untuk memverifikasi bahwa bot WhatsApp dapat mengirim pesan secara instan.
              </p>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">
                    Nomor WhatsApp Tujuan:
                  </label>
                  <input
                    type="text"
                    value={testRecipient}
                    onChange={(e) => setTestRecipient(e.target.value)}
                    placeholder="Contoh: 081213986335 atau 628..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Bisa dimasukkan nomor HP Anda sendiri atau nomor lain.
                  </span>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">
                    Isi Pesan Uji Coba:
                  </label>
                  <textarea
                    rows={4}
                    value={testMessage}
                    onChange={(e) => setTestMessage(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSendBotTest}
                  disabled={testSending || !waBotStatus.isConnected}
                  className={`w-full py-2.5 rounded-xl font-extrabold text-xs uppercase tracking-wide flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    waBotStatus.isConnected
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {testSending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Mengirim via Bot...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Kirim Pesan Sekarang</span>
                    </>
                  )}
                </button>

                {!waBotStatus.isConnected && (
                  <p className="text-[11px] text-amber-400/90 text-center">
                    ⚠️ Sambungkan bot dengan scan QR code di sebelah kiri terlebih dahulu.
                  </p>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {activeSubTab === 'CONTACTS' && (
        <div className="bg-[#101624] border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500 text-black shadow">
                <BookOpen className="h-4 w-4" />
              </div>
              <div>
                <h4 className="font-display font-bold text-white text-sm">
                  Kelola Kontak (Buku Alamat Tersimpan)
                </h4>
                <p className="text-[11px] text-slate-400">
                  Tambah kontak baru, edit data nomor HP atau kelas, dan hapus kontak yang sudah tidak aktif.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Filter Kelas */}
              <select
                value={contactClassFilter}
                onChange={(e) => setContactClassFilter(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
              >
                <option value="ALL">Semua Kelas</option>
                {classList.map((cls) => (
                  <option key={cls.id} value={cls.code}>
                    {cls.code}
                  </option>
                ))}
              </select>

              {/* Search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={contactSearchQuery}
                  onChange={(e) => setContactSearchQuery(e.target.value)}
                  placeholder="Cari nama atau no. HP..."
                  className="bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 w-44 sm:w-56 focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setEditingContact(null);
                  setNewContactName('');
                  setNewContactClass(classList[0]?.code || '7A-SEN');
                  setNewContactPhone('');
                  setNewContactNotes('');
                  setIsAddContactOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-500 shadow cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Kontak</span>
              </button>
            </div>
          </div>

          {/* Form Modal Tambah / Edit Kontak */}
          {isAddContactOpen && (
            <form onSubmit={handleSaveContact} className="bg-slate-900 border border-sky-500/50 rounded-xl p-4 sm:p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h5 className="font-bold text-xs text-sky-400 flex items-center gap-1.5">
                  <Edit3 className="w-4 h-4" />
                  <span>{editingContact ? 'Edit Data Kontak' : 'Tambah Kontak Baru'}</span>
                </h5>
                <button
                  type="button"
                  onClick={() => setIsAddContactOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Nama Lengkap:</label>
                  <input
                    type="text"
                    required
                    value={newContactName}
                    onChange={(e) => setNewContactName(e.target.value)}
                    placeholder="Contoh: Budi Santoso"
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Identitas Kelas:</label>
                  <select
                    value={newContactClass}
                    onChange={(e) => setNewContactClass(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none focus:border-sky-500"
                  >
                    {classList.map((cls) => (
                      <option key={cls.id} value={cls.code}>
                        {cls.code} — {cls.name}
                      </option>
                    ))}
                    <option value="LAINNYA">Kelas Lainnya</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Nomor HP / WhatsApp:</label>
                  <input
                    type="tel"
                    required
                    value={newContactPhone}
                    onChange={(e) => setNewContactPhone(e.target.value)}
                    placeholder="Contoh: 08123456789"
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5 font-mono focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Keterangan / Peran:</label>
                  <input
                    type="text"
                    value={newContactNotes}
                    onChange={(e) => setNewContactNotes(e.target.value)}
                    placeholder="Contoh: Ketua Suporter TLID"
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddContactOpen(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-300 hover:bg-slate-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-sky-600 text-xs text-white font-bold hover:bg-sky-500 cursor-pointer"
                >
                  {editingContact ? 'Simpan Perubahan' : 'Tambah Kontak'}
                </button>
              </div>
            </form>
          )}

          {/* Grid Kontak Tersimpan */}
          {contacts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/40 p-10 text-center text-xs text-slate-400">
              Belum ada kontak tersimpan. Klik "Tambah Kontak" untuk menambahkan data baru.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
              {contacts
                .filter((c) => {
                  if (contactClassFilter !== 'ALL' && c.classId !== contactClassFilter) return false;
                  if (!contactSearchQuery.trim()) return true;
                  const q = contactSearchQuery.toLowerCase();
                  return (
                    c.name.toLowerCase().includes(q) ||
                    c.phone.includes(q) ||
                    c.classId.toLowerCase().includes(q) ||
                    (c.notes && c.notes.toLowerCase().includes(q))
                  );
                })
                .map((c) => (
                  <div
                    key={c.id}
                    className={`p-3.5 rounded-xl border flex flex-col justify-between gap-3 transition-all ${
                      recipientPhone === c.phone
                        ? 'bg-sky-950/40 border-sky-500/80 shadow'
                        : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-1.5">
                        <h5 className="font-bold text-white text-xs leading-tight">{c.name}</h5>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 font-mono font-bold shrink-0">
                          {c.classId}
                        </span>
                      </div>
                      <p className="text-xs text-sky-300 font-mono mt-1">{c.phone}</p>
                      {c.notes && (
                        <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{c.notes}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 pt-2 border-t border-slate-800/80">
                      <button
                        type="button"
                        onClick={() => handleSelectContact(c)}
                        className={`flex-1 py-1 px-2 rounded-lg text-[10px] font-bold text-center transition-all cursor-pointer ${
                          recipientPhone === c.phone
                            ? 'bg-sky-600 text-white'
                            : 'bg-slate-800 text-slate-300 hover:bg-emerald-600 hover:text-white'
                        }`}
                      >
                        {recipientPhone === c.phone ? '✓ Terpilih' : 'Pilih Nomor'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStartEditContact(c)}
                        title="Edit data kontak"
                        className="p-1 rounded-lg text-slate-400 hover:text-sky-300 hover:bg-slate-800 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteContact(c.id, c.name)}
                        title="Hapus kontak"
                        className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* 4. SUB-TAB: KELOLA DAFTAR KELAS */}
      {/* ============================================================== */}
      {activeSubTab === 'CLASSES' && (
        <div className="bg-[#101624] border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500 text-white shadow">
                <GraduationCap className="h-4 w-4" />
              </div>
              <div>
                <h4 className="font-display font-bold text-white text-sm">
                  Kelola Daftar Kelas & Divisi Komunitas
                </h4>
                <p className="text-[11px] text-slate-400">
                  Atur kode kelas, nama kelas, koordinator, dan nomor kontak penanggung jawab.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={classSearchQuery}
                  onChange={(e) => setClassSearchQuery(e.target.value)}
                  placeholder="Cari kode kelas atau koordinator..."
                  className="bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 w-44 sm:w-56 focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setEditingClass(null);
                  setNewClassCode('');
                  setNewClassName('');
                  setNewClassCoordinator('');
                  setNewClassPhone('');
                  setNewClassDescription('');
                  setIsAddClassOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-500 shadow cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Kelas</span>
              </button>
            </div>
          </div>

          {/* Form Modal Tambah / Edit Kelas */}
          {isAddClassOpen && (
            <form onSubmit={handleSaveClass} className="bg-slate-900 border border-indigo-500/50 rounded-xl p-4 sm:p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h5 className="font-bold text-xs text-indigo-400 flex items-center gap-1.5">
                  <Edit3 className="w-4 h-4" />
                  <span>{editingClass ? 'Edit Data Kelas' : 'Tambah Kelas Baru'}</span>
                </h5>
                <button
                  type="button"
                  onClick={() => setIsAddClassOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Kode Kelas (Singkat):</label>
                  <input
                    type="text"
                    required
                    value={newClassCode}
                    onChange={(e) => setNewClassCode(e.target.value)}
                    placeholder="Contoh: 7A-SEN"
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5 font-mono uppercase focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Nama Lengkap Kelas:</label>
                  <input
                    type="text"
                    required
                    value={newClassName}
                    onChange={(e) => setNewClassName(e.target.value)}
                    placeholder="Contoh: Kelas 7A Seni Budaya"
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Nama Koordinator:</label>
                  <input
                    type="text"
                    value={newClassCoordinator}
                    onChange={(e) => setNewClassCoordinator(e.target.value)}
                    placeholder="Contoh: Yaudin"
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">No. HP Koordinator:</label>
                  <input
                    type="tel"
                    value={newClassPhone}
                    onChange={(e) => setNewClassPhone(e.target.value)}
                    placeholder="Contoh: 081213986335"
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5 font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 text-xs font-semibold">Deskripsi / Peran:</label>
                <input
                  type="text"
                  value={newClassDescription}
                  onChange={(e) => setNewClassDescription(e.target.value)}
                  placeholder="Contoh: Koordinator Roster dan Tiket MPL ID Season 18"
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5 text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddClassOpen(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-300 hover:bg-slate-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-indigo-600 text-xs text-white font-bold hover:bg-indigo-500 cursor-pointer"
                >
                  {editingClass ? 'Simpan Perubahan' : 'Tambah Kelas'}
                </button>
              </div>
            </form>
          )}

          {/* Grid Daftar Kelas */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {classList
              .filter((cls) => {
                if (!classSearchQuery.trim()) return true;
                const q = classSearchQuery.toLowerCase();
                return (
                  cls.code.toLowerCase().includes(q) ||
                  cls.name.toLowerCase().includes(q) ||
                  cls.coordinator.toLowerCase().includes(q)
                );
              })
              .map((cls) => {
                const assignedContacts = contacts.filter((c) => c.classId === cls.code).length;
                return (
                  <div
                    key={cls.id}
                    className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/60 transition-all flex flex-col justify-between gap-3 shadow"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-extrabold px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800/60">
                          {cls.code}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {assignedContacts} Kontak Terdaftar
                        </span>
                      </div>
                      <h5 className="font-bold text-white text-sm mt-2">{cls.name}</h5>
                      <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{cls.description || 'Tidak ada deskripsi.'}</p>
                      
                      <div className="mt-3 pt-2 border-t border-slate-800/80 space-y-1 text-xs">
                        <div className="text-slate-300 flex justify-between">
                          <span className="text-slate-500">Koordinator:</span>
                          <span className="font-semibold text-white">{cls.coordinator}</span>
                        </div>
                        {cls.phone && (
                          <div className="text-slate-300 flex justify-between">
                            <span className="text-slate-500">No. HP:</span>
                            <span className="font-mono text-sky-300">{cls.phone}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 pt-2 border-t border-slate-800">
                      <button
                        type="button"
                        onClick={() => handleSelectClassForNotification(cls)}
                        className="flex-1 py-1.5 px-2 rounded-lg bg-slate-800 text-slate-200 hover:bg-emerald-600 hover:text-white text-[10px] font-bold text-center transition-all cursor-pointer"
                      >
                        Pilih Kelas Ini
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStartEditClass(cls)}
                        title="Edit kelas"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-slate-800 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteClass(cls.id, cls.code)}
                        title="Hapus kelas"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>

        </div>
      )}

      {/* ============================================================== */}
      {/* 5. SUB-TAB: KELOLA TEMPLATE PESAN */}
      {/* ============================================================== */}
      {activeSubTab === 'TEMPLATES' && (
        <div className="bg-[#101624] border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500 text-white shadow">
                <FileText className="h-4 w-4" />
              </div>
              <div>
                <h4 className="font-display font-bold text-white text-sm">
                  Kelola Template Pesan Notifikasi
                </h4>
                <p className="text-[11px] text-slate-400">
                  Buat dan simpan format pesan berulang dengan variabel otomatis seperti {'{nama}'}, {'{kelas}'}, dan {'{no_hp}'}.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={templateSearchQuery}
                  onChange={(e) => setTemplateSearchQuery(e.target.value)}
                  placeholder="Cari judul template..."
                  className="bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 w-44 sm:w-56 focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setEditingTemplate(null);
                  setNewTemplateTitle('');
                  setNewTemplateCategory('MATCH');
                  setNewTemplateContent('');
                  setIsAddTemplateOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600 text-white font-bold text-xs hover:bg-purple-500 shadow cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Buat Template</span>
              </button>
            </div>
          </div>

          {/* Form Modal Tambah / Edit Template */}
          {isAddTemplateOpen && (
            <form onSubmit={handleSaveTemplate} className="bg-slate-900 border border-purple-500/50 rounded-xl p-4 sm:p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h5 className="font-bold text-xs text-purple-400 flex items-center gap-1.5">
                  <Edit3 className="w-4 h-4" />
                  <span>{editingTemplate ? 'Edit Template Pesan' : 'Buat Template Baru'}</span>
                </h5>
                <button
                  type="button"
                  onClick={() => setIsAddTemplateOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="sm:col-span-2">
                  <label className="text-slate-400 block mb-1 font-semibold">Judul Template:</label>
                  <input
                    type="text"
                    required
                    value={newTemplateTitle}
                    onChange={(e) => setNewTemplateTitle(e.target.value)}
                    placeholder="Contoh: Pengingat Match Pekan 9"
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Kategori:</label>
                  <select
                    value={newTemplateCategory}
                    onChange={(e) => setNewTemplateCategory(e.target.value as MessageTemplate['category'])}
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none focus:border-purple-500"
                  >
                    <option value="MATCH">Jadwal & Match</option>
                    <option value="CLASS">Pengumuman Kelas</option>
                    <option value="TICKET">Tiket & Scanner Gate</option>
                    <option value="ANNOUNCEMENT">Pemberitahuan Umum</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-400 text-xs font-semibold">Isi Template Notifikasi:</label>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                    <span>Sisipkan:</span>
                    <button
                      type="button"
                      onClick={() => setNewTemplateContent((prev) => prev + ' {nama}')}
                      className="px-1.5 py-0.5 rounded bg-slate-800 text-amber-400 hover:bg-slate-700 font-mono"
                    >
                      {'{nama}'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewTemplateContent((prev) => prev + ' {kelas}')}
                      className="px-1.5 py-0.5 rounded bg-slate-800 text-amber-400 hover:bg-slate-700 font-mono"
                    >
                      {'{kelas}'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewTemplateContent((prev) => prev + ' {no_hp}')}
                      className="px-1.5 py-0.5 rounded bg-slate-800 text-amber-400 hover:bg-slate-700 font-mono"
                    >
                      {'{no_hp}'}
                    </button>
                  </div>
                </div>
                <textarea
                  rows={4}
                  required
                  value={newTemplateContent}
                  onChange={(e) => setNewTemplateContent(e.target.value)}
                  placeholder="Ketik isi template pesan di sini..."
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-3 text-xs focus:outline-none focus:border-purple-500 resize-none leading-relaxed"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddTemplateOpen(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-300 hover:bg-slate-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-purple-600 text-xs text-white font-bold hover:bg-purple-500 cursor-pointer"
                >
                  {editingTemplate ? 'Simpan Perubahan' : 'Buat Template'}
                </button>
              </div>
            </form>
          )}

          {/* Grid Template */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {messageTemplates
              .filter((tpl) => {
                if (!templateSearchQuery.trim()) return true;
                const q = templateSearchQuery.toLowerCase();
                return tpl.title.toLowerCase().includes(q) || tpl.content.toLowerCase().includes(q);
              })
              .map((tpl) => (
                <div
                  key={tpl.id}
                  className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-purple-500/50 transition-all flex flex-col justify-between gap-3 shadow"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800/50">
                        {tpl.category}
                      </span>
                      <span className="text-[10px] text-slate-500">ID: {tpl.id}</span>
                    </div>
                    <h5 className="font-bold text-white text-sm mt-2">{tpl.title}</h5>
                    <div className="mt-2 p-2.5 rounded-lg bg-[#0c121e] border border-slate-800/80 text-xs text-slate-300 leading-relaxed whitespace-pre-wrap font-sans">
                      {tpl.content}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 pt-2 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => handleApplyTemplate(tpl)}
                      className="flex-1 py-1.5 px-3 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all cursor-pointer shadow"
                    >
                      Gunakan Template Ini
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartEditTemplate(tpl)}
                      title="Edit template"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-purple-300 hover:bg-slate-800 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTemplate(tpl.id, tpl.title)}
                      title="Hapus template"
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
          </div>

        </div>
      )}

      {/* ============================================================== */}
      {/* 6. SUB-TAB: MELIHAT SELURUH RIWAYAT PENGIRIMAN */}
      {/* ============================================================== */}
      {activeSubTab === 'HISTORY' && (
        <div className="bg-[#101624] border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-black shadow">
                <Folder className="h-4 w-4" />
              </div>
              <div>
                <h4 className="font-display font-bold text-white text-sm">
                  Seluruh Riwayat Pengiriman Notifikasi
                </h4>
                <p className="text-[11px] text-slate-400">
                  Daftar lengkap arsip pengiriman notifikasi dengan pencarian, filter status, kirim ulang, dan ekspor ke CSV.
                </p>
              </div>
            </div>

            {/* Filter & Action Tools */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Filter Kanal */}
              <select
                value={historyChannelFilter}
                onChange={(e) => setHistoryChannelFilter(e.target.value as 'ALL' | 'WHATSAPP' | 'TELEGRAM')}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
              >
                <option value="ALL">Semua Kanal</option>
                <option value="WHATSAPP">WhatsApp</option>
                <option value="TELEGRAM">Telegram</option>
              </select>

              {/* Filter Status */}
              <select
                value={historyStatusFilter}
                onChange={(e) => setHistoryStatusFilter(e.target.value as 'ALL' | 'SENT' | 'FAILED')}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
              >
                <option value="ALL">Semua Status</option>
                <option value="SENT">Terkirim (Berhasil)</option>
                <option value="FAILED">Gagal</option>
              </select>

              {/* Search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={historySearchQuery}
                  onChange={(e) => setHistorySearchQuery(e.target.value)}
                  placeholder="Cari pesan / nomor..."
                  className="bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 w-40 sm:w-52 focus:outline-none"
                />
              </div>

              {/* Ekspor CSV */}
              <button
                type="button"
                onClick={handleExportHistoryToCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs cursor-pointer shadow"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>Ekspor CSV</span>
              </button>

              {/* Clear history */}
              {notificationHistory.length > 0 && onClearNotificationHistory && (
                <button
                  type="button"
                  onClick={() => {
                    if (confirm('Bersihkan seluruh arsip riwayat pengiriman notifikasi?')) {
                      onClearNotificationHistory();
                      showNotification('Seluruh riwayat berhasil dibersihkan.');
                    }
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-rose-950/60 border border-rose-800 text-rose-300 hover:bg-rose-900 text-xs font-semibold cursor-pointer"
                >
                  Bersihkan
                </button>
              )}
            </div>
          </div>

          {/* Table Riwayat */}
          {notificationHistory.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 p-12 text-center">
              <Folder className="mx-auto h-10 w-10 text-slate-600" />
              <p className="mt-3 text-sm font-bold text-slate-300">Belum Ada Riwayat Notifikasi</p>
              <p className="mt-1 text-xs text-slate-500">
                Riwayat pengiriman akan otomatis tercatat setiap kali notifikasi dikirim ke WhatsApp atau Telegram.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0c121e] shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/70 font-bold uppercase tracking-wider text-slate-400">
                      <th className="px-4 py-3">Waktu</th>
                      <th className="px-4 py-3">Kanal</th>
                      <th className="px-4 py-3">Pengirim</th>
                      <th className="px-4 py-3">Penerima</th>
                      <th className="px-4 py-3">Isi Pesan</th>
                      <th className="px-4 py-3 text-center">Status</th>
                      <th className="px-4 py-3 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {notificationHistory
                      .filter((entry) => {
                        if (historyChannelFilter !== 'ALL' && entry.channel !== historyChannelFilter) return false;
                        if (historyStatusFilter !== 'ALL' && entry.status !== historyStatusFilter) return false;
                        if (!historySearchQuery.trim()) return true;
                        const q = historySearchQuery.toLowerCase();
                        return (
                          entry.message.toLowerCase().includes(q) ||
                          (entry.senderName && entry.senderName.toLowerCase().includes(q)) ||
                          (entry.senderClass && entry.senderClass.toLowerCase().includes(q)) ||
                          (entry.recipientPhone && entry.recipientPhone.includes(q)) ||
                          (entry.recipientName && entry.recipientName.toLowerCase().includes(q)) ||
                          (entry.bookingCode && entry.bookingCode.toLowerCase().includes(q))
                        );
                      })
                      .map((entry) => (
                        <tr key={entry.id} className="hover:bg-slate-800/30 transition-colors">
                          <td className="whitespace-nowrap px-4 py-3 text-slate-300 font-mono text-[11px]">
                            {new Date(entry.createdAt).toLocaleString('id-ID', {
                              dateStyle: 'medium',
                              timeStyle: 'short'
                            })}
                          </td>

                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-bold text-[10px] uppercase border ${
                                entry.channel === 'WHATSAPP'
                                  ? 'border-emerald-700/60 bg-emerald-950 text-emerald-300'
                                  : 'border-sky-700/60 bg-sky-950 text-sky-300'
                              }`}
                            >
                              {entry.channel === 'WHATSAPP' ? (
                                <MessageCircle className="w-3 h-3" />
                              ) : (
                                <Send className="w-3 h-3" />
                              )}
                              <span>{entry.channel}</span>
                            </span>
                          </td>

                          <td className="px-4 py-3 text-slate-300 whitespace-nowrap">
                            <div className="font-semibold text-white">{entry.senderName || 'Operator MPL'}</div>
                            <div className="text-[10px] text-amber-400 font-mono">{entry.senderClass || '7A-SEN'}</div>
                          </td>

                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="font-mono text-sky-300 text-[11px]">
                              {entry.recipientPhone || (entry.bookingCode ? `Order: ${entry.bookingCode}` : '—')}
                            </div>
                            {entry.recipientName && (
                              <div className="text-[10px] text-slate-400">{entry.recipientName}</div>
                            )}
                          </td>

                          <td className="max-w-xs px-4 py-3 text-slate-200">
                            <p className="line-clamp-2 text-xs leading-relaxed">{entry.message}</p>
                          </td>

                          <td className="px-4 py-3 text-center whitespace-nowrap">
                            <span
                              className={`rounded border px-2 py-0.5 text-[10px] font-bold ${
                                entry.status === 'SENT'
                                  ? 'border-emerald-700/50 bg-emerald-950 text-emerald-300'
                                  : 'border-rose-700/50 bg-rose-950 text-rose-300'
                              }`}
                            >
                              {entry.status === 'SENT' ? 'TERKIRIM' : 'GAGAL'}
                            </span>
                          </td>

                          <td className="px-4 py-3 text-center whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setHistoryDetailModal(entry)}
                                title="Lihat detail lengkap"
                                className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCopyMessage(entry.message, entry.id)}
                                title="Salin pesan"
                                className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 cursor-pointer"
                              >
                                {copiedNotificationId === entry.id ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleResendHistoryItem(entry)}
                                title="Kirim ulang pesan ini"
                                className="p-1.5 rounded-lg bg-slate-800 text-sky-300 hover:bg-sky-900 cursor-pointer"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </button>
                              {onDeleteNotificationHistory && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteNotificationHistory(entry.id);
                                    showNotification('Catatan riwayat dihapus.');
                                  }}
                                  title="Hapus riwayat ini"
                                  className="p-1.5 rounded-lg bg-slate-800 text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Modal Detail Riwayat */}
          {historyDetailModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
              <div className="bg-[#121927] border border-slate-700 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h4 className="font-display font-bold text-white text-sm flex items-center gap-2">
                    <Eye className="w-4 h-4 text-sky-400" />
                    <span>Detail Notifikasi</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => setHistoryDetailModal(null)}
                    className="text-slate-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-3 p-3 bg-slate-900 rounded-xl border border-slate-800">
                    <div>
                      <span className="text-slate-500 block">Kanal:</span>
                      <span className="font-bold text-white uppercase">{historyDetailModal.channel}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Status:</span>
                      <span className="font-bold text-emerald-400">{historyDetailModal.status}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Pengirim:</span>
                      <span className="text-white">{historyDetailModal.senderName || 'Operator'} ({historyDetailModal.senderClass || '-'})</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Penerima:</span>
                      <span className="text-sky-300 font-mono">{historyDetailModal.recipientPhone || historyDetailModal.bookingCode || '-'}</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-400 block mb-1 font-semibold">Isi Pesan:</span>
                    <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-white whitespace-pre-wrap leading-relaxed font-sans max-h-56 overflow-y-auto">
                      {historyDetailModal.message}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => handleCopyMessage(historyDetailModal.message, historyDetailModal.id)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    Salin Pesan
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleResendHistoryItem(historyDetailModal);
                      setHistoryDetailModal(null);
                    }}
                    className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 cursor-pointer"
                  >
                    Kirim Ulang
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      )}

      {/* ============================================================== */}
      {/* 7. SUB-TAB: PENGATURAN WHATSAPP DAN TELEGRAM */}
      {/* ============================================================== */}
      {activeSubTab === 'SETTINGS' && (
        <div className="bg-[#101624] border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500 text-black shadow">
                <Settings className="h-4 w-4" />
              </div>
              <div>
                <h4 className="font-display font-bold text-white text-sm">
                  Pengaturan WhatsApp dan Telegram
                </h4>
                <p className="text-[11px] text-slate-400">
                  Konfigurasikan integrasi WhatsApp Cloud API, Token Bot Telegram, ID Chat Admin, dan identitas pengirim bawaan.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-6">
            
            {/* WhatsApp Settings Section */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-emerald-500/30 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5">
                <MessageCircle className="w-5 h-5 text-emerald-400" />
                <h5 className="font-bold text-white text-xs uppercase tracking-wider">
                  Konfigurasi WhatsApp Cloud & Direct Web
                </h5>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="text-slate-300 block mb-1 font-semibold">WhatsApp Phone Number ID:</label>
                  <input
                    type="text"
                    value={notifySettings.whatsappPhoneNumberId}
                    onChange={(e) =>
                      setNotifySettings({ ...notifySettings, whatsappPhoneNumberId: e.target.value })
                    }
                    placeholder="Contoh: 104829103948572"
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl p-2.5 font-mono focus:outline-none focus:border-emerald-500"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">ID nomor dari Meta Developer Portal</span>
                </div>

                <div>
                  <label className="text-slate-300 block mb-1 font-semibold">WhatsApp Graph API Version:</label>
                  <input
                    type="text"
                    value={notifySettings.whatsappApiVersion}
                    onChange={(e) =>
                      setNotifySettings({ ...notifySettings, whatsappApiVersion: e.target.value })
                    }
                    placeholder="v21.0"
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl p-2.5 font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-slate-300 block mb-1 font-semibold">WhatsApp Cloud API Access Token (Bearer):</label>
                  <input
                    type="password"
                    value={notifySettings.whatsappAccessToken}
                    onChange={(e) =>
                      setNotifySettings({ ...notifySettings, whatsappAccessToken: e.target.value })
                    }
                    placeholder="EAAX... (Token Meta Cloud API)"
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl p-2.5 font-mono focus:outline-none focus:border-emerald-500"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Jika token kosong, pengiriman WhatsApp akan otomatis menggunakan direct link WhatsApp Web/App (100% instan).
                  </span>
                </div>
              </div>
            </div>

            {/* Telegram Settings Section */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-sky-500/30 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <Send className="w-5 h-5 text-sky-400" />
                  <h5 className="font-bold text-white text-xs uppercase tracking-wider">
                    Konfigurasi Bot Telegram Admin
                  </h5>
                </div>
                <button
                  type="button"
                  disabled={isTestingTelegram}
                  onClick={handleTestTelegramConnection}
                  className="px-3 py-1 rounded-lg bg-sky-700 hover:bg-sky-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isTestingTelegram ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Activity className="w-3.5 h-3.5" />}
                  <span>Uji Koneksi Telegram</span>
                </button>
              </div>

              {telegramTestStatus && (
                <div
                  className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                    telegramTestStatus === 'SUCCESS'
                      ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300'
                      : 'bg-rose-950/60 border-rose-500 text-rose-300'
                  }`}
                >
                  {telegramTestStatus === 'SUCCESS' ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  <span>
                    {telegramTestStatus === 'SUCCESS'
                      ? 'Koneksi Telegram Aktif! Pesan berhasil diverifikasi oleh server.'
                      : 'Koneksi Telegram Gagal. Periksa konfigurasi di file .env server.'}
                  </span>
                </div>
              )}

              <div className="rounded-xl border border-sky-500/20 bg-sky-950/30 p-3 text-xs text-sky-100">
                Simpan <code>TELEGRAM_BOT_TOKEN</code> di <code>.env.local</code> pada server. Untuk chat pribadi,
                buka bot dan tekan <code>/start</code>; Chat ID akan tersimpan otomatis. <code>TELEGRAM_CHAT_ID</code>
                hanya perlu diisi manual untuk grup.
              </div>
            </div>

            {/* Default Identitas Pengirim */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <h5 className="font-bold text-white text-xs uppercase tracking-wider">
                Identitas Pengirim Bawaan (Default Sender)
              </h5>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="text-slate-300 block mb-1 font-semibold">Nama Pengirim Bawaan:</label>
                  <input
                    type="text"
                    value={notifySettings.defaultSenderName}
                    onChange={(e) =>
                      setNotifySettings({ ...notifySettings, defaultSenderName: e.target.value })
                    }
                    placeholder="Yaudin"
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl p-2.5 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="text-slate-300 block mb-1 font-semibold">Kelas Pengirim Bawaan:</label>
                  <select
                    value={notifySettings.defaultSenderClass}
                    onChange={(e) =>
                      setNotifySettings({ ...notifySettings, defaultSenderClass: e.target.value })
                    }
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl p-2.5 focus:outline-none focus:border-amber-500"
                  >
                    {classList.map((cls) => (
                      <option key={cls.id} value={cls.code}>
                        {cls.code} — {cls.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg cursor-pointer"
              >
                Simpan Pengaturan
              </button>
            </div>

          </form>
        </div>
      )}

      {/* ============================================================== */}
      {/* 8. SUB-TAB: KELOLA AKUN PENGGUNA */}
      {/* ============================================================== */}
      {activeSubTab === 'USERS' && (
        <div className="bg-[#101624] border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500 text-white shadow">
                <Shield className="h-4 w-4" />
              </div>
              <div>
                <h4 className="font-display font-bold text-white text-sm">
                  Kelola Akun Pengguna & Operator
                </h4>
                <p className="text-[11px] text-slate-400">
                  Daftar akun admin turnamen, role hak akses, dan status operasional sistem.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearchQuery}
                  onChange={(e) => setUserSearchQuery(e.target.value)}
                  placeholder="Cari pengguna..."
                  className="bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 w-44 sm:w-56 focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setEditingUser(null);
                  setNewUserName('');
                  setNewUserUsername('');
                  setNewUserEmail('');
                  setNewUserRole('OPERATOR');
                  setIsAddUserOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold text-xs hover:bg-rose-500 shadow cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Pengguna</span>
              </button>
            </div>
          </div>

          {/* Form Modal Tambah / Edit Pengguna */}
          {isAddUserOpen && (
            <form onSubmit={handleSaveUser} className="bg-slate-900 border border-rose-500/50 rounded-xl p-4 sm:p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h5 className="font-bold text-xs text-rose-400 flex items-center gap-1.5">
                  <Edit3 className="w-4 h-4" />
                  <span>{editingUser ? 'Edit Akun Pengguna' : 'Tambah Akun Pengguna Baru'}</span>
                </h5>
                <button
                  type="button"
                  onClick={() => setIsAddUserOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Nama Lengkap:</label>
                  <input
                    type="text"
                    required
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    placeholder="Contoh: Achmad Choiruddin"
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Username Login:</label>
                  <input
                    type="text"
                    required
                    value={newUserUsername}
                    onChange={(e) => setNewUserUsername(e.target.value)}
                    placeholder="Contoh: operator_s18"
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5 font-mono focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Email Pengguna:</label>
                  <input
                    type="email"
                    required
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    placeholder="operator@mpl.id"
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Role Akses:</label>
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value as UserAccount['role'])}
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5 focus:outline-none focus:border-rose-500"
                  >
                    <option value="SUPER_ADMIN">Super Admin</option>
                    <option value="OPERATOR">Operator Turnamen & Tiket</option>
                    <option value="CLASS_COORDINATOR">Koordinator Kelas / Suporter</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddUserOpen(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-300 hover:bg-slate-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-rose-600 text-xs text-white font-bold hover:bg-rose-500 cursor-pointer"
                >
                  {editingUser ? 'Simpan Perubahan' : 'Tambah Akun'}
                </button>
              </div>
            </form>
          )}

          {/* Tabel Pengguna */}
          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0c121e] shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-900/70 font-bold uppercase tracking-wider text-slate-400">
                    <th className="px-4 py-3">Pengguna</th>
                    <th className="px-4 py-3">Username & Email</th>
                    <th className="px-4 py-3">Peran / Role</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-4 py-3">Login Terakhir</th>
                    <th className="px-4 py-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {userAccounts
                    .filter((u) => {
                      if (!userSearchQuery.trim()) return true;
                      const q = userSearchQuery.toLowerCase();
                      return (
                        u.name.toLowerCase().includes(q) ||
                        u.username.toLowerCase().includes(q) ||
                        u.email.toLowerCase().includes(q) ||
                        u.role.toLowerCase().includes(q)
                      );
                    })
                    .map((u) => (
                      <tr key={u.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 to-rose-500 flex items-center justify-center font-bold text-black text-xs shadow">
                              {u.name.charAt(0)}
                            </div>
                            <div>
                              <span className="font-bold text-white block">{u.name}</span>
                              <span className="text-[10px] text-slate-500">ID: {u.id}</span>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="font-mono text-sky-300 block">{u.username}</span>
                          <span className="text-[10px] text-slate-400">{u.email}</span>
                        </td>

                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase border ${
                              u.role === 'SUPER_ADMIN'
                                ? 'bg-amber-950 text-amber-300 border-amber-800/60'
                                : u.role === 'OPERATOR'
                                  ? 'bg-sky-950 text-sky-300 border-sky-800/60'
                                  : 'bg-indigo-950 text-indigo-300 border-indigo-800/60'
                            }`}
                          >
                            {u.role === 'SUPER_ADMIN'
                              ? 'Super Admin'
                              : u.role === 'OPERATOR'
                                ? 'Operator Turnamen'
                                : 'Koordinator Kelas'}
                          </span>
                        </td>

                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleToggleUserStatus(u.id)}
                            className={`px-2 py-0.5 rounded font-bold text-[10px] transition-all cursor-pointer ${
                              u.status === 'ACTIVE'
                                ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/50 hover:bg-emerald-900'
                                : 'bg-rose-950 text-rose-300 border border-rose-700/50 hover:bg-rose-900'
                            }`}
                          >
                            {u.status === 'ACTIVE' ? '● Aktif' : '○ Nonaktif'}
                          </button>
                        </td>

                        <td className="px-4 py-3 whitespace-nowrap text-slate-400 text-[11px]">
                          {u.lastLogin || 'Belum pernah'}
                        </td>

                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleStartEditUser(u)}
                              title="Edit akun"
                              className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u.id, u.name)}
                              title="Hapus akun"
                              className="p-1.5 rounded-lg bg-slate-800 text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};

