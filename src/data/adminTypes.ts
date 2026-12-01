import { Match, Team, NewsItem } from './mplData';

export interface TicketOrder {
  id: string;
  bookingCode: string;
  matchId: string;
  matchTitle: string;
  buyerName: string;
  buyerPhone?: string;
  contactPhones?: string[];
  email: string;
  whatsapp: string;
  seats: string[];
  tierName: string;
  totalPrice: number;
  status: 'PENDING_PAYMENT' | 'PAID' | 'CHECKED_IN' | 'CANCELLED';
  createdAt: string;
}

export interface ContactEntry {
  id: string;
  name: string;
  classId: string;
  phone: string;
  notes?: string;
  createdAt?: string;
}

export interface ClassEntry {
  id: string;
  code: string;
  name: string;
  coordinator: string;
  phone?: string;
  description?: string;
  createdAt?: string;
}

export interface MessageTemplate {
  id: string;
  title: string;
  category: 'MATCH' | 'CLASS' | 'TICKET' | 'ANNOUNCEMENT';
  content: string;
  tags?: string[];
  createdAt?: string;
}

export interface UserAccount {
  id: string;
  name: string;
  username: string;
  email: string;
  role: 'SUPER_ADMIN' | 'OPERATOR' | 'CLASS_COORDINATOR';
  status: 'ACTIVE' | 'INACTIVE';
  lastLogin?: string;
  createdAt: string;
}

export interface NotificationSettings {
  whatsappApiVersion: string;
  whatsappPhoneNumberId: string;
  whatsappAccessToken: string;
  whatsappTemplateName: string;
  telegramBotToken: string;
  telegramChatId: string;
  defaultSenderName: string;
  defaultSenderClass: string;
  autoSaveHistory: boolean;
}

export interface NotificationHistoryEntry {
  id: string;
  channel: 'TELEGRAM' | 'WHATSAPP' | 'BOTH';
  orderId?: string;
  bookingCode?: string;
  senderName?: string;
  senderClass?: string;
  recipientPhone?: string;
  recipientName?: string;
  status: 'SENT' | 'FAILED';
  message: string;
  createdAt: string;
}

export const INITIAL_USERS: UserAccount[] = [
  {
    id: 'usr-1',
    name: 'Achmad Choiruddin (Yaudin)',
    username: 'admin_yaudin',
    email: 'yaudin@mpl.id',
    role: 'SUPER_ADMIN',
    status: 'ACTIVE',
    lastLogin: 'Hari Ini, 01:05 WIB',
    createdAt: '2026-10-01'
  },
  {
    id: 'usr-2',
    name: 'Operator Tiket XO Hall',
    username: 'operator_gate',
    email: 'ticket.gate@mpl.id',
    role: 'OPERATOR',
    status: 'ACTIVE',
    lastLogin: 'Kemarin, 19:40 WIB',
    createdAt: '2026-10-15'
  },
  {
    id: 'usr-3',
    name: 'Koordinator Kelas 7A-SEN',
    username: 'koordinator_7a',
    email: 'kelas7a@sekolah.sch.id',
    role: 'CLASS_COORDINATOR',
    status: 'ACTIVE',
    lastLogin: 'Kemarin, 14:10 WIB',
    createdAt: '2026-10-20'
  }
];

export const INITIAL_CLASSES: ClassEntry[] = [
  {
    id: 'cls-1',
    code: '7A-SEN',
    name: 'Kelas 7A Seni Budaya & Esport',
    coordinator: 'Yaudin',
    phone: '081213986335',
    description: 'Koordinator Utama & Tim Pendukung Turnamen MPL S18'
  },
  {
    id: 'cls-2',
    code: '7B-MPL',
    name: 'Kelas 7B Mobile Legends Academy',
    coordinator: 'Rizky Ramadhan',
    phone: '081377889900',
    description: 'Komunitas Suporter TLID & EVOS'
  },
  {
    id: 'cls-3',
    code: '8A-REG',
    name: 'Kelas 8A Komunitas MLBB',
    coordinator: 'Dian Permatasari',
    phone: '085712349988',
    description: 'Peserta Nobar Regular Season S18'
  },
  {
    id: 'cls-4',
    code: 'PANITIA',
    name: 'Divisi Panitia Tiket & Venue XO Hall',
    coordinator: 'Admin MPL XO',
    phone: '081213986335',
    description: 'Pengelola Gate Scanner & Tiket Penonton'
  }
];

