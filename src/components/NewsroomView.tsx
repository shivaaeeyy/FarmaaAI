import React, { useEffect, useState } from 'react';
import { Clock, ExternalLink, MapPin, Newspaper, Search } from 'lucide-react';
import { AgriNewsArticle } from '../types';

export const NewsroomView: React.FC = () => {
  const [articles, setArticles] = useState<AgriNewsArticle[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    fetch('/api/news')
      .then((r) => r.json())
      .then((json) => {
        if (Array.isArray(json.articles)) setArticles(json.articles);
      })
      .catch(() => {});
  }, []);

  const categories = ['All', 'Disease Outbreak', 'MSP Update', 'Government Notice', 'Research & Tech'];

  const filtered = articles.filter((a) => {
    const matchCat = selectedCategory === 'All' || a.category === selectedCategory;
    const q = searchQuery.toLowerCase();
    const matchSearch =
      !q || a.title.toLowerCase().includes(q) || a.summary.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA]">
        <div className="text-xs font-semibold text-[#15803D] flex items-center gap-1.5">
          <Newspaper className="w-4 h-4" />
          <span>Agri Advisories, Outbreak Notices & Policy Briefings</span>
        </div>
        <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#142017] mt-1">
          Agricultural Newsroom & Verified Extension Bulletins
        </h1>
      </div>

      <div className="p-4 rounded-2xl bg-white border border-[#DDE5DA] flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none w-full sm:w-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-[#14532D] text-white'
                  : 'bg-[#FAFBF9] border border-[#DDE5DA] text-[#445648]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#5A6B5E] absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search news or crop..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#FAFBF9] border border-[#DDE5DA] rounded-xl pl-9 pr-3 py-2 text-xs"
          />
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map((art) => (
          <div key={art.id} className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 border-b border-[#E4EBE1] pb-3">
              <div>
                <div className="text-[11px] font-semibold text-[#15803D]">
                  {art.category} · <MapPin className="w-3 h-3 inline" /> {art.location} ·{' '}
                  {art.cropCategory}
                </div>
                <h2 className="font-display text-base font-bold text-[#142017] mt-1">
                  {art.title}
                </h2>
              </div>
              <div className="text-[11px] text-[#5A6B5E] shrink-0 text-right">
                <div className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{art.publishedAt}</span>
                </div>
                <div>{art.source}</div>
              </div>
            </div>

            <p className="text-xs text-[#2C3E30] leading-relaxed">{art.summary}</p>
            <p className="text-xs text-[#445648]">{art.content}</p>

            {art.officialLink && (
              <div className="pt-1">
                <a
                  href={art.officialLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D] hover:underline"
                >
                  <span>Visit Official Source</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
