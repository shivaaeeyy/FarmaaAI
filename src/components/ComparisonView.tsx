import React from 'react';
import { 
  ScatterChart, 
  Scatter, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar, 
  Legend 
} from 'recharts';
import { 
  Layers, 
  Award, 
  Zap, 
  Cpu, 
  CheckCircle2, 
  FileSpreadsheet,
  Download
} from 'lucide-react';
import { MODEL_SPECS } from '../config/projectConfig';
import { generateCSVMetricsReport, downloadFile } from '../utilities/exportUtils';

interface ComparisonViewProps {
  selectedModel: string;
  setSelectedModel: (model: string) => void;
}

export const ComparisonView: React.FC<ComparisonViewProps> = ({
  selectedModel,
  setSelectedModel,
}) => {
  const models = Object.values(MODEL_SPECS);

  const scatterData = models.map(m => ({
    name: m.architecture,
    latency: m.inferenceTimeMs,
    accuracy: m.accuracy,
    size: m.modelSizeMb,
  }));

  const radarData = [
    { subject: 'Accuracy', EfficientNetV2: 99.4, ViT: 98.9, MobileNetV3: 95.1, ResNet50: 97.6 },
    { subject: 'Speed (FPS)', EfficientNetV2: 46.5, ViT: 22.1, MobileNetV3: 102.0, ResNet50: 35.2 },
    { subject: 'Compactness', EfficientNetV2: 75.0, ViT: 20.0, MobileNetV3: 95.0, ResNet50: 60.0 },
    { subject: 'FLOPs Efficiency', EfficientNetV2: 82.0, ViT: 30.0, MobileNetV3: 98.0, ResNet50: 65.0 },
    { subject: 'AUC Score', EfficientNetV2: 99.9, ViT: 99.8, MobileNetV3: 98.2, ResNet50: 99.2 },
  ];

  const handleExportCSV = () => {
    const csvStr = generateCSVMetricsReport(models);
    downloadFile(csvStr, 'Farm_ai_Model_Comparison_Metrics.csv', 'text/csv');
  };

  return (
    <div className="space-y-6 pb-6">
      {/* Header */}
      <div className="p-5 rounded bg-[#111318] border border-white/10 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 font-mono font-bold text-xs uppercase tracking-widest">
            <Layers className="w-4 h-4" />
            <span>Benchmark Model Comparison Suite</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-1 font-sans">
            Comparative Benchmark Analysis Across 6 Neural Architectures
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            EfficientNetV2 • Vision Transformer (ViT) • DenseNet121 • ResNet50 • EfficientNetB0 • MobileNetV3
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="flex items-center gap-2 px-3.5 py-2 rounded bg-emerald-600 hover:bg-emerald-500 font-mono font-bold text-xs text-white shadow-sm transition cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Export Metrics CSV</span>
        </button>
      </div>

      {/* Primary Comparative Benchmark Table */}
      <div className="p-5 rounded bg-[#111318] border border-white/10 text-white space-y-3 font-mono">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" />
            <span>Full Research Paper Benchmark Comparison Table</span>
          </h3>
          <span className="text-[11px] text-slate-500">Click row to set active system backbone</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-slate-500 uppercase text-[10px] tracking-widest">
                <th className="py-2.5 px-3">Architecture</th>
                <th className="py-2.5 px-3">Accuracy (%)</th>
                <th className="py-2.5 px-3">Precision</th>
                <th className="py-2.5 px-3">Recall</th>
                <th className="py-2.5 px-3">F1 Score</th>
                <th className="py-2.5 px-3">AUC</th>
                <th className="py-2.5 px-3">Latency (ms)</th>
                <th className="py-2.5 px-3">Params (M)</th>
                <th className="py-2.5 px-3">FLOPs (G)</th>
                <th className="py-2.5 px-3">Size (MB)</th>
                <th className="py-2.5 px-3">VRAM (MB)</th>
                <th className="py-2.5 px-3">Best Epoch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-300">
              {models.map((m) => {
                const isSelected = selectedModel === m.architecture;
                const isSOTA = m.architecture === 'EfficientNetV2';
                return (
                  <tr
                    key={m.architecture}
                    onClick={() => setSelectedModel(m.architecture)}
                    className={`cursor-pointer transition ${
                      isSelected ? 'bg-emerald-950/60 text-white font-semibold' : 'hover:bg-white/5'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-bold text-emerald-300 flex items-center gap-2">
                      <span>{m.displayName}</span>
                      {isSOTA && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[9px] font-bold border border-emerald-500/20">
                          SOTA
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-white">{m.accuracy}%</td>
                    <td className="py-2.5 px-3 font-mono">{m.precision}</td>
                    <td className="py-2.5 px-3 font-mono">{m.recall}</td>
                    <td className="py-2.5 px-3 font-mono text-emerald-400 font-bold">{m.f1Score}</td>
                    <td className="py-2.5 px-3 font-mono">{m.aucScore}</td>
                    <td className="py-2.5 px-3 font-mono text-cyan-300">{m.inferenceTimeMs} ms</td>
                    <td className="py-2.5 px-3 font-mono">{m.parametersMillion} M</td>
                    <td className="py-2.5 px-3 font-mono">{m.flopsGiga} G</td>
                    <td className="py-2.5 px-3 font-mono">{m.modelSizeMb} MB</td>
                    <td className="py-2.5 px-3 font-mono">{m.memoryUsageMb} MB</td>
                    <td className="py-2.5 px-3 font-mono">{m.bestEpoch} / 30</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Visualization Trade-Off Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 font-mono">
        {/* Scatter: Accuracy vs Latency */}
        <div className="p-5 rounded bg-[#111318] border border-white/10 text-white space-y-2">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest">
            Latency vs Accuracy Trade-Off Analysis
          </h3>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: -10 }}>
                <XAxis 
                  type="number" 
                  dataKey="latency" 
                  name="Inference Latency (ms)" 
                  unit="ms" 
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  label={{ value: 'Inference Latency (ms) - Lower is Faster', position: 'insideBottom', offset: -10, fill: '#94a3b8', fontSize: 10 }}
                />
                <YAxis 
                  type="number" 
                  dataKey="accuracy" 
                  name="Accuracy (%)" 
                  unit="%" 
                  domain={[94, 100]} 
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  label={{ value: 'Accuracy (%)', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 10 }}
                />
                <Tooltip contentStyle={{ backgroundColor: '#0c0e12', borderColor: '#222733', borderRadius: '4px', fontSize: '12px', color: '#fff' }} />
                <Scatter name="Architectures" data={scatterData} fill="#10b981" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Radar: Multi-Attribute Comparison */}
        <div className="p-5 rounded bg-[#111318] border border-white/10 text-white space-y-2">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest">
            Multi-Dimensional Radar Benchmark
          </h3>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#222733" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 9 }} />
                <Radar name="EfficientNetV2" dataKey="EfficientNetV2" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                <Radar name="Vision Transformer" dataKey="ViT" stroke="#a855f7" fill="#a855f7" fillOpacity={0.2} />
                <Radar name="MobileNetV3" dataKey="MobileNetV3" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.2} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