export const INITIAL_CONTACTS: ContactEntry[] = [
  {
    id: 'ct-1',
    name: 'Ahmad Faisal Pratama',
    classId: '7A-SEN',
    phone: '081288992211',
    notes: 'Ketua Kelas / VIP Buyer'
  },
  {
    id: 'ct-2',
    name: 'Dian Permatasari',
    classId: '7A-SEN',
    phone: '085712349988',
    notes: 'Sekretaris Kelas'
  },
  {
    id: 'ct-3',
    name: 'Rizky Ramadhan',
    classId: '7B-MPL',
    phone: '081377889900',
    notes: 'Koordinator Suporter TLID'
  },
  {
    id: 'ct-4',
    name: 'Panitia Gate MPL Arena',
    classId: 'PANITIA',
    phone: '081213986335',
    notes: 'Hotline Scanner & Gate XO Hall'
  }
];

export const INITIAL_TEMPLATES: MessageTemplate[] = [
  {
    id: 'tpl-1',
    title: 'Jadwal Pertandingan MPL ID S18',
    category: 'MATCH',
    content: 'Halo {nama}! Mengingatkan jadwal pertandingan MPL ID Season 18 hari ini. Mohon hadir tepat waktu di venue MPL Arena XO Hall.',
    tags: ['Jadwal', 'Match', 'MPL']
  },
  {
    id: 'tpl-2',
    title: 'Pemberitahuan Resmi Kelas {kelas}',
    category: 'CLASS',
    content: 'Pemberitahuan resmi Kelas {kelas}: Dimohon seluruh koordinator & siswa hadir berkumpul sesuai agenda yang ditentukan.',
    tags: ['Kelas', 'Pengumuman', 'Sekolah']
  },
  {
    id: 'tpl-3',
    title: 'Konfirmasi Tiket & Gate Scanner',
    category: 'TICKET',
    content: 'Konfirmasi Tiket MPL ID S18: Tiket Anda berhasil diverifikasi. Mohon siapkan kode booking / QR saat masuk Gate XO Hall.',
    tags: ['Tiket', 'Booking', 'Gate']
  },
  {
    id: 'tpl-4',
    title: 'Pengumuman Penting & Absensi',
    category: 'ANNOUNCEMENT',
    content: 'Pengumuman penting untuk {nama} ({kelas}): Harap segera melakukan konfirmasi kehadiran sebelum batas waktu berakhir.',
    tags: ['Penting', 'Absensi']
  }
];

export const INITIAL_SETTINGS: NotificationSettings = {
  whatsappApiVersion: 'v21.0',
  whatsappPhoneNumberId: '',
  whatsappAccessToken: '',
  whatsappTemplateName: 'mpl_ticket_confirmation',
  telegramBotToken: '',
  telegramChatId: '',
  defaultSenderName: 'Yaudin',
  defaultSenderClass: '7A-SEN',
  autoSaveHistory: true
};

export const INITIAL_TICKET_ORDERS: TicketOrder[] = [
  {
    id: 'ord-01',
    bookingCode: 'MPL18-XO-982401',
    matchId: 'm-live-1',
    matchTitle: 'RRQ Hoshi vs Fnatic ONIC (The Royal Derby)',
    buyerName: 'Ahmad Faisal Pratama',
    email: 'faisal.pratama@gmail.com',
    whatsapp: '081288992211',
    seats: ['A-02', 'A-03'],
    tierName: 'Mythic VIP Pass',
    totalPrice: 300000,
    status: 'CHECKED_IN',
    createdAt: '2026-11-01 14:15 WIB'
  },
  {
    id: 'ord-02',
    bookingCode: 'MPL18-XO-441920',
    matchId: 'm-live-1',
    matchTitle: 'RRQ Hoshi vs Fnatic ONIC (The Royal Derby)',
    buyerName: 'Dian Permatasari',
    email: 'dian.permatasari@gmail.com',
    whatsapp: '085712349988',
    seats: ['C-02', 'C-03'],
    tierName: 'Tribun Regular',
    totalPrice: 170000,
    status: 'CHECKED_IN',
    createdAt: '2026-11-01 14:30 WIB'
  },
  {
    id: 'ord-03',
    bookingCode: 'MPL18-XO-772103',
    matchId: 'm-up-1',
    matchTitle: 'Team Liquid ID vs EVOS Glory',
    buyerName: 'Rizky Ramadhan',
    email: 'rizky.ramadhan@yahoo.com',
    whatsapp: '081377889900',
    seats: ['B-01'],
    tierName: 'Mythic VIP Pass',
    totalPrice: 150000,
    status: 'PAID',
    createdAt: '2026-11-01 16:45 WIB'
  },
  {
    id: 'ord-04',
    bookingCode: 'MPL18-XO-319022',
    matchId: 'm-up-4',
    matchTitle: 'EVOS Glory vs RRQ Hoshi (El Clasico)',
    buyerName: 'Bagus Setiawan',
    email: 'bagus.setiawan@gmail.com',
    whatsapp: '081299001122',
    seats: ['D-05', 'D-06'],
    tierName: 'Tribun Regular',
    totalPrice: 170000,
    status: 'PAID',
    createdAt: '2026-11-01 17:10 WIB'
  }
];
