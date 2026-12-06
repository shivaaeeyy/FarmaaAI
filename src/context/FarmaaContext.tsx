import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  AppNotification,
  AuthUser,
  CartItem,
  ChatMessage,
  CommunityPost,
  FarmExpense,
  FarmIncome,
  FarmProfile,
  FarmUnit,
  FieldRecord,
  InferenceResult,
  LanguageCode,
  NotificationPreferences,
  OrderInquiry,
  ProduceListing,
  SoilTestRecord,
  TransportInquiry,
  VoiceSettings,
  WeatherData,
} from '../types';
import i18n from '../i18n/i18n';
import { getTranslations, SUPPORTED_LANGUAGES, TranslationDict } from '../i18n/translations';

export type NavTab =
  | 'dashboard'
  | 'inference'
  | 'marketplace'
  | 'analytics'
  | 'government'
  | 'weather'
  | 'transport'
  | 'farm'
  | 'assistant'
  | 'buyer_market'
  | 'community'
  | 'news'
  | 'profile'
  | 'admin'
  | 'dataset'
  | 'training'
  | 'evaluation'
  | 'comparison'
  | 'xai'
  | 'error'
  | 'paper';

const GUEST_STORAGE_KEY = 'farmaa_guest_workspace_v3';

const DEFAULT_FARM_PROFILE: FarmProfile = {
  farmName: 'My Farm',
  farmerName: '',
  villageOrCity: '',
  district: 'Nashik',
  state: 'Maharashtra',
  latitude: 19.9975,
  longitude: 73.7898,
  totalAreaAcres: 4.0,
  soilType: 'Black Cotton (Regur)',
  irrigationMethod: 'Drip',
  primaryCrops: ['Tomato', 'Potato', 'Onion'],
  annualBudgetInr: 120000,
};

const DEFAULT_FIELDS: FieldRecord[] = [
  {
    id: 'FLD_1',
    fieldName: 'Plot A — Tomato',
    cropName: 'Tomato',
    variety: 'Arka Rakshak (F1 Hybrid)',
    areaAcres: 2.0,
    plantingDate: '2026-02-15',
    expectedHarvestDate: '2026-05-20',
    currentStage: 'Fruiting',
    healthScore: 92,
    recentPestDisease: 'Early Blight watch (Monitoring)',
  },
  {
    id: 'FLD_2',
    fieldName: 'Plot B — Potato',
    cropName: 'Potato',
    variety: 'Kufri Jyoti',
    areaAcres: 2.0,
    plantingDate: '2026-01-10',
    expectedHarvestDate: '2026-04-28',
    currentStage: 'Harvest Ready',
    healthScore: 95,
    recentPestDisease: 'Healthy canopy',
  },
];

const DEFAULT_FARM_UNITS: FarmUnit[] = [
  {
    id: 'FRM_PRIMARY',
    farmName: 'Primary Agricultural Plot',
    areaValue: 4.0,
    areaUnit: 'Acres',
    soilType: 'Black Cotton (Regur)',
    irrigationMethod: 'Drip',
    crops: ['Tomato', 'Potato'],
    season: 'Rabi',
    sowingDate: '2026-01-10',
    expectedHarvestDate: '2026-05-20',
    locationLabel: 'Nashik, Maharashtra',
  },
];

const DEFAULT_EXPENSES: FarmExpense[] = [];
const DEFAULT_INCOMES: FarmIncome[] = [];
const DEFAULT_PRODUCE_LISTINGS: ProduceListing[] = [];

const DEFAULT_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'POST_1',
    author: 'Community Member (Satara)',
    location: 'Satara, Maharashtra',
    cropTag: 'Tomato',
    title: 'Concentric dark spots appearing on lower tomato leaves after light drizzle',
    body: 'Noticed brown rings with yellow halo on 15% of lower leaves. Should I prune affected leaves before spraying?',
    createdAt: '3 hours ago',
    isExpertVerified: true,
    replies: [
      {
        id: 'REP_1',
        author: 'Dr. Kavita Kulkarni (KVK Agronomist)',
        role: 'Agronomist',
        text: 'Yes, remove and bag heavily infected lower leaves away from the plot first, switch to morning drip irrigation, and check spray timing in Weather before applying protective fungicide.',
        createdAt: '2 hours ago',
      },
    ],
  },
  {
    id: 'POST_2',
    author: 'Community Member (Ludhiana)',
    location: 'Ludhiana, Punjab',
    cropTag: 'Wheat',
    title: 'Best moisture level before bringing wheat lot to procurement mandi?',
    body: 'Harvested PBW-826 yesterday. What moisture percentage avoids deductions at the grain mandi?',
    createdAt: '1 day ago',
    isExpertVerified: true,
    replies: [
      {
        id: 'REP_2',
        author: 'Mandi Quality Officer',
        role: 'Agronomist',
        text: 'Keep grain moisture at or below 12% for FAQ acceptance without value cuts.',
        createdAt: '20 hours ago',
      },
    ],
  },
];

