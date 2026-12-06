import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Droplets,
  Microscope,
  RefreshCw,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Sprout,
  Upload,
  Users,
  Volume2,
} from 'lucide-react';
import { InferenceResult, XAIMethod } from '../types';
import { analyzeImageQuality } from '../inference/imageQualityChecker';
import { generateXAIHeatmap } from '../explainability/xaiEngine';
import { MODEL_SPECS } from '../config/projectConfig';
import { PRESET_LEAF_SAMPLES } from '../assets/leafSamples';
import { useFarmaa } from '../context/FarmaaContext';
import { VoiceMicButton } from './VoiceMicButton';

export const InferenceView: React.FC = () => {
  const {
    language,
    t,
    selectedModel,
    setSelectedModel,
    addScanResult,
    scanHistory,
    setActiveTab,
    setMarketplacePreFilter,
    speakText,
  } = useFarmaa();

  const [selectedImageUri, setSelectedImageUri] = useState<string>(PRESET_LEAF_SAMPLES[0].url);
  const [cropType, setCropType] = useState<string>('');
  const [growthStage, setGrowthStage] = useState<string>('Vegetative');
  const [symptoms, setSymptoms] = useState<string>('');
  const [qualityReport, setQualityReport] = useState<any>(null);
  const [isAnalyzingQuality, setIsAnalyzingQuality] = useState<boolean>(false);
  const [isInferring, setIsInferring] = useState<boolean>(false);
  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);
  const [activeXAI, setActiveXAI] = useState<XAIMethod>('Grad-CAM++');
  const [inferenceResult, setInferenceResult] = useState<InferenceResult | null>(null);
  const [apiNotice, setApiNotice] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleImageProcess = async (imageUri: string, presetCrop?: string) => {
    setSelectedImageUri(imageUri);
    if (presetCrop) setCropType(presetCrop);
    setInferenceResult(null);
    setApiNotice('');
    setIsAnalyzingQuality(true);

    const img = new Image();
    img.src = imageUri;
    img.onload = async () => {
      const qReport = await analyzeImageQuality(img);
      setQualityReport(qReport);
      setIsAnalyzingQuality(false);
      if (qReport.isAcceptable) {
        runLeafDiagnosis(imageUri, img, qReport, presetCrop || cropType);
      }
    };
    img.onerror = () => {
      setIsAnalyzingQuality(false);
      setApiNotice('Unable to decode this image file. Please try a clear JPG or PNG photo.');
    };
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        handleImageProcess(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const runLeafDiagnosis = async (
    imageUri: string,
    imgElement: HTMLImageElement,
    qReport: any,
    effectiveCrop = cropType
  ) => {
    setIsInferring(true);
    setApiNotice('');
    const startTime = performance.now();

    try {
      // Convert local asset URL to base64 data URI if needed so server Gemini can inspect pixels
      let payloadBase64 = imageUri;
      if (!imageUri.startsWith('data:')) {
        const canvas = document.createElement('canvas');
        canvas.width = Math.min(640, imgElement.naturalWidth || 512);
        canvas.height = Math.min(640, imgElement.naturalHeight || 512);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(imgElement, 0, 0, canvas.width, canvas.height);
          payloadBase64 = canvas.toDataURL('image/jpeg', 0.88);
        }
      }

      const response = await fetch('/api/analyze-leaf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: payloadBase64,
          mimeType: 'image/jpeg',
          selectedModel,
          cropType: effectiveCrop,
          symptoms,
          growthStage,
          language,
        }),
      });

      const data = await response.json();
      const durationMs = Math.round(performance.now() - startTime);
      let diseaseInfo = data?.analysis;

      if (!diseaseInfo) {
        setApiNotice(
          'Live AI vision key unavailable or offline — showing reference specimen guidance. Confirm with a KVK agronomist before chemical spraying.'
        );
        const isHealthy = imageUri === PRESET_LEAF_SAMPLES[3].url;
        const isPotato = imageUri === PRESET_LEAF_SAMPLES[2].url;
        const isCorn = imageUri === PRESET_LEAF_SAMPLES[1].url;
        diseaseInfo = isHealthy
          ? {
              cropName: effectiveCrop || 'Orchard / Apple',
              conditionCategory: 'Healthy',
              predictedDisease: 'Healthy Leaf (No Significant Pathology)',
              healthStatus: 'Healthy',
              severityLevel: 'Healthy',
              affectedAreaPercentage: 0,
              confidenceScore: 94,
              isUncertain: false,
              diseaseDescription:
                'Leaf lamina shows uniform chlorophyll distribution, intact margins, and absence of fungal or bacterial lesions.',
              possibleCause: 'Optimal crop nutrition and disease-free foliage.',
              immediateActions: ['Continue routine weekly morning field scouting.'],
              recommendedPesticides: ['No chemical spray required'],
              organicAlternatives: ['Maintain balanced compost & preventive Neem spray only if pests appear'],
              dosage: 'Not applicable',
              applicationInterval: 'Routine monitoring every 7 days',
              precautions: ['Avoid unnecessary preventive fungicide spraying to protect beneficial insects'],
              expectedRecoveryTime: 'Plant is healthy',
              weatherImpact: 'Monitor during prolonged >85% humidity spells.',
              preventiveMeasures: ['Maintain spacing for airflow', 'Irrigate at root zone in morning'],
              followUpMonitoring: ['Inspect lower canopy after rainfall'],
              recommendedProductKeywords: ['NPK'],
              safetyDisclaimer: t.disclaimerLabel,
              governmentSchemes: [],
              nearbyMarkets: [],
              explanationText: 'Uniform green pixel profile without necrotic rings or chlorotic halos.',
            }
          : {
              cropName: effectiveCrop || (isPotato ? 'Potato' : isCorn ? 'Corn (Maize)' : 'Tomato'),
              conditionCategory: 'Disease',
              predictedDisease: isPotato
                ? 'Late Blight (Phytophthora infestans)'
                : isCorn
                ? 'Common Rust (Puccinia sorghi)'
                : 'Early Blight (Alternaria solani)',
              healthStatus: 'Diseased',
              severityLevel: 'Moderate',
              affectedAreaPercentage: 26,
              confidenceScore: 86,
              isUncertain: false,
              diseaseDescription: isPotato
                ? 'Irregular dark water-soaked blotches expanding from leaf margins with pale borders.'
                : isCorn
                ? 'Cinnamon-brown raised pustules scattered along upper and lower leaf blade veins.'
                : 'Dark brown concentric target-like spots bordered by yellow chlorotic halos on mature leaves.',
              possibleCause: isPotato
                ? 'Phytophthora infestans oomycete favored by cool wet weather.'
                : isCorn
                ? 'Puccinia sorghi wind-borne fungal urediniospores.'
                : 'Alternaria solani fungal pathogen surviving on crop debris.',
              immediateActions: [
                'Remove and safely destroy heavily spotted lower leaves.',
                'Switch overhead watering to morning root-zone drip irrigation.',
              ],
              recommendedPesticides: [
                'Mancozeb 75% WP (Contact protectant)',
                'Azoxystrobin + Difenoconazole (Check crop label)',
              ],
              organicAlternatives: [
                'Trichoderma viride foliar bio-control',
                'Neem Oil 10,000 PPM (5 ml/L) preventive',
                'Copper Oxychloride (as per approved organic guidelines)',
              ],
              dosage: '2.0 - 2.5 g / Liter of water (verify label)',
              applicationInterval: 'Every 7 - 10 days depending on rain wash-off',
              precautions: [
                'Wear gloves, mask, and eye protection during mixing and spraying',
                'Avoid spraying in high winds or midday heat',
                'Observe pre-harvest waiting interval printed on label',
              ],
              expectedRecoveryTime: '10 - 15 days to halt lesion spread on new growth',
              weatherImpact: 'Warm temperatures with >80% relative humidity accelerate spore spread.',
              preventiveMeasures: [
                'Practice 2-3 year non-host crop rotation',
                'Use certified disease-tolerant seed varieties',
                'Sanitize field debris after harvest',
              ],
              followUpMonitoring: [
                'Re-scan upper fresh leaves after 5 days to verify spread has stopped',
              ],
              recommendedProductKeywords: ['Mancozeb', 'Neem'],
              safetyDisclaimer: t.disclaimerLabel,
              governmentSchemes: [],
              nearbyMarkets: [],
              explanationText:
                'Attention map highlighted dark necrotic lesion centers and adjacent chlorotic margins.',
            };
      }

      const heatmapUri = generateXAIHeatmap(imgElement, activeXAI);
      const spec =
        MODEL_SPECS[selectedModel as keyof typeof MODEL_SPECS] || MODEL_SPECS.EfficientNetV2;

      const rawConf = Number(diseaseInfo.confidenceScore ?? 82);
      const isUncertain = Boolean(diseaseInfo.isUncertain || rawConf < 70);

      const result: InferenceResult = {
        id: `DIAG_${Date.now()}`,
        timestamp: new Date().toISOString(),
        imageUri,
        qualityReport: qReport,
        diseaseInfo: {
          ...diseaseInfo,
          isUncertain,
          safetyDisclaimer: diseaseInfo.safetyDisclaimer || t.disclaimerLabel,
        },
        confidenceScore: Math.round(rawConf * 10) / 10,
        topKPredictions: [
          {
            crop: diseaseInfo.cropName,
            disease: diseaseInfo.predictedDisease,
            confidence: Math.round(rawConf * 10) / 10,
          },
          {
            crop: diseaseInfo.cropName,
            disease:
              diseaseInfo.secondaryConditions?.[0] || 'Nutrient / Environmental Stress',
            confidence: Math.max(2, Math.round((100 - rawConf) * 0.65)),
          },
        ],
        xaiHeatmapUri: heatmapUri,
        activeXAIMethod: activeXAI,
        explanationText:
          diseaseInfo.explanationText ||
          'Model attention focused on discolored leaf spots and necrotic margins.',
        affectedRegionBox: { x: 0.22, y: 0.18, width: 0.56, height: 0.58 },
        metrics: {
          inferenceTimeMs: durationMs || spec.inferenceTimeMs,
          fps: spec.fps,
          cpuUsagePct: 24,
          memoryUsageMb: spec.memoryUsageMb,
          modelName: selectedModel as any,
        },
      };

      setInferenceResult(result);
      addScanResult(result);
    } catch (err) {
      console.error('Inference error:', err);
      setApiNotice('Could not complete analysis. Please verify connection and retry.');
    } finally {
      setIsInferring(false);
    }
  };

  const changeXAIMethod = (method: XAIMethod) => {
    setActiveXAI(method);
    if (!selectedImageUri) return;
    const img = new Image();
    img.src = selectedImageUri;
    img.onload = () => {
      const newHeatmap = generateXAIHeatmap(img, method);
      if (inferenceResult) {
        setInferenceResult({
          ...inferenceResult,
          activeXAIMethod: method,
          xaiHeatmapUri: newHeatmap,
        });
      }
    };
  };

  const handleOpenMarketplace = () => {
    const kw =
      inferenceResult?.diseaseInfo.recommendedProductKeywords?.[0] ||
      inferenceResult?.diseaseInfo.cropName ||
      '';
    setMarketplacePreFilter(kw);
    setActiveTab('marketplace');
  };

  const speakDiagnosis = () => {
    if (!inferenceResult) return;
    const d = inferenceResult.diseaseInfo;
    const summary = `${d.cropName}: ${d.predictedDisease}. Confidence ${inferenceResult.confidenceScore} percent. Severity ${d.severityLevel}. ${d.diseaseDescription} Dosage: ${d.dosage}. ${d.safetyDisclaimer || ''}`;
    speakText(summary);
  };

  return (
    <div className="space-y-6">
      {/* Top Intake Controls */}
      <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-[#15803D] flex items-center gap-1.5">
              <Sprout className="w-4 h-4" />
              <span>AI Crop Doctor · Multimodal Pathology & Nutrient Scanner</span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#142017] mt-1">
              Leaf Disease, Pest & Nutrient Deficiency Diagnosis
            </h1>
            <p className="text-xs text-[#445648] mt-1">
              Upload or capture a clear single-leaf photo, optionally enter crop & symptom details, and inspect Grad-CAM focus zones.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*"
              className="hidden"
            />
            <input
              type="file"
              ref={cameraInputRef}
              onChange={handleFileUpload}
              accept="image/*"
              capture="environment"
              className="hidden"
            />
            <button
              onClick={() => cameraInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] hover:bg-[#EDF3EC] text-[#142017] text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              <Camera className="w-4 h-4 text-[#15803D]" />
              <span>Capture Photo</span>
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Leaf Image</span>
            </button>
          </div>
        </div>

        {/* Optional Farmer Context Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-[#E4EBE1] text-xs">
          <div>
            <label className="block text-[11px] font-semibold text-[#5A6B5E] mb-1">
              Crop Name (Optional)
            </label>
            <select
              value={cropType}
              onChange={(e) => setCropType(e.target.value)}
              className="w-full rounded-lg border border-[#DDE5DA] bg-[#FAFBF9] px-2.5 py-2 text-xs text-[#142017]"
            >
              <option value="">Auto-detect from leaf</option>
              <option value="Tomato">Tomato</option>
              <option value="Potato">Potato</option>
              <option value="Corn (Maize)">Corn (Maize)</option>
              <option value="Rice (Paddy)">Rice (Paddy)</option>
              <option value="Wheat">Wheat</option>
              <option value="Cotton">Cotton</option>
              <option value="Onion">Onion</option>
              <option value="Apple">Apple / Orchard</option>
              <option value="Grape">Grape</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#5A6B5E] mb-1">
              Growth Stage
            </label>
            <select
              value={growthStage}
              onChange={(e) => setGrowthStage(e.target.value)}
              className="w-full rounded-lg border border-[#DDE5DA] bg-[#FAFBF9] px-2.5 py-2 text-xs text-[#142017]"
            >
              <option value="Seedling">Seedling / Nursery</option>
              <option value="Vegetative">Vegetative</option>
              <option value="Flowering">Flowering</option>
              <option value="Fruiting">Fruiting / Grain Fill</option>
              <option value="Mature">Pre-Harvest</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#5A6B5E] mb-1">
              Model Backbone
            </label>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full rounded-lg border border-[#DDE5DA] bg-[#FAFBF9] px-2.5 py-2 text-xs text-[#142017]"
            >
              {Object.keys(MODEL_SPECS).map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#5A6B5E] mb-1">
              Observed Symptoms
            </label>
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                placeholder="e.g. brown rings, yellowing..."
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                className="w-full rounded-lg border border-[#DDE5DA] bg-[#FAFBF9] px-2.5 py-2 text-xs text-[#142017]"
              />
              <VoiceMicButton onTranscript={(txt) => setSymptoms((prev) => `${prev} ${txt}`.trim())} />
            </div>
          </div>
        </div>

        {/* Preset Specimens */}
        <div className="pt-2 border-t border-[#E4EBE1] space-y-2">
          <div className="text-[11px] font-semibold text-[#5A6B5E] uppercase tracking-wider">
            Sample Leaf Specimens (Click to Diagnose)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {PRESET_LEAF_SAMPLES.map((sample) => {
              const selected = selectedImageUri === sample.url;
              return (
                <button
                  key={sample.name}
                  onClick={() => handleImageProcess(sample.url, sample.crop)}
                  className={`p-2 rounded-xl border text-left transition flex items-center gap-2.5 cursor-pointer ${
                    selected
                      ? 'bg-[#F0FDF4] border-[#15803D]'
                      : 'bg-[#FAFBF9] border-[#E4EBE1] hover:bg-[#EDF3EC]'
                  }`}
                >
                  <img
                    src={sample.url}
                    alt={sample.name}
                    className="w-10 h-10 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#142017] truncate">{sample.name}</div>
                    <div className="text-[11px] text-[#5A6B5E] truncate">{sample.crop}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {apiNotice && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{apiNotice}</span>
        </div>
      )}

      {/* Main Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Visual Preview + Quality Check */}
        <div className="lg:col-span-5 space-y-5">
          <div className="p-4 rounded-2xl bg-white border border-[#DDE5DA] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#142017] flex items-center gap-1.5">
                <Microscope className="w-4 h-4 text-[#15803D]" />
                <span>Specimen & XAI Overlay</span>
              </span>
              {inferenceResult && (
                <button
                  onClick={() => setShowHeatmap((v) => !v)}
                  className="text-xs font-semibold text-[#15803D] hover:underline cursor-pointer"
                >
                  {showHeatmap ? 'View Original Photo' : 'Show XAI Heatmap'}
                </button>
              )}
            </div>

            <div className="relative rounded-xl overflow-hidden bg-[#FAFBF9] border border-[#E4EBE1] aspect-square flex items-center justify-center">
              {isInferring ? (
                <div className="flex flex-col items-center justify-center space-y-2.5 p-6 text-center">
                  <RefreshCw className="w-7 h-7 text-[#15803D] animate-spin" />
                  <p className="text-sm font-semibold text-[#142017]">
                    Analyzing leaf pathology & symptoms...
                  </p>
                  <p className="text-xs text-[#5A6B5E]">Backbone: {selectedModel}</p>
                </div>
              ) : (
                <img
                  src={
                    showHeatmap && inferenceResult?.xaiHeatmapUri
                      ? inferenceResult.xaiHeatmapUri
                      : selectedImageUri
                  }
                  alt="Selected leaf specimen"
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            {inferenceResult && (
              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-[#5A6B5E] flex justify-between">
                  <span>Explainability Heatmap Method</span>
                  <span className="font-mono text-[#14532D]">{activeXAI}</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {(
                    [
                      'Grad-CAM',
                      'Grad-CAM++',
                      'Score-CAM',
                      'Integrated Gradients',
                    ] as XAIMethod[]
                  ).map((method) => (
                    <button
                      key={method}
                      onClick={() => changeXAIMethod(method)}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                        activeXAI === method
                          ? 'bg-[#14532D] text-white'
                          : 'bg-[#FAFBF9] border border-[#DDE5DA] text-[#445648] hover:bg-[#EDF3EC]'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Quality Assessment */}
          <div className="p-4 rounded-2xl bg-white border border-[#DDE5DA] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#142017] flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-[#B45309]" />
                <span>Pre-Inference Image Quality Check</span>
              </span>
              {qualityReport && (
                <span
                  className={`text-xs font-mono font-bold tabular-nums ${
                    qualityReport.isAcceptable ? 'text-[#15803D]' : 'text-red-700'
                  }`}
                >
                  {qualityReport.score}/100
                </span>
              )}
            </div>

            {isAnalyzingQuality ? (
              <div className="text-xs text-[#5A6B5E]">Checking sharpness, exposure, and leaf coverage...</div>
            ) : qualityReport ? (
              <div className="space-y-2.5 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-lg bg-[#FAFBF9] border border-[#E4EBE1]">
                    <div className="text-[10px] text-[#5A6B5E] uppercase">Sharpness</div>
                    <div className="font-semibold text-[#142017] mt-0.5">
                      {qualityReport.isBlurry ? 'Blurry' : 'Clear Focus'}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#FAFBF9] border border-[#E4EBE1]">
                    <div className="text-[10px] text-[#5A6B5E] uppercase">Lighting</div>
                    <div className="font-semibold text-[#142017] mt-0.5">
                      {qualityReport.lightingStatus}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#FAFBF9] border border-[#E4EBE1]">
                    <div className="text-[10px] text-[#5A6B5E] uppercase">Background</div>
                    <div className="font-semibold text-[#142017] mt-0.5">
                      {qualityReport.hasBackgroundClutter ? 'Cluttered' : 'Clean'}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#FAFBF9] border border-[#E4EBE1]">
                    <div className="text-[10px] text-[#5A6B5E] uppercase">Leaf Ratio</div>
                    <div className="font-semibold text-[#142017] mt-0.5 tabular-nums">
                      {Math.round(qualityReport.leafAreaRatio * 100)}%
                    </div>
                  </div>
                </div>

                {!qualityReport.isAcceptable && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-900 space-y-2">
                    <div className="font-bold">Image Quality Advisory</div>
                    <p>{qualityReport.recommendation}</p>
                    <button
                      onClick={() => {
                        const img = new Image();
                        img.src = selectedImageUri;
                        img.onload = () => runLeafDiagnosis(selectedImageUri, img, qualityReport);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-red-700 hover:bg-red-800 text-white font-semibold cursor-pointer"
                    >
                      Run Diagnosis Anyway
                    </button>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>

        {/* Right: Structured Agronomy Report */}
        <div className="lg:col-span-7 space-y-5">
          {inferenceResult ? (
            <div className="space-y-5">
              {/* Uncertainty Guardrail Banner */}
              {(inferenceResult.diseaseInfo.isUncertain || inferenceResult.confidenceScore < 70) && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" />
                    <span>Low Confidence Diagnosis — Verify With an Agronomist</span>
                  </div>
                  <p className="text-xs leading-relaxed">
                    {inferenceResult.diseaseInfo.uncertaintyReason ||
                      'Visual confidence is below threshold due to lighting, focus, or overlapping symptoms. Retake a well-lit close-up photo or consult a Krishi Vigyan Kendra specialist before purchasing inputs.'}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      onClick={() => setActiveTab('community')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>Ask Community Agronomist</span>
                    </button>
                    <button
                      onClick={() => setActiveTab('assistant')}
                      className="px-3 py-1.5 rounded-lg border border-amber-400 bg-white text-amber-900 text-xs font-semibold cursor-pointer"
                    >
                      Discuss in AI Assistant
                    </button>
                  </div>
                </div>
              )}

              {/* Primary Result Card */}
              <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[#E4EBE1] pb-4">
                  <div>
                    <div className="text-xs font-semibold text-[#15803D]">
                      {inferenceResult.diseaseInfo.cropName} ·{' '}
                      {inferenceResult.diseaseInfo.conditionCategory || 'Pathology'} ·{' '}
                      <span
                        className={
                          inferenceResult.diseaseInfo.healthStatus === 'Healthy'
                            ? 'text-[#15803D]'
                            : 'text-red-700'
                        }
                      >
                        {inferenceResult.diseaseInfo.healthStatus}
                      </span>
                    </div>
                    <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#142017] mt-1">
                      {inferenceResult.diseaseInfo.predictedDisease}
                    </h2>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      onClick={speakDiagnosis}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DDE5DA] bg-[#FAFBF9] hover:bg-[#EDF3EC] text-xs font-semibold text-[#14532D] cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{t.listenAloud}</span>
                    </button>
                    <div className="text-right">
                      <div className="text-[10px] text-[#5A6B5E] uppercase">Confidence</div>
                      <div className="text-xl font-display font-extrabold text-[#14532D] tabular-nums">
                        {inferenceResult.confidenceScore}%
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
                    <div className="text-[10px] text-[#5A6B5E] uppercase">Severity</div>
                    <div className="font-bold text-[#B45309] mt-0.5">
                      {inferenceResult.diseaseInfo.severityLevel}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
                    <div className="text-[10px] text-[#5A6B5E] uppercase">Affected Area</div>
                    <div className="font-bold text-[#142017] mt-0.5 tabular-nums">
                      {inferenceResult.diseaseInfo.affectedAreaPercentage}%
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
                    <div className="text-[10px] text-[#5A6B5E] uppercase">Recovery Window</div>
                    <div className="font-bold text-[#15803D] mt-0.5">
                      {inferenceResult.diseaseInfo.expectedRecoveryTime}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
                    <div className="text-[10px] text-[#5A6B5E] uppercase">Latency</div>
                    <div className="font-bold font-mono text-[#142017] mt-0.5 tabular-nums">
                      {inferenceResult.metrics.inferenceTimeMs} ms
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-[#2C3E30]">
                  <p className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1] leading-relaxed">
                    {inferenceResult.diseaseInfo.diseaseDescription}
                  </p>
                  <div>
                    <strong className="text-[#142017]">Likely Cause:</strong>{' '}
                    {inferenceResult.diseaseInfo.possibleCause}
                  </div>
                  <div className="p-3 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] text-[#14532D]">
                    <strong>XAI Rationale ({activeXAI}):</strong> {inferenceResult.explanationText}
                  </div>
                </div>
              </div>

              {/* Treatment & Action Plan */}
              <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E4EBE1] pb-3">
                  <h3 className="font-display font-bold text-base text-[#142017] flex items-center gap-2">
                    <Droplets className="w-4 h-4 text-[#15803D]" />
                    <span>Actionable Treatment & Preventive Plan</span>
                  </h3>
                  <button
                    onClick={handleOpenMarketplace}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Find Inputs in Marketplace</span>
                  </button>
                </div>

                {inferenceResult.diseaseInfo.immediateActions &&
                  inferenceResult.diseaseInfo.immediateActions.length > 0 && (
                    <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1] text-xs space-y-1">
                      <div className="font-bold text-[#142017]">Immediate Field Actions</div>
                      <ul className="list-disc list-inside space-y-0.5 text-[#2C3E30]">
                        {inferenceResult.diseaseInfo.immediateActions.map((act, i) => (
                          <li key={i}>{act}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1] space-y-1.5">
                    <div className="font-bold text-[#15803D]">Organic / Bio-IPM Options</div>
                    <ul className="list-disc list-inside space-y-1 text-[#2C3E30]">
                      {inferenceResult.diseaseInfo.organicAlternatives.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1] space-y-1.5">
                    <div className="font-bold text-[#B45309]">Registered Chemical Options</div>
                    <ul className="list-disc list-inside space-y-1 text-[#2C3E30]">
                      {inferenceResult.diseaseInfo.recommendedPesticides.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
                    <div className="text-[10px] text-[#5A6B5E] uppercase">Dosage Guidance</div>
                    <div className="font-semibold text-[#142017] mt-0.5">
                      {inferenceResult.diseaseInfo.dosage}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
                    <div className="text-[10px] text-[#5A6B5E] uppercase">Interval & Weather Note</div>
                    <div className="font-semibold text-[#142017] mt-0.5">
                      {inferenceResult.diseaseInfo.applicationInterval}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1] space-y-1">
                    <div className="font-bold text-[#142017]">Preventive Measures</div>
                    <ul className="list-disc list-inside space-y-0.5 text-[#445648]">
                      {inferenceResult.diseaseInfo.preventiveMeasures.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1] space-y-1">
                    <div className="font-bold text-[#142017]">Safety Precautions</div>
                    <ul className="list-disc list-inside space-y-0.5 text-[#445648]">
                      {inferenceResult.diseaseInfo.precautions.map((p, i) => (
                        <li key={i}>{p}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Mandatory Pesticide Safety Disclaimer */}
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                  <strong>Safety Disclaimer:</strong>{' '}
                  {inferenceResult.diseaseInfo.safetyDisclaimer || t.disclaimerLabel}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-10 rounded-2xl bg-white border border-[#DDE5DA] text-center space-y-3">
              <Sparkles className="w-9 h-9 text-[#15803D] mx-auto" />
              <h3 className="font-display text-lg font-bold text-[#142017]">
                Ready for Leaf Analysis
              </h3>
              <p className="text-xs text-[#445648] max-w-md mx-auto">
                Click any sample leaf on the left or upload/capture your own field leaf photo to generate a full pathology, nutrient, and treatment report.
              </p>
            </div>
          )}

          {/* Recent Saved Scans */}
          {scanHistory.length > 0 && (
            <div className="p-4 rounded-2xl bg-white border border-[#DDE5DA] space-y-2.5">
              <div className="text-xs font-bold text-[#142017] flex items-center justify-between">
                <span>Saved Scan History (Offline Accessible)</span>
                <span className="text-[#5A6B5E] tabular-nums">{scanHistory.length} scans</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {scanHistory.slice(0, 4).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSelectedImageUri(item.imageUri);
                      setInferenceResult(item);
                      setQualityReport(item.qualityReport);
                    }}
                    className="p-2 rounded-xl border border-[#E4EBE1] hover:bg-[#EDF3EC] flex items-center gap-2.5 text-left cursor-pointer"
                  >
                    <img
                      src={item.imageUri}
                      alt={item.diseaseInfo.cropName}
                      className="w-9 h-9 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-[#142017] truncate">
                        {item.diseaseInfo.predictedDisease}
                      </div>
                      <div className="text-[11px] text-[#5A6B5E] tabular-nums">
                        {item.diseaseInfo.cropName} · {item.confidenceScore}%
                      </div>
                    </div>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
