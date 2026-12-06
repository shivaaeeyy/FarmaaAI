import React, { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Bot,
  Building2,
  Camera,
  ChevronDown,
  CloudSun,
  Cpu,
  Database,
  FileText,
  Flag,
  Globe,
  Handshake,
  Home,
  KeyRound,
  Layers,
  Lock,
  Menu,
  Microscope,
  Newspaper,
  Settings,
  Shield,
  ShoppingBag,
  Sprout,
  TrendingUp,
  Truck,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import { NavTab, useFarmaa } from '../context/FarmaaContext';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';
import { VoiceMicButton } from './VoiceMicButton';
import { AuthModal } from './AuthModal';
import { LegalModal } from './LegalModal';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const {
    activeTab,
    setActiveTab,
    language,
    setLanguage,
    t,
    isOnline,
    authUser,
    isGuest,
    setAuthModalOpen,
    setLegalModalOpen,
    setLegalModalTab,
    setReportModalOpen,
    notifications,
    markAllNotificationsRead,
    notifPrefs,
    setNotifPrefs,
    cart,
    voiceSettings,
    setVoiceSettings,
    isSpeaking,
    stopSpeaking,
  } = useFarmaa();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [researchExpanded, setResearchExpanded] = useState(
    ['dataset', 'training', 'evaluation', 'comparison', 'xai', 'error', 'paper'].includes(activeTab)
  );

  const primaryNav: Array<{ id: NavTab; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: t.navHome, icon: <Home className="w-4 h-4" /> },
    { id: 'inference', label: t.navCropDoctor, icon: <Camera className="w-4 h-4" /> },
    { id: 'marketplace', label: t.navMarketplace, icon: <ShoppingBag className="w-4 h-4" /> },
    { id: 'analytics', label: t.navMandi, icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'government', label: t.navSchemes, icon: <Building2 className="w-4 h-4" /> },
    { id: 'weather', label: t.navWeather, icon: <CloudSun className="w-4 h-4" /> },
    { id: 'transport', label: t.navTransport, icon: <Truck className="w-4 h-4" /> },
    { id: 'farm', label: t.navMyFarm, icon: <Sprout className="w-4 h-4" /> },
    { id: 'assistant', label: t.navAssistant, icon: <Bot className="w-4 h-4" /> },
    { id: 'profile', label: t.navProfile, icon: <Settings className="w-4 h-4" /> },
  ];

  const ecosystemNav: Array<{ id: NavTab; label: string; icon: React.ReactNode }> = [
    { id: 'buyer_market', label: t.navBuyerMarket, icon: <Handshake className="w-4 h-4" /> },
    { id: 'community', label: t.navCommunity, icon: <Users className="w-4 h-4" /> },
    { id: 'news', label: t.navNews, icon: <Newspaper className="w-4 h-4" /> },
  ];

  const researchNav: Array<{ id: NavTab; label: string; icon: React.ReactNode }> = [
    { id: 'dataset', label: 'Dataset & EDA', icon: <Database className="w-4 h-4" /> },
    { id: 'training', label: 'Model Studio', icon: <Cpu className="w-4 h-4" /> },
    { id: 'evaluation', label: 'Evaluation Metrics', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'comparison', label: 'Model Benchmark', icon: <Layers className="w-4 h-4" /> },
    { id: 'xai', label: 'Explainable AI', icon: <Microscope className="w-4 h-4" /> },
    { id: 'error', label: 'Error Analysis', icon: <AlertTriangle className="w-4 h-4" /> },
    { id: 'paper', label: 'IEEE Paper Export', icon: <FileText className="w-4 h-4" /> },
  ];

  const allNavItems = [
    ...primaryNav,
    ...ecosystemNav,
    ...researchNav,
    { id: 'admin' as NavTab, label: t.navAdmin, icon: <Lock className="w-4 h-4" /> },
  ];
  const currentTitle = allNavItems.find((n) => n.id === activeTab)?.label || 'FARMAA.AI';
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleVoiceCommand = (transcript: string) => {
    const q = transcript.toLowerCase();
    if (q.includes('weather') || q.includes('मौसम') || q.includes('rain')) setActiveTab('weather');
    else if (q.includes('doctor') || q.includes('scan') || q.includes('leaf') || q.includes('रोग'))
      setActiveTab('inference');
    else if (q.includes('market') || q.includes('shop') || q.includes('pesticide') || q.includes('बाज़ार'))
      setActiveTab('marketplace');
    else if (q.includes('mandi') || q.includes('price') || q.includes('भाव')) setActiveTab('analytics');
    else if (q.includes('scheme') || q.includes('subsidy') || q.includes('योजना'))
      setActiveTab('government');
    else if (q.includes('move') || q.includes('transport') || q.includes('truck'))
      setActiveTab('transport');
    else if (q.includes('farm') || q.includes('soil') || q.includes('खेत')) setActiveTab('farm');
    else if (q.includes('profile') || q.includes('setting')) setActiveTab('profile');
    else if (q.includes('sell') || q.includes('buyer')) setActiveTab('buyer_market');
    else setActiveTab('assistant');
  };

  const renderSidebarLinks = (onSelect?: () => void) => (
    <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
      <div className="space-y-1">
        <div className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#5A6B5E]">
          Core Platform
        </div>
        {primaryNav.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                onSelect?.();
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                active
                  ? 'bg-[#14532D] text-white'
                  : 'text-[#2C3E30] hover:bg-[#EDF3EC]'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                {item.icon}
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'marketplace' && cart.length > 0 && (
                <span
                  className={`text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded ${
                    active ? 'bg-white/20 text-white' : 'bg-[#DCFCE7] text-[#14532D]'
                  }`}
                >
                  {cart.reduce((s, i) => s + i.quantity, 0)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="space-y-1 border-t border-[#E4EBE1] pt-3">
        <div className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#5A6B5E]">
          Market & Community
        </div>
        {ecosystemNav.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                onSelect?.();
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                active ? 'bg-[#14532D] text-white' : 'text-[#2C3E30] hover:bg-[#EDF3EC]'
              }`}
            >
              {item.icon}
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="space-y-1 border-t border-[#E4EBE1] pt-3">
        <button
          onClick={() => setResearchExpanded((v) => !v)}
          className="w-full flex items-center justify-between px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5A6B5E] hover:text-[#14532D] cursor-pointer"
        >
          <span>{t.navResearch}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${researchExpanded ? 'rotate-180' : ''}`}
          />
        </button>
        {researchExpanded && (
          <div className="space-y-0.5">
            {researchNav.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    onSelect?.();
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                    active ? 'bg-[#14532D] text-white' : 'text-[#445648] hover:bg-[#EDF3EC]'
                  }`}
                >
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {authUser?.role === 'admin' && (
        <div className="border-t border-[#E4EBE1] pt-3">
          <button
            onClick={() => {
              setActiveTab('admin');
              onSelect?.();
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
              activeTab === 'admin'
                ? 'bg-[#14532D] text-white'
                : 'bg-[#F0FDF4] text-[#14532D] hover:bg-[#DCFCE7]'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>{t.navAdmin}</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F8F5] text-[#142017]">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-[252px] lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-[#DDE5DA] z-30">
        <div
          onClick={() => setActiveTab('dashboard')}
          className="h-16 px-4 flex items-center gap-3 border-b border-[#E4EBE1] cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-[#14532D] flex items-center justify-center text-white font-display font-extrabold text-sm shrink-0">
            FA
          </div>
          <div className="min-w-0">
            <div className="font-display font-extrabold text-base tracking-tight text-[#14532D] leading-none">
              FARMAA.AI
            </div>
            <div className="text-[10px] font-semibold tracking-wide text-[#5A6B5E] mt-1 truncate">
              {t.tagline}
            </div>
          </div>
        </div>

        {renderSidebarLinks()}

        <div className="p-3 border-t border-[#E4EBE1] bg-[#FAFBF9] text-[11px] text-[#5A6B5E] space-y-2">
          <div className="flex items-center justify-between">
            <span>{isOnline ? t.onlineSynced : t.offlineSaved}</span>
            {!isOnline && <WifiOff className="w-3.5 h-3.5 text-amber-600" />}
          </div>
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#E4EBE1]">
            <button
              onClick={() => {
                setLegalModalTab('privacy');
                setLegalModalOpen(true);
              }}
              className="hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Shield className="w-3 h-3" />
              <span>{t.privacyPolicy}</span>
            </button>
            <button
              onClick={() => setReportModalOpen(true)}
              className="hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Flag className="w-3 h-3" />
              <span>{t.reportIssue}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 lg:pl-[252px] flex flex-col min-w-0">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur border-b border-[#DDE5DA] px-4 sm:px-6 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-lg border border-[#DDE5DA] text-[#14532D] hover:bg-[#EDF3EC] cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-display font-bold text-[#14532D] lg:hidden">FARMAA.AI</span>
              <span className="text-[#8FA093] hidden sm:inline">/</span>
              <h2 className="font-display font-bold text-sm sm:text-base text-[#142017] truncate">
                {currentTitle}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Independent Voice Output ON/OFF Toggle */}
            <button
              type="button"
              onClick={() =>
                setVoiceSettings((v) => ({ ...v, voiceOutputEnabled: !v.voiceOutputEnabled }))
              }
              title={
                voiceSettings.voiceOutputEnabled
                  ? 'Voice Output is ON (Click to turn OFF)'
                  : 'Voice Output is OFF (No auto-audio)'
              }
              className={`hidden md:inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
                voiceSettings.voiceOutputEnabled
                  ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#14532D]'
                  : 'bg-white border-[#DDE5DA] text-[#5A6B5E] hover:bg-[#FAFBF9]'
              }`}
            >
              {voiceSettings.voiceOutputEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-[#15803D]" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              <span className="hidden xl:inline">
                {voiceSettings.voiceOutputEnabled ? t.voiceOutputOn : t.voiceOutputOff}
              </span>
            </button>

            {isSpeaking && (
              <button
                onClick={stopSpeaking}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 cursor-pointer whitespace-nowrap shrink-0"
              >
                <VolumeX className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.stopAudio}</span>
              </button>
            )}

            {/* Independent Voice Input Mic */}
            <VoiceMicButton onTranscript={handleVoiceCommand} className="hidden sm:inline-flex" />

            {/* Language Selector (12 Indian Languages) */}
            <div className="relative flex items-center">
              <Globe className="w-3.5 h-3.5 text-[#15803D] absolute left-2.5 pointer-events-none" />
              <select
                aria-label="Select Language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as any)}
                className="pl-8 pr-2.5 py-1.5 bg-[#F6F8F5] border border-[#DDE5DA] rounded-lg text-xs font-semibold text-[#142017] cursor-pointer focus:outline-none focus:border-[#15803D] max-w-[135px] sm:max-w-none"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeName} ({lang.name})
                  </option>
                ))}
              </select>
            </div>

            {/* Guest / Verified User Account Trigger */}
            {isGuest ? (
              <button
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] hover:bg-[#DCFCE7] text-[#14532D] text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            ) : (
              <button
                onClick={() => setActiveTab('profile')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#DDE5DA] bg-white hover:bg-[#EDF3EC] text-[#14532D] text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
                title="Open Profile & Settings"
              >
                <UserCheck className="w-3.5 h-3.5 text-[#15803D]" />
                <span className="hidden sm:inline">
                  {authUser?.role === 'admin' ? 'Admin' : 'Account'}
                </span>
              </button>
            )}

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifications"
                className="relative p-2 rounded-lg border border-[#DDE5DA] bg-white hover:bg-[#EDF3EC] text-[#142017] cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#15803D] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-[#DDE5DA] rounded-xl shadow-lg p-4 z-50 space-y-3">
                  <div className="flex items-center justify-between border-b border-[#E4EBE1] pb-2">
                    <span className="font-display font-bold text-sm text-[#142017]">
                      Notifications & Alert Preferences
                    </span>
                    <button
                      onClick={markAllNotificationsRead}
                      className="text-xs font-semibold text-[#15803D] hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  </div>

                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => {
                          if (n.targetTab) setActiveTab(n.targetTab as NavTab);
                          setNotifOpen(false);
                        }}
                        className={`p-2.5 rounded-lg border text-xs cursor-pointer transition ${
                          n.read
                            ? 'bg-[#FAFBF9] border-[#E4EBE1] text-[#445648]'
                            : 'bg-[#F0FDF4] border-[#BBF7D0] text-[#142017]'
                        }`}
                      >
                        <div className="font-bold flex items-center justify-between gap-2">
                          <span>{n.title}</span>
                          <span className="text-[10px] text-[#5A6B5E]">{n.timestamp}</span>
                        </div>
                        <p className="mt-0.5 text-[11px]">{n.message}</p>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-[#E4EBE1] pt-2.5 space-y-1.5 text-xs">
                    <div className="font-semibold text-[#5A6B5E] text-[11px] uppercase">
                      Alert Subscriptions
                    </div>
                    <label className="flex items-center justify-between cursor-pointer">
                      <span>Weather & Spray Windows</span>
                      <input
                        type="checkbox"
                        checked={notifPrefs.weatherAlerts}
                        onChange={(e) =>
                          setNotifPrefs({ ...notifPrefs, weatherAlerts: e.target.checked })
                        }
                        className="accent-[#15803D]"
                      />
                    </label>
                    <label className="flex items-center justify-between cursor-pointer">
                      <span>Crop Disease Outbreaks</span>
                      <input
                        type="checkbox"
                        checked={notifPrefs.diseaseOutbreaks}
                        onChange={(e) =>
                          setNotifPrefs({ ...notifPrefs, diseaseOutbreaks: e.target.checked })
                        }
                        className="accent-[#15803D]"
                      />
                    </label>
                    <label className="flex items-center justify-between cursor-pointer">
                      <span>Govt Scheme Deadlines</span>
                      <input
                        type="checkbox"
                        checked={notifPrefs.schemeDeadlines}
                        onChange={(e) =>
                          setNotifPrefs({ ...notifPrefs, schemeDeadlines: e.target.checked })
                        }
                        className="accent-[#15803D]"
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => setActiveTab('inference')}
              className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{t.scanCropCta}</span>
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 pt-5 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col border-r border-[#DDE5DA] z-10">
            <div className="h-14 px-4 flex items-center justify-between border-b border-[#E4EBE1]">
              <span className="font-display font-extrabold text-[#14532D]">FARMAA.AI</span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-[#445648] hover:bg-[#EDF3EC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderSidebarLinks(() => setMobileMenuOpen(false))}
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#DDE5DA] px-1 py-1.5 grid grid-cols-5 gap-1">
        {[
          { id: 'dashboard' as NavTab, label: t.navHome, icon: <Home className="w-4 h-4" /> },
          { id: 'inference' as NavTab, label: 'Doctor', icon: <Camera className="w-4 h-4" /> },
          { id: 'marketplace' as NavTab, label: 'Market', icon: <ShoppingBag className="w-4 h-4" /> },
          { id: 'weather' as NavTab, label: t.navWeather, icon: <CloudSun className="w-4 h-4" /> },
          { id: 'profile' as NavTab, label: 'Profile', icon: <Settings className="w-4 h-4" /> },
        ].map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-semibold transition cursor-pointer ${
                active ? 'text-[#14532D] bg-[#EDF3EC]' : 'text-[#5A6B5E]'
              }`}
            >
              {item.icon}
              <span className="mt-0.5 truncate max-w-full px-1">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <AuthModal />
      <LegalModal />
    </div>
  );
};
