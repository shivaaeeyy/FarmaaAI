/**
 * FARMAA.AI — Smart Agriculture Platform & Research Suite Data Specifications
 */

export type LanguageCode =
  | 'en'
  | 'hi'
  | 'bn'
  | 'pa'
  | 'mr'
  | 'gu'
  | 'ta'
  | 'te'
  | 'kn'
  | 'ml'
  | 'or'
  | 'as';

export type ModelArchitecture =
  | 'EfficientNetB0'
  | 'EfficientNetV2'
  | 'ResNet50'
  | 'DenseNet121'
  | 'MobileNetV3'
  | 'VisionTransformer';

export type XAIMethod = 'Grad-CAM' | 'Grad-CAM++' | 'Score-CAM' | 'Integrated Gradients';

export type SeverityLevel = 'Healthy' | 'Mild' | 'Moderate' | 'Severe' | 'Critical';

export interface ImageQualityReport {
  isAcceptable: boolean;
  score: number; // 0 - 100
  isBlurry: boolean;
  blurVariance: number;
  lightingStatus: 'Normal' | 'Low Lighting' | 'Overexposed';
  luminance: number;
  hasBackgroundClutter: boolean;
  multipleLeavesDetected: boolean;
  leafCount: number;
  isRotated: boolean;
  rotationAngle: number;
  isObjectTooSmall: boolean;
  leafAreaRatio: number;
  recommendation?: string;
}

export interface DiseaseInfo {
  cropName: string;
  conditionCategory?:
    | 'Disease'
    | 'Pest'
    | 'Nutrient Deficiency'
    | 'Environmental Stress'
    | 'Healthy'
    | 'Multiple Conditions';
  predictedDisease: string;
  secondaryConditions?: string[];
  healthStatus: 'Healthy' | 'Diseased';
  severityLevel: SeverityLevel;
  affectedAreaPercentage: number;
  isUncertain?: boolean;
  uncertaintyReason?: string;
  diseaseDescription: string;
  possibleCause: string;
  immediateActions?: string[];
  recommendedPesticides: string[];
  organicAlternatives: string[];
  dosage: string;
  applicationInterval: string;
  precautions: string[];
  expectedRecoveryTime: string;
  weatherImpact: string;
  preventiveMeasures: string[];
  followUpMonitoring?: string[];
  recommendedProductKeywords?: string[];
  safetyDisclaimer?: string;
  governmentSchemes: Array<{
    name: string;
    description: string;
    link?: string;
  }>;
  nearbyMarkets: Array<{
    name: string;
    distanceKm: number;
    contact?: string;
    priceRate?: string;
  }>;
}

export interface InferenceResult {
  id: string;
  timestamp: string;
  imageUri: string;
  qualityReport: ImageQualityReport;
  diseaseInfo: DiseaseInfo;
  confidenceScore: number; // 0 - 100
  topKPredictions: Array<{
    disease: string;
    crop: string;
    confidence: number;
  }>;
  xaiHeatmapUri?: string;
  activeXAIMethod: XAIMethod;
  explanationText: string;
  affectedRegionBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  metrics: {
    inferenceTimeMs: number;
    fps: number;
    cpuUsagePct: number;
    memoryUsageMb: number;
    modelName: ModelArchitecture;
  };
}

export interface ModelMetrics {
  architecture: ModelArchitecture;
  displayName: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  macroPrecision: number;
  macroRecall: number;
  macroF1: number;
  weightedPrecision: number;
  weightedRecall: number;
  weightedF1: number;
  top1Accuracy: number;
  top3Accuracy: number;
  cohensKappa: number;
  mcc: number;
  aucScore: number;
  inferenceTimeMs: number;
  fps: number;
  modelSizeMb: number;
  parametersMillion: number;
  flopsGiga: number;
  memoryUsageMb: number;
  trainingTimeMin: number;
  bestEpoch: number;
  totalEpochs: number;
}

export interface DatasetClassStat {
  className: string;
  cropName: string;
  sampleCount: number;
  percentage: number;
  color: string;
}

