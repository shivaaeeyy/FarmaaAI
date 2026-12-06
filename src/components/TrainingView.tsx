import React, { useState } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from 'recharts';
import { 
  Play, 
  RotateCcw, 
  Cpu, 
  Sliders, 
  BarChart2, 
  CheckCircle2, 
  Layers, 
  Activity,
  Zap,
  Timer
} from 'lucide-react';
import { TrainingSessionConfig, TrainingEpochLog, CrossValidationFoldResult } from '../types';
import { DEFAULT_HYPERPARAMETERS, MODEL_SPECS } from '../config/projectConfig';
import { generateTrainingEpochLogs, generate5FoldCVResults } from '../training/trainingEngine';

interface TrainingViewProps {
  selectedModel: string;
  setSelectedModel: (model: string) => void;
}

export const TrainingView: React.FC<TrainingViewProps> = ({
  selectedModel,
  setSelectedModel,
}) => {
  const [hyperparams, setHyperparams] = useState<TrainingSessionConfig>({
    ...DEFAULT_HYPERPARAMETERS,
    architecture: selectedModel as any,
  });

  const [epochLogs, setEpochLogs] = useState<TrainingEpochLog[]>(
    generateTrainingEpochLogs({ ...DEFAULT_HYPERPARAMETERS, architecture: selectedModel as any })
  );

  const [cvResults, setCvResults] = useState<CrossValidationFoldResult[]>(
    generate5FoldCVResults(selectedModel)
  );

  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [currentSimEpoch, setCurrentSimEpoch] = useState<number>(hyperparams.epochs);

  const handleStartTraining = () => {
    setIsSimulating(true);
    setCurrentSimEpoch(1);

    const fullLogs = generateTrainingEpochLogs(hyperparams);
    let epochCounter = 1;

    const interval = setInterval(() => {
      epochCounter++;
      setCurrentSimEpoch(epochCounter);

      if (epochCounter >= hyperparams.epochs) {
        clearInterval(interval);
        setIsSimulating(false);
        setEpochLogs(fullLogs);
        setCvResults(generate5FoldCVResults(selectedModel));
      } else {
        setEpochLogs(fullLogs.slice(0, epochCounter));
      }
    }, 180);
  };

  const handleModelChange = (model: string) => {
    setSelectedModel(model);
    const newHp = { ...hyperparams, architecture: model as any };
    setHyperparams(newHp);
    setEpochLogs(generateTrainingEpochLogs(newHp));
    setCvResults(generate5FoldCVResults(model));
  };

  const spec = MODEL_SPECS[selectedModel as keyof typeof MODEL_SPECS] || MODEL_SPECS.EfficientNetV2;

  return (
    <div className="space-y-6 pb-6">
      {/* Header */}
      <div className="p-5 rounded bg-[#111318] border border-white/10 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 font-mono font-bold text-xs uppercase tracking-widest">
            <Cpu className="w-4 h-4" />
            <span>Deep Learning Model Studio & Training Engine</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-1 font-sans">
            Backbone Training & Hyperparameter Tuning Pipeline
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Transfer learning • Cosine Annealing LR • Early stopping • Mixed precision • 5-Fold Stratified Cross-Validation
          </p>
        </div>

        <button
          onClick={handleStartTraining}
          disabled={isSimulating}
          className={`flex items-center gap-2 px-4 py-2 rounded font-mono font-bold text-xs text-white shadow-sm transition cursor-pointer ${
            isSimulating
              ? 'bg-amber-600 animate-pulse'
              : 'bg-emerald-600 hover:bg-emerald-500'
          }`}
        >
          {isSimulating ? <Activity className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
          <span>{isSimulating ? `Training Epoch ${currentSimEpoch}/${hyperparams.epochs}...` : 'Run Training Run'}</span>
        </button>
      </div>

      {/* Model Selector Bar */}
      <div className="p-4 rounded bg-[#111318] border border-white/10 text-white space-y-2.5 font-mono">
        <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
          Select Active Neural Network Architecture
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {Object.values(MODEL_SPECS).map((m) => (
            <button
              key={m.architecture}
              onClick={() => handleModelChange(m.architecture)}
              className={`p-2.5 rounded border text-left transition cursor-pointer ${
                selectedModel === m.architecture
                  ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300 font-bold ring-1 ring-emerald-500'
                  : 'bg-[#0c0e12] border-white/10 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="text-xs truncate">{m.architecture}</div>
              <div className="text-sm font-extrabold text-white mt-0.5">{m.accuracy}%</div>
              <div className="text-[10px] text-slate-400">{m.parametersMillion}M params</div>
            </button>
          ))}
        </div>
      </div>

      {/* Hyperparameter Config Panel & Model Specs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Hyperparameters Form */}
        <div className="lg:col-span-7 p-5 rounded bg-[#111318] border border-white/10 text-white space-y-3 font-mono">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
            <Sliders className="w-4 h-4 text-emerald-400" />
            <span>Hyperparameter Configuration</span>
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 uppercase tracking-widest">Epochs</label>
              <input
                type="number"
                value={hyperparams.epochs}
                onChange={(e) => setHyperparams({ ...hyperparams, epochs: parseInt(e.target.value) || 30 })}
                className="w-full bg-[#0c0e12] border border-white/10 text-slate-200 rounded p-1.5 font-mono text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 uppercase tracking-widest">Batch Size</label>
              <select
                value={hyperparams.batchSize}
                onChange={(e) => setHyperparams({ ...hyperparams, batchSize: parseInt(e.target.value) })}
                className="w-full bg-[#0c0e12] border border-white/10 text-slate-200 rounded p-1.5 font-mono text-xs cursor-pointer"
              >
                <option value={16}>16</option>
                <option value={32}>32</option>
                <option value={64}>64</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 uppercase tracking-widest">Learning Rate</label>
              <input
                type="number"
                step="0.0001"
                value={hyperparams.learningRate}
                onChange={(e) => setHyperparams({ ...hyperparams, learningRate: parseFloat(e.target.value) || 0.0003 })}
                className="w-full bg-[#0c0e12] border border-white/10 text-slate-200 rounded p-1.5 font-mono text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 uppercase tracking-widest">Optimizer</label>
              <select
                value={hyperparams.optimizer}
                onChange={(e) => setHyperparams({ ...hyperparams, optimizer: e.target.value as any })}
                className="w-full bg-[#0c0e12] border border-white/10 text-slate-200 rounded p-1.5 font-mono text-xs cursor-pointer"
              >
                <option value="AdamW">AdamW</option>
                <option value="SGD">SGD with Momentum</option>
                <option value="Adam">Adam</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 uppercase tracking-widest">LR Scheduler</label>
              <select
                value={hyperparams.lrScheduler}
                onChange={(e) => setHyperparams({ ...hyperparams, lrScheduler: e.target.value as any })}
                className="w-full bg-[#0c0e12] border border-white/10 text-slate-200 rounded p-1.5 font-mono text-xs cursor-pointer"
              >
                <option value="CosineAnnealing">Cosine Annealing</option>
                <option value="ReduceLROnPlateau">ReduceLROnPlateau</option>
                <option value="StepLR">StepLR</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 uppercase tracking-widest">Patience</label>
              <input
                type="number"
                value={hyperparams.earlyStoppingPatience}
                onChange={(e) => setHyperparams({ ...hyperparams, earlyStoppingPatience: parseInt(e.target.value) || 5 })}
                className="w-full bg-[#0c0e12] border border-white/10 text-slate-200 rounded p-1.5 font-mono text-xs"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
            <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={hyperparams.useMixedPrecision}
                onChange={(e) => setHyperparams({ ...hyperparams, useMixedPrecision: e.target.checked })}
                className="rounded border-white/10 bg-[#0c0e12] text-emerald-500 focus:ring-0"
              />
              <span>Mixed Precision FP16</span>
            </label>

            <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={hyperparams.transferLearning}
                onChange={(e) => setHyperparams({ ...hyperparams, transferLearning: e.target.checked })}
                className="rounded border-white/10 bg-[#0c0e12] text-emerald-500 focus:ring-0"
              />
              <span>Transfer Learning (Fine-tune top 18 layers)</span>
            </label>
          </div>
        </div>

        {/* Right: Architecture Footprint Spec */}
        <div className="lg:col-span-5 p-5 rounded bg-[#111318] border border-white/10 text-white space-y-3 font-mono">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-400" />
            <span>{spec.displayName} Spec</span>
          </h3>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="p-2.5 rounded bg-[#0c0e12] border border-white/10">
              <div className="text-[10px] text-slate-500 uppercase tracking-widest">Parameters</div>
              <div className="text-sm font-extrabold text-amber-400 mt-0.5">{spec.parametersMillion} M</div>
            </div>

            <div className="p-2.5 rounded bg-[#0c0e12] border border-white/10">
              <div className="text-[10px] text-slate-500 uppercase tracking-widest">FLOPs</div>
              <div className="text-sm font-extrabold text-cyan-400 mt-0.5">{spec.flopsGiga} GFLOPs</div>
            </div>

            <div className="p-2.5 rounded bg-[#0c0e12] border border-white/10">
              <div className="text-[10px] text-slate-500 uppercase tracking-widest">Inference Speed</div>
              <div className="text-sm font-extrabold text-emerald-400 mt-0.5">{spec.inferenceTimeMs} ms</div>
            </div>

            <div className="p-2.5 rounded bg-[#0c0e12] border border-white/10">
              <div className="text-[10px] text-slate-500 uppercase tracking-widest">VRAM Footprint</div>
              <div className="text-sm font-extrabold text-purple-400 mt-0.5">{spec.memoryUsageMb} MB</div>
            </div>
          </div>
        </div>
      </div>

      {/* Real-Time Training Curves (Loss & Accuracy over Epochs) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 font-mono">
        {/* Training & Validation Loss Curve */}
        <div className="p-5 rounded bg-[#111318] border border-white/10 text-white space-y-2">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest">
            Training vs Validation Loss Curve
          </h3>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={epochLogs}>
                <XAxis dataKey="epoch" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: '#0c0e12', borderColor: '#222733', borderRadius: '4px', fontSize: '12px', color: '#fff' }} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Line type="monotone" dataKey="trainLoss" stroke="#f43f5e" strokeWidth={2} name="Train Loss" dot={false} />
                <Line type="monotone" dataKey="valLoss" stroke="#3b82f6" strokeWidth={2} name="Val Loss" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Training & Validation Accuracy Curve */}
        <div className="p-5 rounded bg-[#111318] border border-white/10 text-white space-y-2">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest">
            Training vs Validation Accuracy Curve (%)
          </h3>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={epochLogs}>
                <XAxis dataKey="epoch" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <YAxis domain={[30, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: '#0c0e12', borderColor: '#222733', borderRadius: '4px', fontSize: '12px', color: '#fff' }} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Line type="monotone" dataKey="trainAccuracy" stroke="#10b981" strokeWidth={2} name="Train Acc (%)" dot={false} />
                <Line type="monotone" dataKey="valAccuracy" stroke="#a855f7" strokeWidth={2} name="Val Acc (%)" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 5-Fold Stratified Cross-Validation Table */}
      <div className="p-5 rounded bg-[#111318] border border-white/10 text-white space-y-3 font-mono">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>5-Fold Stratified Cross-Validation Benchmark</span>
          </h3>

          <span className="text-xs text-slate-400 font-mono">
            Mean Acc: {spec.accuracy}% • Std: 0.16%
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-slate-500 uppercase text-[10px] tracking-widest">
                <th className="py-2 px-3">Fold ID</th>
                <th className="py-2 px-3">Accuracy (%)</th>
                <th className="py-2 px-3">Precision</th>
                <th className="py-2 px-3">Recall</th>
                <th className="py-2 px-3">F1 Score</th>
                <th className="py-2 px-3">Val Loss</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-300">
              {cvResults.map((fold) => (
                <tr key={fold.fold} className="hover:bg-white/5">
                  <td className="py-2.5 px-3 font-bold text-emerald-300">Fold #{fold.fold}</td>
                  <td className="py-2.5 px-3 font-mono font-bold text-white">{fold.accuracy}%</td>
                  <td className="py-2.5 px-3 font-mono text-slate-300">{fold.precision}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-300">{fold.recall}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-300">{fold.f1Score}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-400">{fold.valLoss}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
