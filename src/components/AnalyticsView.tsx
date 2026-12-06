import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Calculator,
  Search,
  Sparkles,
  TrendingUp,
  Truck,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { MarketCropAnalytics } from '../types';
import { useFarmaa } from '../context/FarmaaContext';

export const AnalyticsView: React.FC = () => {
  const { setActiveTab } = useFarmaa();
  const [commodities, setCommodities] = useState<Record<string, MarketCropAnalytics>>({});
  const [selectedCrop, setSelectedCrop] = useState<string>('Tomato');
  const [mandiSearch, setMandiSearch] = useState<string>('');
  const [stateFilter, setStateFilter] = useState<string>('All');
  const [sourceLabel, setSourceLabel] = useState<string>('Loading Agmarknet / CACP reference...');
  const [isLive, setIsLive] = useState<boolean>(false);

  // Transport vs Net Proceeds Calculator
  const [quantityQuintals, setQuantityQuintals] = useState<number>(25);
  const [transportRatePerKm, setTransportRatePerKm] = useState<number>(24);

  useEffect(() => {
    fetch(`/api/analytics?crop=${encodeURIComponent(selectedCrop)}`)
      .then((r) => r.json())
      .then((json) => {
        if (json.commodities) setCommodities(json.commodities);
        if (json.source) setSourceLabel(json.source);
        setIsLive(Boolean(json.isLive));
      })
      .catch(() => {});
  }, [selectedCrop]);

  const cropKeys = Object.keys(commodities);
  const activeData = commodities[selectedCrop] || commodities[cropKeys[0]];

  if (!activeData) {
    return (
      <div className="p-8 rounded-2xl bg-white border border-[#DDE5DA] text-center text-xs text-[#5A6B5E]">
        Loading mandi price intelligence...
      </div>
    );
  }

  const states = ['All', ...Array.from(new Set(activeData.apmcMandiRates.map((m) => m.state)))];
  const filteredMandis = activeData.apmcMandiRates.filter((m) => {
    const matchState = stateFilter === 'All' || m.state === stateFilter;
    const q = mandiSearch.toLowerCase();
    const matchSearch =
      !q ||
      m.mandiName.toLowerCase().includes(q) ||
      (m.district || '').toLowerCase().includes(q) ||
      m.state.toLowerCase().includes(q);
    return matchState && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[#15803D] flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4" />
            <span>Mandi Prices & Crop Market Intelligence</span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#142017] mt-1">
            {activeData.cropName} — Market Rates, MSP Benchmark & Net Realization
          </h1>
          <p className="text-xs text-[#5A6B5E] mt-1">
            {isLive ? 'Live Agmarknet Feed' : 'Reference Snapshot'} · {sourceLabel} · Updated:{' '}
            {activeData.lastUpdated || 'Reference'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value)}
            className="rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2 text-xs font-semibold text-[#142017]"
          >
            {cropKeys.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>

          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2 text-xs font-semibold text-[#142017]"
          >
            {states.map((st) => (
              <option key={st} value={st}>
                {st === 'All' ? 'All States' : st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Price & MSP Separation Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white border border-[#DDE5DA] space-y-1">
          <div className="text-xs text-[#5A6B5E] font-semibold">Mandi Modal Rate (Ref)</div>
          <div className="font-display text-2xl font-extrabold text-[#142017] tabular-nums">
            ₹{activeData.currentPricePerQuintal.toLocaleString()}{' '}
            <span className="text-xs font-normal text-[#5A6B5E]">/ Qtl</span>
          </div>
          <div className="text-xs text-[#15803D] font-semibold inline-flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{activeData.priceTrend}</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#DDE5DA] space-y-1">
          <div className="text-xs text-[#5A6B5E] font-semibold">Official Govt MSP (Separate)</div>
          <div className="font-display text-2xl font-extrabold text-[#14532D] tabular-nums">
            {activeData.mspPerQuintal
              ? `₹${activeData.mspPerQuintal.toLocaleString()}`
              : 'Not under MSP'}
          </div>
          <div className="text-[11px] text-[#445648]">
            {activeData.mspSeason || 'Verify CACP schedule'}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#DDE5DA] space-y-1">
          <div className="text-xs text-[#5A6B5E] font-semibold">Next-Month Projection</div>
          <div className="font-display text-2xl font-extrabold text-[#15803D] tabular-nums">
            ₹{activeData.predictedPriceNextMonth.toLocaleString()}{' '}
            <span className="text-xs font-normal text-[#5A6B5E]">/ Qtl</span>
          </div>
          <div className="text-xs text-[#445648]">
            Demand: {activeData.demandStatus} · Supply: {activeData.supplyStatus}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#DDE5DA] space-y-1">
          <div className="text-xs text-[#5A6B5E] font-semibold">Peak Seasonal Window</div>
          <div className="font-display text-base font-bold text-[#B45309] pt-1">
            {activeData.bestSellingMonth}
          </div>
          <div className="text-xs text-[#445648]">
            Est. margin indicator: {activeData.expectedProfitMarginPct}%
          </div>
        </div>
      </div>

      {/* Price Trajectory Chart + Advisory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-3">
          <div className="flex items-center justify-between border-b border-[#E4EBE1] pb-2.5">
            <h3 className="font-display font-bold text-base text-[#142017]">
              Historical & Projected Price Curve (₹ / Quintal)
            </h3>
            <span className="text-[11px] text-[#5A6B5E]">Reference Trend</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activeData.historicalPricePoints}>
                <defs>
                  <linearGradient id="farmaaPriceGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#15803D" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#15803D" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4EBE1" />
                <XAxis dataKey="month" stroke="#5A6B5E" fontSize={11} />
                <YAxis stroke="#5A6B5E" fontSize={11} domain={['dataMin - 150', 'dataMax + 150']} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#DDE5DA',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="price"
                  stroke="#15803D"
                  fill="url(#farmaaPriceGrad)"
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-4">
          <h3 className="font-display font-bold text-base text-[#142017] flex items-center gap-2 border-b border-[#E4EBE1] pb-2.5">
            <Sparkles className="w-4 h-4 text-[#15803D]" />
            <span>Harvest & Selling Guidance</span>
          </h3>
          <p className="text-xs text-[#2C3E30] leading-relaxed p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
            {activeData.harvestTimingAdvisory}
          </p>

          {/* Net Proceeds vs Transport Cost Calculator */}
          <div className="p-3.5 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] space-y-2.5 text-xs">
            <div className="font-bold text-[#14532D] flex items-center gap-1.5">
              <Calculator className="w-4 h-4" />
              <span>Transport Cost vs. Net Proceeds Estimator</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] text-[#445648] mb-0.5">
                  Load Quantity (Quintals)
                </label>
                <input
                  type="number"
                  min={1}
                  value={quantityQuintals}
                  onChange={(e) => setQuantityQuintals(Math.max(1, Number(e.target.value)))}
                  className="w-full rounded-lg border border-[#DDE5DA] bg-white px-2.5 py-1.5 font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#445648] mb-0.5">
                  Vehicle Rate (₹ / km)
                </label>
                <input
                  type="number"
                  min={10}
                  value={transportRatePerKm}
                  onChange={(e) => setTransportRatePerKm(Math.max(10, Number(e.target.value)))}
                  className="w-full rounded-lg border border-[#DDE5DA] bg-white px-2.5 py-1.5 font-mono tabular-nums"
                />
              </div>
            </div>
            <button
              onClick={() => setActiveTab('transport')}
              className="w-full py-2 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Plan Dispatch in FARMAA MOVE</span>
            </button>
          </div>
        </div>
      </div>

      {/* APMC Mandi Comparison Table */}
      <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-display font-bold text-base text-[#142017]">
            Nearby APMC Mandi Rate & Net Realization Comparison ({quantityQuintals} Qtl)
          </h3>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#5A6B5E] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Filter mandi or district..."
              value={mandiSearch}
              onChange={(e) => setMandiSearch(e.target.value)}
              className="w-full bg-[#FAFBF9] border border-[#DDE5DA] rounded-xl pl-8 pr-3 py-1.5 text-xs"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E4EBE1] text-[#5A6B5E] text-[11px] uppercase">
                <th className="py-2.5 px-3">Mandi / Market Yard</th>
                <th className="py-2.5 px-3 text-right">Distance</th>
                <th className="py-2.5 px-3 text-right">Min – Max (₹/Qtl)</th>
                <th className="py-2.5 px-3 text-right">Modal Rate</th>
                <th className="py-2.5 px-3 text-right">Est. Transport</th>
                <th className="py-2.5 px-3 text-right">Est. Net Proceeds</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4EBE1]">
              {filteredMandis.map((m, idx) => {
                const dist = m.distanceKm ?? 35;
                const estTransport = Math.round(450 + dist * transportRatePerKm);
                const gross = m.modalPrice * quantityQuintals;
                const net = gross - estTransport;
                return (
                  <tr key={idx} className="hover:bg-[#FAFBF9]">
                    <td className="py-2.5 px-3">
                      <div className="font-bold text-[#142017]">{m.mandiName}</div>
                      <div className="text-[11px] text-[#5A6B5E]">
                        {m.district ? `${m.district}, ` : ''}
                        {m.state}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#445648]">
                      ~{dist} km
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#445648]">
                      ₹{m.minPrice} – ₹{m.maxPrice}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold text-[#14532D]">
                      ₹{m.modalPrice}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#B45309]">
                      -₹{estTransport.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-extrabold text-[#142017]">
                      ₹{net.toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
