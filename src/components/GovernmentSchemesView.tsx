import React, { useEffect, useState } from 'react';
import {
  Award,
  Bookmark,
  Building2,
  CheckCircle2,
  ExternalLink,
  FileText,
  Filter,
  Languages,
  PhoneCall,
  Search,
} from 'lucide-react';
import { GovernmentScheme } from '../types';
import { useFarmaa } from '../context/FarmaaContext';

export const GovernmentSchemesView: React.FC = () => {
  const { farmProfile, language, savedSchemeIds, toggleSavedScheme } = useFarmaa();
  const [schemes, setSchemes] = useState<GovernmentScheme[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedState, setSelectedState] = useState<string>('All States');
  const [farmerCategory, setFarmerCategory] = useState<string>('small');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [onlySaved, setOnlySaved] = useState<boolean>(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [translatedMap, setTranslatedMap] = useState<Record<string, { name: string; benefit: string; details: string }>>({});
  const [translating, setTranslating] = useState<boolean>(false);

  useEffect(() => {
    fetch('/api/government')
      .then((r) => r.json())
      .then((json) => {
        if (Array.isArray(json.schemes)) setSchemes(json.schemes);
      })
      .catch(() => {});
  }, []);

  const categories = [
    'All',
    'Direct Income Support',
    'Crop Insurance',
    'Agricultural Credit & Loan',
    'Irrigation & Solar',
    'Soil Health',
    'Seed & Equipment Subsidy',
    'State Scheme',
  ];

  const states = ['All States', 'Maharashtra', 'West Bengal', 'Punjab', 'Uttar Pradesh', 'Karnataka', 'Gujarat'];

  const filteredSchemes = schemes.filter((s) => {
    const matchCat = selectedCategory === 'All' || s.category === selectedCategory;
    const matchState =
      selectedState === 'All States' ||
      s.stateScope.toLowerCase().includes('all') ||
      s.stateScope.toLowerCase().includes(selectedState.toLowerCase());
    const matchProfile =
      !farmerCategory ||
      !s.eligibilityTags ||
      s.eligibilityTags.includes(farmerCategory) ||
      s.eligibilityTags.includes('all-crops');
    const q = searchQuery.toLowerCase();
    const matchSearch =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.schemeCode.toLowerCase().includes(q) ||
      s.shortDescription.toLowerCase().includes(q);
    const matchSaved = !onlySaved || savedSchemeIds.includes(s.id);
    return matchCat && matchState && matchProfile && matchSearch && matchSaved;
  });

  const translateSchemes = async () => {
    if (language === 'en' || filteredSchemes.length === 0) return;
    setTranslating(true);
    try {
      const targetSlice = filteredSchemes.slice(0, 6);
      const texts = targetSlice.flatMap((s) => [s.name, s.benefitAmount, s.fullDetails]);
      const resp = await fetch('/api/translate-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texts, targetLanguage: language }),
      });
      const json = await resp.json();
      if (Array.isArray(json.translations)) {
        const nextMap: Record<string, { name: string; benefit: string; details: string }> = { ...translatedMap };
        targetSlice.forEach((s, idx) => {
          nextMap[s.id] = {
            name: json.translations[idx * 3] || s.name,
            benefit: json.translations[idx * 3 + 1] || s.benefitAmount,
            details: json.translations[idx * 3 + 2] || s.fullDetails,
          };
        });
        setTranslatedMap(nextMap);
      }
    } finally {
      setTranslating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[#B45309] flex items-center gap-1.5">
            <Building2 className="w-4 h-4" />
            <span>Government Schemes, Subsidies & Farmer Welfare Finder</span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#142017] mt-1">
            Central & State Schemes for {farmProfile.state}
          </h1>
          <p className="text-xs text-[#445648] mt-1">
            Verified official portal links, document checklists, step-by-step application guides, and toll-free helplines.
          </p>
        </div>
        <div className="text-xs text-[#5A6B5E] text-right">
          <div>Always verify cut-off dates on official `.gov.in` portals</div>
        </div>
      </div>

      {/* Personalized Scheme Finder */}
      <div className="p-4 rounded-2xl bg-white border border-[#DDE5DA] space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[#142017]">
          <Filter className="w-4 h-4 text-[#15803D]" />
          <span>Personalized Scheme Finder</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block text-[11px] text-[#5A6B5E] mb-1">State Filter</label>
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2 text-[#142017]"
            >
              {states.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-[#5A6B5E] mb-1">Landholding / Category</label>
            <select
              value={farmerCategory}
              onChange={(e) => setFarmerCategory(e.target.value)}
              className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2 text-[#142017]"
            >
              <option value="small">Small Farmer (1 – 2 Hectares)</option>
              <option value="marginal">Marginal Farmer (&lt; 1 Hectare)</option>
              <option value="medium">Medium / Large Landholder</option>
              <option value="tenant">Tenant / Sharecropper</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-[#5A6B5E] mb-1">Search Scheme</label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#5A6B5E] absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="PM-KISAN, KCC, KUSUM, Insurance..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] pl-9 pr-3 py-2 text-[#142017]"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#14532D] text-white'
                    : 'bg-[#FAFBF9] border border-[#DDE5DA] text-[#445648] hover:bg-[#EDF3EC]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setOnlySaved((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer flex items-center gap-1.5 ${
                onlySaved
                  ? 'bg-[#14532D] text-white'
                  : 'bg-[#FAFBF9] border border-[#DDE5DA] text-[#14532D]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Saved ({savedSchemeIds.length})</span>
            </button>
            {language !== 'en' && (
              <button
                onClick={translateSchemes}
                disabled={translating}
                className="px-3 py-1.5 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] text-[#14532D] text-xs font-semibold cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
              >
                <Languages className="w-3.5 h-3.5" />
                <span>{translating ? 'Translating...' : 'Translate Schemes'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Schemes Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filteredSchemes.map((scheme) => {
          const isOpen = expandedId === scheme.id;
          const isSaved = savedSchemeIds.includes(scheme.id);
          const tr = translatedMap[scheme.id];
          return (
            <div
              key={scheme.id}
              className="p-5 rounded-2xl bg-white border border-[#DDE5DA] flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2 border-b border-[#E4EBE1] pb-3">
                  <div>
                    <div className="text-[11px] font-semibold text-[#B45309]">
                      {scheme.schemeCode} · {scheme.sponsoringGovt} · {scheme.stateScope}
                    </div>
                    <h2 className="font-display text-base font-bold text-[#142017] mt-1">
                      {tr?.name || scheme.name}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSavedScheme(scheme.id)}
                    className={`p-1.5 rounded-lg border cursor-pointer shrink-0 ${
                      isSaved
                        ? 'bg-[#DCFCE7] border-[#15803D] text-[#14532D]'
                        : 'bg-[#FAFBF9] border-[#DDE5DA] text-[#5A6B5E]'
                    }`}
                    title={isSaved ? 'Remove bookmark' : 'Save scheme'}
                  >
                    <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] flex items-start gap-2">
                  <Award className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
                  <span>
                    <strong>Benefit:</strong> {tr?.benefit || scheme.benefitAmount}
                  </span>
                </div>

                <p className="text-xs text-[#445648] leading-relaxed">{tr?.details || scheme.fullDetails}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1] space-y-1.5">
                    <div className="font-bold text-[#14532D] flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Eligibility</span>
                    </div>
                    <ul className="list-disc list-inside space-y-1 text-[#445648]">
                      {scheme.eligibilityCriteria.map((e, i) => (
                        <li key={i}>{e}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1] space-y-1.5">
                    <div className="font-bold text-[#142017] flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-[#15803D]" />
                      <span>Documents Needed</span>
                    </div>
                    <ul className="list-disc list-inside space-y-1 text-[#445648]">
                      {scheme.requiredDocuments.map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {scheme.steps && scheme.steps.length > 0 && (
                  <div>
                    <button
                      onClick={() => setExpandedId(isOpen ? null : scheme.id)}
                      className="text-xs font-semibold text-[#14532D] hover:underline cursor-pointer"
                    >
                      {isOpen ? 'Hide Step-by-Step Guide' : 'View Step-by-Step Application Guide'}
                    </button>
                    {isOpen && (
                      <ol className="mt-2 p-3 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] list-decimal list-inside space-y-1 text-xs text-[#14532D]">
                        {scheme.steps.map((st, idx) => (
                          <li key={idx}>{st}</li>
                        ))}
                      </ol>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#E4EBE1] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-0.5 text-[#5A6B5E]">
                  <div>
                    <strong>Deadline:</strong> {scheme.applicationDeadline}
                  </div>
                  <div className="inline-flex items-center gap-1.5">
                    <PhoneCall className="w-3.5 h-3.5 text-[#15803D]" />
                    <span>Helpline: {scheme.helplineNumber}</span>
                  </div>
                  <div className="text-[10px]">
                    Source: {scheme.sourceLabel} · Verified {scheme.lastVerified}
                  </div>
                </div>

                <a
                  href={scheme.officialPortalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white font-semibold whitespace-nowrap shrink-0"
                >
                  <span>Official Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
