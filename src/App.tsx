/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  MPL_TEAMS,
  MPL_MATCHES,
  NEWS_ARTICLES,
  Team,
  Match,
  NewsItem
} from './data/mplData';
import { TicketOrder, NotificationHistoryEntry, INITIAL_TICKET_ORDERS } from './data/adminTypes';
import { Navbar } from './components/Navbar';
import { MatchTicker } from './components/MatchTicker';
import { HeroBanner } from './components/HeroBanner';
import { StandingsTable } from './components/StandingsTable';
import { ScheduleCenter } from './components/ScheduleCenter';
import { TeamsRoster } from './components/TeamsRoster';
import { StatsAndMeta } from './components/StatsAndMeta';
import { FanZone } from './components/FanZone';
import { NewsSection } from './components/NewsSection';
import { Footer } from './components/Footer';
import { TicketBookingModal } from './components/TicketBookingModal';
import { MatchDetailModal } from './components/MatchDetailModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AdminDashboard } from './components/AdminDashboard';
import { UserNotificationModal } from './components/UserNotificationModal';
import { WhatsAppQRCode } from './components/WhatsAppQRCode';
import { TicketRulesSection } from './components/TicketRulesSection';
import { ShieldCheck, Settings, LogOut, Radio, ChevronRight, MessageCircle, QrCode } from 'lucide-react';
import { getLocalStoredTeamLogos, loadStoredTeamLogos } from './data/teamLogoStorage';

