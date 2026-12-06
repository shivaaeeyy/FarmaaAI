import React, { useState } from 'react';
import { Microscope, Sparkles, Layers, Sliders, Info, CheckCircle2 } from 'lucide-react';
import { XAIMethod } from '../types';
import { generateXAIHeatmap } from '../explainability/xaiEngine';
import { ASSETS } from '../assets/leafSamples';

export const XAILabView: React.FC = () => {
  const [selectedLeafSample, setSelectedLeafSample] = useState<string>(ASSETS.leafTomatoBlight);
  const [activeXAIMethod, setActiveXAIMethod] = useState<XAIMethod>('Grad-CAM++');

  const xaiMethodsList: Array<{ method: XAIMethod; title: string; description: string }> = [
    {
      method: 'Grad-CAM',
      title: 'Gradient-Weighted Class Activation Mapping',
      description: 'Uses the gradients of the target concept flowing into the final convolutional layer to produce a coarse localization map of critical leaf disease regions.'
    },
    {
      method: 'Grad-CAM++',
      title: 'Enhanced Localized Gradient Activation',
      description: 'Provides better object localization and handles multiple occurrence of same disease spots on a single leaf using higher-order partial derivatives.'
    },
    {
      method: 'Score-CAM',
      title: 'Score-Weighted Visual Explanation',
      description: 'Eliminates reliance on gradients by getting the weight of each activation map through its target score forward pass.'
    },
    {
      method: 'Integrated Gradients',
      title: 'Axiomatic Pixel Path Attribution',
      description: 'Integrates gradients along the straight line path from a black baseline image to the input leaf image for fine-grained pixel attribution.'
    },
  ];

  return (
    <div className="space-y-6 pb-6">
      {/* Header */}
      <div className="p-5 rounded bg-[#111318] border border-white/10 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-purple-400 font-mono font-bold text-xs uppercase tracking-widest">
            <Microscope className="w-4 h-4" />
            <span>Explainable AI (XAI) Research Laboratory</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-1 font-sans">
            Visual Model Attribution & Pathogen Lesion Activation Maps
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Grad-CAM • Grad-CAM++ • Score-CAM • Integrated Gradients • Bounding Lesion Focus
          </p>
        </div>
      </div>

      {/* Method Explanations Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-white font-mono">
        {xaiMethodsList.map((x) => {
          const isSelected = activeXAIMethod === x.method;
          return (
            <button
              key={x.method}
              onClick={() => setActiveXAIMethod(x.method)}
              className={`p-3.5 rounded border text-left transition cursor-pointer ${
                isSelected
                  ? 'bg-purple-950/60 border-purple-500 ring-1 ring-purple-500 text-purple-200'
                  : 'bg-[#111318] border-white/10 hover:border-white/20 text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-white">{x.method}</span>
                {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" />}
              </div>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed font-sans">
                {x.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Side-by-Side Comparison Grid across all 4 XAI Methods */}
      <div className="p-5 rounded bg-[#111318] border border-white/10 text-white space-y-3 font-mono">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span>Side-by-Side Multi-XAI Visual Attribution Comparison</span>
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {xaiMethodsList.map((x) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.src = selectedLeafSample;

            const heatmapUri = generateXAIHeatmap(img, x.method);

            return (
              <div key={x.method} className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-purple-300">
                  <span>{x.method}</span>
                  <span className="text-[10px] text-slate-500 font-mono">Jet Colormap</span>
                </div>

                <div className="relative rounded overflow-hidden bg-[#0c0e12] border border-white/10 aspect-square flex items-center justify-center">
                  <img
                    src={heatmapUri || selectedLeafSample}
                    alt={x.method}
                    className="w-full h-full object-cover"
                  />
                </div>

                <p className="text-[11px] text-slate-400 font-sans">
                  {x.method === 'Grad-CAM++'
                    ? 'Captures multiple distinct spots with superior boundary localization.'
                    : x.method === 'Integrated Gradients'
                    ? 'Shows fine-grained pixel paths along vein chlorosis.'
                    : 'Coarse regional focus centered on primary lesion.'}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
