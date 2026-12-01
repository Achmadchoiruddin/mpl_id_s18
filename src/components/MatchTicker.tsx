import React, { useState } from 'react';
import { Match, Team } from '../data/mplData';
import { ChevronLeft, ChevronRight, Radio, Ticket, Eye } from 'lucide-react';
import { TeamLogoAsset } from './TeamLogo';

interface MatchTickerProps {
  matches: Match[];
  teams: Record<string, Team>;
  onSelectMatch: (match: Match) => void;
  onOpenTicket: (matchId: string) => void;
}

export const MatchTicker: React.FC<MatchTickerProps> = ({
  matches,
  teams,
  onSelectMatch,
  onOpenTicket
}) => {
  const [selectedFilter, setSelectedFilter] = useState<string>('ALL');
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);

  const filteredMatches = matches.filter((m) => {
    if (selectedFilter === 'ALL') return true;
    if (selectedFilter.startsWith('W')) {
      const week = Number(selectedFilter.slice(1));
      return m.week === week;
    }
    return true;
  });

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const offset = direction === 'left' ? -320 : 320;
      scrollContainerRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-[#0e131d] border-b border-slate-800/80 py-3 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 mb-2">
          
          {/* Week Filter Controls with Season 18 Tag */}
          <div className="flex items-center gap-2.5">
            <span className="bg-amber-500/10 border border-amber-500/30 text-amber-400 font-black text-[10px] px-2 py-0.5 rounded tracking-wider uppercase font-mono-nums">
              MPL ID S18
            </span>
            <span className="text-xs uppercase font-bold tracking-wider text-slate-400">
              Jadwal Match:
            </span>
            <select
              value={selectedFilter}
              onChange={(e) => setSelectedFilter(e.target.value as any)}
              className="bg-slate-900/80 border border-slate-800 text-slate-200 text-xs rounded-md px-2 py-1 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="ALL">Semua</option>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((week) => (
                <option key={week} value={`W${week}`}>
                  Week {week}
                </option>
              ))}
            </select>
          </div>

          {/* Left/Right scroll buttons */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => scroll('left')}
              className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scroll('right')}
              className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Horizontal Carousel */}
        <div
          ref={scrollContainerRef}
          className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none scroll-smooth"
        >
          {filteredMatches.map((match) => {
            const teamA = teams[match.teamAId];
            const teamB = teams[match.teamBId];

            if (!teamA || !teamB) return null;

            const isLive = match.status === 'LIVE';
            const isFinished = match.status === 'FINISHED';

            return (
              <div
                key={match.id}
                className={`shrink-0 w-72 rounded-xl p-3 border transition-all ${
                  isLive
                    ? 'bg-red-950/20 border-red-500/60 shadow-lg shadow-red-950/50 ring-1 ring-red-500/30'
                    : 'bg-[#131a27] border-slate-800 hover:border-slate-700 hover:bg-[#162030]'
                }`}
              >
                {/* Header status */}
                <div className="flex items-center justify-between text-[11px] mb-2 font-medium">
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <span>S18 Week {match.week} · Day {match.day}</span>
                  </div>
                  {isLive ? (
                    <span className="flex items-center gap-1 font-bold text-red-400 uppercase tracking-wider text-[10px] bg-red-900/40 px-2 py-0.5 rounded">
                      <Radio className="w-3 h-3 text-red-500 animate-pulse" />
                      LIVE GAME 3
                    </span>
                  ) : isFinished ? (
                    <span className="text-slate-400 font-semibold text-[10px] uppercase">
                      Selesai
                    </span>
                  ) : (
                    <span className="text-amber-400 font-semibold text-[10px]">
                      {match.date} {match.time}
                    </span>
                  )}
                </div>

                {/* Team Matchup */}
                <div className="grid grid-cols-5 items-center gap-2 my-2">
                  {/* Team A */}
                  <div className="col-span-2 flex items-center gap-2">
                    <span className="w-7 h-7 shrink-0 inline-flex items-center justify-center text-xl" title={teamA.name}>
                      <TeamLogoAsset logo={teamA.logo} alt={`Logo ${teamA.name}`} className="w-full h-full" />
                    </span>
                    <div className="truncate">
                      <p className="text-xs font-bold text-white truncate">{teamA.shortName}</p>
                      <p className="text-[10px] text-slate-400 truncate">Rank #{teamA.standing.rank}</p>
                    </div>
                  </div>

                  {/* Score or VS */}
                  <div className="col-span-1 text-center">
                    {isFinished || isLive ? (
                      <span className="font-mono-nums font-black text-base tracking-wider text-white">
                        <span className={match.scoreA > match.scoreB ? 'text-amber-400' : 'text-slate-300'}>
                          {match.scoreA}
                        </span>
                        <span className="text-slate-500 mx-1">-</span>
                        <span className={match.scoreB > match.scoreA ? 'text-amber-400' : 'text-slate-300'}>
                          {match.scoreB}
                        </span>
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                        VS
                      </span>
                    )}
                  </div>

                  {/* Team B */}
                  <div className="col-span-2 flex items-center justify-end gap-2 text-right">
                    <div className="truncate">
                      <p className="text-xs font-bold text-white truncate">{teamB.shortName}</p>
                      <p className="text-[10px] text-slate-400 truncate">Rank #{teamB.standing.rank}</p>
                    </div>
                    <span className="w-7 h-7 shrink-0 inline-flex items-center justify-center text-xl" title={teamB.name}>
                      <TeamLogoAsset logo={teamB.logo} alt={`Logo ${teamB.name}`} className="w-full h-full" />
                    </span>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  {isFinished || isLive ? (
                    <button
                      onClick={() => onSelectMatch(match)}
                      className="w-full flex items-center justify-center gap-1.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium cursor-pointer transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5 text-amber-400" />
                      <span>{isLive ? 'Tonton & Statistik Live S18' : 'Detail Match & MVP'}</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => onOpenTicket(match.id)}
                      disabled={match.ticketStatus === 'SOLD_OUT'}
                      className={`w-full flex items-center justify-center gap-1.5 py-1 rounded text-xs font-bold cursor-pointer transition-colors ${
                        match.ticketStatus === 'SOLD_OUT'
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}
                    >
                      <Ticket className="w-3.5 h-3.5" />
                      <span>{match.ticketStatus === 'SOLD_OUT' ? 'Tiket Sold Out' : 'Beli Tiket S18 Arena'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
