import React, { useState, useEffect } from 'react';
import { Trophy, Sparkles, Play, Zap, Shield } from 'lucide-react';
import { Match, Team } from '../data/mplData';
import { TeamLogoAsset } from './TeamLogo';

interface HeroBannerProps {
  onOpenMatchDetail: (match: Match) => void;
  liveMatch?: Match;
  teams: Record<string, Team>;
  heroBannerImage?: string;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  onOpenMatchDetail,
  liveMatch,
  teams,
  heroBannerImage: propHeroBannerImage
}) => {
  const trophyImage = '/src/assets/images/arena_venue_stage_1793540359976.jpg';

  // Read hero banner image directly from localStorage on every render so admin uploads reflect immediately
  const getStoredHeroBannerImage = () => {
    try {
      return localStorage.getItem('mpl_s18_admin_hero_banner_image') || undefined;
    } catch {
      return undefined;
    }
  };

  const heroBannerImage = propHeroBannerImage || getStoredHeroBannerImage();
  const teamA = liveMatch ? teams[liveMatch.teamAId] : null;
  const teamB = liveMatch ? teams[liveMatch.teamBId] : null;

  const [showSeason18Modal, setShowSeason18Modal] = useState(false);

  return (
    <section className="relative overflow-hidden min-h-[850px] border-b border-slate-800">
      
      {/* Background Graphic & Scrim */}
      <div className="absolute inset-0 z-0 banner">
        {heroBannerImage ? (
          <img
            src={heroBannerImage}
            alt="MPL Indonesia Season 18 Hero Banner"
            className="filter brightness-[1.7] contrast-100 saturate-125"
            referrerPolicy="no-referrer"
          />
        ) : (
          <img
            src={trophyImage}
            alt="MPL Indonesia Season 18 Trophy"
            className="filter brightness-[1.7] contrast-100 saturate-125"
            referrerPolicy="no-referrer"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14]/60 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b0e14]/10 via-transparent to-transparent" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Column: Marquee Title & Season 18 Details */}
          <div className="lg:col-span-7 space-y-6">
            

          </div>

          {/* Right Column: Live / Featured Match Spotlight Card */}
          <div className="lg:col-span-5">
            {liveMatch && teamA && teamB && (
              <div className="bg-[#121824]/90 border border-slate-700/80 rounded-2xl p-6 shadow-2xl backdrop-blur-lg relative overflow-hidden group">
                
                {/* Glow accent */}
                <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

                {/* Card Header */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                    <span className="text-xs font-bold uppercase tracking-wider text-red-400">
                      LIVE MATCH S18 · GAME 3
                    </span>
                  </div>
                  <span className="text-xs font-bold text-amber-400">
                    Week 8 · The Royal Derby
                  </span>
                </div>

                {/* Head to Head Duel */}
                <div className="py-6 grid grid-cols-5 items-center gap-4">
                  {/* Team A */}
                  <div className="col-span-2 text-center">
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-[#1a2334] border border-amber-500/40 flex items-center justify-center text-3xl shadow-md">
                      <TeamLogoAsset logo={teamA.logo} alt={`Logo ${teamA.name}`} className="w-full h-full" />
                    </div>
                    <h2 className="mt-2 font-display font-bold text-base text-white">{teamA.shortName}</h2>
                    <p className="text-xs text-amber-400 font-semibold">Rank #{teamA.standing.rank} · {teamA.standing.gameRate}</p>
                  </div>

                  {/* Score Center */}
                  <div className="col-span-1 text-center">
                    <div className="font-mono-nums font-black text-3xl text-white tracking-widest">
                      <span className="text-amber-400">{liveMatch.scoreA}</span>
                      <span className="text-slate-500 mx-1">:</span>
                      <span className="text-amber-400">{liveMatch.scoreB}</span>
                    </div>
                    <span className="inline-block mt-1 text-[10px] uppercase font-bold text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                      BO3 Series
                    </span>
                  </div>

                  {/* Team B */}
                  <div className="col-span-2 text-center">
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-[#1a2334] border border-amber-500/40 flex items-center justify-center text-3xl shadow-md">
                      <TeamLogoAsset logo={teamB.logo} alt={`Logo ${teamB.name}`} className="w-full h-full" />
                    </div>
                    <h2 className="mt-2 font-display font-bold text-base text-white">{teamB.shortName}</h2>
                    <p className="text-xs text-amber-400 font-semibold">Rank #{teamB.standing.rank} · {teamB.standing.gameRate}</p>
                  </div>
                </div>

                {/* Match Info Kicker */}
                <div className="bg-slate-900/80 rounded-xl p-3 border border-slate-800 text-xs space-y-1 mb-5">
                  <div className="flex justify-between text-slate-300">
                    <span className="text-slate-400">Game 1:</span>
                    <span className="font-semibold text-white">RRQ Win (17:42) · MVP Skylar</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span className="text-slate-400">Game 2:</span>
                    <span className="font-semibold text-white">ONIC Win (21:15) · MVP Kairi</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => onOpenMatchDetail(liveMatch)}
                    className="w-full py-2.5 px-3 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wide transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-red-600/30"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Tonton Live S18</span>
                  </button>

                  <button
                    onClick={() => onOpenMatchDetail(liveMatch)}
                    className="w-full py-2.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer border border-slate-700"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Statistik Draft</span>
                  </button>
                </div>

              </div>
            )}
          </div>

        </div>

      </div>

      {/* Info Modal: Fitur & Sorotan Season 18 */}
      {showSeason18Modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-[#101624] border border-amber-500/40 rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-400" />
                <h3 className="font-display font-bold text-lg text-white">
                  Seputar MPL ID Season 18
                </h3>
              </div>
              <button
                onClick={() => setShowSeason18Modal(false)}
                className="text-slate-400 hover:text-white text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                <strong className="text-amber-400 block mb-1">🔥 Format Regular Season 18</strong>
                <p>9 tim bertanding dalam sistem Double Round Robin Best of 3 (BO3). Setiap match kemenangan bernilai 1 Match Point.</p>
              </div>

              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                <strong className="text-amber-400 block mb-1">🏆 Playoff Double Elimination</strong>
                <p>Peringkat 1 dan 2 langsung melangkah ke Upper Bracket Semifinals, sementara peringkat 3 hingga 6 harus bertarung di babak Play-ins.</p>
              </div>

              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                <strong className="text-amber-400 block mb-1">🌍 Tiket Kejuaraan Dunia M-Series</strong>
                <p>Juara dan Runner-up MPL Indonesia Season 18 berhak mewakili Merah Putih di turnamen puncak dunia Mobile Legends: Bang Bang World Championship.</p>
              </div>
            </div>

            <div className="text-right pt-2">
              <button
                onClick={() => setShowSeason18Modal(false)}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs rounded-lg cursor-pointer"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}

    </section>
  );
};
