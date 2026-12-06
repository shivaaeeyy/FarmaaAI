import React from 'react';
import { 
  ScatterChart, 
  Scatter, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';
import { AlertTriangle, Sparkles, Layers, Image as ImageIcon, Eye } from 'lucide-react';
import { getBenchmarkErrorAnalysisReport } from '../utilities/exportUtils';
import { TSNEPoint } from '../types';

export const ErrorAnalysisView: React.FC = () => {
  const errorReport = getBenchmarkErrorAnalysisReport();

  const tsnePoints: TSNEPoint[] = [
    { id: '1', x: -12.4, y: 15.2, className: 'Tomato Early Blight', cropName: 'Tomato' },
    { id: '2', x: -11.8, y: 14.8, className: 'Tomato Early Blight', cropName: 'Tomato' },
    { id: '3', x: -13.1, y: 16.0, className: 'Tomato Early Blight', cropName: 'Tomato' },
    { id: '4', x: -10.5, y: 13.9, className: 'Tomato Late Blight', cropName: 'Tomato', isMisclassified: true },
    { id: '5', x: 22.1, y: -18.4, className: 'Corn Common Rust', cropName: 'Corn' },
    { id: '6', x: 23.5, y: -17.9, className: 'Corn Common Rust', cropName: 'Corn' },
    { id: '7', x: 21.0, y: -19.2, className: 'Corn Common Rust', cropName: 'Corn' },
    { id: '8', x: 14.2, y: 28.1, className: 'Apple Black Rot', cropName: 'Apple' },
    { id: '9', x: 15.1, y: 29.0, className: 'Apple Black Rot', cropName: 'Apple' },
    { id: '10', x: -28.4, y: -22.1, className: 'Potato Late Blight', cropName: 'Potato' },
    { id: '11', x: -27.8, y: -21.5, className: 'Potato Late Blight', cropName: 'Potato' },
  ];

  return (
    <div className="space-y-6 pb-6">
      {/* Header */}
      <div className="p-5 rounded bg-[#111318] border border-white/10 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-rose-400 font-mono font-bold text-xs uppercase tracking-widest">
            <AlertTriangle className="w-4 h-4" />
            <span>Error Analysis & Feature Embedding Visualization</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-1 font-sans">
            Misclassification Diagnostics & t-SNE / PCA Latent Space
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Top confused disease pairs • False Positives/Negatives • Overfitting risks • 2D Feature Projections
          </p>
        </div>
      </div>

      {/* Top Confused Diseases Table */}
      <div className="p-5 rounded bg-[#111318] border border-white/10 text-white space-y-3 font-mono">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-400" />
          <span>Top Confused Disease Class Pairs</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-slate-500 uppercase text-[10px] tracking-widest">
                <th className="py-2.5 px-3">Actual Class</th>
                <th className="py-2.5 px-3">Predicted Class</th>
                <th className="py-2.5 px-3">Confused Count</th>
                <th className="py-2.5 px-3">Error Rate (%)</th>
                <th className="py-2.5 px-3">Key Biological Cause</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-300">
              {errorReport.mostConfusedPairs.map((pair, i) => (
                <tr key={i} className="hover:bg-white/5">
                  <td className="py-2.5 px-3 font-bold text-white">{pair.actualClass}</td>
                  <td className="py-2.5 px-3 font-bold text-rose-400">{pair.predictedClass}</td>
                  <td className="py-2.5 px-3 font-mono font-bold text-amber-300">{pair.count}</td>
                  <td className="py-2.5 px-3 font-mono">{pair.errorPercentage}%</td>
                  <td className="py-2.5 px-3 text-slate-300 font-sans">{pair.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* t-SNE 2D Latent Feature Embedding Scatter Chart */}
      <div className="p-5 rounded bg-[#111318] border border-white/10 text-white space-y-2 font-mono">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
          <Layers className="w-4 h-4 text-cyan-400" />
          <span>2D t-SNE Feature Embedding Clustering Projection</span>
        </h3>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: -10 }}>
              <XAxis type="number" dataKey="x" name="t-SNE Dimension 1" tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <YAxis type="number" dataKey="y" name="t-SNE Dimension 2" tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <Tooltip contentStyle={{ backgroundColor: '#0c0e12', borderColor: '#222733', borderRadius: '4px', fontSize: '12px', color: '#fff' }} />
              <Scatter data={tsnePoints} name="Embeddings">
                {tsnePoints.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.isMisclassified ? '#f43f5e' : entry.cropName === 'Tomato' ? '#10b981' : entry.cropName === 'Corn' ? '#d97706' : '#a855f7'}
                  />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recommendations & Misclassified Gallery */}
      <div className="p-5 rounded bg-[#111318] border border-white/10 text-white space-y-3 font-mono">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>Research Recommendations for Error Reduction</span>
        </h3>

        <ul className="space-y-2 text-xs text-slate-300 list-disc list-inside bg-[#0c0e12] p-4 rounded border border-white/10 font-sans">
          {errorReport.recommendations.map((rec, i) => (
            <li key={i}>{rec}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};
