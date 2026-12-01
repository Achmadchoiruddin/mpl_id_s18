import React from 'react';
import { MapPin, Youtube, ExternalLink, ShieldCheck, Lock, MessageCircle } from 'lucide-react';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
  onOpenTicket: () => void;
  onOpenAdminLogin?: () => void;
  onOpenUserNotification?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onOpenTicket,
  onOpenAdminLogin,
  onOpenUserNotification
}) => {
  return (
    <footer className="bg-[#070a0f] border-t border-slate-800 text-slate-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          
          {/* Brand info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-red-600 flex items-center justify-center font-display font-black text-white text-base">
                M
              </div>
              <span className="font-display font-black text-lg text-white">
                MPL INDONESIA S18
              </span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Mobile Legends: Bang Bang Professional League Indonesia Season 18 adalah liga esports kasta tertinggi di Indonesia yang diselenggarakan oleh Moonton.
            </p>
            <div className="flex items-center gap-2 text-slate-300 font-semibold pt-1">
              <ShieldCheck className="w-4 h-4 text-amber-500" />
              <span>Official Season 18 Portal</span>
            </div>
          </div>

          {/* Nav Mirror */}
          <div>
            <h4 className="font-display font-bold text-sm text-white mb-3 uppercase tracking-wider">
              Navigasi Cepat
            </h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => onNavigate('jadwal')}
                  className="hover:text-amber-400 transition-colors cursor-pointer"
                >
                  Jadwal Pertandingan S18
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('klasemen')}
                  className="hover:text-amber-400 transition-colors cursor-pointer"
                >
                  Klasemen & Bagan Playoff S18
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('tim')}
                  className="hover:text-amber-400 transition-colors cursor-pointer"
                >
                  Profil & Roster 9 Tim S18
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('statistik')}
                  className="hover:text-amber-400 transition-colors cursor-pointer"
                >
                  MVP Leaderboard & Hero Meta S18
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenTicket}
                  className="hover:text-amber-400 transition-colors cursor-pointer text-amber-400 font-semibold"
                >
                  Beli Tiket MPL Arena S18
                </button>
              </li>
              {onOpenUserNotification && (
                <li>
                  <button
                    onClick={onOpenUserNotification}
                    className="hover:text-emerald-300 transition-colors cursor-pointer text-emerald-400 font-semibold flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Kirim Notifikasi WA / Telegram</span>
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Venue Location */}
          <div>
            <h4 className="font-display font-bold text-sm text-white mb-3 uppercase tracking-wider">
              Venue MPL Arena
            </h4>
            <div className="space-y-2 text-slate-400">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>
                  <strong>XO Hall Tanjung Duren</strong><br />
                  Jl. Tanjung Duren Barat III No. 1, RT.9/RW.5, Tanjung Duren Utara, Grogol Petamburan, Jakarta Barat 11470
                </span>
              </p>
              <p className="text-[11px] text-slate-500 pt-1">
                Akses mudah via TransJakarta Koridor 9 (Halte S. Parman Podomoro City) & Stasiun Grogol.
              </p>
            </div>
          </div>

          {/* Broadcast Channels & Operator Login */}
          <div>
            <h4 className="font-display font-bold text-sm text-white mb-3 uppercase tracking-wider">
              Kanal Siaran Resmi
            </h4>
            <ul className="space-y-2 text-slate-300">
              <li>
                <a
                  href="https://www.youtube.com/@MPLIndonesia"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-amber-400 transition-colors"
                >
                  <Youtube className="w-4 h-4 text-red-500" />
                  <span>YouTube: MPL Indonesia</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.tiktok.com/@mpl.id.official"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-amber-400 transition-colors"
                >
                  <span className="text-sm">🎵</span>
                  <span>TikTok: @mpl.id.official</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.vidio.com/@mpl.id.official"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-amber-400 transition-colors"
                >
                  <span className="text-sm">📺</span>
                  <span>Vidio: MPL Indonesia</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>

              {onOpenAdminLogin && (
                <li className="pt-2 border-t border-slate-800">
                  <button
                    onClick={onOpenAdminLogin}
                    className="flex items-center gap-1.5 text-xs text-amber-400/80 hover:text-amber-300 font-semibold cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Portal Operator / Admin Login</span>
                  </button>
                </li>
              )}
            </ul>
          </div>

        </div>

        <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>© 2026 Moonton & MPL Indonesia. Mobile Legends: Bang Bang adalah merek dagang terdaftar Shanghai Moonton Technology Co., Ltd.</p>
          <div className="flex items-center gap-4">
            <span className="hover:text-slate-400 cursor-pointer">Kebijakan Privasi</span>
            <span>·</span>
            <span className="hover:text-slate-400 cursor-pointer">Ketentuan Layanan</span>
            <span>·</span>
            <span className="hover:text-slate-400 cursor-pointer">Pedoman Komunitas</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