const DEFAULT_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'NOTIF_1',
    category: 'weather',
    severity: 'warning',
    title: 'Spray Window & Humidity Check',
    message: 'Check live wind speed and rain likelihood in Weather before foliar spraying.',
    timestamp: 'Today',
    read: false,
    targetTab: 'weather',
  },
  {
    id: 'NOTIF_2',
    category: 'scheme',
    severity: 'info',
    title: 'PMFBY Kharif Enrollment Reminder',
    message: 'Review crop insurance documents and cut-off dates in Govt Schemes.',
    timestamp: 'This week',
    read: false,
    targetTab: 'government',
  },
  {
    id: 'NOTIF_3',
    category: 'disease',
    severity: 'urgent',
    title: 'High-Humidity Blight Scouting Alert',
    message: 'Inspect tomato and potato lower canopies for early spotting.',
    timestamp: 'Today',
    read: false,
    targetTab: 'inference',
  },
];

const DEFAULT_VOICE_SETTINGS: VoiceSettings = {
  voiceOutputEnabled: false, // Strictly OFF by default — never auto-play audio
  voiceInputEnabled: true,
  voiceVolume: 0.9,
  preferredVoiceName: '',
};

interface FarmaaContextValue {
  language: LanguageCode;
  setLanguage: (l: LanguageCode) => void;
  t: TranslationDict;
  isOnline: boolean;
  lastSyncedAt: string | null;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  selectedModel: string;
  setSelectedModel: (m: string) => void;
  marketplacePreFilter: string;
  setMarketplacePreFilter: (q: string) => void;

  // Auth & Guest Mode
  authUser: AuthUser | null;
  authLoading: boolean;
  isGuest: boolean;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  guestSavePromptOpen: boolean;
  setGuestSavePromptOpen: (open: boolean) => void;
  legalModalOpen: boolean;
  setLegalModalOpen: (open: boolean) => void;
  legalModalTab: 'privacy' | 'terms' | 'consent';
  setLegalModalTab: (tab: 'privacy' | 'terms' | 'consent') => void;
  reportModalOpen: boolean;
  setReportModalOpen: (open: boolean) => void;
  authFetch: (input: string, init?: RequestInit) => Promise<Response>;
  setSessionFromLogin: (user: AuthUser, sessionToken?: string, transferGuestData?: boolean) => Promise<void>;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (patch: Partial<AuthUser>) => Promise<AuthUser | null>;
  deleteAccount: () => Promise<boolean>;

  // Farm & Saved Records
  farmProfile: FarmProfile;
  setFarmProfile: React.Dispatch<React.SetStateAction<FarmProfile>>;
  farmUnits: FarmUnit[];
  saveFarmUnit: (unit: FarmUnit) => Promise<void>;
  deleteFarmUnit: (id: string) => Promise<void>;
  fields: FieldRecord[];
  setFields: React.Dispatch<React.SetStateAction<FieldRecord[]>>;
  expenses: FarmExpense[];
  setExpenses: React.Dispatch<React.SetStateAction<FarmExpense[]>>;
  incomes: FarmIncome[];
  setIncomes: React.Dispatch<React.SetStateAction<FarmIncome[]>>;
  scanHistory: InferenceResult[];
  addScanResult: (res: InferenceResult) => void;
  deleteScanResult: (id: string) => void;
  weatherData: WeatherData | null;
  refreshWeather: (opts?: { lat?: number; lon?: number; query?: string; location?: string }) => Promise<void>;
  weatherLoading: boolean;
  savedSchemeIds: string[];
  toggleSavedScheme: (schemeId: string) => void;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (productId: string, supplierId: string) => void;
  clearCart: () => void;
  orders: OrderInquiry[];
  placeOrderInquiry: (deliveryMethod: 'Depot Pickup' | 'Local Delivery Request', notes?: string) => void;
  transportHistory: TransportInquiry[];
  addTransportInquiry: (inq: TransportInquiry) => void;
  produceListings: ProduceListing[];
  addProduceListing: (listing: ProduceListing) => void;
  soilRecords: SoilTestRecord[];
  addSoilRecord: (rec: SoilTestRecord) => void;
  chatMessages: ChatMessage[];
  setChatMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  communityPosts: CommunityPost[];
  addCommunityPost: (post: CommunityPost) => void;
  addCommunityReply: (postId: string, text: string, author?: string) => void;
  notifications: AppNotification[];
  markAllNotificationsRead: () => void;
  notifPrefs: NotificationPreferences;
  setNotifPrefs: React.Dispatch<React.SetStateAction<NotificationPreferences>>;

