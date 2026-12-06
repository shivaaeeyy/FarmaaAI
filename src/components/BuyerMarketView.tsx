import React, { useState } from 'react';
import { CheckCircle2, Handshake, PhoneCall, Plus, ShieldCheck } from 'lucide-react';
import { useFarmaa } from '../context/FarmaaContext';
import { ProduceListing } from '../types';

export const BuyerMarketView: React.FC = () => {
  const { authUser, farmProfile, produceListings, addProduceListing } = useFarmaa();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    cropName: 'Tomato',
    variety: 'Arka Rakshak',
    qualityGrade: 'Grade A (Export / Premium)' as ProduceListing['qualityGrade'],
    quantityQuintals: '30',
    expectedPricePerQuintal: '2500',
    pickupLocation: [farmProfile.villageOrCity, farmProfile.district].filter(Boolean).join(', ') || 'District Hub',
    availableFrom: new Date().toISOString().split('T')[0],
    farmerContact: authUser?.phone || '',
  });

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.cropName.trim()) return;
    addProduceListing({
      id: `LIST_${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString().split('T')[0],
      cropName: form.cropName.trim(),
      variety: form.variety.trim() || 'Standard',
      qualityGrade: form.qualityGrade,
      quantityQuintals: Math.max(1, Number(form.quantityQuintals) || 10),
      expectedPricePerQuintal: Math.max(100, Number(form.expectedPricePerQuintal) || 1500),
      pickupLocation: form.pickupLocation,
      availableFrom: form.availableFrom,
      farmerContact: form.farmerContact,
      inquiriesCount: 0,
      verifiedBuyerOffers: [
        {
          buyerId: `BUY_${Date.now()}`,
          buyerName: 'District FPO Direct Procurement Desk',
          buyerType: 'FPO Aggregator',
          location: farmProfile.district,
          offeredPricePerQuintal: Math.max(100, Number(form.expectedPricePerQuintal) || 1500),
          verifiedBadge: true,
          phone: '1800-180-1551',
        },
      ],
    });
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[#15803D] flex items-center gap-1.5">
            <Handshake className="w-4 h-4" />
            <span>Farmer-to-Buyer Direct Harvest Connect</span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#142017] mt-1">
            Publish Farm Produce & Connect With Verified Buyers / FPOs
          </h1>
          <p className="text-xs text-[#445648] mt-1">
            List harvest lots directly without middlemen. Verify buyer credentials and settle payments via bank/e-NAM receipts directly.
          </p>
        </div>

        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>List Harvest Produce</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handlePublish}
          className="p-5 rounded-2xl bg-white border border-[#15803D] space-y-4 text-xs"
        >
          <h2 className="font-display font-bold text-base text-[#142017]">
            New Direct Produce Listing
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] text-[#5A6B5E] mb-1">Crop</label>
              <input
                type="text"
                value={form.cropName}
                onChange={(e) => setForm({ ...form, cropName: e.target.value })}
                className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#5A6B5E] mb-1">Variety</label>
              <input
                type="text"
                value={form.variety}
                onChange={(e) => setForm({ ...form, variety: e.target.value })}
                className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#5A6B5E] mb-1">Quality Grade</label>
              <select
                value={form.qualityGrade}
                onChange={(e) => setForm({ ...form, qualityGrade: e.target.value as any })}
                className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2"
              >
                <option>Grade A (Export / Premium)</option>
                <option>Grade B (FAQ Standard)</option>
                <option>Organic Certified</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#5A6B5E] mb-1">Quantity (Quintals)</label>
              <input
                type="number"
                value={form.quantityQuintals}
                onChange={(e) => setForm({ ...form, quantityQuintals: e.target.value })}
                className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#5A6B5E] mb-1">
                Expected Price (₹ / Quintal)
              </label>
              <input
                type="number"
                value={form.expectedPricePerQuintal}
                onChange={(e) => setForm({ ...form, expectedPricePerQuintal: e.target.value })}
                className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#5A6B5E] mb-1">Pickup Location</label>
              <input
                type="text"
                value={form.pickupLocation}
                onChange={(e) => setForm({ ...form, pickupLocation: e.target.value })}
                className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#5A6B5E] mb-1">Available From</label>
              <input
                type="date"
                value={form.availableFrom}
                onChange={(e) => setForm({ ...form, availableFrom: e.target.value })}
                className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2"
              />
            </div>
            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-[#14532D] text-white font-semibold cursor-pointer"
              >
                Publish Listing
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {produceListings.map((item) => (
          <div
            key={item.id}
            className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E4EBE1] pb-3">
              <div>
                <div className="text-[11px] font-semibold text-[#15803D]">
                  {item.qualityGrade} · Pickup: {item.pickupLocation}
                </div>
                <h2 className="font-display text-lg font-bold text-[#142017] mt-0.5">
                  {item.cropName} — {item.variety} ({item.quantityQuintals} Quintals)
                </h2>
                <div className="text-xs text-[#5A6B5E]">
                  Available from {item.availableFrom} · Contact {item.farmerContact}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] text-[#5A6B5E] uppercase">Expected Rate</div>
                <div className="font-display text-xl font-extrabold text-[#14532D] tabular-nums">
                  ₹{item.expectedPricePerQuintal.toLocaleString()} / Qtl
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-[#142017] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                <span>Verified Buyer & FPO Directory Matches</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {item.verifiedBuyerOffers.map((b) => (
                  <div
                    key={b.buyerId}
                    className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1] flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-bold text-[#142017] flex items-center gap-1.5">
                        <span>{b.buyerName}</span>
                        {b.verifiedBadge && <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />}
                      </div>
                      <div className="text-[#5A6B5E]">
                        {b.buyerType} · {b.location}
                      </div>
                      <div className="font-mono font-semibold text-[#14532D] mt-0.5 tabular-nums">
                        Indicative Bid: ₹{b.offeredPricePerQuintal.toLocaleString()} / Qtl
                      </div>
                    </div>
                    <a
                      href={`tel:${b.phone}`}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#14532D] text-white font-semibold shrink-0"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>Call</span>
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
