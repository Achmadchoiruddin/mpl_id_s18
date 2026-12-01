import React, { useState } from 'react';
import { Match, Team } from '../data/mplData';
import { Calendar, Clock, Radio, Eye, MessageCircle, Bell } from 'lucide-react';
import { TeamLogoAsset } from './TeamLogo';
import { MatchWhatsAppModal } from './MatchWhatsAppModal';
import { NotificationHistoryEntry } from '../data/adminTypes';

interface ScheduleCenterProps {
  matches: Match[];
  teams: Record<string, Team>;
  onSelectMatch: (match: Match) => void;
  onOpenTicket: (matchId: string) => void;
  onNotificationLogged?: (entry: Omit<NotificationHistoryEntry, 'id' | 'createdAt'>) => void;
}

export const ScheduleCenter: React.FC<ScheduleCenterProps> = ({
  matches,
  teams,
  onSelectMatch,
  onOpenTicket,
  onNotificationLogged
}) => {
  const [selectedWeek, setSelectedWeek] = useState<number | 'ALL'>('ALL');
  const [selectedTeam, setSelectedTeam] = useState<string>('ALL');
  const [selectedMatchForWaNotif, setSelectedMatchForWaNotif] = useState<Match | null>(null);

  const filteredMatches = matches.filter((m) => {
    const matchWeek = selectedWeek === 'ALL' || m.week === selectedWeek;
    const matchTeam = selectedTeam === 'ALL' || m.teamAId === selectedTeam || m.teamBId === selectedTeam;
    return matchWeek && matchTeam;
  });

  return (
    <section id="jadwal" className="py-16 bg-[#0b0e14] border-b border-slate-800 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400 mb-1">
              <Calendar className="w-4 h-4" />
              <span>Match Center · Season 18</span>
            </div>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white tracking-tight">
              Jadwal & Hasil MPL ID Season 18
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Jadwal dan hasil resmi pertandingan Regular Season dan Playoffs MPL Indonesia Season 18 di MPL Arena XO Hall.
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Week Filter */}
            <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-1 text-xs font-semibold">
              <button
                onClick={() => setSelectedWeek('ALL')}
                className={`px-3 py-1.5 rounded cursor-pointer transition-colors ${
                  selectedWeek === 'ALL' ? 'bg-amber-500 text-black' : 'text-slate-400 hover:text-white'
                }`}
              >
                Semua Week
              </button>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((week) => (
                <button
                  key={week}
                  onClick={() => setSelectedWeek(week)}
                  className={`px-3 py-1.5 rounded cursor-pointer transition-colors ${
                    selectedWeek === week ? 'bg-amber-500 text-black' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Week {week}
                </button>
              ))}
            </div>

            {/* Team Filter Dropdown */}
            <select
              value={selectedTeam}
              onChange={(e) => setSelectedTeam(e.target.value)}
              className="bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="ALL">Semua Tim</option>
              {Object.values(teams).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Match Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMatches.map((match) => {
            const teamA = teams[match.teamAId];
            const teamB = teams[match.teamBId];

            if (!teamA || !teamB) return null;

            const isLive = match.status === 'LIVE';
            const isFinished = match.status === 'FINISHED';

            return (
              <div
                key={match.id}
                className={`rounded-2xl border transition-all overflow-hidden flex flex-col justify-between ${
                  isLive
                    ? 'bg-gradient-to-b from-[#181119] to-[#0f1420] border-red-500/50 shadow-xl shadow-red-950/40 ring-1 ring-red-500/30'
                    : 'bg-[#101622] border-slate-800 hover:border-slate-700 hover:bg-[#121927]'
                }`}
              >
                {/* Header Badge */}
                <div className="p-4 pb-2 flex items-center justify-between border-b border-slate-800/60 text-xs">
                  <div className="flex items-center gap-2 text-slate-400">
                    <span className="font-semibold text-slate-300">Week {match.week} · Day {match.day}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1 text-[11px]">
                      <Clock className="w-3 h-3 text-amber-500" />
                      {match.date}, {match.time}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isLive ? (
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-red-900/60 border border-red-500/50 text-red-300 text-[10px] font-bold uppercase tracking-wider">
                        <Radio className="w-3 h-3 text-red-400 animate-pulse" />
                        LIVE GAME 3
                      </span>
                    ) : isFinished ? (
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 text-[10px] font-bold uppercase">
                        Selesai
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 text-[10px] font-bold uppercase">
                        Upcoming
                      </span>
                    )}
                  </div>
                </div>

                {/* Matchup Body */}
                <div className="p-5">
                  {match.matchTitle && (
                    <p className="text-center text-xs font-semibold text-amber-400/90 mb-3">
                      ⚔️ {match.matchTitle}
                    </p>
                  )}

                  <div className="grid grid-cols-5 items-center gap-2">
                    {/* Team A */}
                    <div className="col-span-2 text-center">
                      <div className="w-14 h-14 mx-auto rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-2xl mb-1 shadow-inner">
                        <TeamLogoAsset logo={teamA.logo} alt={`Logo ${teamA.name}`} className="w-full h-full" />
                      </div>
                      <p className="font-display font-bold text-sm text-white truncate">{teamA.shortName}</p>
                      <p className="text-[11px] text-slate-400">Rank #{teamA.standing.rank}</p>
                    </div>

                    {/* Middle Score / VS */}
                    <div className="col-span-1 text-center">
                      {isFinished || isLive ? (
                        <div>
                          <div className="font-mono-nums font-black text-2xl text-white tracking-wider">
                            <span className={match.scoreA > match.scoreB ? 'text-amber-400' : 'text-slate-300'}>
                              {match.scoreA}
                            </span>
                            <span className="text-slate-500 mx-1">:</span>
                            <span className={match.scoreB > match.scoreA ? 'text-amber-400' : 'text-slate-300'}>
                              {match.scoreB}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 uppercase font-semibold">BO3</span>
                        </div>
                      ) : (
                        <div>
                          <span className="font-display font-black text-lg text-slate-500">VS</span>
                          <p className="text-[10px] text-slate-500 font-semibold uppercase">BO3 Series</p>
                        </div>
                      )}
                    </div>

                    {/* Team B */}
                    <div className="col-span-2 text-center">
                      <div className="w-14 h-14 mx-auto rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-2xl mb-1 shadow-inner">
                        <TeamLogoAsset logo={teamB.logo} alt={`Logo ${teamB.name}`} className="w-full h-full" />
                      </div>
                      <p className="font-display font-bold text-sm text-white truncate">{teamB.shortName}</p>
                      <p className="text-[11px] text-slate-400">Rank #{teamB.standing.rank}</p>
                    </div>
                  </div>
                </div>

                {/* Footer Controls */}
                {(isFinished || isLive) && (
                <div className="p-4 bg-slate-900/50 border-t border-slate-800/80 flex items-center gap-2">
                    <button
                      onClick={() => onSelectMatch(match)}
                      className="flex-1 py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-amber-400" />
                      <span>{isLive ? 'Tonton & Draft' : 'Statistik & MVP'}</span>
                    </button>
                </div>
                )}
              </div>
            );
          })}
        </div>

        {filteredMatches.length === 0 && (
          <div className="text-center py-12 text-slate-400 text-sm">
            Tidak ada pertandingan yang cocok dengan filter yang dipilih.
          </div>
        )}

      </div>

      {/* Modal Notifikasi WhatsApp (wa.js) matching Whiteboard */}
      <MatchWhatsAppModal
        isOpen={selectedMatchForWaNotif !== null}
        match={selectedMatchForWaNotif}
        teams={teams}
        onClose={() => setSelectedMatchForWaNotif(null)}
        onNotificationLogged={onNotificationLogged}
      />
    </section>
  );
};