  // Independent Voice Controls
  voiceSettings: VoiceSettings;
  setVoiceSettings: React.Dispatch<React.SetStateAction<VoiceSettings>>;
  speakText: (text: string, opts?: { autoTriggered?: boolean }) => Promise<void>;
  isSpeaking: boolean;
  stopSpeaking: () => void;
}

const FarmaaContext = createContext<FarmaaContextValue | null>(null);

export const FarmaaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const loadGuestSaved = () => {
    try {
      const raw = localStorage.getItem(GUEST_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };
  const saved = loadGuestSaved();

  // In-memory session token fallback for embedded iframe environments (NEVER persisted to localStorage)
  const inMemoryTokenRef = useRef<string | null>(null);

  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [guestSavePromptOpen, setGuestSavePromptOpen] = useState<boolean>(false);
  const [guestPromptDismissed, setGuestPromptDismissed] = useState<boolean>(false);
  const [legalModalOpen, setLegalModalOpen] = useState<boolean>(false);
  const [legalModalTab, setLegalModalTab] = useState<'privacy' | 'terms' | 'consent'>('privacy');
  const [reportModalOpen, setReportModalOpen] = useState<boolean>(false);

  const [language, setLanguageState] = useState<LanguageCode>(saved?.language || 'en');
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [selectedModel, setSelectedModel] = useState<string>(saved?.selectedModel || 'EfficientNetV2');
  const [marketplacePreFilter, setMarketplacePreFilter] = useState<string>('');
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(saved?.lastSyncedAt || null);

  const [farmProfile, setFarmProfile] = useState<FarmProfile>(saved?.farmProfile || DEFAULT_FARM_PROFILE);
  const [farmUnits, setFarmUnits] = useState<FarmUnit[]>(saved?.farmUnits || DEFAULT_FARM_UNITS);
  const [fields, setFields] = useState<FieldRecord[]>(saved?.fields || DEFAULT_FIELDS);
  const [expenses, setExpenses] = useState<FarmExpense[]>(saved?.expenses || DEFAULT_EXPENSES);
  const [incomes, setIncomes] = useState<FarmIncome[]>(saved?.incomes || DEFAULT_INCOMES);
  const [scanHistory, setScanHistory] = useState<InferenceResult[]>(saved?.scanHistory || []);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(saved?.weatherData || null);
  const [weatherLoading, setWeatherLoading] = useState<boolean>(false);

  const [savedSchemeIds, setSavedSchemeIds] = useState<string[]>(saved?.savedSchemeIds || []);
  const [wishlistIds, setWishlistIds] = useState<string[]>(saved?.wishlistIds || []);
  const [cart, setCart] = useState<CartItem[]>(saved?.cart || []);
  const [orders, setOrders] = useState<OrderInquiry[]>(saved?.orders || []);
  const [transportHistory, setTransportHistory] = useState<TransportInquiry[]>(saved?.transportHistory || []);
  const [produceListings, setProduceListings] = useState<ProduceListing[]>(
    saved?.produceListings || DEFAULT_PRODUCE_LISTINGS
  );
  const [soilRecords, setSoilRecords] = useState<SoilTestRecord[]>(saved?.soilRecords || []);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(saved?.chatMessages || []);
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(
    saved?.communityPosts || DEFAULT_COMMUNITY_POSTS
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(
    saved?.notifications || DEFAULT_NOTIFICATIONS
  );
  const [notifPrefs, setNotifPrefs] = useState<NotificationPreferences>(
    saved?.notifPrefs || {
      weatherAlerts: true,
      diseaseOutbreaks: true,
      mandiPriceMoves: true,
      schemeDeadlines: true,
    }
  );
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>(
    saved?.voiceSettings || DEFAULT_VOICE_SETTINGS
  );
  const [isSpeaking, setIsSpeaking] = useState(false);

  const t = getTranslations(language);

  const authFetch = useCallback(async (input: string, init: RequestInit = {}) => {
    const headers = new Headers(init.headers || {});
    if (inMemoryTokenRef.current && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${inMemoryTokenRef.current}`);
    }
    return fetch(input, {
      ...init,
      headers,
      credentials: 'include',
    });
  }, []);

  const setLanguage = useCallback(
    (nextLang: LanguageCode) => {
      setLanguageState(nextLang);
      i18n.changeLanguage(nextLang).catch(() => {});
      if (authUser && authUser.role === 'farmer') {
        authFetch('/api/user/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ preferredLanguage: nextLang }),
        }).catch(() => {});
      }
    },
    [authUser, authFetch]
  );

  useEffect(() => {
    i18n.changeLanguage(language).catch(() => {});
  }, [language]);

  const applyWorkspaceSnapshot = useCallback((ws: any) => {
    if (!ws || typeof ws !== 'object') return;
    if (ws.language) setLanguageState(ws.language);
    if (ws.selectedModel) setSelectedModel(ws.selectedModel);
    if (ws.farmProfile) setFarmProfile({ ...DEFAULT_FARM_PROFILE, ...ws.farmProfile });
    if (Array.isArray(ws.fields)) setFields(ws.fields);
    if (Array.isArray(ws.expenses)) setExpenses(ws.expenses);
    if (Array.isArray(ws.incomes)) setIncomes(ws.incomes);
    if (Array.isArray(ws.scanHistory)) setScanHistory(ws.scanHistory);
    if (Array.isArray(ws.savedSchemeIds)) setSavedSchemeIds(ws.savedSchemeIds);
    if (Array.isArray(ws.wishlistIds)) setWishlistIds(ws.wishlistIds);
    if (Array.isArray(ws.cart)) setCart(ws.cart);
    if (Array.isArray(ws.orders)) setOrders(ws.orders);
    if (Array.isArray(ws.transportHistory)) setTransportHistory(ws.transportHistory);
    if (Array.isArray(ws.produceListings)) setProduceListings(ws.produceListings);
    if (Array.isArray(ws.soilRecords)) setSoilRecords(ws.soilRecords);
    if (Array.isArray(ws.chatMessages)) setChatMessages(ws.chatMessages);
    if (ws.notifPrefs) setNotifPrefs(ws.notifPrefs);
    if (ws.voiceSettings) setVoiceSettings({ ...DEFAULT_VOICE_SETTINGS, ...ws.voiceSettings });
  }, []);

  const loadAuthenticatedUserData = useCallback(
    async (user: AuthUser) => {
      if (user.preferredLanguage) {
        setLanguageState(user.preferredLanguage);
      }
      setFarmProfile((prev) => ({
        ...prev,
        farmerName: user.fullName || '',
        district: user.district || prev.district,
        state: user.state || prev.state,
        villageOrCity: user.village || '',
      }));

      try {
        const [wsResp, farmsResp] = await Promise.all([
          authFetch('/api/user/workspace'),
          authFetch('/api/user/farms'),
        ]);
        if (wsResp.ok) {
          const wsJson = await wsResp.json();
          if (wsJson.data) {
            applyWorkspaceSnapshot(wsJson.data);
          } else {
            // Fresh authenticated account gets clean non-guest state
            setScanHistory([]);
            setExpenses([]);
            setIncomes([]);
            setOrders([]);
            setTransportHistory([]);
            setSoilRecords([]);
            setWishlistIds([]);
            setSavedSchemeIds([]);
            setChatMessages([]);
          }
        }
        if (farmsResp.ok) {
          const farmsJson = await farmsResp.json();
          if (Array.isArray(farmsJson.farms)) {
            setFarmUnits(farmsJson.farms.length > 0 ? farmsJson.farms : DEFAULT_FARM_UNITS);
          }
        }
      } catch {
        // offline fallback
      }
    },
    [authFetch, applyWorkspaceSnapshot]
  );

  const refreshSession = useCallback(async () => {
    setAuthLoading(true);
    try {
      const resp = await authFetch('/api/auth/session');
      if (resp.ok) {
        const data = await resp.json();
        if (data.authenticated && data.user) {
          setAuthUser(data.user);
          await loadAuthenticatedUserData(data.user);
        } else {
          setAuthUser(null);
        }
      }
    } catch {
      setAuthUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, [authFetch, loadAuthenticatedUserData]);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const buildCurrentSnapshot = useCallback(
    () => ({
      language,
      selectedModel,
      farmProfile,
      farmUnits,
      fields,
      expenses,
      incomes,
      scanHistory: scanHistory.slice(0, 20),
      weatherData,
      savedSchemeIds,
      wishlistIds,
      cart,
      orders,
      transportHistory,
      produceListings,
      soilRecords,
      chatMessages: chatMessages.slice(-24),
      communityPosts,
      notifications,
      notifPrefs,
      voiceSettings,
      lastSyncedAt,
    }),
    [
      language,
      selectedModel,
      farmProfile,
      farmUnits,
      fields,
      expenses,
      incomes,
      scanHistory,
      weatherData,
      savedSchemeIds,
      wishlistIds,
      cart,
      orders,
      transportHistory,
      produceListings,
      soilRecords,
      chatMessages,
      communityPosts,
      notifications,
      notifPrefs,
      voiceSettings,
      lastSyncedAt,
    ]
  );

  const setSessionFromLogin = async (
    user: AuthUser,
    sessionToken?: string,
    transferGuestData = false
  ) => {
    if (sessionToken) {
      inMemoryTokenRef.current = sessionToken;
    }
    setAuthUser(user);
    setGuestSavePromptOpen(false);
    if (transferGuestData && user.role === 'farmer') {
      const guestSnapshot = buildCurrentSnapshot();
      await authFetch('/api/auth/transfer-guest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workspace: guestSnapshot }),
      }).catch(() => {});
    }
    await loadAuthenticatedUserData(user);
  };

  const logout = async () => {
    try {
      await authFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore network error on logout
    }
    inMemoryTokenRef.current = null;
    setAuthUser(null);
    // Reset active view to clean guest state without leaking signed-in user's records
    const guestSaved = loadGuestSaved();
    if (guestSaved) {
      applyWorkspaceSnapshot(guestSaved);
      setFarmUnits(guestSaved.farmUnits || DEFAULT_FARM_UNITS);
    } else {
      setFarmProfile(DEFAULT_FARM_PROFILE);
      setFarmUnits(DEFAULT_FARM_UNITS);
      setScanHistory([]);
      setExpenses([]);
      setIncomes([]);
      setOrders([]);
      setTransportHistory([]);
      setSoilRecords([]);
      setWishlistIds([]);
      setSavedSchemeIds([]);
      setChatMessages([]);
    }
    if (activeTab === 'admin') {
      setActiveTab('dashboard');
    }
  };

  const updateUserProfile = async (patch: Partial<AuthUser>): Promise<AuthUser | null> => {
    if (!authUser) return null;
    const resp = await authFetch('/api/user/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (resp.ok) {
      const json = await resp.json();
      if (json.user) {
        setAuthUser(json.user);
        setFarmProfile((prev) => ({
          ...prev,
          farmerName: json.user.fullName || '',
          state: json.user.state || prev.state,
          district: json.user.district || prev.district,
          villageOrCity: json.user.village || '',
        }));
        return json.user;
      }
    }
    return null;
  };

  const deleteAccount = async (): Promise<boolean> => {
    if (!authUser) return false;
    const resp = await authFetch('/api/auth/account', { method: 'DELETE' });
    if (resp.ok) {
      inMemoryTokenRef.current = null;
      setAuthUser(null);
      localStorage.removeItem(GUEST_STORAGE_KEY);
      setFarmProfile(DEFAULT_FARM_PROFILE);
      setFarmUnits(DEFAULT_FARM_UNITS);
      setScanHistory([]);
      setExpenses([]);
      setIncomes([]);
      setOrders([]);
      setTransportHistory([]);
      setSoilRecords([]);
      setActiveTab('dashboard');
      return true;
    }
    return false;
  };

  const triggerGuestPromptIfNeeded = () => {
    if (!authUser && !guestPromptDismissed) {
      setGuestSavePromptOpen(true);
    }
  };

  // Track online/offline state
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Persist guest workspace locally OR sync authenticated user workspace to isolated SQLite record
  useEffect(() => {
    if (authLoading) return;
    const snapshot = buildCurrentSnapshot();

    if (authUser && authUser.role === 'farmer') {
      const timer = setTimeout(() => {
        authFetch('/api/user/workspace', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(snapshot),
        }).catch(() => {});
      }, 650);
      return () => clearTimeout(timer);
    }

    if (!authUser) {
      try {
        localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(snapshot));
      } catch {
        // ignore quota errors
      }
    }
  }, [authLoading, authUser, authFetch, buildCurrentSnapshot]);

  const refreshWeather = async (opts?: { lat?: number; lon?: number; query?: string; location?: string }) => {
    setWeatherLoading(true);
    try {
      const params = new URLSearchParams();
      if (opts?.query) {
        params.set('query', opts.query);
      } else {
        params.set('lat', String(opts?.lat ?? farmProfile.latitude));
        params.set('lon', String(opts?.lon ?? farmProfile.longitude));
        params.set('location', opts?.location || `${farmProfile.district}, ${farmProfile.state}`);
      }
      const resp = await fetch(`/api/weather?${params.toString()}`);
      if (resp.ok) {
        const data: WeatherData = await resp.json();
        setWeatherData(data);
        setLastSyncedAt(new Date().toLocaleTimeString());
      }
    } catch {
      // keep cached offline weather
    } finally {
      setWeatherLoading(false);
    }
  };

  useEffect(() => {
    refreshWeather();
  }, []);

  const saveFarmUnit = async (unit: FarmUnit) => {
    setFarmUnits((prev) => {
      const idx = prev.findIndex((f) => f.id === unit.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = unit;
        return copy;
      }
      return [unit, ...prev];
    });
    if (authUser && authUser.role === 'farmer') {
      await authFetch('/api/user/farms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(unit),
      }).catch(() => {});
    } else {
      triggerGuestPromptIfNeeded();
    }
  };

  const deleteFarmUnit = async (id: string) => {
    setFarmUnits((prev) => prev.filter((f) => f.id !== id));
    if (authUser && authUser.role === 'farmer') {
      await authFetch(`/api/user/farms/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {});
    }
  };

  const addScanResult = (res: InferenceResult) => {
    setScanHistory((prev) => [res, ...prev].slice(0, 20));
    triggerGuestPromptIfNeeded();
  };

  const deleteScanResult = (id: string) => {
    setScanHistory((prev) => prev.filter((s) => s.id !== id));
  };

  const toggleSavedScheme = (schemeId: string) => {
    setSavedSchemeIds((prev) =>
      prev.includes(schemeId) ? prev.filter((id) => id !== schemeId) : [...prev, schemeId]
    );
    triggerGuestPromptIfNeeded();
  };

  const toggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const addToCart = (item: CartItem) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (c) => c.productId === item.productId && c.supplierId === item.supplierId
      );
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + item.quantity };
        return copy;
      }
      return [...prev, item];
    });
  };

  const removeFromCart = (productId: string, supplierId: string) => {
    setCart((prev) =>
      prev.filter((c) => !(c.productId === productId && c.supplierId === supplierId))
    );
  };

  const clearCart = () => setCart([]);

  const placeOrderInquiry = (
    deliveryMethod: 'Depot Pickup' | 'Local Delivery Request',
    notes?: string
  ) => {
    if (cart.length === 0) return;
    const totalAmount = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const order: OrderInquiry = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      items: [...cart],
      totalAmount,
      status: 'Saved Request',
      deliveryMethod,
      notes,
    };
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    triggerGuestPromptIfNeeded();
  };

  const addTransportInquiry = (inq: TransportInquiry) => {
    setTransportHistory((prev) => [inq, ...prev]);
    triggerGuestPromptIfNeeded();
  };

  const addProduceListing = (listing: ProduceListing) => {
    setProduceListings((prev) => [listing, ...prev]);
    triggerGuestPromptIfNeeded();
  };

  const addSoilRecord = (rec: SoilTestRecord) => {
    setSoilRecords((prev) => [rec, ...prev]);
    triggerGuestPromptIfNeeded();
  };

  const addCommunityPost = (post: CommunityPost) => {
    setCommunityPosts((prev) => [post, ...prev]);
  };

  const addCommunityReply = (postId: string, text: string, author = 'Farmer Member') => {
    setCommunityPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              replies: [
                ...p.replies,
                {
                  id: `REP_${Date.now()}`,
                  author,
                  role: 'Farmer',
                  text,
                  createdAt: 'Just now',
                },
              ],
            }
          : p
      )
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const currentAudioRef = useRef<HTMLAudioElement | null>(null);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
    }
    setIsSpeaking(false);
  }, []);

  // Automatically halt playback if user toggles Voice Output OFF
  useEffect(() => {
    if (!voiceSettings.voiceOutputEnabled && isSpeaking) {
      stopSpeaking();
    }
  }, [voiceSettings.voiceOutputEnabled, isSpeaking, stopSpeaking]);

  const speakText = async (text: string, opts?: { autoTriggered?: boolean }) => {
    // STRICT RULE: When Voice Output is OFF, NEVER auto-play audio
    if (opts?.autoTriggered && !voiceSettings.voiceOutputEnabled) {
      return;
    }
    stopSpeaking();
    if (!text.trim()) return;
    setIsSpeaking(true);

    try {
      const resp = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.slice(0, 900), language }),
      });
      if (resp.ok) {
        const json = await resp.json();
        if (json.audioBase64) {
          const audio = new Audio(`data:audio/wav;base64,${json.audioBase64}`);
          audio.volume = Math.min(1, Math.max(0, voiceSettings.voiceVolume));
          currentAudioRef.current = audio;
          audio.onended = () => setIsSpeaking(false);
          audio.onerror = () => setIsSpeaking(false);
          await audio.play();
          return;
        }
      }
    } catch {
      // fallback to browser speechSynthesis
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const utter = new SpeechSynthesisUtterance(text.slice(0, 900));
      const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === language);
      utter.lang = langMeta?.speechLocale || 'en-IN';
      utter.volume = Math.min(1, Math.max(0, voiceSettings.voiceVolume));
      if (voiceSettings.preferredVoiceName) {
        const voices = window.speechSynthesis.getVoices();
        const found = voices.find((v) => v.name === voiceSettings.preferredVoiceName);
        if (found) utter.voice = found;
      }
      utter.onend = () => setIsSpeaking(false);
      utter.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utter);
    } else {
      setIsSpeaking(false);
    }
  };

  return (
    <FarmaaContext.Provider
      value={{
        language,
        setLanguage,
        t,
        isOnline,
        lastSyncedAt,
        activeTab,
        setActiveTab,
        selectedModel,
        setSelectedModel,
        marketplacePreFilter,
        setMarketplacePreFilter,
        authUser,
        authLoading,
        isGuest: !authUser,
        authModalOpen,
        setAuthModalOpen,
        guestSavePromptOpen,
        setGuestSavePromptOpen: (open: boolean) => {
          if (!open) setGuestPromptDismissed(true);
          setGuestSavePromptOpen(open);
        },
        legalModalOpen,
        setLegalModalOpen,
        legalModalTab,
        setLegalModalTab,
        reportModalOpen,
        setReportModalOpen,
        authFetch,
        setSessionFromLogin,
        refreshSession,
        logout,
        updateUserProfile,
        deleteAccount,
        farmProfile,
        setFarmProfile,
        farmUnits,
        saveFarmUnit,
        deleteFarmUnit,
        fields,
        setFields,
        expenses,
        setExpenses,
        incomes,
        setIncomes,
        scanHistory,
        addScanResult,
        deleteScanResult,
        weatherData,
        refreshWeather,
        weatherLoading,
        savedSchemeIds,
        toggleSavedScheme,
        wishlistIds,
        toggleWishlist,
        cart,
        addToCart,
        removeFromCart,
        clearCart,
        orders,
        placeOrderInquiry,
        transportHistory,
        addTransportInquiry,
        produceListings,
        addProduceListing,
        soilRecords,
        addSoilRecord,
        chatMessages,
        setChatMessages,
        communityPosts,
        addCommunityPost,
        addCommunityReply,
        notifications,
        markAllNotificationsRead,
        notifPrefs,
        setNotifPrefs,
        voiceSettings,
        setVoiceSettings,
        speakText,
        isSpeaking,
        stopSpeaking,
      }}
    >
      {children}
    </FarmaaContext.Provider>
  );
};

export function useFarmaa(): FarmaaContextValue {
  const ctx = useContext(FarmaaContext);
  if (!ctx) {
    throw new Error('useFarmaa must be used inside FarmaaProvider');
  }
  return ctx;
}