export interface DatasetSummary {
  totalImages: number;
  validImages: number;
  corruptedImages: number;
  duplicateImagesRemoved: number;
  missingDataCount: number;
  numClasses: number;
  imageResolution: string;
  trainCount: number;
  valCount: number;
  testCount: number;
  classes: DatasetClassStat[];
  corruptedFilesList: Array<{
    filename: string;
    reason: string;
    detectedAt: string;
  }>;
}

export interface TrainingEpochLog {
  epoch: number;
  trainLoss: number;
  valLoss: number;
  trainAccuracy: number;
  valAccuracy: number;
  trainPrecision: number;
  valPrecision: number;
  trainRecall: number;
  valRecall: number;
  trainF1: number;
  valF1: number;
  learningRate: number;
  epochTimeSec: number;
}

export interface CrossValidationFoldResult {
  fold: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  valLoss: number;
}

export interface TrainingSessionConfig {
  architecture: ModelArchitecture;
  epochs: number;
  batchSize: number;
  learningRate: number;
  optimizer: 'AdamW' | 'SGD' | 'Adam';
  weightDecay: number;
  dropoutRate: number;
  useMixedPrecision: boolean;
  clipGradNorm: number;
  earlyStoppingPatience: number;
  lrScheduler: 'ReduceLROnPlateau' | 'CosineAnnealing' | 'StepLR';
  seed: number;
  crossValidationFolds: number;
  transferLearning: boolean;
  fineTuningLayers: number;
}

export interface StatisticalTestResult {
  metricName: string;
  modelA: ModelArchitecture;
  modelB: ModelArchitecture;
  meanA: number;
  stdA: number;
  meanB: number;
  stdB: number;
  confidenceIntervalA95: [number, number];
  confidenceIntervalB95: [number, number];
  pValue: number;
  statisticallySignificant: boolean;
  testType: string;
}

export interface ConfusionMatrixData {
  labels: string[];
  matrix: number[][];
  normalizedMatrix: number[][];
}

export interface ROCCurvePoint {
  fpr: number;
  tpr: number;
}

export interface PRCurvePoint {
  precision: number;
  recall: number;
}

export interface ClassROCPRData {
  className: string;
  auc: number;
  rocPoints: ROCCurvePoint[];
  prPoints: PRCurvePoint[];
}

export interface ErrorAnalysisReport {
  mostConfusedPairs: Array<{
    actualClass: string;
    predictedClass: string;
    count: number;
    errorPercentage: number;
    reason: string;
  }>;
  falsePositivesCount: number;
  falseNegativesCount: number;
  classImbalanceImpact: string;
  overfittingRisk: 'Low' | 'Moderate' | 'High';
  underfittingRisk: 'Low' | 'Moderate' | 'High';
  recommendations: string[];
  misclassifiedSamples: Array<{
    id: string;
    imageUri: string;
    actualClass: string;
    predictedClass: string;
    confidence: number;
    keyFeatureMissed: string;
  }>;
}

export interface TSNEPoint {
  id: string;
  x: number;
  y: number;
  className: string;
  cropName: string;
  isMisclassified?: boolean;
}

export interface ReproducibilityLog {
  experimentId: string;
  timestamp: string;
  randomSeed: number;
  environment: {
    pythonVersion: string;
    pytorchVersion: string;
    torchvisionVersion: string;
    cudaVersion: string;
    gpuHardware: string;
    cpuHardware: string;
    os: string;
  };
  hyperparameters: TrainingSessionConfig;
  datasetVersion: string;
  modelHash: string;
}

/* ==========================================================================
 * WEATHER INTELLIGENCE TYPES
 * ========================================================================== */
export interface WeatherAlert {
  id: string;
  type: 'Frost' | 'Storm' | 'Heatwave' | 'High Humidity / Disease Risk' | 'Heavy Rain';
  severity: 'Warning' | 'Alert' | 'Advisory';
  title: string;
  message: string;
  recommendedAction: string;
}

