import React, { useState } from 'react';
import { Ticket, Radio, Menu, X, ChevronRight, Trophy, Flame, Lock, ShieldCheck, Settings, MessageSquare, MessageCircle } from 'lucide-react';

interface NavbarProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  onOpenTicketModal: (matchId?: string) => void;
  hasLiveMatch?: boolean;
  isAdmin?: boolean;
  onOpenAdminLogin?: () => void;
  onOpenAdminDashboard?: () => void;
  onOpenUserNotification?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  onNavigate,
  onOpenTicketModal,
  hasLiveMatch = true,
  isAdmin = false,
  onOpenAdminLogin,
  onOpenAdminDashboard,
  onOpenUserNotification
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'jadwal', label: 'Jadwal S18' },
    { id: 'klasemen', label: 'Klasemen S18' },
    { id: 'tim', label: 'Tim S18' },
    { id: 'statistik', label: 'Statistik S18' },
    { id: 'tiket', label: 'Tiket Arena S18' },
    { id: 'berita', label: 'Berita S18' }
  ];

  const handleNavClick = (id: string) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* Official S18 Top Announcement Strip */}
      <div className="bg-gradient-to-r from-[#1a0808] via-[#241505] to-[#1a0808] border-b border-amber-500/40 py-1.5 px-4 text-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-[11px]">
          <div className="flex items-center gap-2">
            <span className="bg-amber-400 text-black font-black text-[9px] px-1.5 py-0.5 rounded uppercase tracking-wider shadow-sm">
              S18 TOURNAMENT
            </span>
            <span className="text-amber-200/90 font-medium hidden sm:inline">
              Turnamen Resmi Mobile Legends: Bang Bang Professional League — <strong>MPL ID Season 18</strong>
            </span>
            <span className="text-amber-300 font-bold sm:hidden">
              MPL ID S18
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Admin entry point in top announcement strip */}
            {isAdmin ? (
              <button
                onClick={onOpenAdminDashboard}
                className="bg-amber-500 text-black px-2 py-0.5 rounded text-[10px] font-black uppercase flex items-center gap-1 cursor-pointer hover:bg-amber-400 transition-colors shadow-sm"
              >
                <Settings className="w-3 h-3" />
                <span>Panel Operator S18</span>
              </button>
            ) : (
              <button
                onClick={onOpenAdminLogin}
                className="text-slate-400 hover:text-amber-400 transition-colors cursor-pointer flex items-center gap-1 font-semibold"
                title="Masuk ke Panel Operator Turnamen"
              >
                <Lock className="w-3 h-3 text-amber-500" />
                <span>Login Admin</span>
              </button>
            )}

            <button
              onClick={() => onOpenTicketModal()}
              className="text-amber-400 hover:text-white font-bold underline underline-offset-2 cursor-pointer flex items-center gap-1"
            >
              <span>Tiket S18</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Sticky Navbar */}
      <header className="sticky top-0 z-50 bg-[#0b0e14]/95 backdrop-blur-md border-b border-slate-800/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top Bar 3-zone contract: Brand (1 line) - Nav Links (single line) - Primary Action */}
          <div className="flex items-center justify-between gap-8 h-18">
            
            {/* Zone 1: Brand wordmark with S18 Crest */}
            <button
              onClick={() => handleNavClick('hero')}
              className="flex items-center gap-3 text-left group cursor-pointer shrink-0"
            >
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-red-600 flex items-center justify-center font-display font-black text-black text-xl shadow-lg shadow-amber-500/30 group-hover:scale-105 transition-transform">
                  M
                </div>
                <span className="absolute -bottom-1 -right-1.5 bg-black border border-amber-400 text-[10px] font-black font-mono-nums text-amber-400 px-1 rounded shadow">
                  S18
                </span>
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="font-display font-black text-xl tracking-tight text-white group-hover:text-amber-400 transition-colors whitespace-nowrap">
                    MPL INDONESIA
                  </span>
                  <span className="bg-gradient-to-r from-amber-500 to-red-600 text-black text-[11px] font-black uppercase px-2 py-0.5 rounded shadow-sm tracking-wider">
                    SEASON 18
                  </span>
                </div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-amber-400/80 -mt-0.5">
                  Official MLBB League · Season 18
                </span>
              </div>
            </button>

            {/* Zone 2: 4-5 concise single-line nav links */}
            <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-300">
              {navLinks.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <button
                    key={link.id}
                    onClick={() => handleNavClick(link.id)}
                    className={`relative py-1 cursor-pointer transition-colors whitespace-nowrap shrink-0 hover:text-white ${
                      isActive ? 'text-amber-400 font-bold' : 'text-slate-300'
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 w-full h-0.5 bg-amber-400 rounded-full" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: 1 primary action */}
            <div className="hidden sm:flex items-center gap-3 shrink-0">
              {/* User Notification Portal Button */}
              {onOpenUserNotification && (
                <button
                  onClick={onOpenUserNotification}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/50 text-emerald-300 text-xs font-bold transition-all cursor-pointer shadow-sm shadow-emerald-950/50 whitespace-nowrap"
                  title="Kirim Notifikasi via WhatsApp atau Telegram"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Notifikasi Pengguna</span>
                </button>
              )}

              {isAdmin ? (
                <button
                  onClick={onOpenAdminDashboard}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/50 text-amber-300 text-xs font-bold hover:bg-amber-500/25 transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                  <span>Dashboard Admin</span>
                </button>
              ) : (
                <button
                  onClick={onOpenAdminLogin}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition-colors cursor-pointer border border-slate-700"
                  title="Panel Operator Turnamen"
                >
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Admin</span>
                </button>
              )}

              {hasLiveMatch && (
                <a
                  href="#jadwal"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick('jadwal');
                  }}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-950/70 border border-red-600/60 text-red-300 text-xs font-bold hover:bg-red-900/70 transition-colors whitespace-nowrap shadow-sm shadow-red-950/50"
                >
                  <Radio className="w-3.5 h-3.5 text-red-500 animate-pulse" />
                  <span>Live S18</span>
                </a>
              )}

              <button
                onClick={() => onOpenTicketModal()}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-xs uppercase tracking-wider shadow-md shadow-amber-500/25 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
              >
                <Ticket className="w-4 h-4" />
                <span>Beli Tiket S18</span>
              </button>
            </div>

            {/* Mobile hamburger button */}
            <div className="flex lg:hidden items-center gap-2">
              {onOpenUserNotification && (
                <button
                  onClick={onOpenUserNotification}
                  className="p-2 rounded-lg bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-900/80 transition-colors"
                  title="Kirim Notifikasi via WhatsApp atau Telegram"
                >
                  <MessageCircle className="w-4 h-4 fill-emerald-400/20" />
                </button>
              )}

              {isAdmin ? (
                <button
                  onClick={onOpenAdminDashboard}
                  className="p-2 rounded-lg bg-amber-500 text-black font-bold text-xs"
                  title="Buka Dashboard Admin"
                >
                  <Settings className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={onOpenAdminLogin}
                  className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white text-xs"
                  title="Login Admin"
                >
                  <Lock className="w-4 h-4 text-amber-400" />
                </button>
              )}

              <button
                onClick={() => onOpenTicketModal()}
                className="sm:hidden px-2.5 py-1.5 rounded-lg bg-amber-500 text-black font-bold text-xs flex items-center gap-1"
                title="Beli Tiket S18"
              >
                <Ticket className="w-3.5 h-3.5" />
                <span>S18</span>
              </button>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#0d121c] border-b border-slate-800 px-4 pt-2 pb-6 space-y-1">
            <div className="flex items-center justify-between px-3 py-2 text-xs font-bold text-amber-400 uppercase tracking-wider border-b border-slate-800 mb-2">
              <span>MPL Indonesia S18 Portal</span>
              <span className="bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded text-[10px]">Season 18</span>
            </div>
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-between ${
                  activeSection === link.id
                    ? 'bg-amber-500/10 text-amber-400 font-bold'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <span>{link.label}</span>
                <ChevronRight className="w-4 h-4 text-slate-500" />
              </button>
            ))}
            <div className="pt-3 border-t border-slate-800 flex flex-col gap-2">
              {/* User Notification Portal Button */}
              {onOpenUserNotification && (
                <button
                  onClick={onOpenUserNotification}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/50 text-emerald-300 text-xs font-bold transition-all cursor-pointer shadow-sm shadow-emerald-950/50 whitespace-nowrap"
                  title="Kirim Notifikasi via WhatsApp atau Telegram"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Notifikasi Pengguna</span>
                </button>
              )}

              {isAdmin ? (
                <button
                  onClick={() => {
                    onOpenAdminDashboard && onOpenAdminDashboard();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-amber-500/20 border border-amber-500 text-amber-400 font-bold text-xs"
                >
                  <Settings className="w-4 h-4" />
                  <span>Buka Dashboard Operator S18</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    onOpenAdminLogin && onOpenAdminLogin();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-slate-800 text-slate-300 font-bold text-xs"
                >
                  <Lock className="w-4 h-4 text-amber-400" />
                  <span>Login Operator Turnamen</span>
                </button>
              )}
              <button
                onClick={() => {
                  onOpenTicketModal();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-amber-500 text-black font-bold text-sm"
              >
                <Ticket className="w-4 h-4" />
                <span>Beli Tiket MPL Arena Season 18</span>
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
