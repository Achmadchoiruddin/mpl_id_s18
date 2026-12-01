import React, { useState } from 'react';
import { Team, Player } from '../data/mplData';
import { Users, X, Award, Shield, Swords } from 'lucide-react';
import { TeamLogoAsset } from './TeamLogo';

interface TeamsRosterProps {
  teams: Team[];
  selectedTeam: Team | null;
  onSelectTeam: (team: Team | null) => void;
}

export const TeamsRoster: React.FC<TeamsRosterProps> = ({
  teams,
  selectedTeam,
  onSelectTeam
}) => {
  const [filterRole, setFilterRole] = useState<string>('ALL');

  return (
    <section id="tim" className="py-16 bg-[#0c1017] border-b border-slate-800 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400 mb-1">
              <Users className="w-4 h-4" />
              <span>9 Tim Franchise Resmi · Season 18</span>
            </div>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white tracking-tight">
              Profil Tim & Roster MPL ID S18
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Jajaran pemain bintang, kapten, pelatih, dan statistik performa skuad resmi MPL Indonesia Season 18.
            </p>
          </div>
        </div>

        {/* 9 Teams Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {teams.map((team) => {
            return (
              <div
                key={team.id}
                onClick={() => onSelectTeam(team)}
                className="bg-[#101622] border border-slate-800 hover:border-amber-500/50 rounded-2xl p-5 transition-all hover:-translate-y-1 hover:shadow-xl cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  {/* Card Top */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                        <TeamLogoAsset logo={team.logo} alt={`Logo ${team.name}`} className="w-full h-full" />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-lg text-white group-hover:text-amber-400 transition-colors">
                          {team.name}
                        </h3>
                        <p className="text-xs text-slate-400">{team.tagline}</p>
                      </div>
                    </div>

                    <span className="font-mono-nums text-xs font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                      Rank #{team.standing.rank}
                    </span>
                  </div>

                  {/* Team Description */}
                  <p className="text-xs text-slate-300 leading-relaxed mb-4 line-clamp-2">
                    {team.description}
                  </p>

                  {/* Roster Teaser */}
                  <div className="bg-slate-900/70 rounded-xl p-3 border border-slate-800 mb-4">
                    <p className="text-[11px] font-bold uppercase text-slate-400 mb-2 flex items-center gap-1.5">
                      <Swords className="w-3.5 h-3.5 text-amber-400" />
                      <span>Roster Inti S18</span>
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {team.roster.map((player) => (
                        <span
                          key={player.nickname}
                          className="text-[11px] font-semibold text-slate-200 bg-slate-800/90 px-2 py-0.5 rounded"
                        >
                          {player.nickname}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Staff & Details Action */}
                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                  <span>Coach: <strong className="text-slate-200">{team.coach}</strong></span>
                  <span className="text-amber-400 font-semibold group-hover:underline">
                    Lihat Roster →
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Team Details Modal */}
        {selectedTeam && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-[#101624] border border-slate-700 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl">
              
              {/* Modal Header */}
              <div className="sticky top-0 bg-[#101624]/95 backdrop-blur-md p-6 border-b border-slate-800 flex items-center justify-between z-10">
                <div className="flex items-center gap-3">
                  <span className="w-12 h-12 inline-flex items-center justify-center text-3xl">
                    <TeamLogoAsset logo={selectedTeam.logo} alt={`Logo ${selectedTeam.name}`} className="w-full h-full" />
                  </span>
                  <div>
                    <h3 className="font-display font-extrabold text-2xl text-white">
                      {selectedTeam.name}
                    </h3>
                    <p className="text-xs text-amber-400 font-medium">
                      "{selectedTeam.tagline}" · Rank #{selectedTeam.standing.rank}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onSelectTeam(null)}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6 space-y-6">
                
                {/* Team Bio & Management */}
                <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800 text-sm text-slate-300 leading-relaxed">
                  <p>{selectedTeam.description}</p>
                  <div className="mt-3 pt-3 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                    <div>
                      <span className="text-slate-400 block">Head Coach:</span>
                      <strong className="text-white">{selectedTeam.coach}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Analyst:</span>
                      <strong className="text-white">{selectedTeam.analyst}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Match Win Rate:</span>
                      <strong className="text-amber-400 font-mono-nums">{selectedTeam.standing.gameRate}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Match Poin:</span>
                      <strong className="text-white font-mono-nums">{selectedTeam.standing.matchPoints} PTS</strong>
                    </div>
                  </div>
                </div>

                {/* Roster Players Breakdown */}
                <div>
                  <h4 className="font-display font-bold text-base text-white mb-3 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-amber-500" />
                    <span>Daftar Pemain & Signature Hero</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {selectedTeam.roster.map((p: Player) => (
                      <div
                        key={p.nickname}
                        className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 space-y-2"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-display font-bold text-base text-white">{p.nickname}</p>
                            <p className="text-xs text-slate-400">{p.realName}</p>
                          </div>
                          <span className="text-[11px] font-semibold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                            {p.role}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800/80">
                          <span className="text-slate-400">KDA: <strong className="text-slate-200 font-mono-nums">{p.kda}</strong></span>
                          <span className="text-slate-400 flex items-center gap-1">
                            <Award className="w-3.5 h-3.5 text-amber-400" />
                            <strong className="text-amber-400 font-mono-nums">{p.mvpCount}x MVP</strong>
                          </span>
                        </div>

                        <div className="pt-1">
                          <span className="text-[10px] uppercase text-slate-500 font-semibold block mb-1">
                            Signature Heroes:
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {p.signatureHeroes.map((hero) => (
                              <span
                                key={hero}
                                className="text-[11px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded"
                              >
                                {hero}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Modal Footer */}
              <div className="p-4 bg-slate-900 border-t border-slate-800 text-right">
                <button
                  onClick={() => onSelectTeam(null)}
                  className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Tutup
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </section>
  );
};