export interface WeatherData {
  locationName: string;
  latitude?: number;
  longitude?: number;
  isLive?: boolean;
  source?: string;
  lastUpdated?: string;
  currentTemp: number;
  feelsLikeC?: number;
  condition: string;
  humidity: number;
  windSpeedKmH: number;
  windDirectionDeg?: number;
  cloudCoverPct?: number;
  rainProbabilityPct: number;
  uvIndex: number;
  airPressureHpa: number;
  soilMoisturePct: number;
  soilTempC: number;
  sunrise?: string;
  sunset?: string;
  hourlyForecast: Array<{
    time: string;
    temp: number;
    rainProb: number;
    humidity: number;
    icon: string;
  }>;
  sevenDayForecast: Array<{
    day: string;
    highTemp: number;
    lowTemp: number;
    condition: string;
    rainProb: number;
    diseaseRisk: 'Low' | 'Moderate' | 'High' | 'Severe';
  }>;
  diseaseRiskIndices: Array<{
    cropName: string;
    diseaseName: string;
    riskLevel: 'Low' | 'Moderate' | 'High' | 'Critical';
    riskScore: number;
    preventionAdvice: string;
  }>;
  sprayingAdvisory: {
    isOptimalToSpray: boolean;
    reason: string;
    nextOptimalWindow: string;
  };
  irrigationAdvisory: {
    recommendedLitersPerSqM: number;
    nextIrrigationTime: string;
    status: string;
  };
  alerts: WeatherAlert[];
}

/* ==========================================================================
 * MARKETPLACE & PRICE COMPARISON TYPES
 * ========================================================================== */
export interface ProductSupplier {
  supplierId: string;
  supplierName: string;
  supplierType: 'Government Store' | 'Subsidized Retailer' | 'Commercial Store' | 'Online Agri Platform' | 'Local Vendor';
  price: number;
  originalPrice: number;
  governmentSubsidyPct: number;
  discountPct: number;
  finalPrice: number;
  availability: 'Reference Catalog' | 'Check Portal / Store' | 'In Stock' | 'Limited Stock' | 'Pre-Order';
  sellerRating: number;
  estimatedDelivery: string;
  storeLocation: string;
  isCheapest: boolean;
  contactNumber?: string;
  officialLink?: string;
}

export interface MarketplaceProduct {
  id: string;
  name: string;
  category: 'Pesticide' | 'Fungicide' | 'Fertilizer' | 'Bio-Pesticide' | 'Seeds' | 'Equipment';
  targetCrop: string;
  targetDiseaseOrPest: string;
  activeIngredient: string;
  recommendedDosage: string;
  description: string;
  suppliers: ProductSupplier[];
  cheapestPrice: number;
  highestPrice: number;
  avgSubsidy: number;
  priceHistory: Array<{ month: string; price: number }>;
  safetyNote?: string;
}

export interface CartItem {
  productId: string;
  productName: string;
  supplierId: string;
  supplierName: string;
  unitPrice: number;
  quantity: number;
}

export interface OrderInquiry {
  id: string;
  createdAt: string;
  items: CartItem[];
  totalAmount: number;
  status: 'Saved Request' | 'Supplier Contacted' | 'Ready for Pickup';
  deliveryMethod: 'Depot Pickup' | 'Local Delivery Request';
  notes?: string;
}

/* ==========================================================================
 * GOVERNMENT SCHEMES TYPES
 * ========================================================================== */
export interface GovernmentScheme {
  id: string;
  schemeCode: string;
  name: string;
  category:
    | 'Direct Income Support'
    | 'Crop Insurance'
    | 'Soil Health'
    | 'Seed & Equipment Subsidy'
    | 'Agricultural Credit & Loan'
    | 'Irrigation & Solar'
    | 'State Scheme';
  sponsoringGovt: 'Central Government' | 'State Government';
  stateScope: string;
  benefitAmount: string;
  shortDescription: string;
  fullDetails: string;
  eligibilityCriteria: string[];
  eligibilityTags?: string[];
  requiredDocuments: string[];
  applicationDeadline: string;
  applicationProcess: string;
  steps?: string[];
  officialPortalUrl: string;
  helplineNumber: string;
  sourceLabel: string;
  lastVerified: string;
  isPopular: boolean;
}

/* ==========================================================================
 * AGRICULTURE NEWSROOM TYPES
 * ========================================================================== */
