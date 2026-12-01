import React, { useState } from 'react';
import { HERO_META_STATS, MPL_TEAMS, Team } from '../data/mplData';
import { BarChart3, Award, Flame, Zap } from 'lucide-react';
import { TeamLogoAsset } from './TeamLogo';

interface StatsAndMetaProps {
  teams: Team[];
}

export const StatsAndMeta: React.FC<StatsAndMetaProps> = ({ teams }) => {
  const [activeTab, setActiveTab] = useState<'PLAYERS' | 'HEROES'>('PLAYERS');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');

  const teamLogos = new Map<string, string>();
  teams.forEach((team) => teamLogos.set(team.id, team.logo));

  // Flatten and sort top MVP players from all teams
  const allPlayers = MPL_TEAMS.flatMap((team) =>
    team.roster.map((player) => ({
      ...player,
      teamShort: team.shortName,
      teamLogo: teamLogos.get(team.id) || team.logo,
      teamName: team.name
    }))
  ).sort((a, b) => b.mvpCount - a.mvpCount);

  const filteredHeroes = HERO_META_STATS.filter((h) => {
    if (roleFilter === 'ALL') return true;
    return h.role.toLowerCase().includes(roleFilter.toLowerCase());
  });

  return (
    <section id="statistik" className="py-16 bg-[#0b0e14] border-b border-slate-800 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400 mb-1">
              <BarChart3 className="w-4 h-4" />
              <span>Statistik & Meta MLBB · Season 18</span>
            </div>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white tracking-tight">
              Leaderboard & Hero Tier List S18
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Analisis performa individu pemain dan data pick/ban hero terpanas di panggung MPL Indonesia Season 18.
            </p>
          </div>

          {/* Tab Switcher */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-1 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('PLAYERS')}
              className={`px-3.5 py-1.5 rounded cursor-pointer transition-colors flex items-center gap-1.5 ${
                activeTab === 'PLAYERS' ? 'bg-amber-500 text-black shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>MVP Race & Top KDA</span>
            </button>
            <button
              onClick={() => setActiveTab('HEROES')}
              className={`px-3.5 py-1.5 rounded cursor-pointer transition-colors flex items-center gap-1.5 ${
                activeTab === 'HEROES' ? 'bg-amber-500 text-black shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Hero Meta & Bans</span>
            </button>
          </div>
        </div>

        {/* Tab 1: MVP Race & Top Players */}
        {activeTab === 'PLAYERS' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Podium Top 3 */}
            <div className="lg:col-span-1 bg-gradient-to-b from-[#141b29] to-[#0e131d] rounded-2xl border border-amber-500/30 p-6 flex flex-col justify-between shadow-xl">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <Zap className="w-4 h-4" />
                    <span>MVP of the Season Leader</span>
                  </span>
                  <span className="text-[11px] text-slate-400">Regular Season</span>
                </div>

                {/* Rank 1 Feature */}
                {allPlayers[0] && (
                  <div className="mt-6 text-center">
                    <div className="w-20 h-20 mx-auto rounded-2xl bg-amber-500/10 border-2 border-amber-500 flex items-center justify-center text-4xl shadow-lg shadow-amber-500/20 mb-3">
                      👑
                    </div>
                    <span className="inline-block text-[11px] font-bold text-black bg-amber-400 px-2 py-0.5 rounded-full uppercase tracking-wider mb-1">
                      #1 MVP Race
                    </span>
                    <h3 className="font-display font-black text-2xl text-white">
                      {allPlayers[0].nickname}
                    </h3>
                    <p className="text-xs text-amber-400 font-semibold">
                      {allPlayers[0].teamShort} · {allPlayers[0].role}
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-3 text-center">
                      <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                        <span className="text-[10px] text-slate-400 uppercase block">MVP Awards</span>
                        <span className="font-mono-nums font-black text-xl text-amber-400">
                          {allPlayers[0].mvpCount}x
                        </span>
                      </div>
                      <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                        <span className="text-[10px] text-slate-400 uppercase block">KDA Rata-rata</span>
                        <span className="font-mono-nums font-black text-xl text-white">
                          {allPlayers[0].kda}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800 text-xs text-slate-400 text-center">
                Dipilih berdasarkan voting caster, analis, dan statistik game pasca-pertandingan.
              </div>
            </div>

            {/* Full Top Players Table */}
            <div className="lg:col-span-2 bg-[#101622] rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
              <div className="p-4 bg-slate-900/80 border-b border-slate-800 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Daftar Top 8 MVP Contenders
                </span>
                <span className="text-xs text-slate-400">Diperbarui: Pekan 8</span>
              </div>

              <div className="divide-y divide-slate-800/60">
                {allPlayers.slice(0, 8).map((p, idx) => (
                  <div
                    key={p.nickname}
                    className="p-4 flex items-center justify-between gap-4 hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="font-mono-nums font-bold text-sm text-slate-400 w-5 text-center">
                        #{idx + 1}
                      </span>
                      <span className="w-7 h-7 shrink-0 inline-flex items-center justify-center text-xl">
                        <TeamLogoAsset logo={p.teamLogo} alt={`Logo ${p.teamName}`} className="w-full h-full" />
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-display font-bold text-sm text-white">{p.nickname}</p>
                          <span className="text-[10px] text-slate-400">{p.realName}</span>
                        </div>
                        <p className="text-xs text-slate-400">{p.teamShort} · {p.role}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 text-right">
                      <div>
                        <span className="text-[10px] uppercase text-slate-500 block">KDA</span>
                        <span className="font-mono-nums font-bold text-xs text-slate-200">{p.kda}</span>
                      </div>
                      <div className="w-16">
                        <span className="text-[10px] uppercase text-slate-500 block">MVP Point</span>
                        <span className="font-mono-nums font-black text-sm text-amber-400">{p.mvpCount} PTS</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* Tab 2: Hero Meta & Statistics */}
        {activeTab === 'HEROES' && (
          <div className="bg-[#101622] rounded-2xl border border-slate-800 p-6 shadow-xl space-y-6">
            
            {/* Role Filter Chips */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-400 mr-2">Filter Role:</span>
              {['ALL', 'Assassin', 'Mage', 'Fighter', 'Marksman', 'Support'].map((role) => (
                <button
                  key={role}
                  onClick={() => setRoleFilter(role)}
                  className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                    roleFilter === role
                      ? 'bg-amber-500 text-black font-bold'
                      : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  {role === 'ALL' ? 'Semua Role' : role}
                </button>
              ))}
            </div>

            {/* Hero Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-900 border-b border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-3 px-4">Hero Name</th>
                    <th className="py-3 px-4">Role Classification</th>
                    <th className="py-3 px-4 text-center">Picks</th>
                    <th className="py-3 px-4 text-center">Bans</th>
                    <th className="py-3 px-4 text-center">Win Rate</th>
                    <th className="py-3 px-4">Popularity Bar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredHeroes.map((h) => {
                    const winPercent = parseFloat(h.winRate);
                    return (
                      <tr key={h.hero} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-3.5 px-4 font-display font-bold text-white flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-amber-400" />
                          <span>{h.hero}</span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-400 text-xs">
                          {h.role}
                        </td>
                        <td className="py-3.5 px-4 text-center font-mono-nums text-slate-200">
                          {h.pickCount}
                        </td>
                        <td className="py-3.5 px-4 text-center font-mono-nums text-rose-400 font-semibold">
                          {h.banCount}
                        </td>
                        <td className="py-3.5 px-4 text-center font-mono-nums font-bold text-amber-400">
                          {h.winRate}
                        </td>
                        <td className="py-3.5 px-4 w-48">
                          <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-gradient-to-r from-amber-500 to-red-500 h-full rounded-full"
                              style={{ width: `${Math.min(winPercent, 100)}%` }}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

          </div>
        )}

      </div>
    </section>
  );
};