export default function App() {
  // Load persisted tournament data or fall back to defaults
  const [matches, setMatches] = useState<Match[]>(() => {
    try {
      const saved = localStorage.getItem('mpl_s18_matches');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
      return MPL_MATCHES;
    } catch {
      return MPL_MATCHES;
    }
  });

  const [teams, setTeams] = useState<Team[]>(() => {
    const localLogos = getLocalStoredTeamLogos();
    try {
      const saved = localStorage.getItem('mpl_s18_teams');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((t: Team) => (localLogos[t.id] ? { ...t, logo: localLogos[t.id] } : t));
        }
      }
      return MPL_TEAMS.map((t) => (localLogos[t.id] ? { ...t, logo: localLogos[t.id] } : t));
    } catch {
      return MPL_TEAMS.map((t) => (localLogos[t.id] ? { ...t, logo: localLogos[t.id] } : t));
    }
  });

  const [heroBannerImage, setHeroBannerImage] = useState<string | undefined>(() => {
    try {
      const saved = localStorage.getItem('mpl_s18_admin_hero_banner_image');
      return saved || undefined;
    } catch {
      return undefined;
    }
  });

  const [standingsImage, setStandingsImage] = useState<string | undefined>(() => {
    try {
      const saved = localStorage.getItem('mpl_s18_admin_standings_image');
      return saved || undefined;
    } catch {
      return undefined;
    }
  });

  // Sync hero banner image from localStorage when updated by AdminDashboard
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'mpl_s18_admin_hero_banner_image') {
        setHeroBannerImage(e.newValue || undefined);
      }
      if (e.key === 'mpl_s18_admin_standings_image') {
        setStandingsImage(e.newValue || undefined);
      }
    };

    // Cek ulang localStorage saat halaman menjadi aktif kembali (kembali dari tab admin)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        try {
          const savedHero = localStorage.getItem('mpl_s18_admin_hero_banner_image');
          setHeroBannerImage(savedHero || undefined);
          const savedStandings = localStorage.getItem('mpl_s18_admin_standings_image');
          setStandingsImage(savedStandings || undefined);
        } catch {
          // abaikan error
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const [news, setNews] = useState<NewsItem[]>(() => {
    try {
      const saved = localStorage.getItem('mpl_s18_news');
      return saved ? JSON.parse(saved) : NEWS_ARTICLES;
    } catch {
      return NEWS_ARTICLES;
    }
  });

  const [ticketOrders, setTicketOrders] = useState<TicketOrder[]>(() => {
    try {
      const saved = localStorage.getItem('mpl_s18_ticket_orders');
      if (!saved) return INITIAL_TICKET_ORDERS;

      const savedOrders = JSON.parse(saved);
      if (!Array.isArray(savedOrders)) return INITIAL_TICKET_ORDERS;

      return savedOrders.map((order) =>
        order?.status === 'PAID' && order.createdAt === 'Baru Saja'
          ? { ...order, status: 'PENDING_PAYMENT' as const }
          : order
      );
    } catch {
      return INITIAL_TICKET_ORDERS;
    }
  });

  const [notificationHistory, setNotificationHistory] = useState<NotificationHistoryEntry[]>(() => {
    try {
      const saved = localStorage.getItem('mpl_s18_notification_history');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.warn('Failed to load notification history:', error);
      return [];
    }
  });

  // Admin authentication state
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    try {
      return localStorage.getItem('mpl_s18_is_admin') === 'true';
    } catch {
      return false;
    }
  });

  const [adminLoginOpen, setAdminLoginOpen] = useState<boolean>(false);
  const [adminDashboardOpen, setAdminDashboardOpen] = useState<boolean>(false);

  // Modals & Active match selections
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [ticketModalOpen, setTicketModalOpen] = useState<boolean>(false);
  const [ticketMatchId, setTicketMatchId] = useState<string | undefined>(undefined);
  const [userNotificationOpen, setUserNotificationOpen] = useState<boolean>(false);
  const [whatsappQRCodeOpen, setWhatsAppQRCodeOpen] = useState<boolean>(false);
  const [activeSection, setActiveSection] = useState<string>('hero');

  // Persistence effects
  useEffect(() => {
    try {
      localStorage.setItem('mpl_s18_matches', JSON.stringify(matches));
    } catch (e) {
      console.warn('Failed to save matches:', e);
    }
  }, [matches]);

  useEffect(() => {
    try {
      const teamsWithoutUploadedLogoData = teams.map((team) => {
        if (!team.logo.startsWith('data:image/')) return team;
        const defaultLogo = MPL_TEAMS.find((defaultTeam) => defaultTeam.id === team.id)?.logo || '🛡️';
        return { ...team, logo: defaultLogo };
      });
      localStorage.setItem('mpl_s18_teams', JSON.stringify(teamsWithoutUploadedLogoData));
    } catch (e) {
      console.warn('Failed to save teams:', e);
    }
  }, [teams]);

  useEffect(() => {
    let active = true;
    loadStoredTeamLogos()
      .then((logos) => {
        if (!active) return;
        setTeams((current) => current.map((team) =>
          logos[team.id] ? { ...team, logo: logos[team.id] } : team
        ));
      })
      .catch((error: unknown) => {
        console.error('Failed to load team logos from the project database:', error);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('mpl_s18_news', JSON.stringify(news));
    } catch (e) {
      console.warn('Failed to save news:', e);
    }
  }, [news]);

  useEffect(() => {
    try {
      localStorage.setItem('mpl_s18_ticket_orders', JSON.stringify(ticketOrders));
    } catch (e) {
      console.warn('Failed to save ticket orders:', e);
    }
  }, [ticketOrders]);

  useEffect(() => {
    try {
      localStorage.setItem('mpl_s18_notification_history', JSON.stringify(notificationHistory));
    } catch (error) {
      console.warn('Failed to save notification history:', error);
    }
  }, [notificationHistory]);

  useEffect(() => {
    try {
      localStorage.setItem('mpl_s18_is_admin', isAdmin ? 'true' : 'false');
    } catch (e) {
      console.warn('Failed to save admin state:', e);
    }
  }, [isAdmin]);

  // Convert array to fast lookup record
  const teamsRecord = useMemo(() => {
    const map: Record<string, Team> = {};
    teams.forEach((t) => {
      map[t.id] = t;
    });
    return map;
  }, [teams]);

  const liveMatch = useMemo(() => {
    return matches.find((m) => m.status === 'LIVE');
  }, [matches]);

  const handleOpenTicket = (matchId?: string) => {
    setTicketMatchId(matchId);
    setTicketModalOpen(true);
  };

  const handleNavigate = (sectionId: string) => {
    setActiveSection(sectionId);
    if (sectionId === 'hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (sectionId === 'tiket') {
      handleOpenTicket();
      return;
    }
    const elem = document.getElementById(sectionId);
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLoginSuccess = () => {
    setIsAdmin(true);
    setAdminLoginOpen(false);
    setAdminDashboardOpen(true);
  };

  const handleLogout = () => {
    setIsAdmin(false);
    setAdminDashboardOpen(false);
  };

  const handleResetDefaultData = () => {
    setMatches(MPL_MATCHES);
    setTeams(MPL_TEAMS);
    setNews(NEWS_ARTICLES);
    setTicketOrders(INITIAL_TICKET_ORDERS);
    localStorage.removeItem('mpl_s18_matches');
    localStorage.removeItem('mpl_s18_teams');
    localStorage.removeItem('mpl_s18_news');
    localStorage.removeItem('mpl_s18_ticket_orders');
  };

  const handleNewTicketBooked = (order: TicketOrder) => {
    setTicketOrders((prev) => [order, ...prev]);
  };

  const handleNotificationLogged = (
    entry: Omit<NotificationHistoryEntry, 'id' | 'createdAt'>
  ) => {
    const newEntry: NotificationHistoryEntry = {
      ...entry,
      id: `notification-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString()
    };
    setNotificationHistory((previous) => [newEntry, ...previous].slice(0, 500));
  };

  const handleClearNotifications = () => {
    setNotificationHistory([]);
    try {
      localStorage.removeItem('mpl_s18_notification_history');
    } catch {}
  };

  const handleDeleteNotification = (id: string) => {
    setNotificationHistory((previous) => previous.filter((item) => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#0b0e14] text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-black relative">
      
      {/* Admin Floating Control Toolbar (Active when logged in as Admin) */}
      {isAdmin && (
        <aside aria-label="Panel Operator Turnamen S18" className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 z-40 bg-gradient-to-r from-[#1b1424] via-[#1c1810] to-[#121927] border-2 border-amber-500/80 rounded-2xl p-3 sm:px-5 sm:py-3.5 shadow-2xl flex items-center justify-between gap-4 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500 text-black font-black text-xs flex items-center justify-center shadow">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-extrabold text-sm text-white">Mode Operator Aktif</span>
                <span className="bg-red-500 text-white font-mono text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">Live S18</span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">Kontrol skor langsung, kuota tiket, dan klasemen S18</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setAdminDashboardOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase tracking-wide flex items-center gap-1.5 transition-colors cursor-pointer shadow-md"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Buka Dashboard</span>
            </button>

            <button
              onClick={handleLogout}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
              title="Keluar dari Akun Operator"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </aside>
      )}

      {/* 1. Official Top Navigation Bar */}
      <Navbar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onOpenTicketModal={handleOpenTicket}
        hasLiveMatch={Boolean(liveMatch)}
        isAdmin={isAdmin}
        onOpenAdminLogin={() => setAdminLoginOpen(true)}
        onOpenAdminDashboard={() => setAdminDashboardOpen(true)}
        onOpenUserNotification={() => setUserNotificationOpen(true)}
      />

      {/* 2. Top Interactive Match Ticker */}
      <MatchTicker
        matches={matches}
        teams={teamsRecord}
        onSelectMatch={(match) => setSelectedMatch(match)}
        onOpenTicket={(matchId) => handleOpenTicket(matchId)}
      />

      <main className="flex-1">
        {/* 3. Hero Section with Trophy Showcase and Live Match Spotlight */}
        <HeroBanner
          onOpenMatchDetail={(match) => setSelectedMatch(match)}
          liveMatch={liveMatch}
          teams={teamsRecord}
          heroBannerImage={heroBannerImage}
        />

        {/* 4. Standings Table & Playoff Double Elimination Bracket */}
        <StandingsTable
          teams={teams}
          onSelectTeam={(team) => setSelectedTeam(team)}
          standingsImage={standingsImage}
        />

        {/* 5. Schedule & Match Center */}
        <ScheduleCenter
          matches={matches}
          teams={teamsRecord}
          onSelectMatch={(match) => setSelectedMatch(match)}
          onOpenTicket={(matchId) => handleOpenTicket(matchId)}
          onNotificationLogged={handleNotificationLogged}
        />

        {/* 5.5 Aturan & Ketentuan Tiket Arena S18 */}
        <TicketRulesSection onOpenTicket={() => handleOpenTicket()} />

        {/* 6. Teams & Player Roster Grid with Detail Modal */}
        <TeamsRoster
          teams={teams}
          selectedTeam={selectedTeam}
          onSelectTeam={(team) => setSelectedTeam(team)}
        />

        {/* 7. Statistics & MLBB Meta Tier List */}
        <StatsAndMeta teams={teams} />

        {/* 8. Fan Zone: Match Predictor and Community Polls */}
        <FanZone />

        {/* 9. News & Tournament Articles */}
        <NewsSection />
      </main>

      {/* 10. Official Tournament Footer */}
      <Footer
        onNavigate={handleNavigate}
        onOpenTicket={() => handleOpenTicket()}
        onOpenAdminLogin={() => setAdminLoginOpen(true)}
        onOpenUserNotification={() => setUserNotificationOpen(true)}
      />

      {/* Interactive Modal: MPL Arena Ticket Booking & Seat Selection */}
      <TicketBookingModal
        isOpen={ticketModalOpen}
        onClose={() => setTicketModalOpen(false)}
        matches={matches}
        teams={teamsRecord}
        initialMatchId={ticketMatchId}
        onTicketBooked={handleNewTicketBooked}
        onNotificationLogged={handleNotificationLogged}
      />

      {/* Interactive Modal: Match Details, Draft Pick/Ban, & MVP */}
      <MatchDetailModal
        match={selectedMatch}
        teams={teamsRecord}
        onClose={() => setSelectedMatch(null)}
      />

      {/* Interactive Modal: Admin Login */}
      <AdminLoginModal
        isOpen={adminLoginOpen}
        onClose={() => setAdminLoginOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Interactive Modal / Full Dashboard: Admin Operator Dashboard */}
      <AdminDashboard
        isOpen={adminDashboardOpen}
        onClose={() => setAdminDashboardOpen(false)}
        matches={matches}
        onUpdateMatches={setMatches}
        teams={teams}
        onUpdateTeams={setTeams}
        news={news}
        onUpdateNews={setNews}
        ticketOrders={ticketOrders}
        onUpdateTicketOrders={setTicketOrders}
        notificationHistory={notificationHistory}
        onNotificationLogged={handleNotificationLogged}
        onClearNotificationHistory={handleClearNotifications}
        onDeleteNotificationHistory={handleDeleteNotification}
        onLogout={handleLogout}
        onResetDefaultData={handleResetDefaultData}
      />

      {/* Floating Button Notifikasi Pengguna (WhatsApp & Telegram) */}
      <button
        type="button"
        onClick={() => setUserNotificationOpen(true)}
        aria-label="Kirim Notifikasi via WhatsApp atau Telegram"
        className="fixed bottom-5 left-5 z-40 px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-600 hover:from-emerald-500 hover:to-sky-500 text-white font-extrabold text-xs uppercase tracking-wider flex items-center gap-2.5 shadow-2xl shadow-emerald-950 border border-emerald-400/50 cursor-pointer hover:scale-105 active:scale-95 transition-all group backdrop-blur-md"
      >
        <div className="relative flex items-center justify-center">
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
        </div>
        <MessageCircle className="w-4 h-4 text-white fill-white/20 group-hover:rotate-12 transition-transform" />
        <span className="hidden sm:inline">Kirim Notifikasi (WA / Telegram)</span>
        <span className="sm:hidden">Notifikasi</span>
      </button>

      {/* Floating Button QR Code WhatsApp */}
      <button
        type="button"
        onClick={() => setWhatsAppQRCodeOpen(true)}
        aria-label="Buka QR Code WhatsApp"
        className="fixed bottom-5 right-5 z-40 px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-2xl shadow-emerald-950 cursor-pointer hover:scale-105 active:scale-95 transition-all backdrop-blur-md"
      >
        <QrCode className="w-4 h-4 text-white" />
        <span className="hidden sm:inline">QR WhatsApp</span>
        <span className="sm:hidden">QR</span>
      </button>

      {/* Interactive Modal: User Notification Portal (WhatsApp & Telegram) */}
      <UserNotificationModal
        isOpen={userNotificationOpen}
        onClose={() => setUserNotificationOpen(false)}
        notificationHistory={notificationHistory}
        onNotificationLogged={handleNotificationLogged}
        onDeleteNotificationHistory={handleDeleteNotification}
      />

      {/* Interactive Modal: QR Code WhatsApp */}
      <WhatsAppQRCode
        isOpen={whatsappQRCodeOpen}
        onClose={() => setWhatsAppQRCodeOpen(false)}
      />
    </div>
  );
}