export interface AgriNewsArticle {
  id: string;
  title: string;
  category: 'Government Notice' | 'Disease Outbreak' | 'Weather Alert' | 'MSP Update' | 'Research & Tech' | 'Market Price';
  publishedAt: string;
  source: string;
  location: string;
  cropCategory: string;
  summary: string;
  content: string;
  urgency: 'Standard' | 'Urgent' | 'Emergency';
  readTimeMin: number;
  officialLink?: string;
}

/* ==========================================================================
 * MARKET ANALYTICS & MANDI TYPES
 * ========================================================================== */
export interface MarketCropAnalytics {
  cropName: string;
  currentPricePerQuintal: number;
  mspPerQuintal?: number | null;
  mspSeason?: string;
  predictedPriceNextMonth: number;
  priceTrend: 'Bullish (Up)' | 'Bearish (Down)' | 'Stable';
  demandStatus: 'High' | 'Moderate' | 'Low';
  supplyStatus: 'Surplus' | 'Adequate' | 'Deficit';
  harvestTimingAdvisory: string;
  bestSellingMonth: string;
  expectedProfitMarginPct: number;
  sourceLabel?: string;
  lastUpdated?: string;
  historicalPricePoints: Array<{ month: string; price: number; forecastPrice?: number }>;
  apmcMandiRates: Array<{
    mandiName: string;
    district?: string;
    state: string;
    distanceKm?: number;
    minPrice: number;
    maxPrice: number;
    modalPrice: number;
    arrivalDate?: string;
  }>;
}

/* ==========================================================================
 * FARMAA MOVE (TRANSPORT & LOGISTICS) TYPES
 * ========================================================================== */
export type VehicleCategory =
  | 'Small Pickup (Bolero / Dost)'
  | 'Tata Ace Mini Truck'
  | 'LCV (Eicher 14ft)'
  | 'Medium Truck (19ft)'
  | 'Heavy Truck (10-Wheeler)'
  | 'Tractor Trolley';

export interface TransportProvider {
  id: string;
  name: string;
  providerType: 'FPO Cooperative Fleet' | 'Local Goods Carrier' | 'Verified Freight Directory' | 'Cold Chain Partner';
  vehicleCategories: VehicleCategory[];
  baseFareInr: number;
  ratePerKmInr: number;
  loadingChargeInr: number;
  serviceStates: string[];
  rating: number;
  phone: string;
  whatsapp?: string;
  officialUrl?: string;
  verifiedNote: string;
}

export interface TransportInquiry {
  id: string;
  createdAt: string;
  pickupLocation: string;
  destination: string;
  destinationType: 'APMC Mandi' | 'Warehouse' | 'Cold Storage' | 'Direct Buyer';
  cropGoods: string;
  weightQuintals: number;
  distanceKm: number;
  vehicleCategory: VehicleCategory;
  needLoadingUnloading: boolean;
  estimatedCostInr: number;
  providerName: string;
  providerPhone: string;
  status: 'Estimate Logged' | 'Dispatch Call Requested';
}

/* ==========================================================================
 * FARM MANAGEMENT, SOIL, BUYER MARKET & COMMUNITY TYPES
 * ========================================================================== */
export interface FarmProfile {
  farmName: string;
  farmerName: string;
  villageOrCity: string;
  district: string;
  state: string;
  latitude: number;
  longitude: number;
  totalAreaAcres: number;
  soilType: 'Alluvial' | 'Black Cotton (Regur)' | 'Red & Yellow' | 'Laterite' | 'Sandy Loam' | 'Clay Loam';
  irrigationMethod: 'Drip' | 'Sprinkler' | 'Canal / Flood' | 'Tube Well' | 'Rainfed';
  primaryCrops: string[];
  annualBudgetInr: number;
}

export interface FieldRecord {
  id: string;
  fieldName: string;
  cropName: string;
  variety: string;
  areaAcres: number;
  plantingDate: string;
  expectedHarvestDate: string;
  currentStage: 'Land Prep' | 'Sowing' | 'Vegetative' | 'Flowering' | 'Fruiting' | 'Harvest Ready';
  healthScore: number;
  recentPestDisease: string;
}

