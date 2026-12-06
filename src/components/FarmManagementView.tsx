import React, { useState } from 'react';
import {
  Calculator,
  Calendar,
  FlaskConical,
  Plus,
  Save,
  Sprout,
  Wallet,
} from 'lucide-react';
import { useFarmaa } from '../context/FarmaaContext';
import { FarmExpense, FieldRecord } from '../types';

type SubSection = 'plots' | 'calculators' | 'soil' | 'ledger';

export const FarmManagementView: React.FC = () => {
  const {
    language,
    farmProfile,
    setFarmProfile,
    fields,
    setFields,
    expenses,
    setExpenses,
    incomes,
    soilRecords,
    addSoilRecord,
  } = useFarmaa();

  const [subTab, setSubTab] = useState<SubSection>('plots');
  const [profileSavedMsg, setProfileSavedMsg] = useState('');

  // Add plot form
  const [showAddPlot, setShowAddPlot] = useState(false);
  const [newPlot, setNewPlot] = useState({
    fieldName: '',
    cropName: 'Tomato',
    variety: '',
    areaAcres: '2.0',
    plantingDate: new Date().toISOString().split('T')[0],
    expectedHarvestDate: '',
  });

  // Add expense form
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [newExpense, setNewExpense] = useState({
    fieldName: fields[0]?.fieldName || 'Main Plot',
    category: 'Seeds',
    description: '',
    amount: '',
  });

  // Input & Yield Calculator state
  const [calcCrop, setCalcCrop] = useState<'Tomato' | 'Wheat' | 'Potato' | 'Paddy'>('Tomato');
  const [calcAcres, setCalcAcres] = useState<number>(2);

  // Soil Health Assistant state
  const [soilForm, setSoilForm] = useState({
    fieldName: fields[0]?.fieldName || 'North Plot A',
    nitrogenKgHa: 210,
    phosphorusKgHa: 14,
    potassiumKgHa: 165,
    ph: 6.6,
    organicCarbonPct: 0.48,
    ecDsM: 0.42,
    cropName: 'Tomato',
  });
  const [soilLoading, setSoilLoading] = useState(false);

  const totalExpense = expenses.reduce((s, e) => s + e.amount, 0);
  const totalIncome = incomes.reduce((s, i) => s + i.totalIncome, 0);
  const netProfit = totalIncome - totalExpense;

  const cropRates: Record<
    string,
    { seedKgPerAcre: string; npkPerAcre: string; yieldQtlPerAcre: number; calendarNote: string }
  > = {
    Tomato: {
      seedKgPerAcre: '0.08 – 0.10 kg (nursery seed)',
      npkPerAcre: '50 kg N : 25 kg P₂O₅ : 25 kg K₂O (split fertigation)',
      yieldQtlPerAcre: 110,
      calendarNote: 'Transplant at 25 days · Staking day 30 · Flowering day 40 · First pick day 65',
    },
    Potato: {
      seedKgPerAcre: '800 – 1000 kg (seed tubers)',
      npkPerAcre: '60 kg N : 40 kg P₂O₅ : 50 kg K₂O',
      yieldQtlPerAcre: 95,
      calendarNote: 'Earthing up day 30 · Blight scouting weekly · Dehaulming day 85 · Harvest day 95',
    },
    Wheat: {
      seedKgPerAcre: '40 – 45 kg (certified seed)',
      npkPerAcre: '50 kg N : 25 kg P₂O₅ : 15 kg K₂O',
      yieldQtlPerAcre: 20,
      calendarNote: 'CRI Irrigation day 21 · Tillering top-dress day 35 · Milk stage day 95 · Harvest day 125',
    },
    Paddy: {
      seedKgPerAcre: '12 – 15 kg (nursery transplant)',
      npkPerAcre: '48 kg N : 24 kg P₂O₅ : 24 kg K₂O',
      yieldQtlPerAcre: 24,
      calendarNote: 'Transplant day 25 · Active tillering day 45 · Panicle initiation day 65 · Harvest day 120',
    },
  };

  const handleAddPlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlot.fieldName.trim()) return;
    const rec: FieldRecord = {
      id: `FLD_${Date.now()}`,
      fieldName: newPlot.fieldName.trim(),
      cropName: newPlot.cropName,
      variety: newPlot.variety || 'Standard Certified',
      areaAcres: Math.max(0.2, Number(newPlot.areaAcres) || 1),
      plantingDate: newPlot.plantingDate,
      expectedHarvestDate: newPlot.expectedHarvestDate || '2026-07-15',
      currentStage: 'Sowing',
      healthScore: 95,
      recentPestDisease: 'Newly logged plot',
    };
    setFields((prev) => [rec, ...prev]);
    setShowAddPlot(false);
    setNewPlot({ ...newPlot, fieldName: '', variety: '' });
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpense.description.trim() || !newExpense.amount) return;
    const item: FarmExpense = {
      id: `EXP_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      fieldName: newExpense.fieldName,
      category: newExpense.category as any,
      description: newExpense.description.trim(),
      amount: Math.max(0, Number(newExpense.amount) || 0),
    };
    setExpenses((prev) => [item, ...prev]);
    setNewExpense({ ...newExpense, description: '', amount: '' });
    setShowAddExpense(false);
  };

  const handleAnalyzeSoil = async (e: React.FormEvent) => {
    e.preventDefault();
    setSoilLoading(true);
    try {
      const resp = await fetch('/api/soil-health', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...soilForm, language }),
      });
      const json = await resp.json();
      addSoilRecord({
        id: `SOIL_${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        ...soilForm,
        interpretation: json.interpretation,
      });
    } catch {
      // ignore
    } finally {
      setSoilLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner + Sub-navigation */}
      <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[#15803D] flex items-center gap-1.5">
              <Sprout className="w-4 h-4" />
              <span>My Farm · Plots, Soil Health, Crop Calendar & Accounts</span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#142017] mt-1">
              {farmProfile.farmName} — {farmProfile.totalAreaAcres} Acres ({farmProfile.district},{' '}
              {farmProfile.state})
            </h1>
          </div>

          <div className="flex flex-wrap gap-1.5 text-xs">
            {[
              { id: 'plots' as SubSection, label: 'Profile & Plots', icon: <Sprout className="w-3.5 h-3.5" /> },
              { id: 'calculators' as SubSection, label: 'Calculators & Calendar', icon: <Calculator className="w-3.5 h-3.5" /> },
              { id: 'soil' as SubSection, label: 'Soil Health Assistant', icon: <FlaskConical className="w-3.5 h-3.5" /> },
              { id: 'ledger' as SubSection, label: 'Expense & Profit Ledger', icon: <Wallet className="w-3.5 h-3.5" /> },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSubTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-semibold cursor-pointer transition ${
                  subTab === tab.id
                    ? 'bg-[#14532D] text-white'
                    : 'bg-[#FAFBF9] border border-[#DDE5DA] text-[#445648] hover:bg-[#EDF3EC]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 1. PROFILE & PLOTS */}
      {subTab === 'plots' && (
        <div className="space-y-5">
          <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-4">
            <div className="flex items-center justify-between border-b border-[#E4EBE1] pb-2.5">
              <h2 className="font-display font-bold text-base text-[#142017]">
                Saved Farm Profile (Used by Weather & AI Assistant)
              </h2>
              {profileSavedMsg && (
                <span className="text-xs font-semibold text-[#15803D]">{profileSavedMsg}</span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block text-[11px] text-[#5A6B5E] mb-1">Farmer Name</label>
                <input
                  type="text"
                  value={farmProfile.farmerName}
                  onChange={(e) => setFarmProfile({ ...farmProfile, farmerName: e.target.value })}
                  className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#5A6B5E] mb-1">Farm Name</label>
                <input
                  type="text"
                  value={farmProfile.farmName}
                  onChange={(e) => setFarmProfile({ ...farmProfile, farmName: e.target.value })}
                  className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#5A6B5E] mb-1">District</label>
                <input
                  type="text"
                  value={farmProfile.district}
                  onChange={(e) => setFarmProfile({ ...farmProfile, district: e.target.value })}
                  className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#5A6B5E] mb-1">State</label>
                <input
                  type="text"
                  value={farmProfile.state}
                  onChange={(e) => setFarmProfile({ ...farmProfile, state: e.target.value })}
                  className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#5A6B5E] mb-1">Total Area (Acres)</label>
                <input
                  type="number"
                  step="0.5"
                  value={farmProfile.totalAreaAcres}
                  onChange={(e) =>
                    setFarmProfile({ ...farmProfile, totalAreaAcres: Number(e.target.value) || 1 })
                  }
                  className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2 font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#5A6B5E] mb-1">Soil Type</label>
                <select
                  value={farmProfile.soilType}
                  onChange={(e) =>
                    setFarmProfile({ ...farmProfile, soilType: e.target.value as any })
                  }
                  className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2"
                >
                  <option>Alluvial</option>
                  <option>Black Cotton (Regur)</option>
                  <option>Red & Yellow</option>
                  <option>Laterite</option>
                  <option>Sandy Loam</option>
                  <option>Clay Loam</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[#5A6B5E] mb-1">Irrigation Method</label>
                <select
                  value={farmProfile.irrigationMethod}
                  onChange={(e) =>
                    setFarmProfile({ ...farmProfile, irrigationMethod: e.target.value as any })
                  }
                  className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2"
                >
                  <option>Drip</option>
                  <option>Sprinkler</option>
                  <option>Canal / Flood</option>
                  <option>Tube Well</option>
                  <option>Rainfed</option>
                </select>
              </div>
              <div className="flex items-end">
                <button
                  onClick={() => {
                    setProfileSavedMsg('Farm profile saved offline & synced');
                    setTimeout(() => setProfileSavedMsg(''), 3000);
                  }}
                  className="w-full py-2 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Farm Details</span>
                </button>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-[#142017]">
                Active Crop Plots ({fields.length})
              </h3>
              <button
                onClick={() => setShowAddPlot((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#14532D] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Plot</span>
              </button>
            </div>

            {showAddPlot && (
              <form
                onSubmit={handleAddPlot}
                className="p-4 rounded-xl bg-[#FAFBF9] border border-[#DDE5DA] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs"
              >
                <input
                  type="text"
                  placeholder="Plot Name (e.g. East Plot C)"
                  value={newPlot.fieldName}
                  onChange={(e) => setNewPlot({ ...newPlot, fieldName: e.target.value })}
                  className="rounded-lg border border-[#DDE5DA] bg-white px-3 py-2"
                  required
                />
                <input
                  type="text"
                  placeholder="Crop Name (e.g. Onion)"
                  value={newPlot.cropName}
                  onChange={(e) => setNewPlot({ ...newPlot, cropName: e.target.value })}
                  className="rounded-lg border border-[#DDE5DA] bg-white px-3 py-2"
                  required
                />
                <input
                  type="number"
                  step="0.25"
                  placeholder="Acres"
                  value={newPlot.areaAcres}
                  onChange={(e) => setNewPlot({ ...newPlot, areaAcres: e.target.value })}
                  className="rounded-lg border border-[#DDE5DA] bg-white px-3 py-2"
                />
                <button
                  type="submit"
                  className="sm:col-span-3 py-2 rounded-lg bg-[#14532D] text-white font-semibold cursor-pointer"
                >
                  Save Plot
                </button>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {fields.map((f) => (
                <div
                  key={f.id}
                  className="p-4 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1] space-y-2"
                >
                  <div className="flex items-center justify-between border-b border-[#E4EBE1] pb-2">
                    <div>
                      <div className="font-bold text-sm text-[#142017]">{f.fieldName}</div>
                      <div className="text-[#5A6B5E]">
                        {f.cropName} · {f.variety} ({f.areaAcres} Acres)
                      </div>
                    </div>
                    <span className="font-semibold text-[#15803D]">{f.currentStage}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-[#5A6B5E]">Planted:</span>{' '}
                      <strong className="font-mono">{f.plantingDate}</strong>
                    </div>
                    <div>
                      <span className="text-[#5A6B5E]">Est. Harvest:</span>{' '}
                      <strong className="font-mono text-[#14532D]">
                        {f.expectedHarvestDate}
                      </strong>
                    </div>
                  </div>
                  <div className="text-[11px] text-[#445648]">
                    Status: <strong>{f.recentPestDisease}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. CALCULATORS & CROP CALENDAR */}
      {subTab === 'calculators' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-4">
            <h2 className="font-display font-bold text-base text-[#142017] flex items-center gap-2">
              <Calculator className="w-4 h-4 text-[#15803D]" />
              <span>Seed, Fertilizer & Expected Yield Calculator</span>
            </h2>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[11px] text-[#5A6B5E] mb-1">Crop</label>
                <select
                  value={calcCrop}
                  onChange={(e) => setCalcCrop(e.target.value as any)}
                  className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2"
                >
                  <option value="Tomato">Tomato</option>
                  <option value="Potato">Potato</option>
                  <option value="Wheat">Wheat</option>
                  <option value="Paddy">Paddy (Rice)</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[#5A6B5E] mb-1">Plot Area (Acres)</label>
                <input
                  type="number"
                  min={0.5}
                  step={0.5}
                  value={calcAcres}
                  onChange={(e) => setCalcAcres(Math.max(0.25, Number(e.target.value)))}
                  className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2 font-mono tabular-nums"
                />
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
                <div className="text-[#5A6B5E]">Recommended Seed Rate (Per Acre)</div>
                <div className="font-bold text-[#142017] mt-0.5">
                  {cropRates[calcCrop].seedKgPerAcre}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
                <div className="text-[#5A6B5E]">Baseline NPK Dose (Adjust with Soil Health Card)</div>
                <div className="font-bold text-[#142017] mt-0.5">
                  {cropRates[calcCrop].npkPerAcre}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0]">
                <div className="text-[#14532D]">Estimated Benchmark Harvest ({calcAcres} Acres)</div>
                <div className="font-display font-extrabold text-lg text-[#14532D] tabular-nums mt-0.5">
                  ~{Math.round(cropRates[calcCrop].yieldQtlPerAcre * calcAcres)} Quintals
                </div>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-4">
            <h2 className="font-display font-bold text-base text-[#142017] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#B45309]" />
              <span>Crop Stage Calendar ({calcCrop})</span>
            </h2>
            <p className="text-xs text-[#445648] leading-relaxed p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
              {cropRates[calcCrop].calendarNote}
            </p>
            <div className="space-y-2 text-xs">
              {fields.map((f) => (
                <div
                  key={f.id}
                  className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1] flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-[#142017]">{f.fieldName}</div>
                    <div className="text-[#5A6B5E]">Target Harvest: {f.expectedHarvestDate}</div>
                  </div>
                  <span className="font-semibold text-[#15803D]">{f.currentStage}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. SOIL HEALTH ASSISTANT */}
      {subTab === 'soil' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={handleAnalyzeSoil}
            className="lg:col-span-5 p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-3 text-xs"
          >
            <h2 className="font-display font-bold text-base text-[#142017] flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-[#15803D]" />
              <span>Soil Health Card Analyzer</span>
            </h2>
            <p className="text-[#445648]">
              Enter values from your Soil Health Card or lab test to get deficiency and organic amendment guidance.
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-[#5A6B5E] mb-1">Crop</label>
                <input
                  type="text"
                  value={soilForm.cropName}
                  onChange={(e) => setSoilForm({ ...soilForm, cropName: e.target.value })}
                  className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-1.5"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#5A6B5E] mb-1">Nitrogen (N kg/ha)</label>
                <input
                  type="number"
                  value={soilForm.nitrogenKgHa}
                  onChange={(e) =>
                    setSoilForm({ ...soilForm, nitrogenKgHa: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-1.5 font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#5A6B5E] mb-1">Phosphorus (P kg/ha)</label>
                <input
                  type="number"
                  value={soilForm.phosphorusKgHa}
                  onChange={(e) =>
                    setSoilForm({ ...soilForm, phosphorusKgHa: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-1.5 font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#5A6B5E] mb-1">Potassium (K kg/ha)</label>
                <input
                  type="number"
                  value={soilForm.potassiumKgHa}
                  onChange={(e) =>
                    setSoilForm({ ...soilForm, potassiumKgHa: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-1.5 font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#5A6B5E] mb-1">Soil pH</label>
                <input
                  type="number"
                  step="0.1"
                  value={soilForm.ph}
                  onChange={(e) => setSoilForm({ ...soilForm, ph: Number(e.target.value) })}
                  className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-1.5 font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#5A6B5E] mb-1">Organic Carbon (%)</label>
                <input
                  type="number"
                  step="0.05"
                  value={soilForm.organicCarbonPct}
                  onChange={(e) =>
                    setSoilForm({ ...soilForm, organicCarbonPct: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-1.5 font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={soilLoading}
              className="w-full py-2.5 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white font-semibold cursor-pointer"
            >
              {soilLoading ? 'Analyzing Soil Parameters...' : 'Interpret Soil Report'}
            </button>
          </form>

          <div className="lg:col-span-7 p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-3">
            <h3 className="font-display font-bold text-base text-[#142017]">
              Soil Interpretations ({soilRecords.length})
            </h3>
            {soilRecords.length === 0 ? (
              <div className="text-xs text-[#5A6B5E] py-6">
                Submit your NPK and pH readings on the left to generate a soil fertility & amendment plan.
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                {soilRecords.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-4 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1] space-y-2"
                  >
                    <div className="flex justify-between font-bold text-[#142017]">
                      <span>
                        {rec.fieldName} · {rec.date}
                      </span>
                      <span className="font-mono text-[#15803D]">
                        N:{rec.nitrogenKgHa} P:{rec.phosphorusKgHa} K:{rec.potassiumKgHa} · pH {rec.ph}
                      </span>
                    </div>
                    {rec.interpretation && (
                      <>
                        <p className="text-[#2C3E30] leading-relaxed">{rec.interpretation.summary}</p>
                        {rec.interpretation.deficiencies.length > 0 && (
                          <div>
                            <strong className="text-[#B45309]">Flags:</strong>{' '}
                            {rec.interpretation.deficiencies.join(' · ')}
                          </div>
                        )}
                        <ul className="list-disc list-inside text-[#445648] space-y-0.5">
                          {rec.interpretation.recommendations.map((r, i) => (
                            <li key={i}>{r}</li>
                          ))}
                          {rec.interpretation.organicAmendments.map((o, i) => (
                            <li key={`org_${i}`}>{o}</li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. EXPENSE & PROFIT LEDGER */}
      {subTab === 'ledger' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-white border border-[#DDE5DA]">
              <div className="text-xs text-[#5A6B5E]">Total Sales Revenue</div>
              <div className="font-display text-2xl font-extrabold text-[#15803D] tabular-nums mt-1">
                ₹{totalIncome.toLocaleString()}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white border border-[#DDE5DA]">
              <div className="text-xs text-[#5A6B5E]">Total Input Expenses</div>
              <div className="font-display text-2xl font-extrabold text-[#B45309] tabular-nums mt-1">
                ₹{totalExpense.toLocaleString()}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white border border-[#DDE5DA]">
              <div className="text-xs text-[#5A6B5E]">Net Farm Balance</div>
              <div
                className={`font-display text-2xl font-extrabold tabular-nums mt-1 ${
                  netProfit >= 0 ? 'text-[#14532D]' : 'text-red-700'
                }`}
              >
                ₹{netProfit.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-[#142017]">
                Farm Expense Ledger
              </h3>
              <button
                onClick={() => setShowAddExpense((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#14532D] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Log Expense</span>
              </button>
            </div>

            {showAddExpense && (
              <form
                onSubmit={handleAddExpense}
                className="p-4 rounded-xl bg-[#FAFBF9] border border-[#DDE5DA] grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs"
              >
                <select
                  value={newExpense.fieldName}
                  onChange={(e) => setNewExpense({ ...newExpense, fieldName: e.target.value })}
                  className="rounded-lg border border-[#DDE5DA] bg-white px-2.5 py-2"
                >
                  {fields.map((f) => (
                    <option key={f.id} value={f.fieldName}>
                      {f.fieldName}
                    </option>
                  ))}
                </select>
                <select
                  value={newExpense.category}
                  onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
                  className="rounded-lg border border-[#DDE5DA] bg-white px-2.5 py-2"
                >
                  <option>Seeds</option>
                  <option>Fertilizers</option>
                  <option>Pesticides</option>
                  <option>Irrigation</option>
                  <option>Labor</option>
                  <option>Machinery</option>
                  <option>Transport</option>
                </select>
                <input
                  type="text"
                  placeholder="Description"
                  value={newExpense.description}
                  onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                  className="rounded-lg border border-[#DDE5DA] bg-white px-2.5 py-2"
                  required
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="₹ Amount"
                    value={newExpense.amount}
                    onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                    className="w-full rounded-lg border border-[#DDE5DA] bg-white px-2.5 py-2"
                    required
                  />
                  <button
                    type="submit"
                    className="px-3 py-2 rounded-lg bg-[#14532D] text-white font-semibold cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#E4EBE1] text-[#5A6B5E] text-[11px] uppercase">
                    <th className="py-2 px-3">Date</th>
                    <th className="py-2 px-3">Plot</th>
                    <th className="py-2 px-3">Category</th>
                    <th className="py-2 px-3">Description</th>
                    <th className="py-2 px-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4EBE1]">
                  {expenses.map((exp) => (
                    <tr key={exp.id}>
                      <td className="py-2 px-3 font-mono text-[#5A6B5E]">{exp.date}</td>
                      <td className="py-2 px-3 font-semibold text-[#142017]">{exp.fieldName}</td>
                      <td className="py-2 px-3 text-[#15803D] font-semibold">{exp.category}</td>
                      <td className="py-2 px-3 text-[#445648]">{exp.description}</td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-[#B45309] tabular-nums">
                        ₹{exp.amount.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
