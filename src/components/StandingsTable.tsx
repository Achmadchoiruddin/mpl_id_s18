import React, { useEffect, useState } from 'react';
import { Team } from '../data/mplData';
import { Search, Info, ShieldCheck, Flame } from 'lucide-react';
import { TeamLogoAsset } from './TeamLogo';
import { getLocalStoredTeamLogos, loadStoredTeamLogos } from '../data/teamLogoStorage';

const PLAYOFF_MATCHES_STORAGE_KEY = 'mpl_s18_admin_playoff_matches';
const PLAYOFF_LOGO_STORAGE_PREFIX = 'playoff-slot:';
const PLAYOFF_UPDATED_EVENT = 'mpl-playoff-updated';

interface PublicPlayoffMatch {
  number: number;
  topTeam: string;
  topTeamName?: string;
  topScore: number;
  bottomTeam: string;
  bottomTeamName?: string;
  bottomScore: number;
}

const DEFAULT_PUBLIC_PLAYOFF_MATCHES: PublicPlayoffMatch[] = [
  { number: 1, topTeam: 'AE', topScore: 3, bottomTeam: 'ONIC', bottomScore: 1 },
  { number: 2, topTeam: 'BTR', topScore: 3, bottomTeam: 'EVOS', bottomScore: 2 },
  { number: 3, topTeam: 'NAVI', topScore: 3, bottomTeam: 'AE', bottomScore: 1 },
  { number: 4, topTeam: 'TLID', topScore: 3, bottomTeam: 'BTR', bottomScore: 1 },
  { number: 5, topTeam: 'AE', topScore: 2, bottomTeam: 'BTR', bottomScore: 3 },
  { number: 6, topTeam: 'TLID', topScore: 3, bottomTeam: 'BTR', bottomScore: 4 },
  { number: 7, topTeam: 'NAVI', topScore: 3, bottomTeam: 'TLID', bottomScore: 2 },
  { number: 8, topTeam: 'NAVI', topScore: 3, bottomTeam: 'BTR', bottomScore: 4 }
];

interface StandingsTableProps {
  teams: Team[];
  onSelectTeam: (team: Team) => void;
  standingsImage?: string;
}

