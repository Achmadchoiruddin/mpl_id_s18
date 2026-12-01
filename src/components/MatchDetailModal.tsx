import React, { useState } from 'react';
import { Match, Team, GameDetail } from '../data/mplData';
import { X, Trophy, Swords, ShieldAlert, Award, Clock, Flame, Radio } from 'lucide-react';
import { TeamLogoAsset } from './TeamLogo';

interface MatchDetailModalProps {
  match: Match | null;
  teams: Record<string, Team>;
  onClose: () => void;
}

export const MatchDetailModal: React.FC<MatchDetailModalProps> = ({
  match,
  teams,
  onClose
}) => {
  const [activeGameIndex, setActiveGameIndex] = useState<number>(0);

  if (!match) return null;

  const teamA = teams[match.teamAId];
  const teamB = teams[match.teamBId];
  const games = match.games || [];
  const currentGame: GameDetail | undefined = games[activeGameIndex];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#101624] border border-slate-700 rounded-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto shadow-2xl flex flex-col justify-between">
        
        {/* Modal Top */}
        <div className="sticky top-0 bg-[#101624]/95 backdrop-blur-md p-5 border-b border-slate-800 flex items-center justify-between z-10">
          <div>
            <div className="flex items-center gap-2">
              {match.status === 'LIVE' ? (
                <span className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-red-950 border border-red-600/50 text-red-400 text-[10px] font-bold uppercase tracking-wider">
                  <Radio className="w-3 h-3 text-red-500 animate-pulse" />
                  LIVE MATCH STREAM
                </span>
              ) : (
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  HASIL PERTANDINGAN
                </span>
              )}
              <span className="text-xs text-slate-400">Week {match.week} · Day {match.day}</span>
            </div>
            <h3 className="font-display font-extrabold text-xl text-white mt-0.5">
              {teamA?.name} vs {teamB?.name}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          
          {/* Score Header */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 text-center relative overflow-hidden">
            <div className="grid grid-cols-5 items-center gap-4">
              <div className="col-span-2 text-center">
                <span className="h-14 inline-flex items-center justify-center text-4xl mb-1">
                  <TeamLogoAsset logo={teamA?.logo} alt={`Logo ${teamA?.name || 'tim A'}`} className="w-14 h-full" />
                </span>
                <p className="font-display font-bold text-lg text-white">{teamA?.name}</p>
                <p className="text-xs text-amber-400">{teamA?.tagline}</p>
              </div>

              <div className="col-span-1">
                <div className="font-mono-nums font-black text-4xl text-white tracking-widest">
                  <span className={match.scoreA > match.scoreB ? 'text-amber-400' : 'text-slate-300'}>{match.scoreA}</span>
                  <span className="text-slate-500 mx-1">:</span>
                  <span className={match.scoreB > match.scoreA ? 'text-amber-400' : 'text-slate-300'}>{match.scoreB}</span>
                </div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Best of 3</span>
              </div>

              <div className="col-span-2 text-center">
                <span className="h-14 inline-flex items-center justify-center text-4xl mb-1">
                  <TeamLogoAsset logo={teamB?.logo} alt={`Logo ${teamB?.name || 'tim B'}`} className="w-14 h-full" />
                </span>
                <p className="font-display font-bold text-lg text-white">{teamB?.name}</p>
                <p className="text-xs text-amber-400">{teamB?.tagline}</p>
              </div>
            </div>
          </div>

          {/* Game Selector Tabs */}
          {games.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-2">
                  Pilih Game:
                </span>
                {games.map((g, idx) => (
                  <button
                    key={g.gameNumber}
                    onClick={() => setActiveGameIndex(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                      activeGameIndex === idx
                        ? 'bg-amber-500 text-black shadow'
                        : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    Game {g.gameNumber}
                  </button>
                ))}
              </div>

              {currentGame && (
                <div className="space-y-5">
                  {/* Game Meta & MVP */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-slate-900/80 border border-slate-800 p-3.5 rounded-xl text-center">
                      <span className="text-[10px] uppercase text-slate-400 block mb-1">Durasi Pertandingan</span>
                      <span className="font-mono-nums font-bold text-base text-white flex items-center justify-center gap-1">
                        <Clock className="w-4 h-4 text-amber-400" />
                        {currentGame.duration} Menit
                      </span>
                    </div>

                    <div className="bg-slate-900/80 border border-slate-800 p-3.5 rounded-xl text-center">
                      <span className="text-[10px] uppercase text-slate-400 block mb-1">Pemenang Game</span>
                      <span className="font-display font-bold text-base text-emerald-400">
                        {currentGame.winner === match.teamAId ? teamA?.name : teamB?.name}
                      </span>
                    </div>

                    <div className="bg-amber-500/10 border border-amber-500/40 p-3.5 rounded-xl text-center">
                      <span className="text-[10px] uppercase text-amber-400 font-bold block mb-1">MVP Game {currentGame.gameNumber}</span>
                      <span className="font-display font-black text-base text-white">
                        {currentGame.mvp.nickname} ({currentGame.mvp.hero})
                      </span>
                      <span className="text-[11px] font-mono-nums text-amber-400 block mt-0.5">
                        KDA {currentGame.mvp.kda} · {currentGame.mvp.damageShare} Dmg
                      </span>
                    </div>
                  </div>

                  {/* Draft Picks and Bans */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* Team A Draft */}
                    <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                        <span className="font-display font-bold text-sm text-white flex items-center gap-2">
                          <TeamLogoAsset logo={teamA?.logo} alt={`Logo ${teamA?.name || 'tim A'}`} className="inline-block w-5 h-5" />
                          {teamA?.shortName} Draft
                        </span>
                        <span className="text-xs font-mono-nums text-slate-400">
                          {currentGame.scoreA} Kills
                        </span>
                      </div>

                      <div>
                        <span className="text-[10px] uppercase font-bold text-emerald-400 block mb-1">
                          Picks:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {currentGame.picksA.map((hero) => (
                            <span key={hero} className="text-xs bg-slate-800 text-slate-200 px-2 py-1 rounded font-semibold border border-slate-700">
                              {hero}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="text-[10px] uppercase font-bold text-rose-400 block mb-1">
                          Bans:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {currentGame.bansA.map((hero) => (
                            <span key={hero} className="text-xs bg-rose-950/40 text-rose-300 px-2 py-0.5 rounded border border-rose-800/40">
                              {hero}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Team B Draft */}
                    <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                        <span className="font-display font-bold text-sm text-white flex items-center gap-2">
                          <TeamLogoAsset logo={teamB?.logo} alt={`Logo ${teamB?.name || 'tim B'}`} className="inline-block w-5 h-5" />
                          {teamB?.shortName} Draft
                        </span>
                        <span className="font-mono-nums text-xs text-slate-400">
                          {currentGame.scoreB} Kills
                        </span>
                      </div>

                      <div>
                        <span className="text-[10px] uppercase font-bold text-emerald-400 block mb-1">
                          Picks:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {currentGame.picksB.map((hero) => (
                            <span key={hero} className="text-xs bg-slate-800 text-slate-200 px-2 py-1 rounded font-semibold border border-slate-700">
                              {hero}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="text-[10px] uppercase font-bold text-rose-400 block mb-1">
                          Bans:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {currentGame.bansB.map((hero) => (
                            <span key={hero} className="text-xs bg-rose-950/40 text-rose-300 px-2 py-0.5 rounded border border-rose-800/40">
                              {hero}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-400 text-xs">
              Pertandingan belum dimulai. Detail pick & ban akan muncul saat game berlangsung.
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
