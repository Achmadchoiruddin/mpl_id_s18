import React, { useState } from 'react';
import { NEWS_ARTICLES, NewsItem } from '../data/mplData';
import { Newspaper, ChevronRight, X, Clock, User, Share2 } from 'lucide-react';

export const NewsSection: React.FC = () => {
  const [selectedArticle, setSelectedArticle] = useState<NewsItem | null>(null);

  const arenaPhoto = '/src/assets/images/arena_venue_stage_1793540359976.jpg';

  return (
    <section id="berita" className="py-16 bg-[#0c1017] border-b border-slate-800 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400 mb-1">
              <Newspaper className="w-4 h-4" />
              <span>Kabar Terkini · Season 18</span>
            </div>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white tracking-tight">
              Berita & Sorotan MPL ID Season 18
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Kabar turnamen terpanas, rekap mingguan Regular Season 18, analisis patch, dan informasi penukaran tiket.
            </p>
          </div>
        </div>

        {/* Featured News + List Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Main Featured Article (Span 7) */}
          {NEWS_ARTICLES[0] && (
            <div
              onClick={() => setSelectedArticle(NEWS_ARTICLES[0])}
              className="lg:col-span-7 bg-[#101622] border border-slate-800 hover:border-amber-500/50 rounded-2xl overflow-hidden cursor-pointer group transition-all flex flex-col justify-between shadow-xl"
            >
              <div className="relative h-64 sm:h-72 w-full overflow-hidden">
                <img
                  src={arenaPhoto}
                  alt={NEWS_ARTICLES[0].title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101622] via-[#101622]/40 to-transparent" />
                <span className="absolute top-4 left-4 bg-amber-500 text-black text-[11px] font-black uppercase px-2.5 py-1 rounded-md shadow-md">
                  {NEWS_ARTICLES[0].category}
                </span>
              </div>

              <div className="p-6">
                <div className="flex items-center gap-3 text-xs text-slate-400 mb-2">
                  <span>{NEWS_ARTICLES[0].date}</span>
                  <span>·</span>
                  <span>{NEWS_ARTICLES[0].readTime}</span>
                </div>
                <h3 className="font-display font-black text-xl sm:text-2xl text-white group-hover:text-amber-400 transition-colors leading-snug">
                  {NEWS_ARTICLES[0].title}
                </h3>
                <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                  {NEWS_ARTICLES[0].excerpt}
                </p>
                <div className="mt-4 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <span>Ditulis oleh: {NEWS_ARTICLES[0].author}</span>
                  <span className="text-amber-400 font-bold group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                    Baca Selengkapnya →
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Secondary Articles (Span 5) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {NEWS_ARTICLES.slice(1).map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedArticle(item)}
                className="bg-[#101622] border border-slate-800 hover:border-slate-700 rounded-2xl p-5 cursor-pointer group transition-all flex flex-col justify-between hover:bg-[#131b29]"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2">
                    <span className="text-amber-400 font-bold uppercase tracking-wide">
                      {item.category}
                    </span>
                    <span>{item.date}</span>
                  </div>
                  <h4 className="font-display font-bold text-base text-white group-hover:text-amber-400 transition-colors leading-snug">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                    {item.excerpt}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                  <span>{item.readTime}</span>
                  <span className="text-amber-400 font-medium group-hover:underline">
                    Baca Berita →
                  </span>
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Article Full Reader Modal */}
        {selectedArticle && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
            <div className="bg-[#101624] border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
              
              <div className="sticky top-0 bg-[#101624]/95 backdrop-blur-md p-5 border-b border-slate-800 flex items-center justify-between z-10">
                <span className="text-xs uppercase font-bold text-amber-400">
                  {selectedArticle.category}
                </span>
                <button
                  onClick={() => setSelectedArticle(null)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <h3 className="font-display font-extrabold text-2xl text-white leading-tight">
                  {selectedArticle.title}
                </h3>

                <div className="flex items-center gap-4 text-xs text-slate-400 pb-4 border-b border-slate-800">
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-amber-500" />
                    {selectedArticle.author}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                    {selectedArticle.date} · {selectedArticle.readTime}
                  </span>
                </div>

                <div className="space-y-4 text-sm text-slate-200 leading-relaxed pt-2">
                  {selectedArticle.content.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-slate-900 border-t border-slate-800 flex justify-between items-center">
                <button
                  onClick={() => alert('Link artikel disalin ke clipboard!')}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Bagikan</span>
                </button>
                <button
                  onClick={() => setSelectedArticle(null)}
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold rounded-lg transition-colors cursor-pointer"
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
