import React, { useState } from 'react';
import { Flame, CheckCircle, ThumbsUp, Sparkles } from 'lucide-react';

export const FanZone: React.FC = () => {
  const [derbyVotes, setDerbyVotes] = useState({ rrq: 1420, onic: 1180 });
  const [userVotedDerby, setUserVotedDerby] = useState<string | null>(null);

  const [clashVotes, setClashVotes] = useState({ tlid: 980, evos: 890 });
  const [userVotedClash, setUserVotedClash] = useState<string | null>(null);

  const handleVoteDerby = (team: 'rrq' | 'onic') => {
    if (userVotedDerby) return;
    setDerbyVotes((prev) => ({
      ...prev,
      [team]: prev[team] + 1
    }));
    setUserVotedDerby(team);
  };

  const handleVoteClash = (team: 'tlid' | 'evos') => {
    if (userVotedClash) return;
    setClashVotes((prev) => ({
      ...prev,
      [team]: prev[team] + 1
    }));
    setUserVotedClash(team);
  };

  const totalDerby = derbyVotes.rrq + derbyVotes.onic;
  const rrqPercent = Math.round((derbyVotes.rrq / totalDerby) * 100);
  const onicPercent = 100 - rrqPercent;

  const totalClash = clashVotes.tlid + clashVotes.evos;
  const tlidPercent = Math.round((clashVotes.tlid / totalClash) * 100);
  const evosPercent = 100 - tlidPercent;

  return (
    <section className="py-16 bg-[#0b0e14] border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400 mb-2">
            <Flame className="w-4 h-4" />
            <span>Fan Zone · S18 Match Predictor</span>
          </div>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white tracking-tight">
            Tebak Pemenang Big Match Season 18
          </h2>
          <p className="text-sm text-slate-400 mt-2">
            Berikan suaramu untuk tim jagoanmu di panggung Season 18 dan lihat prediksi komunitas MPL Indonesia sebelum laga dimulai!
          </p>
        </div>

        {/* Prediction Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Match 1: Royal Derby */}
          <div className="bg-[#101622] border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                The Royal Derby · Week 8
              </span>
              <span className="text-xs text-slate-400">
                {totalDerby.toLocaleString('id-ID')} Suara Masuk
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* RRQ button */}
              <button
                onClick={() => handleVoteDerby('rrq')}
                disabled={Boolean(userVotedDerby)}
                className={`p-4 rounded-xl border text-center transition-all cursor-pointer ${
                  userVotedDerby === 'rrq'
                    ? 'bg-amber-500/20 border-amber-500 ring-2 ring-amber-500/50'
                    : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                }`}
              >
                <span className="text-3xl block mb-1">👑</span>
                <span className="font-display font-bold text-base text-white block">RRQ Hoshi</span>
                <span className="font-mono-nums font-bold text-amber-400 text-lg block mt-1">
                  {rrqPercent}%
                </span>
                {userVotedDerby === 'rrq' && (
                  <span className="text-[10px] text-emerald-400 font-bold mt-1 inline-flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" /> Pilihan Anda
                  </span>
                )}
              </button>

              {/* ONIC button */}
              <button
                onClick={() => handleVoteDerby('onic')}
                disabled={Boolean(userVotedDerby)}
                className={`p-4 rounded-xl border text-center transition-all cursor-pointer ${
                  userVotedDerby === 'onic'
                    ? 'bg-amber-500/20 border-amber-500 ring-2 ring-amber-500/50'
                    : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                }`}
              >
                <span className="text-3xl block mb-1">⚡</span>
                <span className="font-display font-bold text-base text-white block">Fnatic ONIC</span>
                <span className="font-mono-nums font-bold text-amber-400 text-lg block mt-1">
                  {onicPercent}%
                </span>
                {userVotedDerby === 'onic' && (
                  <span className="text-[10px] text-emerald-400 font-bold mt-1 inline-flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" /> Pilihan Anda
                  </span>
                )}
              </button>
            </div>

            {/* Progress bar */}
            <div className="space-y-1">
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden flex">
                <div
                  className="bg-amber-500 transition-all duration-500"
                  style={{ width: `${rrqPercent}%` }}
                />
                <div
                  className="bg-yellow-400 transition-all duration-500"
                  style={{ width: `${onicPercent}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 font-mono-nums">
                <span>RRQ: {derbyVotes.rrq} suara</span>
                <span>ONIC: {derbyVotes.onic} suara</span>
              </div>
            </div>

            {!userVotedDerby && (
              <p className="text-center text-xs text-slate-400 pt-1">
                Klik logo tim untuk memberikan prediksi suara Anda.
              </p>
            )}
          </div>

          {/* Match 2: Clash of Champions */}
          <div className="bg-[#101622] border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-400">
                Clash of Champions · Week 8
              </span>
              <span className="text-xs text-slate-400">
                {totalClash.toLocaleString('id-ID')} Suara Masuk
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* TLID button */}
              <button
                onClick={() => handleVoteClash('tlid')}
                disabled={Boolean(userVotedClash)}
                className={`p-4 rounded-xl border text-center transition-all cursor-pointer ${
                  userVotedClash === 'tlid'
                    ? 'bg-sky-500/20 border-sky-500 ring-2 ring-sky-500/50'
                    : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                }`}
              >
                <span className="text-3xl block mb-1">🐎</span>
                <span className="font-display font-bold text-base text-white block">Team Liquid ID</span>
                <span className="font-mono-nums font-bold text-sky-400 text-lg block mt-1">
                  {tlidPercent}%
                </span>
                {userVotedClash === 'tlid' && (
                  <span className="text-[10px] text-emerald-400 font-bold mt-1 inline-flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" /> Pilihan Anda
                  </span>
                )}
              </button>

              {/* EVOS button */}
              <button
                onClick={() => handleVoteClash('evos')}
                disabled={Boolean(userVotedClash)}
                className={`p-4 rounded-xl border text-center transition-all cursor-pointer ${
                  userVotedClash === 'evos'
                    ? 'bg-blue-500/20 border-blue-500 ring-2 ring-blue-500/50'
                    : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                }`}
              >
                <span className="text-3xl block mb-1">🐯</span>
                <span className="font-display font-bold text-base text-white block">EVOS Glory</span>
                <span className="font-mono-nums font-bold text-blue-400 text-lg block mt-1">
                  {evosPercent}%
                </span>
                {userVotedClash === 'evos' && (
                  <span className="text-[10px] text-emerald-400 font-bold mt-1 inline-flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" /> Pilihan Anda
                  </span>
                )}
              </button>
            </div>

            {/* Progress bar */}
            <div className="space-y-1">
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden flex">
                <div
                  className="bg-sky-500 transition-all duration-500"
                  style={{ width: `${tlidPercent}%` }}
                />
                <div
                  className="bg-blue-600 transition-all duration-500"
                  style={{ width: `${evosPercent}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 font-mono-nums">
                <span>TLID: {clashVotes.tlid} suara</span>
                <span>EVOS: {clashVotes.evos} suara</span>
              </div>
            </div>

            {!userVotedClash && (
              <p className="text-center text-xs text-slate-400 pt-1">
                Klik logo tim untuk memberikan prediksi suara Anda.
              </p>
            )}
          </div>

        </div>

      </div>
    </section>
  );
};
