import React, { useState, useEffect } from 'react';
import { Match, Team, NewsItem, MPL_MATCHES, MPL_TEAMS, MPL_ADMIN_STANDINGS } from '../data/mplData';
import {
  NotificationHistoryEntry,
  TicketOrder,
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
import { clearStoredTeamLogos, loadStoredTeamLogos, saveStoredTeamLogo, getLocalStoredTeamLogos } from '../data/teamLogoStorage';
import mplLogoImg from '../assets/images/mpl_id_logo.webp';
import { TeamLogo, TeamLogoAsset } from './TeamLogo';
import { NotificationManager } from './NotificationManager';
import {
  X,
  Radio,
  Trophy,
  ShieldAlert,
  Calendar,
  Ticket,
  Bell,
  Newspaper,
  Users,
  CheckCircle2,
  Plus,
  Minus,
  Trash2,
  Save,
  RotateCcw,
  QrCode,
  Search,
  ExternalLink,
  ChevronRight,
  Sparkles,
  AlertTriangle,
  Flame,
  ArrowUpDown,
  Calculator,
  Upload,
  Image as ImageIcon,
  MessageSquare,
  MessageCircle,
  Phone,
  User,
  GraduationCap,
  Copy,
  Check,
  CheckCheck,
  Folder,
  FolderOpen,
  BookOpen,
  Share2,
  FileText,
  BarChart3,
  Settings,
  Edit3,
  UserCheck,
  UserX,
  Shield,
  FileDown,
  Eye,
  Tag,
  Activity,
  CheckCircle,
  XCircle
} from 'lucide-react';

const PLAYOFF_LOGO_STORAGE_PREFIX = 'playoff-slot:';
const PLAYOFF_RANK_LOGO_PREFIX = 'playoff-rank-logo:';
const PLAYOFF_RANK_NAME_PREFIX = 'playoff-rank-name:';
const PLAYOFF_MATCHES_STORAGE_KEY = 'mpl_s18_admin_playoff_matches';

interface PlayoffMatchState {
  number: number;
  topTeam: string;
  topTeamName: string;
  topScore: number;
  bottomTeam: string;
  bottomTeamName: string;
  bottomScore: number;
}

const DEFAULT_PLAYOFF_MATCHES: PlayoffMatchState[] = [
  { number: 1, topTeam: 'AE', topTeamName: 'AE', topScore: 3, bottomTeam: 'ONIC', bottomTeamName: 'ONIC', bottomScore: 1 },
  { number: 2, topTeam: 'BTR', topTeamName: 'BTR', topScore: 3, bottomTeam: 'EVOS', bottomTeamName: 'EVOS', bottomScore: 2 },
  { number: 3, topTeam: 'NAVI', topTeamName: 'NAVI', topScore: 3, bottomTeam: 'AE', bottomTeamName: 'AE', bottomScore: 1 },
  { number: 4, topTeam: 'TLID', topTeamName: 'TLID', topScore: 3, bottomTeam: 'BTR', bottomTeamName: 'BTR', bottomScore: 1 },
  { number: 5, topTeam: 'AE', topTeamName: 'AE', topScore: 2, bottomTeam: 'BTR', bottomTeamName: 'BTR', bottomScore: 3 },
  { number: 6, topTeam: 'TLID', topTeamName: 'TLID', topScore: 3, bottomTeam: 'BTR', bottomTeamName: 'BTR', bottomScore: 4 },
  { number: 7, topTeam: 'NAVI', topTeamName: 'NAVI', topScore: 3, bottomTeam: 'TLID', bottomTeamName: 'TLID', bottomScore: 2 },
  { number: 8, topTeam: 'NAVI', topTeamName: 'NAVI', topScore: 3, bottomTeam: 'BTR', bottomTeamName: 'BTR', bottomScore: 4 }
];

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  matches: Match[];
  onUpdateMatches: (matches: Match[]) => void;
  teams: Team[];
  onUpdateTeams: React.Dispatch<React.SetStateAction<Team[]>>;
  news: NewsItem[];
  onUpdateNews: (news: NewsItem[]) => void;
  ticketOrders: TicketOrder[];
  onUpdateTicketOrders: (orders: TicketOrder[]) => void;
  notificationHistory: NotificationHistoryEntry[];
  onNotificationLogged: (entry: Omit<NotificationHistoryEntry, 'id' | 'createdAt'>) => void;
  onClearNotificationHistory?: () => void;
  onDeleteNotificationHistory?: (id: string) => void;
  onLogout: () => void;
  onResetDefaultData: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  isOpen,
  onClose,
  matches,
  onUpdateMatches,
  teams,
  onUpdateTeams,
  news,
  onUpdateNews,
  ticketOrders,
  onUpdateTicketOrders,
  notificationHistory,
  onNotificationLogged,
  onClearNotificationHistory,
  onDeleteNotificationHistory,
  onLogout,
  onResetDefaultData
}) => {
  const [activeTab, setActiveTab] = useState<'MATCHES' | 'STANDINGS' | 'TICKETS' | 'NOTIFICATIONS' | 'NEWS' | 'TEAMS'>('MATCHES');
  const [activeStandingsView, setActiveStandingsView] = useState<'REGULAR' | 'PLAYOFFS'>('REGULAR');
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const pendingPaymentCount = ticketOrders.filter((order) => order.status === 'PENDING_PAYMENT').length;
  const isErrorToast = Boolean(saveToast && /gagal|belum dikonfigurasi|tidak dapat/i.test(saveToast));
  const adminStandings = teams;
  const setAdminStandings = onUpdateTeams;
  const [playoffLogoOverrides, setPlayoffLogoOverrides] = useState<Record<string, string>>({});
  const [playoffRankNames, setPlayoffRankNames] = useState<Record<string, string>>({});
  const [playoffMatches, setPlayoffMatches] = useState<PlayoffMatchState[]>(() => {
    try {
      const saved = localStorage.getItem(PLAYOFF_MATCHES_STORAGE_KEY);
      if (!saved) return DEFAULT_PLAYOFF_MATCHES;
      const parsed = JSON.parse(saved) as PlayoffMatchState[];
      return DEFAULT_PLAYOFF_MATCHES.map((defaultMatch) => {
        const savedMatch = parsed.find((match) => match.number === defaultMatch.number);
        return savedMatch ? { ...defaultMatch, ...savedMatch } : defaultMatch;
      });
    } catch (error) {
      console.warn('Failed to load saved playoff matches:', error);
      return DEFAULT_PLAYOFF_MATCHES;
    }
  });

  const [standingsImage, setStandingsImage] = useState<string | null>(() => {
    try {
      return localStorage.getItem('mpl_s18_admin_standings_image');
    } catch (error) {
      console.warn('Failed to load admin standings image:', error);
      return null;
    }
  });

  const [heroBannerImage, setHeroBannerImage] = useState<string | null>(() => {
    try {
      return localStorage.getItem('mpl_s18_admin_hero_banner_image');
    } catch (error) {
      console.warn('Failed to load admin hero banner image:', error);
      return null;
    }
  });

  // Match management state
  const [selectedMatchId, setSelectedMatchId] = useState<string>(matches[0]?.id || '');
  const [editingScoreA, setEditingScoreA] = useState<number>(0);
  const [editingScoreB, setEditingScoreB] = useState<number>(0);
  const [editingStatus, setEditingStatus] = useState<'LIVE' | 'UPCOMING' | 'FINISHED'>('LIVE');
  const [editingTicketStatus, setEditingTicketStatus] = useState<'AVAILABLE' | 'SOLD_OUT' | 'UNAVAILABLE'>('AVAILABLE');
  const [editingMatchTitle, setEditingMatchTitle] = useState<string>('');

  // Gate Scanner state
  const [scanCodeInput, setScanCodeInput] = useState<string>('');
  const [scanResult, setScanResult] = useState<{ success: boolean; message: string; order?: TicketOrder } | null>(null);

  // New Article Form state
  const [newNewsTitle, setNewNewsTitle] = useState('');
  const [newNewsCategory, setNewNewsCategory] = useState<'MATCH RECAP' | 'TRANSFER' | 'TOURNAMENT' | 'COMMUNITY'>('MATCH RECAP');
  const [newNewsExcerpt, setNewNewsExcerpt] = useState('');
  const [newNewsContent, setNewNewsContent] = useState('');
  const [newNewsAuthor, setNewNewsAuthor] = useState('Admin MPL S18');

  // New Match Form state
  const [showAddMatchForm, setShowAddMatchForm] = useState(false);
  const [newMatchWeek, setNewMatchWeek] = useState(9);
  const [newMatchDay, setNewMatchDay] = useState(3);
  const [newMatchWeekday, setNewMatchWeekday] = useState('Minggu');
  const [newMatchTime, setNewMatchTime] = useState('18:00 WIB');
  const [newMatchTeamA, setNewMatchTeamA] = useState('rrq');
  const [newMatchTeamB, setNewMatchTeamB] = useState('tlid');
  const [newMatchTitle, setNewMatchTitle] = useState('Laga Penentuan Playoff S18');

  // Selected Team for team editor
  const [selectedTeamId, setSelectedTeamId] = useState<string>(teams[0]?.id || 'rrq');

  // New Team Form state (Manajemen Klasemen)
  const [showAddTeamForm, setShowAddTeamForm] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamShortName, setNewTeamShortName] = useState('');
  const [newTeamTagline, setNewTeamTagline] = useState('');
  const [newTeamLogo, setNewTeamLogo] = useState('🛡️');
  const [newTeamMatchPoints, setNewTeamMatchPoints] = useState(6);
  const [newTeamMatchW, setNewTeamMatchW] = useState(6);
  const [newTeamMatchL, setNewTeamMatchL] = useState(8);
  const [newTeamNetGameWin, setNewTeamNetGameWin] = useState(0);

  useEffect(() => {
    try {
      const standingsWithoutUploadedLogoData = adminStandings.map((team) => {
        if (!team.logo.startsWith('data:image/')) return team;
        const defaultLogo = MPL_ADMIN_STANDINGS.find((defaultTeam) => defaultTeam.id === team.id)?.logo || '🛡️';
        return { ...team, logo: defaultLogo };
      });
      localStorage.setItem('mpl_s18_admin_standings', JSON.stringify(standingsWithoutUploadedLogoData));
    } catch (error) {
      console.warn('Failed to save admin-only standings:', error);
    }
  }, [adminStandings]);

  useEffect(() => {
    try {
      localStorage.setItem(PLAYOFF_MATCHES_STORAGE_KEY, JSON.stringify(playoffMatches));
      window.dispatchEvent(new Event('mpl-playoff-updated'));
    } catch (error) {
      console.warn('Failed to save playoff matches:', error);
      showNotification('Perubahan tim atau skor playoff gagal disimpan di browser.');
    }
  }, [playoffMatches]);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;

    const syncStoredLogos = async () => {
      try {
        const storedLogos = await loadStoredTeamLogos();
        const logos = { ...storedLogos };
        const legacyLogos = new Map<string, string>();
        [...adminStandings, ...teams].forEach((team) => {
          if (team.logo.startsWith('data:image/') && !logos[team.id]) {
            legacyLogos.set(team.id, team.logo);
          }
        });

        for (const [teamId, logo] of legacyLogos) {
          Object.assign(logos, await saveStoredTeamLogo(teamId, logo));
        }

        if (!active) return;
        setPlayoffLogoOverrides(Object.fromEntries(
          Object.entries(logos).filter(([key]) =>
            key.startsWith(PLAYOFF_LOGO_STORAGE_PREFIX) || key.startsWith(PLAYOFF_RANK_LOGO_PREFIX)
          )
        ));
        setPlayoffRankNames(Object.fromEntries(
          Object.entries(logos)
            .filter(([key]) => key.startsWith(PLAYOFF_RANK_NAME_PREFIX))
            .map(([key, name]) => [key.slice(PLAYOFF_RANK_NAME_PREFIX.length), name])
        ));
        setAdminStandings((current) => current.map((team) =>
          logos[team.id] ? { ...team, logo: logos[team.id] } : team
        ));
        onUpdateTeams((current) => current.map((team) =>
          logos[team.id] ? { ...team, logo: logos[team.id] } : team
        ));
      } catch (error) {
        console.error('Failed to sync team logos with the project database:', error);
        if (active) showNotification('Logo tidak dapat dimuat dari database proyek. Periksa server lalu coba lagi.');
      }
    };

    void syncStoredLogos();
    return () => {
      active = false;
    };
  }, [isOpen]);

  const showNotification = (msg: string) => {
    setSaveToast(msg);
    setTimeout(() => {
      setSaveToast(null);
    }, 3000);
  };

  const handleStandingsImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      showNotification('Pilih gambar dengan format JPG, PNG, atau WEBP.');
      event.target.value = '';
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
      showNotification('Ukuran gambar maksimal 1,5 MB agar dapat disimpan di browser.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        showNotification('Gambar gagal dibaca. Silakan coba file lain.');
        event.target.value = '';
        return;
      }

      try {
        localStorage.setItem('mpl_s18_admin_standings_image', reader.result);
        setStandingsImage(reader.result);
        showNotification('Gambar klasemen berhasil diunggah dan disimpan khusus di panel admin.');
      } catch (error) {
        console.warn('Failed to save admin standings image:', error);
        showNotification('Gambar gagal disimpan. Ruang penyimpanan browser mungkin penuh.');
      }
      event.target.value = '';
    };
    reader.onerror = () => {
      showNotification('Gambar gagal dibaca. Silakan coba file lain.');
      event.target.value = '';
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveStandingsImage = () => {
    try {
      localStorage.removeItem('mpl_s18_admin_standings_image');
      setStandingsImage(null);
      showNotification('Gambar klasemen berhasil dihapus.');
    } catch (error) {
      console.warn('Failed to remove admin standings image:', error);
      showNotification('Gambar gagal dihapus dari penyimpanan browser.');
    }
  };

  const handleHeroBannerImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      showNotification('Pilih gambar dengan format JPG, PNG, atau WEBP.');
      event.target.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showNotification('Ukuran gambar maksimal 2 MB.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        showNotification('Gambar gagal dibaca. Silakan coba file lain.');
        event.target.value = '';
        return;
      }

      try {
        localStorage.setItem('mpl_s18_admin_hero_banner_image', reader.result);
        setHeroBannerImage(reader.result);
        showNotification('Gambar hero banner berhasil diunggah dan disimpan di panel admin.');
      } catch (error) {
        console.warn('Failed to save hero banner image:', error);
        showNotification('Gambar gagal disimpan. Ruang penyimpanan browser mungkin penuh.');
      }
      event.target.value = '';
    };
    reader.onerror = () => {
      showNotification('Gambar gagal dibaca. Silakan coba file lain.');
      event.target.value = '';
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveHeroBannerImage = () => {
    try {
      localStorage.removeItem('mpl_s18_admin_hero_banner_image');
      setHeroBannerImage(null);
      showNotification('Gambar hero banner berhasil dihapus.');
    } catch (error) {
      console.warn('Failed to remove hero banner image:', error);
      showNotification('Gambar gagal dihapus dari penyimpanan browser.');
    }
  };

  const handleTeamLogoUpload = (teamId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      showNotification('Pilih logo dengan format JPG, PNG, atau WEBP.');
      event.target.value = '';
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
      showNotification('Ukuran logo maksimal 1,5 MB.');
      event.target.value = '';
      return;
    }

    const input = event.currentTarget;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        showNotification('Logo gagal dibaca. Silakan coba file lain.');
        input.value = '';
        return;
      }

      const logoData = reader.result;
      void saveStoredTeamLogo(teamId, logoData)
        .then(() => {
          setAdminStandings((current) => current.map((team) =>
            team.id === teamId ? { ...team, logo: logoData } : team
          ));
          onUpdateTeams((current) => current.map((team) =>
            team.id === teamId ? { ...team, logo: logoData } : team
          ));
          showNotification('Logo berhasil disimpan di database proyek dan tampil di klasemen publik.');
        })
        .catch((error: unknown) => {
          console.error('Failed to save team logo to the project database:', error);
          showNotification('Logo gagal disimpan ke database proyek. Pastikan server aplikasi aktif.');
        })
        .finally(() => {
          input.value = '';
        });
    };
    reader.onerror = () => {
      showNotification('Logo gagal dibaca. Silakan coba file lain.');
      input.value = '';
    };
    reader.readAsDataURL(file);
  };

  const handlePlayoffLogoUpload = (storageKey: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      showNotification('Pilih logo dengan format JPG, PNG, atau WEBP.');
      event.target.value = '';
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
      showNotification('Ukuran logo maksimal 1,5 MB.');
      event.target.value = '';
      return;
    }

    const input = event.currentTarget;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        showNotification('Logo gagal dibaca. Silakan coba file lain.');
        input.value = '';
        return;
      }

      const logoData = reader.result;
      void saveStoredTeamLogo(storageKey, logoData)
        .then(() => {
          setPlayoffLogoOverrides((current) => ({ ...current, [storageKey]: logoData }));
          window.dispatchEvent(new Event('mpl-playoff-updated'));
          showNotification('Logo pertandingan playoff berhasil disimpan.');
        })
        .catch((error: unknown) => {
          console.error('Failed to save playoff match logo:', error);
          showNotification('Logo gagal disimpan. Pastikan server aplikasi aktif.');
        })
        .finally(() => {
          input.value = '';
        });
    };
    reader.onerror = () => {
      showNotification('Logo gagal dibaca. Silakan coba file lain.');
      input.value = '';
    };
    reader.readAsDataURL(file);
  };

  const handleResetPlayoffLogo = (storageKey: string) => {
    void saveStoredTeamLogo(storageKey, null)
      .then(() => {
        setPlayoffLogoOverrides((current) => {
          const updated = { ...current };
          delete updated[storageKey];
          return updated;
        });
        window.dispatchEvent(new Event('mpl-playoff-updated'));
        showNotification('Logo pertandingan dikembalikan ke logo tim bawaan.');
      })
      .catch((error: unknown) => {
        console.error('Failed to reset playoff match logo:', error);
        showNotification('Logo gagal dikembalikan. Periksa server database proyek.');
      });
  };

  const handleSavePlayoffRankName = (teamId: string, value: string) => {
    const name = value.trim();
    if (!name || name.length > 24) {
      showNotification('Nama tim harus diisi dan maksimal 24 karakter.');
      setPlayoffRankNames((current) => {
        const updated = { ...current };
        delete updated[teamId];
        return updated;
      });
      return;
    }

    const storageKey = `${PLAYOFF_RANK_NAME_PREFIX}${teamId}`;
    void saveStoredTeamLogo(storageKey, name)
      .then(() => {
        setPlayoffRankNames((current) => ({ ...current, [teamId]: name }));
        showNotification('Nama tim Regular Season Rank berhasil disimpan.');
      })
      .catch((error: unknown) => {
        console.error('Failed to save playoff rank team name:', error);
        showNotification('Nama tim gagal disimpan. Periksa server database proyek.');
      });
  };

  const handleResetPlayoffRankName = (teamId: string) => {
    void saveStoredTeamLogo(`${PLAYOFF_RANK_NAME_PREFIX}${teamId}`, null)
      .then(() => {
        setPlayoffRankNames((current) => {
          const updated = { ...current };
          delete updated[teamId];
          return updated;
        });
        showNotification('Nama tim Regular Season Rank dikembalikan ke bawaan.');
      })
      .catch((error: unknown) => {
        console.error('Failed to reset playoff rank team name:', error);
        showNotification('Nama tim gagal dikembalikan. Periksa server database proyek.');
      });
  };

  const handleResetTeamLogo = (teamId: string) => {
    const defaultTeam = MPL_ADMIN_STANDINGS.find((team) => team.id === teamId);
    if (!defaultTeam) return;

    void saveStoredTeamLogo(teamId, null)
      .then(() => {
        setAdminStandings((current) =>
          current.map((team) => team.id === teamId ? { ...team, logo: defaultTeam.logo } : team)
        );
        onUpdateTeams((current) =>
          current.map((team) => team.id === teamId ? { ...team, logo: defaultTeam.logo } : team)
        );
        showNotification('Logo tim dikembalikan ke bawaan dan perubahan disimpan.');
      })
      .catch((error: unknown) => {
        console.error('Failed to reset team logo in the project database:', error);
        showNotification('Logo gagal dikembalikan. Periksa server database proyek.');
      });
  };

  // Helper to re-rank and sort teams based on official MPL ID rules
  const sortAndReassignRanks = (teamsList: Team[]): Team[] => {
    const sorted = [...teamsList].sort((a, b) => {
      // 1. Match Points
      if (b.standing.matchPoints !== a.standing.matchPoints) {
        return b.standing.matchPoints - a.standing.matchPoints;
      }
      // 2. Net Game Win
      if (b.standing.netGameWin !== a.standing.netGameWin) {
        return b.standing.netGameWin - a.standing.netGameWin;
      }
      // 3. Match Win
      if (b.standing.matchW !== a.standing.matchW) {
        return b.standing.matchW - a.standing.matchW;
      }
      // 4. Game Win
      return b.standing.gameW - a.standing.gameW;
    });

    return sorted.map((t, idx) => {
      const totalGames = (t.standing.gameW || 0) + (t.standing.gameL || 0);
      const computedRate = totalGames > 0 ? `${Math.round(((t.standing.gameW || 0) / totalGames) * 100)}%` : (t.standing.gameRate || '50%');
      const finalGameRate = t.standing.gameRate && t.standing.gameRate !== '0%' ? t.standing.gameRate : computedRate;
      return {
        ...t,
        standing: {
          ...t.standing,
          rank: idx + 1,
          gameRate: finalGameRate
        }
      };
    });
  };

  // Match selection sync
  const currentMatch = matches.find((m) => m.id === selectedMatchId) || matches[0];
  const teamsMap = teams.reduce((acc, t) => ({ ...acc, [t.id]: t }), {} as Record<string, Team>);

  // Keep editor state in sync with current selected match
  useEffect(() => {
    if (!isOpen) return;
    if (matches.length > 0) {
      const matchExists = matches.some((m) => m.id === selectedMatchId);
      const matchToEdit = matchExists ? matches.find((m) => m.id === selectedMatchId) : matches[0];
      if (matchToEdit) {
        if (!matchExists) {
          setSelectedMatchId(matchToEdit.id);
        }
        setEditingScoreA(matchToEdit.scoreA);
        setEditingScoreB(matchToEdit.scoreB);
        setEditingStatus(matchToEdit.status);
        setEditingTicketStatus(matchToEdit.ticketStatus);
        setEditingMatchTitle(matchToEdit.matchTitle || '');
      }
    }
  }, [isOpen, matches, selectedMatchId]);

  const handleSelectMatchForEdit = (m: Match) => {
    setSelectedMatchId(m.id);
    setEditingScoreA(m.scoreA);
    setEditingScoreB(m.scoreB);
    setEditingStatus(m.status);
    setEditingTicketStatus(m.ticketStatus);
    setEditingMatchTitle(m.matchTitle || '');
  };

  const handleRestoreDefaultMatches = () => {
    onUpdateMatches(MPL_MATCHES);
    if (MPL_MATCHES.length > 0) {
      setSelectedMatchId(MPL_MATCHES[0].id);
      setEditingScoreA(MPL_MATCHES[0].scoreA);
      setEditingScoreB(MPL_MATCHES[0].scoreB);
      setEditingStatus(MPL_MATCHES[0].status);
      setEditingTicketStatus(MPL_MATCHES[0].ticketStatus);
      setEditingMatchTitle(MPL_MATCHES[0].matchTitle || '');
    }
    showNotification('Jadwal pertandingan resmi MPL ID Season 18 berhasil dimuat ulang!');
  };

  const handleRestoreDefaultStandings = () => {
    if (confirm('Kembalikan klasemen ke posisi resmi awal Regular Season 18?')) {
      void clearStoredTeamLogos()
        .then(() => {
          setAdminStandings(MPL_ADMIN_STANDINGS);
          onUpdateTeams((current) => current.map((team) => {
            const defaultTeam = MPL_TEAMS.find((candidate) => candidate.id === team.id);
            return defaultTeam ? { ...team, logo: defaultTeam.logo } : team;
          }));
          showNotification('Klasemen dan logo berhasil dikembalikan ke data awal Season 18.');
        })
        .catch((error: unknown) => {
          console.error('Failed to reset team logo database:', error);
          showNotification('Reset klasemen gagal karena database logo tidak dapat diakses.');
        });
    }
  };

  const handleSyncAndSortStandings = () => {
    const ranked = sortAndReassignRanks(adminStandings);
    setAdminStandings(ranked);
    showNotification('Klasemen berhasil disinkronkan & diperingkatkan ulang!');
  };

  const handleSaveCurrentMatch = () => {
    if (!currentMatch) return;
    const updated = matches.map((m) => {
      if (m.id === currentMatch.id) {
        return {
          ...m,
          scoreA: editingScoreA,
          scoreB: editingScoreB,
          status: editingStatus,
          // Otomatis hapus tiket jika pertandingan selesai
          ticketStatus: editingStatus === 'FINISHED' ? 'UNAVAILABLE' as const : editingTicketStatus,
          matchTitle: editingMatchTitle
        };
      }
      return m;
    });
    onUpdateMatches(updated);
    try {
      localStorage.setItem('mpl_s18_matches', JSON.stringify(updated));
    } catch {}

    // If marked FINISHED, auto-sync standings for the 2 teams
    if (editingStatus === 'FINISHED' && (editingScoreA > 0 || editingScoreB > 0)) {
      const winnerId = editingScoreA > editingScoreB ? currentMatch.teamAId : editingScoreB > editingScoreA ? currentMatch.teamBId : null;
      const loserId = editingScoreA > editingScoreB ? currentMatch.teamBId : editingScoreB > editingScoreA ? currentMatch.teamAId : null;

      if (winnerId && loserId) {
        const updatedTeams = teams.map((t) => {
          const isWinner = t.id === winnerId;
          const isLoser = t.id === loserId;
          if (!isWinner && !isLoser) return t;

          const teamIsA = t.id === currentMatch.teamAId;
          const teamScore = teamIsA ? editingScoreA : editingScoreB;
          const oppScore = teamIsA ? editingScoreB : editingScoreA;
          const netDelta = teamScore - oppScore;

          return {
            ...t,
            standing: {
              ...t.standing,
              matchPoints: isWinner ? t.standing.matchPoints + 1 : t.standing.matchPoints,
              matchW: isWinner ? t.standing.matchW + 1 : t.standing.matchW,
              matchL: isLoser ? t.standing.matchL + 1 : t.standing.matchL,
              gameW: t.standing.gameW + teamScore,
              gameL: t.standing.gameL + oppScore,
              netGameWin: t.standing.netGameWin + netDelta,
              form: [(isWinner ? 'W' : 'L') as ('W' | 'L'), ...(t.standing.form.slice(0, 4))]
            }
          };
        });

        const ranked = sortAndReassignRanks(updatedTeams);
        onUpdateTeams(ranked);
        setAdminStandings(ranked);
        try {
          localStorage.setItem('mpl_s18_admin_standings', JSON.stringify(ranked));
          localStorage.setItem('mpl_s18_teams', JSON.stringify(ranked));
        } catch {}
        showNotification(`Skor laga ${teamsMap[currentMatch.teamAId]?.shortName} vs ${teamsMap[currentMatch.teamBId]?.shortName} disimpan & Klasemen diperbarui otomatis!`);
        return;
      }
    }

    showNotification(`Pertandingan ${teamsMap[currentMatch.teamAId]?.shortName} vs ${teamsMap[currentMatch.teamBId]?.shortName} berhasil diperbarui!`);
  };

  const handleClosePanel = () => {
    if (
      currentMatch &&
      (editingScoreA !== currentMatch.scoreA ||
       editingScoreB !== currentMatch.scoreB ||
       editingStatus !== currentMatch.status ||
       editingTicketStatus !== currentMatch.ticketStatus ||
       editingMatchTitle !== (currentMatch.matchTitle || ''))
    ) {
      handleSaveCurrentMatch();
    }
    onClose();
  };

  const handleChangeLoginCredentials = () => {
    const newEmail = window.prompt('Email login admin baru:', 'admin@mpl.id');
    if (!newEmail) return;
    const newPass = window.prompt('Password login admin baru:', '');
    if (!newPass) return;
    localStorage.setItem(
      'mpl_admin_accounts',
      JSON.stringify([{ email: newEmail.trim().toLowerCase(), password: newPass.trim() }])
    );
    showNotification('Akun login admin berhasil diperbarui.');
  };
  const handleQuickScoreChange = (team: 'A' | 'B', delta: number) => {
    if (team === 'A') {
      const nextScore = Math.max(0, editingScoreA + delta);
      setEditingScoreA(nextScore);
    } else {
      const nextScore = Math.max(0, editingScoreB + delta);
      setEditingScoreB(nextScore);
    }
  };

  const handleCreateNewMatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMatchTeamA === newMatchTeamB) {
      alert('Tim A dan Tim B tidak boleh sama!');
      return;
    }
    const newM: Match = {
      id: 'm-custom-' + Date.now(),
      week: newMatchWeek,
      day: newMatchDay,
      date: newMatchWeekday,
      time: newMatchTime,
      teamAId: newMatchTeamA,
      teamBId: newMatchTeamB,
      scoreA: 0,
      scoreB: 0,
      status: 'UPCOMING',
      matchTitle: newMatchTitle,
      ticketStatus: 'AVAILABLE'
    };
    onUpdateMatches([...matches, newM]);
    setShowAddMatchForm(false);
    setSelectedMatchId(newM.id);
    showNotification('Jadwal pertandingan baru berhasil ditambahkan!');
  };

  const handleDeleteAllMatches = () => {
    if (confirm('Hapus semua laga dari jadwal?')) {
      onUpdateMatches([]);
      setSelectedMatchId('');
      showNotification('Semua laga berhasil dihapus.');
    }
  };
  const handleDeleteMatch = (matchId: string) => {
    if (confirm('Hapus jadwal pertandingan ini?')) {
      const updated = matches.filter((m) => m.id !== matchId);
      onUpdateMatches(updated);
      showNotification('Pertandingan dihapus.');
    }
  };

  // Direct standings point modifier
  const handleModifyTeamPoint = (teamId: string, pointDelta: number) => {
    const updated = adminStandings.map((t) => {
      if (t.id === teamId) {
        const nextPoints = Math.max(0, t.standing.matchPoints + pointDelta);
        const nextMatchW = pointDelta > 0 ? t.standing.matchW + 1 : Math.max(0, t.standing.matchW - 1);
        return {
          ...t,
          standing: {
            ...t.standing,
            matchPoints: nextPoints,
            matchW: nextMatchW
          }
        };
      }
      return t;
    });
    const ranked = sortAndReassignRanks(updated);
    setAdminStandings(ranked);
    showNotification(`Poin tim diperbarui (${pointDelta > 0 ? '+' : ''}${pointDelta} PTS) & klasemen diurutkan.`);
  };

  // Modify specific team stats (Match Win, Match Loss, Net Game Win)
  const handleModifyTeamStat = (teamId: string, field: 'matchW' | 'matchL' | 'netGameWin', delta: number) => {
    const updated = adminStandings.map((t) => {
      if (t.id === teamId) {
        const curVal = t.standing[field];
        const nextVal = field === 'netGameWin' ? curVal + delta : Math.max(0, curVal + delta);
        let nextPoints = t.standing.matchPoints;
        if (field === 'matchW') {
          nextPoints = Math.max(0, t.standing.matchPoints + delta);
        }
        return {
          ...t,
          standing: {
            ...t.standing,
            [field]: nextVal,
            matchPoints: nextPoints
          }
        };
      }
      return t;
    });
    const ranked = sortAndReassignRanks(updated);
    setAdminStandings(ranked);
    showNotification('Statistik tim dan peringkat klasemen berhasil diperbarui.');
  };

  // Directly set a team's stat field (netGameWin, gameRate, matchPoints, matchW, matchL, etc.)
  const handleDirectSetTeamField = (teamId: string, field: keyof Team['standing'], value: any) => {
    const updated = adminStandings.map((t) => {
      if (t.id === teamId) {
        const nextStanding = {
          ...t.standing,
          [field]: value
        };
        // Auto-synchronize Net Game and Game Rate if gameW or gameL is modified
        if (field === 'gameW' || field === 'gameL') {
          const gW = field === 'gameW' ? Number(value) || 0 : t.standing.gameW;
          const gL = field === 'gameL' ? Number(value) || 0 : t.standing.gameL;
          nextStanding.netGameWin = gW - gL;
          const totalG = gW + gL;
          nextStanding.gameRate = totalG > 0 ? `${Math.round((gW / totalG) * 100)}%` : '0%';
        }
        return {
          ...t,
          standing: nextStanding
        };
      }
      return t;
    });

    setAdminStandings(updated);
  };

  // Automatically calculate realistic Net Game and Game Rate for all teams from their Match W-L
  const handleAutoCalculateAllNetGames = () => {
    const updated = adminStandings.map((t) => {
      const mW = t.standing.matchW;
      const mL = t.standing.matchL;

      // If team matches official S18 default team, restore authentic values
      const defaultTeam = MPL_ADMIN_STANDINGS.find((dt) => dt.id === t.id);
      if (defaultTeam && mW === defaultTeam.standing.matchW && mL === defaultTeam.standing.matchL) {
        return {
          ...t,
          standing: {
            ...t.standing,
            matchPoints: defaultTeam.standing.matchPoints,
            netGameWin: defaultTeam.standing.netGameWin,
            gameW: defaultTeam.standing.gameW,
            gameL: defaultTeam.standing.gameL,
            gameRate: defaultTeam.standing.gameRate
          }
        };
      }

      // Realistic BO3 estimation formula
      const estGameW = Math.max(0, mW * 2 + Math.floor(mL * 0.4));
      const estGameL = Math.max(0, mL * 2 + Math.floor(mW * 0.3));
      const netGame = estGameW - estGameL;
      const totalGames = estGameW + estGameL;
      const gameRate = totalGames > 0 ? `${Math.round((estGameW / totalGames) * 100)}%` : '50%';

      return {
        ...t,
        standing: {
          ...t.standing,
          netGameWin: netGame,
          gameW: estGameW,
          gameL: estGameL,
          gameRate
        }
      };
    });

    const ranked = sortAndReassignRanks(updated);
    setAdminStandings(ranked);
    showNotification('Net Game & Game Rate berhasil dihitung otomatis untuk seluruh tim!');
  };

  // Add new team to standings
  const handleCreateNewTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim()) {
      alert('Nama tim tidak boleh kosong!');
      return;
    }
    const cleanShort = newTeamShortName.trim().toUpperCase() || newTeamName.substring(0, 3).toUpperCase();
    const teamId = 'team-' + cleanShort.toLowerCase() + '-' + Date.now();
    const newTeam: Team = {
      id: teamId,
      name: newTeamName.trim(),
      shortName: cleanShort,
      tagline: newTeamTagline.trim() || 'Peserta Regular Season MPL ID S18',
      color: '#f59e0b',
      accentColor: '#fbbf24',
      secondaryColor: '#1e293b',
      logo: newTeamLogo || '🛡️',
      coach: 'Head Coach',
      analyst: 'Analyst',
      standing: {
        rank: adminStandings.length + 1,
        matchPoints: Math.max(0, newTeamMatchPoints),
        matchW: Math.max(0, newTeamMatchW),
        matchL: Math.max(0, newTeamMatchL),
        netGameWin: newTeamNetGameWin !== 0 ? newTeamNetGameWin : (Math.max(0, newTeamMatchW) * 2 - Math.max(0, newTeamMatchL) * 2),
        gameW: Math.max(0, newTeamMatchW) * 2,
        gameL: Math.max(0, newTeamMatchL) * 2,
        gameRate: newTeamMatchW + newTeamMatchL > 0 ? `${Math.round((newTeamMatchW / (newTeamMatchW + newTeamMatchL)) * 100)}%` : '50%',
        form: ['W', 'L', 'W', 'W', 'L']
      },
      roster: [
        { nickname: 'Player 1', realName: 'Pro Player 1', role: 'Jungler', signatureHeroes: ['Ling', 'Hayabusa', 'Suyou'], kda: '4.5', mvpCount: 2 },
        { nickname: 'Player 2', realName: 'Pro Player 2', role: 'Mid Laner', signatureHeroes: ['Zhuxin', 'Pharsa', 'Yve'], kda: '4.0', mvpCount: 1 }
      ],
      description: `${newTeamName} merupakan tim franchise resmi MPL Indonesia Season 18.`
    };

    const updated = [...adminStandings, newTeam];
    const ranked = sortAndReassignRanks(updated);
    setAdminStandings(ranked);
    setShowAddTeamForm(false);
    setNewTeamName('');
    setNewTeamShortName('');
    setNewTeamTagline('');
    showNotification(`Tim baru "${newTeam.name}" berhasil ditambahkan ke klasemen!`);
  };

  // Delete team from standings
  const handleDeleteTeam = (teamId: string, teamName: string) => {
    if (confirm(`Yakin ingin menghapus ${teamName} dari tabel klasemen?`)) {
      const remaining = adminStandings.filter((t) => t.id !== teamId);
      const ranked = sortAndReassignRanks(remaining);
      setAdminStandings(ranked);
      showNotification(`Tim ${teamName} berhasil dihapus dari klasemen.`);
    }
  };

  // Gate Scanner verification
  const handleScanTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = scanCodeInput.trim().toUpperCase();
    if (!cleanCode) return;

    const matched = ticketOrders.find((o) => o.bookingCode.toUpperCase() === cleanCode);
    if (matched) {
      if (matched.status === 'PENDING_PAYMENT') {
        setScanResult({
          success: false,
          message: `PEMBAYARAN BELUM TERVERIFIKASI. Tiket atas nama ${matched.buyerName} belum dapat digunakan untuk masuk.`,
          order: matched
        });
      } else if (matched.status === 'CANCELLED') {
        setScanResult({
          success: false,
          message: `PESANAN DIBATALKAN. Tiket atas nama ${matched.buyerName} tidak dapat digunakan.`,
          order: matched
        });
      } else if (matched.status === 'CHECKED_IN') {
        setScanResult({
          success: false,
          message: `Tiket sudah pernah di-check-in sebelumnya! (Atas nama: ${matched.buyerName}, Kursi: ${matched.seats.join(', ')})`,
          order: matched
        });
      } else {
        const updatedOrders = ticketOrders.map((o) => {
          if (o.id === matched.id) {
            return { ...o, status: 'CHECKED_IN' as const };
          }
          return o;
        });
        onUpdateTicketOrders(updatedOrders);
        setScanResult({
          success: true,
          message: `VERIFIKASI BERHASIL! Silakan masuk ke Gate A. (Atas nama: ${matched.buyerName}, Kursi: ${matched.seats.join(', ')})`,
          order: { ...matched, status: 'CHECKED_IN' }
        });
        showNotification(`Tiket ${cleanCode} berhasil check-in!`);
      }
    } else {
      setScanResult({
        success: false,
        message: `KODE TIKET TIDAK DITEMUKAN: "${cleanCode}". Pastikan kode booking resmi MPL ID S18.`
      });
    }
  };

  const updateTicketOrderStatus = (
    order: TicketOrder,
    status: 'PAID' | 'CANCELLED'
  ) => {
    if (order.status !== 'PENDING_PAYMENT') return;

    if (status === 'PAID' && !confirm(
      `Pastikan pembayaran ${order.bookingCode} sebesar Rp ${order.totalPrice.toLocaleString('id-ID')} sudah diterima sebelum menandai lunas. Lanjutkan?`
    )) return;
    if (status === 'CANCELLED' && !confirm(
      `Batalkan pesanan ${order.bookingCode} atas nama ${order.buyerName}?`
    )) return;

    onUpdateTicketOrders(ticketOrders.map((currentOrder) =>
      currentOrder.id === order.id ? { ...currentOrder, status } : currentOrder
    ));
    showNotification(status === 'PAID'
      ? `Pembayaran ${order.bookingCode} ditandai lunas.`
      : `Pesanan ${order.bookingCode} dibatalkan.`);
  };

  // News Manager
  const handleAddNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNewsTitle.trim()) return;

    const newItem: NewsItem = {
      id: 'news-' + Date.now(),
      title: newNewsTitle,
      excerpt: newNewsExcerpt || newNewsTitle,
      content: newNewsContent.split('\n\n').filter(Boolean),
      date: 'Hari Ini (Admin S18)',
      category: newNewsCategory,
      readTime: '3 mnt baca',
      author: newNewsAuthor
    };
    onUpdateNews([newItem, ...news]);
    setNewNewsTitle('');
    setNewNewsExcerpt('');
    setNewNewsContent('');
    showNotification('Artikel berita baru berhasil diterbitkan ke portal!');
  };

  const handleDeleteNews = (id: string) => {
    if (confirm('Hapus artikel ini?')) {
      onUpdateNews(news.filter((n) => n.id !== id));
      showNotification('Artikel dihapus.');
    }
  };

  // Team roster editor
  const editingTeam = teams.find((t) => t.id === selectedTeamId) || teams[0];
  const handleUpdateCoach = (coachName: string) => {
    if (!editingTeam) return;
    const updated = teams.map((t) => {
      if (t.id === editingTeam.id) {
        return { ...t, coach: coachName };
      }
      return t;
    });
    onUpdateTeams(updated);
  };

  const playoffSeeds = [...adminStandings]
    .sort((a, b) => a.standing.rank - b.standing.rank)
    .slice(0, 6);
  const playoffTeams = [...new Map(
    [...adminStandings, ...teams].map((team) => [team.shortName.toUpperCase(), team])
  ).values()];
  const playoffTeamByShortName = (shortName: string) =>
    playoffTeams.find((team) => team.shortName.toUpperCase() === shortName);
  const updatePlayoffMatch = (
    number: number,
    field: 'topTeamName' | 'topScore' | 'bottomTeamName' | 'bottomScore',
    value: string | number
  ) => {
    setPlayoffMatches((current) => current.map((match) =>
      match.number === number ? { ...match, [field]: value } : match
    ));
  };
  const renderPlayoffScore = (
    matchNumber: number,
    position: 'top' | 'bottom',
    shortName: string,
    teamName: string,
    score: number,
    winner: boolean
  ) => {
    const team = playoffTeamByShortName(shortName);
    const matchKey = `match-${matchNumber}-${position}`;
    const storageKey = `${PLAYOFF_LOGO_STORAGE_PREFIX}${matchKey}:${shortName.toLowerCase()}`;
    const logoInputId = `admin-playoff-logo-${matchKey}-${shortName.toLowerCase()}`;
    const logoOverride = playoffLogoOverrides[storageKey];
    return (
      <div className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm ${winner ? 'bg-slate-800 font-bold text-white' : 'bg-slate-950/70 text-slate-300'}`}>
        {team
          ? (
            <label
              htmlFor={logoInputId}
              title={`Klik untuk mengganti logo ${team.name}`}
              className="group relative h-7 w-7 shrink-0 cursor-pointer rounded-md focus-within:outline focus-within:outline-2 focus-within:outline-amber-400"
            >
              <TeamLogo team={{ ...team, logo: logoOverride || team.logo }} className="h-7 w-7" />
              <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full border border-slate-950 bg-sky-500 text-white">
                <Upload className="h-2.5 w-2.5" />
              </span>
              <input
                id={logoInputId}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => handlePlayoffLogoUpload(storageKey, event)}
                className="sr-only"
              />
            </label>
          )
          : <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-slate-800 text-[9px] font-bold">{shortName}</span>}
        <input
          type="text"
          value={teamName}
          maxLength={24}
          onChange={(event) => updatePlayoffMatch(matchNumber, position === 'top' ? 'topTeamName' : 'bottomTeamName', event.target.value)}
          onBlur={(event) => {
            if (!event.currentTarget.value.trim()) {
              updatePlayoffMatch(matchNumber, position === 'top' ? 'topTeamName' : 'bottomTeamName', shortName);
            }
          }}
          aria-label={`Nama tim ${position === 'top' ? 'pertama' : 'kedua'} Match ${matchNumber}`}
          title="Edit nama tim untuk pertandingan ini"
          className="min-w-0 flex-1 rounded bg-transparent px-1 text-[11px] font-semibold text-inherit outline-none focus:bg-slate-950 focus:ring-1 focus:ring-amber-400"
        />
        {logoOverride && (
          <button
            type="button"
            onClick={() => handleResetPlayoffLogo(storageKey)}
            className="text-[9px] text-slate-500 hover:text-amber-300"
            title={`Kembalikan logo ${shortName} di slot pertandingan ini`}
          >
            Reset
          </button>
        )}
        <input
          type="number"
          min={0}
          max={99}
          step={1}
          value={score}
          onChange={(event) => {
            const parsed = Number.parseInt(event.target.value, 10);
            updatePlayoffMatch(matchNumber, position === 'top' ? 'topScore' : 'bottomScore',
              Number.isFinite(parsed) ? Math.max(0, Math.min(99, parsed)) : 0);
          }}
          aria-label={`Skor ${shortName} Match ${matchNumber}`}
          className={`w-8 shrink-0 bg-transparent text-center font-mono-nums text-base outline-none focus:rounded focus:ring-1 focus:ring-amber-400 ${winner ? 'text-amber-300' : 'text-slate-400'}`}
        />
      </div>
    );
  };
  const renderPlayoffMatch = (number: number, bracketLabel = 'BO5') => {
    const match = playoffMatches.find((item) => item.number === number);
    if (!match) return null;
    return (
      <article className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/80 p-3">
        <h5 className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Match {number} · {bracketLabel}
        </h5>
        {renderPlayoffScore(number, 'top', match.topTeam, match.topTeamName, match.topScore, match.topScore > match.bottomScore)}
        {renderPlayoffScore(number, 'bottom', match.bottomTeam, match.bottomTeamName, match.bottomScore, match.bottomScore > match.topScore)}
        {number === 8 && match.topScore !== match.bottomScore && (
          <div className="border-t border-slate-700 pt-2 text-center text-xs font-bold text-amber-300">
            {match.topScore > match.bottomScore ? match.topTeamName : match.bottomTeamName} · Juara MPL ID S18
          </div>
        )}
      </article>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-1 sm:p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#0e1420] border-2 border-amber-500/50 rounded-2xl w-full max-w-6xl h-[96vh] sm:h-auto sm:max-h-[95vh] overflow-hidden shadow-2xl flex flex-col">
        
        {/* Toast alert */}
        {saveToast && (
          <div className={`absolute left-3 right-3 sm:left-auto sm:right-4 top-3 sm:top-4 z-50 max-w-[calc(100%-1.5rem)] sm:max-w-md px-3 sm:px-4 py-2 rounded-xl font-bold text-xs shadow-xl animate-in fade-in slide-in-from-top-2 flex items-center gap-2 ${
            isErrorToast ? 'bg-rose-600 text-white' : 'bg-emerald-500 text-black'
          }`}>
            {isErrorToast ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
            <span className="break-words">{saveToast}</span>
          </div>
        )}

        {/* Admin Dashboard Header */}
        <div className="p-3 sm:p-5 bg-gradient-to-r from-[#171118] via-[#1b1712] to-[#121824] border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 sm:gap-4">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-red-600 flex items-center justify-center font-display font-black text-black text-base sm:text-xl shadow-lg shadow-amber-500/30">
              S18
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h2 className="font-display font-extrabold text-sm sm:text-xl text-white leading-tight">
                  Dashboard Operator MPL ID Season 18
                </h2>
                <span className="hidden sm:flex bg-red-500 text-white font-mono-nums font-black text-[10px] px-2 py-0.5 rounded uppercase tracking-wider items-center gap-1 animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-white" /> LIVE CONTROL
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Pusat kontrol pertandingan langsung, pengubahan skor, kualifikasi klasemen, tiket gate & berita
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (confirm('Kembalikan semua data ke setelan awal MPL ID Season 18?')) {
                  void clearStoredTeamLogos()
                    .then(() => {
                      onResetDefaultData();
                      setAdminStandings(MPL_ADMIN_STANDINGS);
                      showNotification('Data dan logo telah direset ke setelan awal Season 18.');
                    })
                    .catch((error: unknown) => {
                      console.error('Failed to reset project team logo database:', error);
                      showNotification('Reset data gagal karena database logo tidak dapat diakses.');
                    });
                }
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Reset ke data awal"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset Data</span>
            </button>

            <button
              onClick={onLogout}
              className="px-3 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900 border border-rose-800 text-rose-300 text-xs font-bold transition-colors cursor-pointer"
            >
              Keluar Admin
            </button>

            <button
              onClick={handleChangeLoginCredentials}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors cursor-pointer"
              title="Ubah email & password login admin"
            >
              Ubah Akun
            </button>

            <button
              onClick={handleClosePanel}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
              title="Tutup Panel"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-slate-900/90 border-b border-slate-800 px-4 py-2 flex items-center gap-2 overflow-x-auto text-xs font-bold">
          <button
            onClick={() => setActiveTab('MATCHES')}
            className={`px-3.5 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap cursor-pointer transition-all ${
              activeTab === 'MATCHES'
                ? 'bg-amber-500 text-black shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Radio className="w-4 h-4" />
            <span>Kontrol Pertandingan & Skor ({matches.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('STANDINGS')}
            className={`px-3.5 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap cursor-pointer transition-all ${
              activeTab === 'STANDINGS'
                ? 'bg-amber-500 text-black shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <img src={mplLogoImg} alt="MPL ID" className="w-4 h-4 object-contain filter drop-shadow-sm" />
            <span>Manajemen Klasemen S18</span>
          </button>

          <button
            onClick={() => setActiveTab('TICKETS')}
            className={`px-3.5 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap cursor-pointer transition-all ${
              activeTab === 'TICKETS'
                ? 'bg-amber-500 text-black shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Ticket className="w-4 h-4" />
            <span>Tiket & Scanner Gate ({ticketOrders.length})</span>
            {pendingPaymentCount > 0 && (
              <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] leading-none text-white">
                {pendingPaymentCount} belum bayar
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('NOTIFICATIONS')}
            className={`px-3.5 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap cursor-pointer transition-all ${
              activeTab === 'NOTIFICATIONS'
                ? 'bg-amber-500 text-black shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Pusat Notifikasi ({notificationHistory.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('NEWS')}
            className={`px-3.5 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap cursor-pointer transition-all ${
              activeTab === 'NEWS'
                ? 'bg-amber-500 text-black shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Newspaper className="w-4 h-4" />
            <span>Berita & Artikel ({news.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('TEAMS')}
            className={`px-3.5 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap cursor-pointer transition-all ${
              activeTab === 'TEAMS'
                ? 'bg-amber-500 text-black shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Tim & Roster S18</span>
          </button>

        </div>

        {/* Dashboard Body Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">

          {/* TAB 1: MATCHES & LIVE SCORE CONTROLLER */}
          {activeTab === 'MATCHES' && (
            <div className="space-y-6">
              
              {/* Top Action Row */}
              <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                <div>
                  <h3 className="font-display font-bold text-white text-base">
                    Live Score Operator Controller
                  </h3>
                  <p className="text-xs text-slate-400">
                    Pilih pertandingan di bawah untuk mengubah skor langsung, status BO3, atau kuota tiket.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleRestoreDefaultMatches}
                    className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs uppercase flex items-center gap-1.5 transition-colors cursor-pointer"
                    title="Muat ulang seluruh jadwal pertandingan resmi MPL ID Season 18"
                  >
                    <RotateCcw className="w-4 h-4 text-amber-400" />
                    <span>Muat Ulang Jadwal S18</span>
                  </button>
                  <button
                    onClick={() => setShowAddMatchForm(!showAddMatchForm)}
                    className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{showAddMatchForm ? 'Batal Tambah Match' : 'Tambah Pertandingan Baru'}</span>
                  </button>
                </div>
              </div>

              {/* Empty state alert when matches list is empty */}
              {matches.length === 0 && (
                <div className="bg-gradient-to-r from-amber-500/10 via-slate-900 to-amber-500/10 border-2 border-dashed border-amber-500/40 rounded-2xl p-8 text-center space-y-4 shadow-xl">
                  <div className="w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto text-2xl">
                    <Calendar className="w-8 h-8" />
                  </div>
                  <div className="max-w-md mx-auto">
                    <h3 className="font-display font-extrabold text-lg text-white">Daftar Pertandingan Masih Kosong (0 Laga)</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Data jadwal pertandingan di browser saat ini kosong. Klik tombol di bawah untuk memuat kembali semua jadwal pertandingan resmi MPL ID Season 18 secara lengkap.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      onClick={handleRestoreDefaultMatches}
                      className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase flex items-center gap-2 cursor-pointer shadow-lg shadow-amber-500/20"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Muat Ulang Semua Laga MPL ID S18</span>
                    </button>
                    <button
                      onClick={() => setShowAddMatchForm(true)}
                      className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase flex items-center gap-2 cursor-pointer border border-slate-700"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Tambah Pertandingan Baru</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Add Match Form Modal/Dropdown */}
              {showAddMatchForm && (
                <form onSubmit={handleCreateNewMatch} className="bg-slate-900 border border-amber-500/40 rounded-xl p-5 space-y-4">
                  <h4 className="font-display font-bold text-sm text-white flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-amber-500" />
                    <span>Jadwalkan Pertandingan Baru MPL ID S18</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                    <div>
                      <label className="text-slate-400 block mb-1 font-semibold">Week (Pekan):</label>
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={newMatchWeek}
                        onChange={(e) => setNewMatchWeek(parseInt(e.target.value) || 1)}
                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2"
                      />
                     </div>
                     <div>
                       <label className="text-slate-400 block mb-1 font-semibold">Hari Pertandingan:</label>
                      <select
                        value={newMatchWeekday}
                        onChange={(e) => setNewMatchWeekday(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2"
                      >
                        <option value="Jumat">Jumat</option>
                        <option value="Sabtu">Sabtu</option>
                        <option value="Minggu">Minggu</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1 font-semibold">Jam Pertandingan (WIB):</label>
                      <input
                        type="text"
                        value={newMatchTime}
                        onChange={(e) => setNewMatchTime(e.target.value)}
                        placeholder="18:00 WIB"
                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="text-slate-400 block mb-1 font-semibold">Tim A:</label>
                      <select
                        value={newMatchTeamA}
                        onChange={(e) => setNewMatchTeamA(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2"
                      >
                        {teams.map((t) => (
                          <option key={t.id} value={t.id}>{t.name} ({t.shortName})</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-slate-400 block mb-1 font-semibold">Tim B:</label>
                      <select
                        value={newMatchTeamB}
                        onChange={(e) => setNewMatchTeamB(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2"
                      >
                        {teams.map((t) => (
                          <option key={t.id} value={t.id}>{t.name} ({t.shortName})</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-slate-400 block mb-1 text-xs font-semibold">Judul Marquee / Match Title:</label>
                    <input
                      type="text"
                      value={newMatchTitle}
                      onChange={(e) => setNewMatchTitle(e.target.value)}
                      placeholder="Contoh: El Clasico S18 / Big Match Regular Season"
                      className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2 text-xs"
                    />
                  </div>

                  <div className="text-right">
                    <button
                      type="submit"
                      className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase rounded-lg cursor-pointer"
                    >
                      Simpan Jadwal Laga
                    </button>
                  </div>
                </form>
              )}

              {/* Active Match Score Tuner Card */}
              {currentMatch && (
                <div className="bg-[#121927] border-2 border-amber-500/50 rounded-2xl p-6 shadow-xl space-y-6">
                  <div className="flex flex-wrap items-center justify-between pb-4 border-b border-slate-800 gap-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase text-amber-400 tracking-wider">
                        Editor Pertandingan Terpilih:
                      </span>
                      <h4 className="font-display font-extrabold text-lg text-white">
                        {teamsMap[currentMatch.teamAId]?.name} vs {teamsMap[currentMatch.teamBId]?.name}
                      </h4>
                      <p className="text-xs text-slate-400">
                        Week {currentMatch.week} · Day {currentMatch.day} · {currentMatch.date} ({currentMatch.time})
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleSaveCurrentMatch}
                        className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 text-black font-extrabold text-xs uppercase tracking-wide rounded-xl shadow-lg flex items-center gap-2 cursor-pointer"
                      >
                        <Save className="w-4 h-4" />
                        <span>Terapkan Perubahan Laga</span>
                      </button>
                      <button
                        onClick={handleDeleteAllMatches}
                        className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs uppercase tracking-wide rounded-xl shadow-lg cursor-pointer"
                      >
                        Hapus Semua Laga
                      </button>
                    </div>
                  </div>

                  {/* Big Score Modifier Console */}
                  <div className="grid grid-cols-1 md:grid-cols-7 items-center gap-6 py-4 bg-slate-900/80 p-5 rounded-2xl border border-slate-800">
                    
                    {/* Team A Score Controls */}
                    <div className="md:col-span-3 text-center space-y-3">
                      <span className="text-4xl"><TeamLogoAsset logo={teamsMap[currentMatch.teamAId]?.logo} alt="Logo tim A" className="inline-block w-10 h-10" /></span>
                      <p className="font-display font-bold text-lg text-white">
                        {teamsMap[currentMatch.teamAId]?.shortName}
                      </p>

                      <div className="flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleQuickScoreChange('A', -1)}
                          className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-black text-lg border border-slate-700 cursor-pointer"
                        >
                          -
                        </button>
                        <span className="font-mono-nums font-black text-4xl text-amber-400 w-16">
                          {editingScoreA}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQuickScoreChange('A', 1)}
                          className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-black text-lg border border-slate-700 cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Middle Status Switcher */}
                    <div className="md:col-span-1 text-center space-y-2">
                      <span className="text-xs uppercase font-bold text-slate-400 block">Status Laga</span>
                      <select
                        value={editingStatus}
                        onChange={(e) => setEditingStatus(e.target.value as any)}
                        className="bg-slate-800 border border-slate-700 text-amber-400 font-bold text-xs rounded-lg p-2 w-full focus:outline-none focus:border-amber-500 cursor-pointer"
                      >
                        <option value="LIVE">🔴 LIVE</option>
                        <option value="UPCOMING">🟡 UPCOMING</option>
                        <option value="FINISHED">🟢 SELESAI</option>
                      </select>
                      <span className="text-[10px] text-slate-500 uppercase block">BO3 Series</span>
                    </div>

                    {/* Team B Score Controls */}
                    <div className="md:col-span-3 text-center space-y-3">
                      <span className="text-4xl"><TeamLogoAsset logo={teamsMap[currentMatch.teamBId]?.logo} alt="Logo tim B" className="inline-block w-10 h-10" /></span>
                      <p className="font-display font-bold text-lg text-white">
                        {teamsMap[currentMatch.teamBId]?.shortName}
                      </p>

                      <div className="flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleQuickScoreChange('B', -1)}
                          className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-black text-lg border border-slate-700 cursor-pointer"
                        >
                          -
                        </button>
                        <span className="font-mono-nums font-black text-4xl text-amber-400 w-16">
                          {editingScoreB}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQuickScoreChange('B', 1)}
                          className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-black text-lg border border-slate-700 cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>

                  </div>

                  {/* Additional parameters */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="text-slate-400 block mb-1 font-semibold">Status Tiket Arena:</label>
                      <select
                        value={editingTicketStatus}
                        onChange={(e) => setEditingTicketStatus(e.target.value as any)}
                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2"
                      >
                        <option value="AVAILABLE">AVAILABLE (Tersedia)</option>
                        <option value="SOLD_OUT">SOLD OUT (Tiket Habis)</option>
                        <option value="UNAVAILABLE">UNAVAILABLE (Belum Dibuka)</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-slate-400 block mb-1 font-semibold">Judul Pertandingan / Sorotan:</label>
                      <input
                        type="text"
                        value={editingMatchTitle}
                        onChange={(e) => setEditingMatchTitle(e.target.value)}
                        placeholder="The Royal Derby / Clash of Champions"
                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Match List Table */}
              <div className="bg-[#101622] rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
                <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Daftar Semua Pertandingan MPL ID Season 18
                  </span>
                  <span className="text-xs text-slate-400">Pilih baris untuk edit skor langsung</span>
                </div>

                <div className="divide-y divide-slate-800/60">
                  {matches.length === 0 ? (
                    <div className="p-8 text-center space-y-3">
                      <p className="text-sm font-semibold text-slate-400">Tidak ada pertandingan yang tersimpan di panel ini.</p>
                      <button
                        onClick={handleRestoreDefaultMatches}
                        className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase inline-flex items-center gap-2 cursor-pointer shadow"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Muat Ulang Semua Laga MPL ID S18</span>
                      </button>
                    </div>
                  ) : (
                    matches.map((m) => {
                      const isSelected = m.id === selectedMatchId;
                      const tA = teamsMap[m.teamAId];
                      const tB = teamsMap[m.teamBId];

                      return (
                        <div
                          key={m.id}
                          onClick={() => handleSelectMatchForEdit(m)}
                          className={`p-4 flex flex-wrap items-center justify-between gap-4 cursor-pointer transition-colors ${
                            isSelected ? 'bg-amber-500/10 border-l-4 border-amber-500' : 'hover:bg-slate-800/40'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-bold text-slate-400 w-16">
                              W{m.week} D{m.day}
                            </span>
                            <div className="flex items-center gap-2 text-sm font-semibold text-white">
                              <TeamLogoAsset logo={tA?.logo} alt={`Logo ${tA?.name || 'tim A'}`} className="inline-block w-5 h-5" />
                              <span>{tA?.shortName}</span>
                              <span className="font-mono-nums text-amber-400 px-1 bg-slate-800 rounded">
                                {m.scoreA} : {m.scoreB}
                              </span>
                              <span>{tB?.shortName}</span>
                              <TeamLogoAsset logo={tB?.logo} alt={`Logo ${tB?.name || 'tim B'}`} className="inline-block w-5 h-5" />
                            </div>
                          </div>

                          <div className="flex items-center gap-3 text-xs">
                            <span
                              className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                                m.status === 'LIVE'
                                  ? 'bg-red-950 text-red-400 border border-red-700/50'
                                  : m.status === 'FINISHED'
                                  ? 'bg-slate-800 text-slate-400'
                                  : 'bg-amber-500/10 text-amber-400'
                              }`}
                            >
                              {m.status}
                            </span>

                            <span className="text-slate-400">{m.time}</span>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteMatch(m.id);
                              }}
                              className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                              title="Hapus Pertandingan"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: STANDINGS MANAGEMENT */}
          {activeTab === 'STANDINGS' && (
            <div className="space-y-6">
              {/* Official MPL ID Klasemen Header Banner */}
              <div className="relative overflow-hidden rounded-2xl border border-red-900/40 bg-gradient-to-r from-[#1c080a] via-[#121622] to-[#1a0f08] p-5 shadow-xl">
                {/* Background decorative glows & watermark */}
                <div className="absolute right-0 top-0 bottom-0 w-80 bg-gradient-to-l from-red-600/10 via-amber-500/5 to-transparent pointer-events-none" />
                <div className="absolute -right-6 -bottom-6 opacity-10 pointer-events-none select-none">
                  <img src={mplLogoImg} alt="MPL Watermark" className="w-44 h-44 object-contain filter grayscale" />
                </div>

                <div className="relative z-10 flex flex-wrap items-center justify-between gap-5">
                  <div className="flex items-center gap-4">
                    {/* Official MPL Logo Emblem */}
                    <div className="relative group shrink-0">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-black/70 border border-amber-500/40 p-2 flex items-center justify-center shadow-lg shadow-black/60 backdrop-blur-sm transition-transform group-hover:scale-105">
                        <img
                          src={mplLogoImg}
                          alt="Logo MPL Indonesia"
                          className="w-full h-full object-contain filter drop-shadow-[0_2px_8px_rgba(239,68,68,0.5)]"
                        />
                      </div>
                      <span className="absolute -bottom-1 -right-1 bg-gradient-to-r from-red-600 to-amber-500 text-[9px] font-black font-mono-nums text-white px-1.5 py-0.5 rounded shadow">
                        S18
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-red-600/20 text-red-400 border border-red-600/30 tracking-wider">
                          Official MLBB League
                        </span>
                        <span className="text-[11px] font-mono-nums text-amber-400 font-bold">
                          MPL INDONESIA S18
                        </span>
                      </div>
                      <h3 className="font-display font-black text-white text-lg sm:text-xl flex items-center gap-2 tracking-tight">
                        Manajemen Klasemen & Peringkat Tim
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5 max-w-xl">
                        Pusat kontrol peringkat resmi MPL Indonesia Season 18. Sesuaikan poin langsung atau hitung otomatis klasemen seluruh 9 tim franchise berdasarkan skor pertandingan.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 relative z-10">
                    <button
                      onClick={handleAutoCalculateAllNetGames}
                      className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-extrabold text-xs uppercase flex items-center gap-1.5 transition-all shadow-md cursor-pointer hover:shadow-emerald-500/20"
                      title="Hitung otomatis Net Game dan Game Rate secara akurat untuk semua tim berdasarkan kemenangan match"
                    >
                      <Calculator className="w-3.5 h-3.5" />
                      <span>Hitung Net Game & Rate</span>
                    </button>

                    <button
                      onClick={() => setShowAddTeamForm(!showAddTeamForm)}
                      className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
                      title="Buka formulir untuk menambah tim franchise baru ke klasemen"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{showAddTeamForm ? 'Tutup Form Tim' : 'Tambah Tim Baru'}</span>
                    </button>

                    <button
                      onClick={handleSyncAndSortStandings}
                      className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-black font-extrabold text-xs uppercase flex items-center gap-1.5 transition-all shadow-md cursor-pointer hover:shadow-amber-500/20"
                      title="Urutkan klasemen dan perbarui rank 1-9 secara otomatis berdasarkan aturan resmi"
                    >
                      <ArrowUpDown className="w-3.5 h-3.5" />
                      <span>Urutkan & Auto-Rank</span>
                    </button>

                    <button
                      onClick={handleRestoreDefaultStandings}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs uppercase flex items-center gap-1.5 transition-colors cursor-pointer"
                      title="Kembalikan tabel klasemen ke data awal 9 tim resmi Season 18"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                      <span>Reset 9 Tim S18</span>
                    </button>
                  </div>
                </div>
              </div>

              <section className="rounded-2xl border border-slate-800 bg-[#101622] p-4 shadow-xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">Gambar Klasemen</h4>
                      <p className="text-xs text-slate-400">Khusus panel admin · JPG, PNG, atau WEBP · Maksimal 1,5 MB</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="admin-standings-image"
                      className="px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-xs font-extrabold flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      <Upload className="w-4 h-4" />
                      {standingsImage ? 'Ganti Gambar' : 'Upload Gambar'}
                    </label>
                    <input
                      id="admin-standings-image"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleStandingsImageUpload}
                      className="sr-only"
                    />
                    {standingsImage && (
                      <button
                        type="button"
                        onClick={handleRemoveStandingsImage}
                        className="px-3 py-2 rounded-lg bg-rose-950/60 hover:bg-rose-900 border border-rose-800 text-rose-300 text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
                {standingsImage && (
                  <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950 p-2">
                    <img
                      src={standingsImage}
                      alt="Pratinjau gambar klasemen"
                      className="mx-auto max-h-[420px] w-full rounded-lg object-contain"
                    />
                  </div>
                )}
              </section>

              {/* Hero Banner Image */}
              <section className="rounded-2xl border border-slate-800 bg-[#101622] p-4 shadow-xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">Gambar Hero Banner</h4>
                      <p className="text-xs text-slate-400">Khusus panel admin · JPG, PNG, atau WEBP · Maksimal 2 MB · Tampil di halaman utama MPL ID S18</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="admin-hero-banner-image"
                      className="px-3 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-extrabold flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      <Upload className="w-4 h-4" />
                      {heroBannerImage ? 'Ganti Gambar' : 'Upload Gambar'}
                    </label>
                    <input
                      id="admin-hero-banner-image"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleHeroBannerImageUpload}
                      className="sr-only"
                    />
                    {heroBannerImage && (
                      <button
                        type="button"
                        onClick={handleRemoveHeroBannerImage}
                        className="px-3 py-2 rounded-lg bg-rose-950/60 hover:bg-rose-900 border border-rose-800 text-rose-300 text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
                {heroBannerImage && (
                  <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950 p-2">
                    <img
                      src={heroBannerImage}
                      alt="Pratinjau gambar hero banner"
                      className="mx-auto max-h-[300px] w-full rounded-lg object-contain"
                    />
                  </div>
                )}
              </section>

              {/* Add New Team Form Drawer */}
              {showAddTeamForm && (
                <form onSubmit={handleCreateNewTeam} className="bg-slate-900 border-2 border-amber-500/50 rounded-2xl p-5 space-y-4 shadow-2xl animate-in fade-in duration-200">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                        <Plus className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-display font-bold text-sm text-white">Tambah Tim Baru ke Klasemen MPL S18</h4>
                        <p className="text-[11px] text-slate-400">Masukkan nama tim franchise, singkatan, logo, dan rekor poin awal.</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAddTeamForm(false)}
                      className="p-1 rounded bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <label className="text-slate-400 block mb-1 font-semibold">Nama Tim:</label>
                      <input
                        type="text"
                        required
                        placeholder="Contoh: Dewa United Esports"
                        value={newTeamName}
                        onChange={(e) => setNewTeamName(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2 font-medium"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1 font-semibold">Singkatan Tim:</label>
                      <input
                        type="text"
                        required
                        placeholder="Contoh: DEWA / TLID / ONIC"
                        value={newTeamShortName}
                        onChange={(e) => setNewTeamShortName(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2 font-mono uppercase font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1 font-semibold">Logo Emoji / Simbol:</label>
                      <select
                        value={newTeamLogo}
                        onChange={(e) => setNewTeamLogo(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2 text-base cursor-pointer"
                      >
                        <option value="🛡️">🛡️ Shield</option>
                        <option value="👑">👑 King (RRQ)</option>
                        <option value="⚡">⚡ Lightning (ONIC)</option>
                        <option value="🐎">🐎 Cavalry (Liquid)</option>
                        <option value="🤖">🤖 Robot (Bigetron)</option>
                        <option value="⚔️">⚔️ Swords (Geek Fam)</option>
                        <option value="🛡️">🛡️ Shield (Alter Ego)</option>
                        <option value="🐅">🐅 Tiger (EVOS)</option>
                        <option value="🔱">🔱 Trident (Dewa)</option>
                        <option value="🐂">🐂 Bull (Rebellion)</option>
                        <option value="🦅">🦅 Eagle</option>
                        <option value="🔥">🔥 Flame</option>
                        <option value="🐉">🐉 Dragon</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                    <div className="sm:col-span-2">
                      <label className="text-slate-400 block mb-1 font-semibold">Tagline Tim:</label>
                      <input
                        type="text"
                        placeholder="Contoh: Anak Dewa Berjaya"
                        value={newTeamTagline}
                        onChange={(e) => setNewTeamTagline(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1 font-semibold">Match Point Awal (PTS):</label>
                      <input
                        type="number"
                        min={0}
                        value={newTeamMatchPoints}
                        onChange={(e) => setNewTeamMatchPoints(parseInt(e.target.value) || 0)}
                        className="w-full bg-slate-800 border border-slate-700 text-amber-400 font-bold rounded-lg p-2"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1 font-semibold">Net Game Win:</label>
                      <input
                        type="number"
                        value={newTeamNetGameWin}
                        onChange={(e) => setNewTeamNetGameWin(parseInt(e.target.value) || 0)}
                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
                    <span className="text-[11px] text-slate-500">
                      Tim baru akan otomatis terdaftar dan diurutkan peringkatnya berdasarkan poin.
                    </span>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 text-black font-extrabold text-xs uppercase flex items-center gap-2 cursor-pointer shadow-lg shadow-amber-500/20"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Simpan & Tambahkan ke Klasemen</span>
                    </button>
                  </div>
                </form>
              )}

              {/* Alert if teams count is less than 9 */}
              {adminStandings.length < 9 && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    <span className="text-slate-300">
                      Saat ini hanya ada <strong className="text-amber-400 font-mono-nums">{adminStandings.length} tim</strong> di klasemen. Format resmi MPL ID Season 18 memiliki 9 tim franchise.
                    </span>
                  </div>
                  <button
                    onClick={handleRestoreDefaultStandings}
                    className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-[11px] uppercase flex items-center gap-1.5 cursor-pointer shadow"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Pulihkan Seluruh 9 Tim Resmi S18</span>
                  </button>
                </div>
              )}

              {/* Editable Standings Table */}
              <div className="bg-[#101622] rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
                {/* Table Header with MPL ID Badge */}
                <div className="px-4 py-3 bg-gradient-to-r from-slate-900 via-slate-900 to-[#1d1217] border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <img src={mplLogoImg} alt="MPL ID" className="w-5 h-5 object-contain" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Tabel Klasemen Resmi MPL ID Season 18
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveStandingsView('REGULAR')}
                      aria-pressed={activeStandingsView === 'REGULAR'}
                      className={`text-[10px] px-2 py-0.5 rounded font-bold border transition-colors ${
                        activeStandingsView === 'REGULAR'
                          ? 'bg-amber-500 text-black border-amber-400'
                          : 'bg-slate-800 text-amber-400 border-amber-500/20 hover:bg-slate-700'
                      }`}
                    >
                      Regular Season
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveStandingsView('PLAYOFFS')}
                      aria-pressed={activeStandingsView === 'PLAYOFFS'}
                      className={`text-[10px] px-2 py-0.5 rounded font-bold border transition-colors ${
                        activeStandingsView === 'PLAYOFFS'
                          ? 'bg-sky-500 text-black border-sky-400'
                          : 'bg-slate-800 text-sky-400 border-sky-500/20 hover:bg-slate-700'
                      }`}
                    >
                      Playoffs
                    </button>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono-nums">
                    {activeStandingsView === 'REGULAR'
                      ? 'Semua tim Regular Season · Tampilan pengunjung tidak berubah'
                      : 'Bagan berdasarkan 6 peringkat teratas Regular Season'}
                  </span>
                </div>

                {activeStandingsView === 'REGULAR' ? <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-900 border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                        <th className="py-3 px-3 text-center w-16">Rank</th>
                        <th className="py-3 px-3">Tim Franchise</th>
                        <th className="py-3 px-3 text-center">Match Points</th>
                        <th className="py-3 px-3 text-center">Match W-L</th>
                        <th className="py-3 px-3 text-center">Net Game</th>
                        <th className="py-3 px-3 text-center">Game Rate</th>
                        <th className="py-3 px-3 text-center">Form</th>
                        <th className="py-3 px-3 text-right">Aksi Cepat</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {[...adminStandings]
                        .sort((a, b) => a.standing.rank - b.standing.rank)
                        .filter((team) => activeStandingsView === 'REGULAR' || team.standing.rank <= 6)
                        .map((t) => {
                        const rank = t.standing.rank;
                        const isUpper = rank <= 2;
                        const isPlayoff = rank >= 3 && rank <= 6;
                        const isEliminated = rank >= 7;

                        return (
                          <tr
                            key={t.id}
                            className={`hover:bg-slate-800/30 transition-colors ${
                              rank === 7
                                ? 'border-t-2 border-rose-500'
                                : isEliminated
                                ? 'bg-rose-950/10'
                                : ''
                            }`}
                          >
                            {/* Rank Badge */}
                            <td className={`py-3 px-3 text-center ${isEliminated ? 'border-l-4 border-rose-500/80' : ''}`}>
                              <span
                                className={`inline-flex items-center justify-center w-7 h-7 rounded-lg font-mono-nums font-black text-xs ${
                                  isUpper
                                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-sm'
                                    : isPlayoff
                                    ? 'bg-sky-500/20 text-sky-400 border border-sky-500/40'
                                    : isEliminated
                                    ? 'bg-rose-950/70 text-rose-300 border border-rose-500/50'
                                    : 'bg-slate-800 text-slate-500'
                                }`}
                              >
                                #{rank}
                              </span>
                            </td>

                            {/* Team Name */}
                            <td className="py-3 px-3 font-semibold text-white">
                              <div className="flex items-center gap-2.5">
                                <input
                                  id={`admin-team-logo-${t.id}`}
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp"
                                  onChange={(event) => handleTeamLogoUpload(t.id, event)}
                                  className="sr-only"
                                />
                                <span
                                  className="w-10 h-10 shrink-0 rounded-lg border flex items-center justify-center shadow-inner"
                                  style={{
                                    backgroundColor: `${t.secondaryColor}99`,
                                    borderColor: `${t.color}80`
                                  }}
                                >
                                  {t.logo.startsWith('data:image/') ? (
                                    <img src={t.logo} alt={`${t.name} logo`} className="w-full h-full rounded-md object-contain p-0.5" />
                                  ) : (
                                    <TeamLogo team={t} className="w-8 h-8" />
                                  )}
                                </span>
                                <div>
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-bold text-white">{t.name}</span>
                                    <span className="text-[10px] text-slate-400 font-mono">({t.shortName})</span>
                                  </div>
                                  <p className="text-[10px] text-slate-500 truncate max-w-[140px]">{t.tagline}</p>
                                  <div className="flex items-center gap-2 mt-1">
                                    <label
                                      htmlFor={`admin-team-logo-${t.id}`}
                                      className="inline-flex items-center gap-1 text-[10px] text-sky-400 hover:text-sky-300 cursor-pointer"
                                      title={`Unggah logo untuk ${t.name}`}
                                    >
                                      <Upload className="w-3 h-3" />
                                      Ganti logo
                                    </label>
                                    {t.logo.startsWith('data:image/') && MPL_ADMIN_STANDINGS.some((team) => team.id === t.id) && (
                                      <button
                                        type="button"
                                        onClick={() => handleResetTeamLogo(t.id)}
                                        className="text-[10px] text-slate-500 hover:text-amber-400 cursor-pointer"
                                      >
                                        Kembalikan
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Match Points with +/- */}
                            <td className="py-3 px-3 text-center">
                              <div className="inline-flex items-center gap-1.5 bg-slate-900 px-2 py-1 rounded-lg border border-slate-800">
                                <button
                                  onClick={() => handleModifyTeamPoint(t.id, -1)}
                                  className="w-5 h-5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold flex items-center justify-center cursor-pointer transition-colors"
                                  title="Kurangi 1 Poin"
                                >
                                  -
                                </button>
                                <span className="font-mono-nums font-black text-amber-400 text-xs px-1 min-w-[32px] text-center">
                                  {t.standing.matchPoints} PTS
                                </span>
                                <button
                                  onClick={() => handleModifyTeamPoint(t.id, 1)}
                                  className="w-5 h-5 rounded bg-amber-500 hover:bg-amber-400 text-black font-bold flex items-center justify-center cursor-pointer transition-colors"
                                  title="Tambah 1 Poin"
                                >
                                  +
                                </button>
                              </div>
                            </td>

                            {/* Match W-L with buttons */}
                            <td className="py-3 px-3 text-center font-mono-nums text-slate-300">
                              <div className="inline-flex items-center gap-1">
                                <span className="text-emerald-400 font-bold">{t.standing.matchW}W</span>
                                <span className="text-slate-500">-</span>
                                <span className="text-rose-400 font-bold">{t.standing.matchL}L</span>
                                <div className="ml-1 flex flex-col gap-0.5">
                                  <button
                                    onClick={() => handleModifyTeamStat(t.id, 'matchW', 1)}
                                    className="px-1 text-[9px] bg-emerald-950/60 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 rounded font-bold cursor-pointer"
                                    title="Tambah 1 Kemenangan Match"
                                  >
                                    +W
                                  </button>
                                  <button
                                    onClick={() => handleModifyTeamStat(t.id, 'matchL', 1)}
                                    className="px-1 text-[9px] bg-rose-950/60 hover:bg-rose-900 border border-rose-800 text-rose-300 rounded font-bold cursor-pointer"
                                    title="Tambah 1 Kekalahan Match"
                                  >
                                    +L
                                  </button>
                                </div>
                              </div>
                            </td>

                            {/* Net Game (Interactive Input + Quick Buttons) */}
                            <td className="py-3 px-3 text-center font-mono-nums">
                              <div className="inline-flex items-center gap-1 bg-slate-900/90 px-1.5 py-1 rounded-lg border border-slate-800">
                                <button
                                  onClick={() => handleModifyTeamStat(t.id, 'netGameWin', -1)}
                                  className="w-5 h-5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center cursor-pointer transition-colors"
                                  title="Kurangi 1 Net Game"
                                >
                                  -
                                </button>
                                <input
                                  type="number"
                                  value={t.standing.netGameWin}
                                  onChange={(e) => handleDirectSetTeamField(t.id, 'netGameWin', parseInt(e.target.value) || 0)}
                                  className={`w-12 text-center font-mono-nums font-black text-xs bg-slate-950 border border-slate-700/80 rounded py-0.5 focus:outline-none focus:border-amber-500 ${
                                    t.standing.netGameWin > 0
                                      ? 'text-emerald-400'
                                      : t.standing.netGameWin < 0
                                      ? 'text-rose-400'
                                      : 'text-slate-400'
                                  }`}
                                  title="Ketik langsung angka Net Game (contoh: 16, 11, -6, 0)"
                                />
                                <button
                                  onClick={() => handleModifyTeamStat(t.id, 'netGameWin', 1)}
                                  className="w-5 h-5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center cursor-pointer transition-colors"
                                  title="Tambah 1 Net Game"
                                >
                                  +
                                </button>
                              </div>
                            </td>

                            {/* Game Rate (Interactive Input + Game Record) */}
                            <td className="py-3 px-3 text-center font-mono-nums">
                              <div className="inline-flex items-center justify-center gap-1">
                                <input
                                  type="text"
                                  value={t.standing.gameRate}
                                  onChange={(e) => handleDirectSetTeamField(t.id, 'gameRate', e.target.value)}
                                  className="w-16 text-center font-mono-nums font-black text-amber-400 bg-slate-900 border border-slate-800 rounded py-1 text-xs focus:outline-none focus:border-amber-500"
                                  title="Ketik langsung persentase Game Rate (contoh: 72%, 60%, 50%)"
                                />
                              </div>
                              <span className="text-[10px] text-slate-500 block font-mono-nums mt-0.5">
                                {t.standing.gameW || 0}W - {t.standing.gameL || 0}L
                              </span>
                            </td>

                            {/* Form */}
                            <td className="py-3 px-3 text-center">
                              <div className="flex items-center justify-center gap-0.5">
                                {t.standing.form.map((res, i) => (
                                  <span
                                    key={i}
                                    className={`w-4 h-4 rounded text-[9px] font-bold flex items-center justify-center font-mono-nums ${
                                      res === 'W'
                                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-700/50'
                                        : 'bg-rose-950 text-rose-400 border border-rose-700/50'
                                    }`}
                                  >
                                    {res}
                                  </span>
                                ))}
                              </div>
                            </td>

                            {/* Quick Action */}
                            <td className="py-3 px-3 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => handleModifyTeamPoint(t.id, -1)}
                                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white font-bold text-[11px] cursor-pointer"
                                  title="Kurangi 1 Poin"
                                >
                                  -1 PTS
                                </button>
                                <button
                                  onClick={() => handleModifyTeamPoint(t.id, 1)}
                                  className="px-2 py-1 rounded bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-[11px] cursor-pointer shadow"
                                  title="Tambah 1 Poin"
                                >
                                  +1 PTS
                                </button>
                                <button
                                  onClick={() => handleDeleteTeam(t.id, t.name)}
                                  className="p-1 rounded-lg bg-rose-950/60 hover:bg-rose-900 border border-rose-800 text-rose-300 hover:text-white transition-colors cursor-pointer"
                                  title={`Hapus ${t.name} dari Klasemen`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div> : (
                  <div className="p-4 sm:p-6">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="flex items-center gap-2 font-display text-lg font-bold text-white">
                          <Flame className="h-5 w-5 text-amber-400" />
                          Playoffs Bracket MPL ID Season 18
                        </h3>
                        <p className="mt-1 text-xs text-slate-400">
                          Hasil pertandingan sesuai bracket Playoffs Season 18.
                        </p>
                      </div>
                      <span className="rounded border border-rose-500/30 bg-rose-500/10 px-2 py-1 text-[10px] font-bold text-rose-300">
                        GRAND FINAL · BO7
                      </span>
                    </div>

                    <div className="overflow-x-auto">
                      <div className="grid min-w-[980px] grid-cols-[repeat(4,minmax(155px,1fr))_150px] gap-3">
                        <section className="space-y-3">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Round 1</h4>
                          {renderPlayoffMatch(1)}
                          {renderPlayoffMatch(2)}
                        </section>

                        <section className="space-y-3">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400">Upper Bracket</h4>
                          {renderPlayoffMatch(3)}
                          {renderPlayoffMatch(4)}
                          {renderPlayoffMatch(5, 'Lower Bracket · BO5')}
                        </section>

                        <section className="space-y-3">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-sky-400">Lower Bracket</h4>
                          <div className="pt-[60px]">
                            {renderPlayoffMatch(6)}
                          </div>
                          <div aria-hidden="true" className="h-[40px]" />
                          {renderPlayoffMatch(7)}
                        </section>

                        <section className="space-y-3">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400">Grand Final · BO7</h4>
                          <div className="pt-[15px]">
                            {renderPlayoffMatch(8, 'MPL ID S18 Championship · BO7')}
                          </div>
                        </section>

                        <aside className="space-y-3">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">Regular Season Rank</h4>
                          <div className="overflow-hidden rounded-lg border border-slate-800">
                            <div className="grid grid-cols-[22px_minmax(0,1fr)_38px] gap-1 bg-slate-800 px-2 py-1.5 text-[9px] font-bold uppercase text-slate-400">
                              <span>Rank</span><span>Tim</span><span className="text-right">W-L</span>
                            </div>
                            {playoffSeeds.map((team) => (
                              <div key={team.id} className="grid grid-cols-[22px_minmax(0,1fr)_38px] items-center gap-1 border-t border-slate-800 px-2 py-1.5 text-[10px] text-slate-200">
                                <span className="font-mono-nums text-amber-300">{team.standing.rank}</span>
                                <span className="flex min-w-0 items-center gap-1">
                                  <label
                                    htmlFor={`playoff-rank-logo-${team.id}`}
                                    title={`Klik untuk mengganti logo ${team.shortName} di Regular Season Rank`}
                                    className="group relative h-5 w-5 shrink-0 cursor-pointer rounded focus-within:outline focus-within:outline-2 focus-within:outline-amber-400"
                                  >
                                    <TeamLogo
                                      team={{ ...team, logo: playoffLogoOverrides[`${PLAYOFF_RANK_LOGO_PREFIX}${team.id}`] || team.logo }}
                                      className="h-5 w-5"
                                    />
                                    <span className="absolute -bottom-1 -right-1 flex h-3 w-3 items-center justify-center rounded-full border border-slate-950 bg-sky-500 text-white">
                                      <Upload className="h-2 w-2" />
                                    </span>
                                    <input
                                      id={`playoff-rank-logo-${team.id}`}
                                      type="file"
                                      accept="image/jpeg,image/png,image/webp"
                                      onChange={(event) => handlePlayoffLogoUpload(`${PLAYOFF_RANK_LOGO_PREFIX}${team.id}`, event)}
                                      className="sr-only"
                                    />
                                  </label>
                                  {playoffLogoOverrides[`${PLAYOFF_RANK_LOGO_PREFIX}${team.id}`] && (
                                    <button
                                      type="button"
                                      onClick={() => handleResetPlayoffLogo(`${PLAYOFF_RANK_LOGO_PREFIX}${team.id}`)}
                                      className="shrink-0 text-slate-500 hover:text-amber-300"
                                      title={`Kembalikan logo ${team.shortName}`}
                                    >
                                      <RotateCcw className="h-3 w-3" />
                                    </button>
                                  )}
                                  <input
                                    type="text"
                                    value={playoffRankNames[team.id] ?? team.shortName}
                                    maxLength={24}
                                    aria-label={`Nama ${team.shortName} di Regular Season Rank`}
                                    onChange={(event) => setPlayoffRankNames((current) => ({ ...current, [team.id]: event.target.value }))}
                                    onBlur={(event) => handleSavePlayoffRankName(team.id, event.currentTarget.value)}
                                    onKeyDown={(event) => {
                                      if (event.key === 'Enter') event.currentTarget.blur();
                                    }}
                                    className="min-w-0 w-full rounded border border-transparent bg-transparent px-0.5 text-[10px] text-slate-200 outline-none focus:border-sky-500 focus:bg-slate-950"
                                  />
                                  {playoffRankNames[team.id] && (
                                    <button
                                      type="button"
                                      onMouseDown={(event) => event.preventDefault()}
                                      onClick={() => handleResetPlayoffRankName(team.id)}
                                      className="shrink-0 text-slate-500 hover:text-amber-300"
                                      title={`Kembalikan nama ${team.shortName}`}
                                    >
                                      <RotateCcw className="h-3 w-3" />
                                    </button>
                                  )}
                                </span>
                                <span className="text-right font-mono-nums">{team.standing.matchW}-{team.standing.matchL}</span>
                              </div>
                            ))}
                          </div>
                        </aside>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: TICKETS & VENUE GATE SCANNER */}
          {activeTab === 'TICKETS' && (
            <div className="space-y-6">

              {pendingPaymentCount > 0 && (
                <div role="status" className="flex items-start gap-3 rounded-xl border border-amber-600/60 bg-amber-950/40 p-4 text-amber-100">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                  <div className="text-sm">
                    <p className="font-bold">
                      Ada {pendingPaymentCount} pesanan menunggu verifikasi pembayaran.
                    </p>
                    <p className="mt-1 text-xs text-amber-200/80">
                      Periksa transaksi di kanal pembayaran Anda sebelum memilih “Tandai Lunas”. Aplikasi belum terhubung ke payment gateway.
                    </p>
                  </div>
                </div>
              )}
              
              {/* Gate Check-in Simulator */}
              <div className="bg-gradient-to-r from-[#171324] via-[#101726] to-[#171324] border-2 border-amber-500/50 rounded-2xl p-6 shadow-xl space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-extrabold text-base text-white">
                      Scanner Pintu Masuk MPL Arena XO Hall
                    </h3>
                    <p className="text-xs text-slate-400">
                      Masukkan atau tempelkan kode booking e-tiket penonton untuk verifikasi gate masuk.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleScanTicket} className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={scanCodeInput}
                    onChange={(e) => setScanCodeInput(e.target.value)}
                    placeholder="Contoh: MPL18-XO-982401"
                    className="flex-1 bg-slate-900 border border-slate-700 text-white font-mono uppercase tracking-wider rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Verifikasi Tiket Penonton
                  </button>
                </form>

                {/* Scan Result Notification */}
                {scanResult && (
                  <div
                    className={`p-4 rounded-xl border text-xs leading-relaxed ${
                      scanResult.success
                        ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-300'
                        : 'bg-rose-950/60 border-rose-500/60 text-rose-300'
                    }`}
                  >
                    <p className="font-bold">{scanResult.message}</p>
                    {scanResult.order && (
                      <div className="mt-2 pt-2 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-300">
                        <div>
                          <span className="text-slate-400 block">Nama:</span>
                          <strong>{scanResult.order.buyerName}</strong>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Laga:</span>
                          <strong>{scanResult.order.matchTitle}</strong>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Kursi:</span>
                          <strong className="text-amber-400 font-mono">{scanResult.order.seats.join(', ')}</strong>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Kategori:</span>
                          <strong>{scanResult.order.tierName}</strong>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Ticket Orders Table */}
              <div className="bg-[#101622] rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
                <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Daftar Booking E-Ticket Resmi MPL ID S18 ({ticketOrders.length})
                  </span>
                  <span className="text-xs text-amber-400 font-semibold font-mono-nums">
                    Total: Rp {ticketOrders.reduce((sum, o) => sum + o.totalPrice, 0).toLocaleString('id-ID')}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-900/60 border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                        <th className="py-3 px-3">Kode Booking</th>
                        <th className="py-3 px-3">Pembeli</th>
                        <th className="py-3 px-3">Pertandingan</th>
                        <th className="py-3 px-3 text-center">Kursi</th>
                        <th className="py-3 px-3 text-center">Kategori</th>
                        <th className="py-3 px-3 text-center">Status Pembayaran / Gate</th>
                        <th className="py-3 px-3 text-center">Tindakan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {ticketOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-slate-800/30">
                          <td className="py-3 px-3 font-mono font-bold text-amber-400">
                            {order.bookingCode}
                          </td>
                          <td className="py-3 px-3 text-white">
                            <strong className="block">{order.buyerName}</strong>
                            <span className="block text-[11px] text-slate-400">
                              HP: {order.buyerPhone || '—'}
                            </span>
                            {order.contactPhones && order.contactPhones.length > 1 && (
                              <span className="block text-[11px] text-slate-400">
                                Kontak lain: {order.contactPhones.slice(1).join(', ')}
                              </span>
                            )}
                            <span className="text-[11px] text-slate-400">{order.whatsapp}</span>
                          </td>
                          <td className="py-3 px-3 text-slate-300 max-w-xs truncate">
                            {order.matchTitle}
                          </td>
                          <td className="py-3 px-3 text-center font-mono-nums font-bold text-slate-200">
                            {order.seats.join(', ')}
                          </td>
                          <td className="py-3 px-3 text-center text-slate-300">
                            {order.tierName}
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span
                              className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                                order.status === 'CHECKED_IN'
                                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-700/50'
                                  : order.status === 'PENDING_PAYMENT'
                                    ? 'bg-rose-950/60 text-rose-300 border border-rose-700/50'
                                    : order.status === 'CANCELLED'
                                      ? 'bg-slate-800 text-slate-400 border border-slate-700'
                                      : 'bg-amber-950/60 text-amber-300 border border-amber-700/40'
                              }`}
                            >
                              {order.status === 'PENDING_PAYMENT'
                                ? 'Menunggu Pembayaran'
                                : order.status === 'CANCELLED'
                                  ? 'Dibatalkan'
                                  : order.status === 'CHECKED_IN'
                                    ? 'Lunas · Sudah Masuk Gate'
                                    : 'Lunas · Belum Scan'}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-center">
                            {order.status === 'PENDING_PAYMENT' ? (
                              <div className="flex flex-wrap justify-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => updateTicketOrderStatus(order, 'PAID')}
                                  className="rounded-lg bg-emerald-700 px-2.5 py-1.5 font-bold text-white hover:bg-emerald-600"
                                >
                                  Tandai Lunas
                                </button>
                                <button
                                  type="button"
                                  onClick={() => updateTicketOrderStatus(order, 'CANCELLED')}
                                  className="rounded-lg bg-rose-900 px-2.5 py-1.5 font-bold text-rose-100 hover:bg-rose-800"
                                >
                                  Batalkan
                                </button>
                              </div>
                            ) : <span className="text-slate-500">—</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* TAB 4: NOTIFICATION CENTER & FOLDER */}
          {activeTab === 'NOTIFICATIONS' && (
            <NotificationManager
              notificationHistory={notificationHistory}
              onNotificationLogged={onNotificationLogged}
              onClearNotificationHistory={onClearNotificationHistory}
              onDeleteNotificationHistory={onDeleteNotificationHistory}
              showNotification={showNotification}
            />
          )}

          {/* TAB 5: NEWS & ARTICLES MANAGER */}
          {activeTab === 'NEWS' && (
            <div className="space-y-6">
              
              {/* Add News Article Form */}
              <form onSubmit={handleAddNews} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                <h4 className="font-display font-bold text-sm text-white flex items-center gap-2">
                  <Plus className="w-4 h-4 text-amber-500" />
                  <span>Publikasikan Artikel / Berita Turnamen Baru</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="sm:col-span-2">
                    <label className="text-slate-400 block mb-1 font-semibold">Judul Berita:</label>
                    <input
                      type="text"
                      required
                      value={newNewsTitle}
                      onChange={(e) => setNewNewsTitle(e.target.value)}
                      placeholder="Contoh: Kejutan di Pekan 9, Tiket Playoff S18 Ditentukan di Menit Akhir!"
                      className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5"
                    />
                  </div>

                  <div>
                    <label className="text-slate-400 block mb-1 font-semibold">Kategori:</label>
                    <select
                      value={newNewsCategory}
                      onChange={(e) => setNewNewsCategory(e.target.value as any)}
                      className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5"
                    >
                      <option value="MATCH RECAP">MATCH RECAP</option>
                      <option value="TOURNAMENT">TOURNAMENT</option>
                      <option value="COMMUNITY">COMMUNITY</option>
                      <option value="TRANSFER">TRANSFER</option>
                    </select>
                  </div>
                </div>

                <div className="text-xs">
                  <label className="text-slate-400 block mb-1 font-semibold">Ringkasan / Excerpt:</label>
                  <input
                    type="text"
                    value={newNewsExcerpt}
                    onChange={(e) => setNewNewsExcerpt(e.target.value)}
                    placeholder="Ringkasan singkat berita..."
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5"
                  />
                </div>

                <div className="text-xs">
                  <label className="text-slate-400 block mb-1 font-semibold">Isi Lengkap Paragraf Berita (Pisahkan dengan baris kosong):</label>
                  <textarea
                    rows={4}
                    value={newNewsContent}
                    onChange={(e) => setNewNewsContent(e.target.value)}
                    placeholder="Tuliskan berita lengkap..."
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5"
                  />
                </div>

                <div className="text-right">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase rounded-xl transition-colors cursor-pointer shadow-md"
                  >
                    Terbitkan Berita
                  </button>
                </div>
              </form>

              {/* Existing News List */}
              <div className="bg-[#101622] rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
                <div className="p-4 bg-slate-900 border-b border-slate-800">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Daftar Berita Aktif di Website ({news.length})
                  </span>
                </div>

                <div className="divide-y divide-slate-800/60">
                  {news.map((item) => (
                    <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-bold uppercase bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded">
                            {item.category}
                          </span>
                          <span className="text-xs text-slate-400">{item.date}</span>
                        </div>
                        <h4 className="font-display font-bold text-sm text-white">{item.title}</h4>
                        <p className="text-xs text-slate-400 line-clamp-1">{item.excerpt}</p>
                      </div>

                      <button
                        onClick={() => handleDeleteNews(item.id)}
                        className="p-2 text-slate-500 hover:text-rose-400 transition-colors"
                        title="Hapus Artikel"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 6: TEAM & ROSTER MANAGER */}
          {activeTab === 'TEAMS' && (
            <div className="space-y-6">
              
              <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                <div>
                  <h3 className="font-display font-bold text-white text-base">
                    Manajemen Skuad & Roster 9 Tim S18
                  </h3>
                  <p className="text-xs text-slate-400">
                    Pilih tim untuk mengubah nama Head Coach, analis, atau data roster pemain.
                  </p>
                </div>

                <select
                  value={selectedTeamId}
                  onChange={(e) => setSelectedTeamId(e.target.value)}
                  className="bg-slate-800 border border-slate-700 text-white rounded-lg p-2 text-xs font-semibold"
                >
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>{t.name} ({t.shortName})</option>
                  ))}
                </select>
              </div>

              {editingTeam && (
                <div className="bg-[#121927] border border-slate-800 rounded-2xl p-6 space-y-5">
                  <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
                    <span className="text-3xl"><TeamLogoAsset logo={editingTeam.logo} alt={`Logo ${editingTeam.name}`} className="inline-block w-10 h-10" /></span>
                    <div>
                      <h4 className="font-display font-bold text-lg text-white">{editingTeam.name}</h4>
                      <p className="text-xs text-amber-400">{editingTeam.tagline}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="text-slate-400 block mb-1 font-semibold">Head Coach:</label>
                      <input
                        type="text"
                        value={editingTeam.coach}
                        onChange={(e) => handleUpdateCoach(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1 font-semibold">Analyst:</label>
                      <input
                        type="text"
                        value={editingTeam.analyst}
                        readOnly
                        className="w-full bg-slate-800/60 border border-slate-700 text-slate-400 rounded-lg p-2.5 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div>
                    <h5 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-3">
                      Daftar Pemain S18 ({editingTeam.roster.length} Pemain)
                    </h5>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {editingTeam.roster.map((player) => (
                        <div key={player.nickname} className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                          <div className="flex justify-between items-start">
                            <span className="font-bold text-sm text-white">{player.nickname}</span>
                            <span className="text-[10px] text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">
                              {player.role}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400">{player.realName}</p>
                          <div className="flex justify-between text-xs text-slate-300 pt-1 border-t border-slate-800/80">
                            <span>KDA: {player.kda}</span>
                            <span className="text-amber-400 font-bold">{player.mvpCount}x MVP</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}


        </div>

        {/* Dashboard Footer Status */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>
              {activeTab === 'STANDINGS'
                ? 'Klasemen panel admin tersimpan terpisah — tampilan pengunjung tidak berubah'
                : 'Sistem sinkronisasi live aktif — Perubahan langsung terlihat oleh pengunjung'}
            </span>
          </div>
          <button
            onClick={handleClosePanel}
            className="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase cursor-pointer"
          >
            Tutup Panel Operator
          </button>
        </div>

      </div>
    </div>
  );
};