export interface FarmExpense {
  id: string;
  date: string;
  fieldName: string;
  category: 'Seeds' | 'Fertilizers' | 'Pesticides' | 'Irrigation' | 'Labor' | 'Machinery' | 'Transport' | 'Other';
  description: string;
  amount: number;
}

export interface FarmIncome {
  id: string;
  date: string;
  fieldName: string;
  cropName: string;
  quantityQuintals: number;
  pricePerQuintal: number;
  totalIncome: number;
  buyerName: string;
}

export interface SoilTestRecord {
  id: string;
  date: string;
  fieldName: string;
  nitrogenKgHa: number;
  phosphorusKgHa: number;
  potassiumKgHa: number;
  ph: number;
  organicCarbonPct: number;
  ecDsM: number;
  interpretation?: {
    summary: string;
    deficiencies: string[];
    recommendations: string[];
    organicAmendments: string[];
  };
}

export interface ProduceListing {
  id: string;
  createdAt: string;
  cropName: string;
  variety: string;
  qualityGrade: 'Grade A (Export / Premium)' | 'Grade B (FAQ Standard)' | 'Organic Certified';
  quantityQuintals: number;
  expectedPricePerQuintal: number;
  pickupLocation: string;
  availableFrom: string;
  farmerContact: string;
  photoUri?: string;
  inquiriesCount: number;
  verifiedBuyerOffers: Array<{
    buyerId: string;
    buyerName: string;
    buyerType: 'FPO Aggregator' | 'Wholesale Trader' | 'Food Processor' | 'Retail Chain';
    location: string;
    offeredPricePerQuintal: number;
    verifiedBadge: boolean;
    phone: string;
  }>;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  imageUri?: string;
  language: LanguageCode;
  sources?: string[];
}

export interface CommunityPost {
  id: string;
  author: string;
  location: string;
  cropTag: string;
  title: string;
  body: string;
  createdAt: string;
  isExpertVerified?: boolean;
  replies: Array<{
    id: string;
    author: string;
    role: 'Agronomist' | 'Farmer';
    text: string;
    createdAt: string;
  }>;
}

export interface AppNotification {
  id: string;
  category: 'weather' | 'disease' | 'mandi' | 'scheme' | 'system';
  severity: 'info' | 'warning' | 'urgent';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  targetTab?: string;
}

export interface NotificationPreferences {
  weatherAlerts: boolean;
  diseaseOutbreaks: boolean;
  mandiPriceMoves: boolean;
  schemeDeadlines: boolean;
}

export interface ProductReview {
  id: string;
  authorLabel: string;
  rating: number;
  comment: string;
  cropUsed: string;
  createdAt: string;
  verifiedPurchase?: boolean;
}

export type UserRole = 'farmer' | 'admin';

export interface AuthUser {
  id: string;
  email: string | null;
  phone: string | null;
  fullName: string;
  role: UserRole;
  preferredLanguage: LanguageCode;
  state: string;
  district: string;
  village: string;
  avatarUrl?: string;
  consentDpdp: boolean;
  consentMarketing: boolean;
  createdAt: string;
}

export interface FarmUnit {
  id: string;
  farmName: string;
  areaValue: number;
  areaUnit: 'Acres' | 'Hectares' | 'Bigha';
  soilType: FarmProfile['soilType'];
  irrigationMethod: FarmProfile['irrigationMethod'];
  crops: string[];
  season: 'Kharif' | 'Rabi' | 'Zaid' | 'Perennial';
  sowingDate: string;
  expectedHarvestDate: string;
  locationLabel: string;
  notes?: string;
}

export interface VoiceSettings {
  voiceOutputEnabled: boolean;
  voiceInputEnabled: boolean;
  voiceVolume: number; // 0 to 1
  preferredVoiceName: string;
}

export interface ComplaintReport {
  id: string;
  userId?: string | null;
  contactLabel: string;
  category: 'Disease Result' | 'Marketplace Seller' | 'Transport Issue' | 'Scheme Info' | 'App Bug' | 'Other';
  subject: string;
  description: string;
  status: 'Open' | 'In Review' | 'Resolved';
  adminNotes?: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId?: string;
  details: string;
  ipAddress?: string;
  createdAt: string;
}