export const StandingsTable: React.FC<StandingsTableProps> = ({
  teams,
  onSelectTeam,
  standingsImage
}) => {
  const [activeTab, setActiveTab] = useState<'REGULAR' | 'PLAYOFFS'>('REGULAR');
  const [searchQuery, setSearchQuery] = useState('');
  const [playoffMatches, setPlayoffMatches] = useState<PublicPlayoffMatch[]>(() => {
    try {
      const saved = localStorage.getItem(PLAYOFF_MATCHES_STORAGE_KEY);
      if (!saved) return DEFAULT_PUBLIC_PLAYOFF_MATCHES;
      const parsed = JSON.parse(saved) as PublicPlayoffMatch[];
      return DEFAULT_PUBLIC_PLAYOFF_MATCHES.map((defaultMatch) => {
        const savedMatch = parsed.find((match) => match.number === defaultMatch.number);
        return savedMatch ? { ...defaultMatch, ...savedMatch } : defaultMatch;
      });
    } catch (error) {
      console.warn('Failed to load public playoff matches:', error);
      return DEFAULT_PUBLIC_PLAYOFF_MATCHES;
    }
  });
  const [playoffLogos, setPlayoffLogos] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      Object.entries(getLocalStoredTeamLogos()).filter(([key]) => key.startsWith(PLAYOFF_LOGO_STORAGE_PREFIX))
    )
  );

  useEffect(() => {
    let active = true;
    const syncPublicPlayoffs = () => {
      try {
        const saved = localStorage.getItem(PLAYOFF_MATCHES_STORAGE_KEY);
        const parsed = saved ? JSON.parse(saved) as PublicPlayoffMatch[] : [];
        setPlayoffMatches(DEFAULT_PUBLIC_PLAYOFF_MATCHES.map((defaultMatch) => {
          const savedMatch = parsed.find((match) => match.number === defaultMatch.number);
          return savedMatch ? { ...defaultMatch, ...savedMatch } : defaultMatch;
        }));
      } catch (error) {
        console.warn('Failed to sync public playoff matches:', error);
      }

      setPlayoffLogos(Object.fromEntries(
        Object.entries(getLocalStoredTeamLogos()).filter(([key]) => key.startsWith(PLAYOFF_LOGO_STORAGE_PREFIX))
      ));
      void loadStoredTeamLogos()
        .then((logos) => {
          if (!active) return;
          setPlayoffLogos(Object.fromEntries(
            Object.entries(logos).filter(([key]) => key.startsWith(PLAYOFF_LOGO_STORAGE_PREFIX))
          ));
        })
        .catch((error: unknown) => {
          console.error('Failed to sync public playoff logos:', error);
        });
    };

    syncPublicPlayoffs();
    window.addEventListener(PLAYOFF_UPDATED_EVENT, syncPublicPlayoffs);
    window.addEventListener('storage', syncPublicPlayoffs);
    return () => {
      active = false;
      window.removeEventListener(PLAYOFF_UPDATED_EVENT, syncPublicPlayoffs);
      window.removeEventListener('storage', syncPublicPlayoffs);
    };
  }, []);

  // Sort by rank, then match points, then net game win
  const sortedTeams = [...teams].sort((a, b) => {
    if (a.standing.rank !== b.standing.rank) {
      return a.standing.rank - b.standing.rank;
    }
    if (b.standing.matchPoints !== a.standing.matchPoints) {
      return b.standing.matchPoints - a.standing.matchPoints;
    }
    return b.standing.netGameWin - a.standing.netGameWin;
  });

  const filteredTeams = sortedTeams.filter((t) =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.shortName.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const teamByShortName = (shortName: string) =>
    teams.find((team) => team.shortName.toUpperCase() === shortName.toUpperCase());
  const renderPublicPlayoffMatch = (match: PublicPlayoffMatch, label = 'BO5') => {
    const renderTeam = (position: 'top' | 'bottom') => {
      const shortName = position === 'top' ? match.topTeam : match.bottomTeam;
      const name = position === 'top' ? match.topTeamName || shortName : match.bottomTeamName || shortName;
      const score = position === 'top' ? match.topScore : match.bottomScore;
      const isWinner = score > (position === 'top' ? match.bottomScore : match.topScore);
      const team = teamByShortName(shortName);
      const logoKey = `${PLAYOFF_LOGO_STORAGE_PREFIX}match-${match.number}-${position}:${shortName.toLowerCase()}`;
      const logo = playoffLogos[logoKey] || team?.logo;
      return (
        <div className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm ${isWinner ? 'bg-slate-800 font-bold text-white' : 'bg-slate-950/70 text-slate-300'}`}>
          <TeamLogoAsset logo={logo} alt={`${name} logo`} className="h-7 w-7 shrink-0" />
          <span className="min-w-0 flex-1 truncate">{name}</span>
          <span className={`font-mono-nums text-base ${isWinner ? 'text-amber-300' : 'text-slate-400'}`}>{score}</span>
        </div>
      );
    };

    return (
      <article key={match.number} className={`space-y-2 rounded-xl border p-3 ${match.number === 8 ? 'border-amber-500/40 bg-gradient-to-br from-amber-950/30 via-slate-900 to-rose-950/30' : 'border-slate-800 bg-slate-900/80'}`}>
        <h5 className={`text-[10px] font-bold uppercase tracking-wider ${match.number === 8 ? 'text-amber-300' : 'text-slate-500'}`}>
          Match {match.number} · {match.number === 8 ? 'MPL ID S18 Championship · BO7' : label}
        </h5>
        {renderTeam('top')}
        {renderTeam('bottom')}
        {match.number === 8 && match.topScore !== match.bottomScore && (
          <div className="border-t border-slate-700 pt-2 text-center text-xs font-bold text-amber-300">
            {match.topScore > match.bottomScore ? match.topTeamName || match.topTeam : match.bottomTeamName || match.bottomTeam} · Juara MPL ID S18
          </div>
        )}
      </article>
    );
  };

  return (
    <section id="klasemen" className="py-16 bg-[#0c1017] border-b border-slate-800 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400 mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>Klasemen Resmi MPL Indonesia Season 18</span>
            </div>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white tracking-tight">
              Klasemen Regular Season
            </h2>
            <p className="text-sm text-slate-400 mt-1 max-w-xl">
              Klasemen resmi Regular Season MPL ID Season 18. Enam tim teratas melaju ke babak Playoffs untuk memperebutkan gelar juara dan tiket M-Series.
            </p>
          </div>

          {/* Standings Banner Image (uploaded via Admin Panel) */}
          {standingsImage && (
            <div className="w-full mb-8">
              <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950 shadow-lg">
                <img
                  src={standingsImage}
                  alt="Banner Klasemen MPL ID S18"
                  className="w-full h-auto max-h-[300px] object-cover object-center"
                  loading="lazy"
                />
              </div>
            </div>
          )}

          {/* Tab Selector & Search */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-1">
              <button
                onClick={() => setActiveTab('REGULAR')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  activeTab === 'REGULAR'
                    ? 'bg-amber-500 text-black shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Regular Season
              </button>
              <button
                onClick={() => setActiveTab('PLAYOFFS')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  activeTab === 'PLAYOFFS'
                    ? 'bg-amber-500 text-black shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Bagan Playoffs
              </button>
            </div>

            {activeTab === 'REGULAR' && (
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  placeholder="Cari tim..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors w-36 sm:w-44"
                />
              </div>
            )}
          </div>
        </div>

        {/* Tab 1: Regular Season Standings Table */}
        {activeTab === 'REGULAR' && (
          <div className="bg-[#101622] rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900/90 border-b border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-3.5 px-4 text-center w-14">Rank</th>
                    <th className="py-3.5 px-4">Tim Franchise</th>
                    <th className="py-3.5 px-3 text-center">Match Point</th>
                    <th className="py-3.5 px-3 text-center">Match W-L</th>
                    <th className="py-3.5 px-3 text-center">Net Game Win</th>
                    <th className="py-3.5 px-3 text-center">Game W-L</th>
                    <th className="py-3.5 px-3 text-center">Game Rate</th>
                    <th className="py-3.5 px-4 text-center">5 Laga Terakhir</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-sm">
                  {filteredTeams.map((team) => {
                    const rank = team.standing.rank;
                    const isUpperBracket = rank <= 2;
                    const isPlayoffs = rank >= 3 && rank <= 6;
                    const isEliminated = rank >= 7;

                    return (
                      <tr
                        key={team.id}
                        onClick={() => onSelectTeam(team)}
                        className={`hover:bg-slate-800/40 cursor-pointer transition-colors group ${
                          rank === 7
                            ? 'border-t-2 border-rose-500'
                            : isEliminated
                            ? 'bg-rose-950/10'
                            : ''
                        }`}
                      >
                        {/* Rank */}
                        <td className={`py-4 px-4 text-center ${isEliminated ? 'border-l-4 border-rose-500/80' : ''}`}>
                          <span
                            className={`inline-flex items-center justify-center w-7 h-7 rounded-lg font-mono-nums font-bold text-xs ${
                              isUpperBracket
                                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                                : isPlayoffs
                                ? 'bg-sky-500/10 text-sky-400 border border-sky-500/30'
                                : isEliminated
                                ? 'bg-rose-950/70 text-rose-300 border border-rose-500/50'
                                : 'bg-slate-800 text-slate-500'
                            }`}
                          >
                            {rank}
                          </span>
                        </td>

                        {/* Team Name & Logo */}
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <span className="w-10 h-10 shrink-0 inline-flex items-center justify-center text-2xl filter drop-shadow">
                              <TeamLogoAsset logo={team.logo} alt={`Logo ${team.name}`} className="w-full h-full" />
                            </span>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-display font-bold text-white group-hover:text-amber-400 transition-colors">
                                  {team.name}
                                </span>
                                {rank === 1 && (
                                  <span className="text-[10px] uppercase font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/30">
                                    Puncak
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-400 truncate max-w-xs">{team.tagline}</p>
                            </div>
                          </div>
                        </td>

                        {/* Match Point */}
                        <td className="py-4 px-3 text-center font-mono-nums font-bold text-white text-base">
                          {team.standing.matchPoints}
                        </td>

                        {/* Match W-L */}
                        <td className="py-4 px-3 text-center font-mono-nums text-slate-300">
                          <span className="text-emerald-400 font-semibold">{team.standing.matchW}</span>
                          <span className="text-slate-500 mx-1">-</span>
                          <span className="text-rose-400 font-semibold">{team.standing.matchL}</span>
                        </td>

                        {/* Net Game Win */}
                        <td className="py-4 px-3 text-center font-mono-nums font-semibold">
                          <span
                            className={
                              team.standing.netGameWin > 0
                                ? 'text-emerald-400'
                                : team.standing.netGameWin < 0
                                ? 'text-rose-400'
                                : 'text-slate-400'
                            }
                          >
                            {team.standing.netGameWin > 0 ? `+${team.standing.netGameWin}` : team.standing.netGameWin}
                          </span>
                        </td>

                        {/* Game W-L */}
                        <td className="py-4 px-3 text-center font-mono-nums text-slate-300">
                          {team.standing.gameW} - {team.standing.gameL}
                        </td>

                        {/* Game Rate */}
                        <td className="py-4 px-3 text-center font-mono-nums font-bold text-amber-400">
                          {team.standing.gameRate}
                        </td>

                        {/* Form */}
                        <td className="py-4 px-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            {team.standing.form.map((res, i) => (
                              <span
                                key={i}
                                className={`w-5 h-5 rounded text-[10px] font-bold flex items-center justify-center font-mono-nums ${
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
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Legend & Cut-off notes */}
            <div className="p-4 bg-slate-900/60 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-amber-500/30 border border-amber-500/80" />
                  <span>Upper Bracket Semifinals (Rank 1-2)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-sky-500/20 border border-sky-500/60" />
                  <span>Playoffs Play-in (Rank 3-6)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-slate-800 border border-slate-700" />
                  <span>Zona Eliminasi (Rank 7-9)</span>
                </div>
              </div>

              <div className="flex items-center gap-1 text-[11px] text-slate-500">
                <Info className="w-3.5 h-3.5" />
                <span>Klik baris tim untuk melihat daftar roster lengkap & strategi</span>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Playoffs Bracket Preview */}
        {activeTab === 'PLAYOFFS' && (
          <div className="bg-[#101622] rounded-2xl border border-slate-800 p-6 shadow-xl">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-amber-500" />
                <h3 className="font-display font-bold text-lg text-white">
                  Bagan Double Elimination Playoffs MPL ID S18
                </h3>
              </div>
              <span className="text-xs text-slate-400">
                Format BO5 & Grand Finals BO7
              </span>
            </div>

            {/* Bracket Visualization */}
            <div className="overflow-x-auto">
              <div className="grid min-w-[900px] grid-cols-4 gap-3">
                <section className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Round 1</h4>
                  {playoffMatches.filter((match) => match.number <= 2).map((match) => renderPublicPlayoffMatch(match))}
                </section>
                <section className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400">Upper Bracket</h4>
                  {playoffMatches.filter((match) => match.number === 3 || match.number === 4).map((match) => renderPublicPlayoffMatch(match))}
                  {playoffMatches.find((match) => match.number === 5) && renderPublicPlayoffMatch(
                    playoffMatches.find((match) => match.number === 5) as PublicPlayoffMatch,
                    'Lower Bracket · BO5'
                  )}
                </section>
                <section className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-sky-400">Lower Bracket</h4>
                  <div className="pt-[60px]">
                    {playoffMatches.find((match) => match.number === 6) && renderPublicPlayoffMatch(
                      playoffMatches.find((match) => match.number === 6) as PublicPlayoffMatch
                    )}
                  </div>
                  <div aria-hidden="true" className="h-[40px]" />
                  {playoffMatches.find((match) => match.number === 7) && renderPublicPlayoffMatch(
                    playoffMatches.find((match) => match.number === 7) as PublicPlayoffMatch
                  )}
                </section>
                <section className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400">Grand Final · BO7</h4>
                  <div className="pt-[15px]">
                    {playoffMatches.find((match) => match.number === 8) && renderPublicPlayoffMatch(
                      playoffMatches.find((match) => match.number === 8) as PublicPlayoffMatch
                    )}
                  </div>
                </section>
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
};
