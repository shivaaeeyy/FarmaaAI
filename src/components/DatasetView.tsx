import React, { useState } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { 
  Database, 
  Sliders, 
  AlertOctagon, 
  CheckCircle2, 
  Image as ImageIcon,
  RotateCw,
  Sparkles,
  Maximize2
} from 'lucide-react';
import { generateBenchmarkDatasetSummary } from '../dataset/datasetEngine';
import { ASSETS } from '../assets/leafSamples';

export const DatasetView: React.FC = () => {
  const datasetSummary = generateBenchmarkDatasetSummary();
  const [selectedCropFilter, setSelectedCropFilter] = useState<string>('All');
  const [activeAugmentation, setActiveAugmentation] = useState<string>('Original');

  const filteredClasses = selectedCropFilter === 'All'
    ? datasetSummary.classes
    : datasetSummary.classes.filter(c => c.cropName === selectedCropFilter);

  const splitData = [
    { name: 'Train Set (70%)', count: datasetSummary.trainCount, color: '#10b981' },
    { name: 'Val Set (15%)', count: datasetSummary.valCount, color: '#3b82f6' },
    { name: 'Test Set (15%)', count: datasetSummary.testCount, color: '#f59e0b' },
  ];

  return (
    <div className="space-y-6 pb-6">
      {/* Header */}
      <div className="p-5 rounded bg-[#111318] border border-white/10 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 font-mono font-bold text-xs uppercase tracking-widest">
            <Database className="w-4 h-4" />
            <span>Dataset Processing & Exploratory Data Analysis</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-1 font-sans">
            PlantVillage Benchmark & Agricultural Dataset Statistics
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Automatic loading • Duplicate removal • Quality verification • Class distribution • Augmentation
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded bg-emerald-500/10 text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
            Resolution: {datasetSummary.imageResolution}
          </span>
        </div>
      </div>

      {/* Dataset Summary Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-white font-mono">
        <div className="p-3.5 rounded bg-[#111318] border border-white/10 space-y-1">
          <div className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Raw Images</div>
          <div className="text-xl font-extrabold text-white">{datasetSummary.totalImages.toLocaleString()}</div>
        </div>

        <div className="p-3.5 rounded bg-[#111318] border border-white/10 space-y-1">
          <div className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Valid Curated</div>
          <div className="text-xl font-extrabold text-emerald-400">{datasetSummary.validImages.toLocaleString()}</div>
        </div>

        <div className="p-3.5 rounded bg-[#111318] border border-white/10 space-y-1">
          <div className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Corrupted Rejected</div>
          <div className="text-xl font-extrabold text-rose-400">{datasetSummary.corruptedImages}</div>
        </div>

        <div className="p-3.5 rounded bg-[#111318] border border-white/10 space-y-1">
          <div className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Duplicates Out</div>
          <div className="text-xl font-extrabold text-amber-400">{datasetSummary.duplicateImagesRemoved}</div>
        </div>

        <div className="p-3.5 rounded bg-[#111318] border border-white/10 space-y-1">
          <div className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Disease Classes</div>
          <div className="text-xl font-extrabold text-cyan-400">{datasetSummary.numClasses}</div>
        </div>

        <div className="p-3.5 rounded bg-[#111318] border border-white/10 space-y-1">
          <div className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Split Ratio</div>
          <div className="text-xl font-extrabold text-purple-400">70 / 15 / 15</div>
        </div>
      </div>

      {/* Class Distribution Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Bar Chart of Class Distributions */}
        <div className="lg:col-span-8 p-5 rounded bg-[#111318] border border-white/10 text-white space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest">
              Class Sample Distribution ({filteredClasses.length} Classes)
            </h3>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400">Filter Crop:</span>
              <select
                value={selectedCropFilter}
                onChange={(e) => setSelectedCropFilter(e.target.value)}
                className="bg-[#0c0e12] border border-white/10 text-slate-200 rounded px-2.5 py-1 text-xs cursor-pointer font-mono"
              >
                <option value="All">All Crops</option>
                <option value="Tomato">Tomato</option>
                <option value="Potato">Potato</option>
                <option value="Corn">Corn</option>
                <option value="Apple">Apple</option>
                <option value="Rice">Rice</option>
                <option value="Grape">Grape</option>
              </select>
            </div>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredClasses} margin={{ top: 10, right: 10, left: -20, bottom: 40 }}>
                <XAxis 
                  dataKey="className" 
                  tick={{ fill: '#94a3b8', fontSize: 10 }} 
                  angle={-35} 
                  textAnchor="end" 
                  interval={0}
                />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0c0e12', borderColor: '#222733', borderRadius: '4px', fontSize: '12px', color: '#fff' }}
                  formatter={(val: any) => [`${val} samples`, 'Count']}
                />
                <Bar dataKey="sampleCount" radius={[2, 2, 0, 0]}>
                  {filteredClasses.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Dataset Split Pie Chart */}
        <div className="lg:col-span-4 p-5 rounded bg-[#111318] border border-white/10 text-white space-y-3 font-mono">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest">
            Train / Val / Test Split Ratio
          </h3>

          <div className="h-56 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={splitData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="count"
                >
                  {splitData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0c0e12', borderColor: '#222733', borderRadius: '4px', fontSize: '12px', color: '#fff' }}
                  formatter={(val: any) => [val.toLocaleString(), 'Images']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 text-xs">
            {splitData.map((item) => (
              <div key={item.name} className="flex items-center justify-between p-2 rounded bg-[#0c0e12] border border-white/10">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="font-semibold text-slate-200">{item.name}</span>
                </div>
                <span className="font-bold text-slate-300">{item.count.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Corrupted Images Report & Data Augmentation Pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Corrupted Images Audit Table */}
        <div className="p-5 rounded bg-[#111318] border border-white/10 text-white space-y-3 font-mono">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
              <AlertOctagon className="w-4 h-4 text-rose-400" />
              <span>Corrupted File Audit Log</span>
            </h3>
            <span className="text-[10px] text-rose-400 font-bold bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded">
              {datasetSummary.corruptedImages} Files Flagged
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-slate-500 uppercase text-[10px] tracking-widest">
                  <th className="py-2 px-3">Filename</th>
                  <th className="py-2 px-3">Detection Reason</th>
                  <th className="py-2 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {datasetSummary.corruptedFilesList.map((file, i) => (
                  <tr key={i} className="hover:bg-white/5">
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-200">{file.filename}</td>
                    <td className="py-2.5 px-3 text-rose-300">{file.reason}</td>
                    <td className="py-2.5 px-3 text-slate-400">
                      <span className="px-2 py-0.5 rounded bg-rose-950/60 border border-rose-800/80 text-rose-400 text-[10px] font-bold">
                        Quarantined
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Data Augmentation Visual Simulator */}
        <div className="p-5 rounded bg-[#111318] border border-white/10 text-white space-y-3 font-mono">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-400" />
              <span>Data Augmentation Pipeline</span>
            </h3>
          </div>

          <p className="text-xs text-slate-400">
            Augmentation prevents overfitting and improves generalization across field light variations.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {['Original', 'Rotate (±30°)', 'Color Jitter', 'Random Cutout'].map((aug) => (
              <button
                key={aug}
                onClick={() => setActiveAugmentation(aug)}
                className={`py-1.5 px-2 rounded border text-center font-bold transition cursor-pointer ${
                  activeAugmentation === aug
                    ? 'bg-emerald-600 border-emerald-500 text-white shadow-sm'
                    : 'bg-[#0c0e12] border-white/10 text-slate-400 hover:text-slate-200'
                }`}
              >
                {aug}
              </button>
            ))}
          </div>

          <div className="relative rounded overflow-hidden bg-[#0c0e12] border border-white/10 h-48 flex items-center justify-center">
            <img
              src={ASSETS.leafTomatoBlight}
              alt="Augmentation Preview"
              className={`w-36 h-36 object-cover rounded transition-all duration-300 ${
                activeAugmentation === 'Rotate (±30°)' ? 'rotate-12 scale-95' :
                activeAugmentation === 'Color Jitter' ? 'saturate-200 contrast-125 brightness-110' :
                activeAugmentation === 'Random Cutout' ? 'brightness-90 opacity-90' : ''
              }`}
            />

            {activeAugmentation === 'Random Cutout' && (
              <div className="absolute top-16 left-28 w-12 h-12 bg-black rounded-sm border border-slate-700" />
            )}

            <div className="absolute bottom-2 left-2 bg-[#111318]/90 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-mono border border-white/10">
              Transform: {activeAugmentation}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
