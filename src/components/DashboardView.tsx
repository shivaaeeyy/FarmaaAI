import React from 'react';
import {
  ArrowRight,
  Bot,
  Building2,
  Camera,
  CloudSun,
  Droplets,
  Handshake,
  KeyRound,
  Layers,
  Microscope,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  TrendingUp,
  Truck,
  Volume2,
  Wind,
} from 'lucide-react';
import { useFarmaa } from '../context/FarmaaContext';
import { ASSETS } from '../assets/leafSamples';

export const DashboardView: React.FC = () => {
  const {
    t,
    authUser,
    isGuest,
    setAuthModalOpen,
    farmProfile,
    fields,
    weatherData,
    scanHistory,
    setActiveTab,
    speakText,
    selectedModel,
  } = useFarmaa();

  const avgHealth =
    fields.length > 0
      ? Math.round(fields.reduce((s, f) => s + f.healthScore, 0) / fields.length)
      : 94;

  const latestScan = scanHistory[0];
  const harvestReadyPlot = fields.find((f) => f.currentStage === 'Harvest Ready') || fields[0];

  const speakDailyBriefing = () => {
    const summary = `${t.greetingPrefix}. ${
      weatherData
        ? `Current weather in ${weatherData.locationName} is ${weatherData.currentTemp} degrees Celsius, humidity ${weatherData.humidity} percent. ${weatherData.sprayingAdvisory.reason}`
        : ''
    } You have ${fields.length} active crop plots.`;
    speakText(summary);
  };

  return (
    <div className="space-y-6">
      {/* Clean Hero Overview Card */}
      <section className="rounded-2xl overflow-hidden border border-[#DDE5DA] bg-white grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#15803D] tracking-wide">
              <span>FARMAA.AI · {farmProfile.district}, {farmProfile.state}</span>
              <span className="text-[#8FA093]">·</span>
              {isGuest ? (
                <button
                  onClick={() => setAuthModalOpen(true)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F0FDF4] border border-[#BBF7D0] text-[#14532D] hover:bg-[#DCFCE7] cursor-pointer"
                >
                  <KeyRound className="w-3 h-3" />
                  <span>{t.signInOrCreate}</span>
                </button>
              ) : (
                <button
                  onClick={() => setActiveTab('profile')}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#DCFCE7] text-[#14532D] cursor-pointer"
                >
                  <ShieldCheck className="w-3 h-3" />
                  <span>{authUser?.email || authUser?.phone || 'Verified Sync'}</span>
                </button>
              )}
            </div>

            {/* STRICT GREETING RULE: Always strictly localized "Namaste" without personal name */}
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#142017] tracking-tight leading-tight">
              {t.greetingPrefix}. One platform for every farming decision.
            </h1>

            <p className="text-sm text-[#445648] max-w-2xl leading-relaxed">
              {t.dashboardSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setActiveTab('inference')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white text-sm font-semibold transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <Camera className="w-4 h-4" />
              <span>{t.scanCropCta}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setActiveTab('assistant')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EDF3EC] hover:bg-[#DCE8DA] text-[#14532D] text-sm font-semibold transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <Bot className="w-4 h-4" />
              <span>{t.askAiCta}</span>
            </button>

            <button
              onClick={() => setActiveTab('transport')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#DDE5DA] bg-white hover:bg-[#FAFBF9] text-[#142017] text-sm font-semibold transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <Truck className="w-4 h-4 text-[#B45309]" />
              <span>{t.bookTransportCta}</span>
            </button>

            <button
              onClick={speakDailyBriefing}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-[#DDE5DA] bg-white hover:bg-[#FAFBF9] text-[#445648] text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <Volume2 className="w-4 h-4 text-[#15803D]" />
              <span>{t.listenAloud}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[210px] bg-[#E8EFE6]">
          <img
            src={ASSETS.heroSmartFarm}
            alt="Irrigated Indian crop fields at sunrise"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-4 text-white flex items-center justify-between text-xs">
            <div>
              <div className="font-semibold">
                {farmProfile.totalAreaAcres} Acres · {farmProfile.irrigationMethod} Irrigation
              </div>
              <div className="text-white/80 text-[11px]">{farmProfile.primaryCrops.join(' · ')}</div>
            </div>
            <button
              onClick={() => setActiveTab('profile')}
              className="px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 backdrop-blur text-white font-semibold text-[11px] cursor-pointer"
            >
              Profile & Farms
            </button>
          </div>
        </div>
      </section>

      {/* Primary KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => setActiveTab('weather')}
          className="p-4 rounded-xl bg-white border border-[#DDE5DA] hover:border-[#15803D]/50 transition cursor-pointer space-y-1.5"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A6B5E]">
            <span>{t.weatherSummary}</span>
            <CloudSun className="w-4 h-4 text-[#B45309]" />
          </div>
          <div className="text-2xl font-display font-extrabold text-[#142017] tabular-nums">
            {weatherData ? `${weatherData.currentTemp}°C` : 'Loading...'}
          </div>
          <div className="text-xs text-[#445648] flex items-center gap-3 tabular-nums">
            <span className="inline-flex items-center gap-1">
              <Droplets className="w-3.5 h-3.5 text-sky-600" />
              {weatherData?.humidity ?? '--'}% RH
            </span>
            <span className="inline-flex items-center gap-1">
              <Wind className="w-3.5 h-3.5 text-[#15803D]" />
              {weatherData?.windSpeedKmH ?? '--'} km/h
            </span>
          </div>
        </div>

        <div
          onClick={() => setActiveTab('farm')}
          className="p-4 rounded-xl bg-white border border-[#DDE5DA] hover:border-[#15803D]/50 transition cursor-pointer space-y-1.5"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A6B5E]">
            <span>Active Plots & Health</span>
            <Sprout className="w-4 h-4 text-[#15803D]" />
          </div>
          <div className="text-2xl font-display font-extrabold text-[#14532D] tabular-nums">
            {avgHealth}% Nominal
          </div>
          <div className="text-xs text-[#445648]">
            {fields.length} plots · {farmProfile.totalAreaAcres} acres monitored
          </div>
        </div>

        <div
          onClick={() => setActiveTab('analytics')}
          className="p-4 rounded-xl bg-white border border-[#DDE5DA] hover:border-[#15803D]/50 transition cursor-pointer space-y-1.5"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A6B5E]">
            <span>{t.nearbyMandi}</span>
            <TrendingUp className="w-4 h-4 text-[#15803D]" />
          </div>
          <div className="text-2xl font-display font-extrabold text-[#142017] tabular-nums">
            ₹2,450 <span className="text-xs font-normal text-[#5A6B5E]">/ Qtl</span>
          </div>
          <div className="text-xs text-[#445648]">
            Tomato reference modal · Compare APMC yards
          </div>
        </div>

        <div
          onClick={() => setActiveTab('inference')}
          className="p-4 rounded-xl bg-white border border-[#DDE5DA] hover:border-[#15803D]/50 transition cursor-pointer space-y-1.5"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A6B5E]">
            <span>Latest Crop Scan</span>
            <ShieldCheck className="w-4 h-4 text-[#15803D]" />
          </div>
          <div className="text-base font-display font-bold text-[#142017] truncate pt-1">
            {latestScan ? latestScan.diseaseInfo.predictedDisease : 'No recent leaf scan'}
          </div>
          <div className="text-xs text-[#445648] tabular-nums">
            {latestScan
              ? `${latestScan.diseaseInfo.cropName} · ${latestScan.confidenceScore}% confidence`
              : `Backbone: ${selectedModel} ready`}
          </div>
        </div>
      </section>

      {/* Today's Recommendations + Quick Ecosystem Shortcuts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-4">
          <div className="flex items-center justify-between border-b border-[#E4EBE1] pb-3">
            <h2 className="font-display font-bold text-base text-[#142017]">
              {t.todaysActions}
            </h2>
            <span className="text-xs text-[#5A6B5E]">
              {weatherData?.isLive ? 'Live Weather Synced' : 'Offline Cached Advisory'}
            </span>
          </div>

          <div className="space-y-3 text-sm">
            <div className="p-3.5 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1] flex items-start justify-between gap-3">
              <div>
                <div className="font-semibold text-[#142017]">
                  Foliar Spraying Status:{' '}
                  <span
                    className={
                      weatherData?.sprayingAdvisory.isOptimalToSpray
                        ? 'text-[#15803D]'
                        : 'text-[#B45309]'
                    }
                  >
                    {weatherData?.sprayingAdvisory.isOptimalToSpray
                      ? 'Favorable Window'
                      : 'Hold Spraying'}
                  </span>
                </div>
                <p className="text-xs text-[#445648] mt-1">
                  {weatherData?.sprayingAdvisory.reason ||
                    'Check live wind speed and rainfall forecast before spraying.'}
                </p>
              </div>
              <button
                onClick={() => setActiveTab('weather')}
                className="text-xs font-semibold text-[#14532D] hover:underline shrink-0 cursor-pointer"
              >
                Details
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1] flex items-start justify-between gap-3">
              <div>
                <div className="font-semibold text-[#142017]">Irrigation Schedule</div>
                <p className="text-xs text-[#445648] mt-1">
                  {weatherData?.irrigationAdvisory.status ||
                    'Review soil moisture and rainfall probabilities before operating drip pumps.'}
                </p>
              </div>
              <button
                onClick={() => setActiveTab('farm')}
                className="text-xs font-semibold text-[#14532D] hover:underline shrink-0 cursor-pointer"
              >
                Plot Log
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1] flex items-start justify-between gap-3">
              <div>
                <div className="font-semibold text-[#142017]">
                  {harvestReadyPlot
                    ? `Active Crop Plot: ${harvestReadyPlot.fieldName} (${harvestReadyPlot.currentStage})`
                    : 'Compare Mandi Rates & Buyer Listings'}
                </div>
                <p className="text-xs text-[#445648] mt-1">
                  Compare nearby APMC mandi rates vs. direct buyer inquiries and estimate pickup transport with FARMAA MOVE.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('buyer_market')}
                className="text-xs font-semibold text-[#14532D] hover:underline shrink-0 cursor-pointer"
              >
                Sell Produce
              </button>
            </div>
          </div>
        </div>

        {/* Quick Ecosystem Shortcuts */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-4">
          <h2 className="font-display font-bold text-base text-[#142017] border-b border-[#E4EBE1] pb-3">
            Quick Services & Research Suite
          </h2>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <button
              onClick={() => setActiveTab('marketplace')}
              className="p-3 rounded-xl border border-[#DDE5DA] hover:bg-[#EDF3EC] text-left transition cursor-pointer space-y-1"
            >
              <ShoppingBag className="w-4 h-4 text-[#15803D]" />
              <div className="font-bold text-[#142017]">{t.navMarketplace}</div>
              <div className="text-[#5A6B5E]">Seeds, inputs & subsidies</div>
            </button>

            <button
              onClick={() => setActiveTab('government')}
              className="p-3 rounded-xl border border-[#DDE5DA] hover:bg-[#EDF3EC] text-left transition cursor-pointer space-y-1"
            >
              <Building2 className="w-4 h-4 text-[#B45309]" />
              <div className="font-bold text-[#142017]">{t.navSchemes}</div>
              <div className="text-[#5A6B5E]">Scheme eligibility finder</div>
            </button>

            <button
              onClick={() => setActiveTab('transport')}
              className="p-3 rounded-xl border border-[#DDE5DA] hover:bg-[#EDF3EC] text-left transition cursor-pointer space-y-1"
            >
              <Truck className="w-4 h-4 text-[#14532D]" />
              <div className="font-bold text-[#142017]">{t.navTransport}</div>
              <div className="text-[#5A6B5E]">Farm-to-mandi logistics</div>
            </button>

            <button
              onClick={() => setActiveTab('buyer_market')}
              className="p-3 rounded-xl border border-[#DDE5DA] hover:bg-[#EDF3EC] text-left transition cursor-pointer space-y-1"
            >
              <Handshake className="w-4 h-4 text-[#15803D]" />
              <div className="font-bold text-[#142017]">{t.navBuyerMarket}</div>
              <div className="text-[#5A6B5E]">Direct harvest listings</div>
            </button>

            <button
              onClick={() => setActiveTab('profile')}
              className="p-3 rounded-xl border border-[#DDE5DA] hover:bg-[#EDF3EC] text-left transition cursor-pointer space-y-1"
            >
              <Settings className="w-4 h-4 text-[#14532D]" />
              <div className="font-bold text-[#142017]">{t.navProfile}</div>
              <div className="text-[#5A6B5E]">Account, farms & voice</div>
            </button>

            <button
              onClick={() => setActiveTab('xai')}
              className="p-3 rounded-xl border border-[#DDE5DA] hover:bg-[#EDF3EC] text-left transition cursor-pointer space-y-1"
            >
              <Microscope className="w-4 h-4 text-[#445648]" />
              <div className="font-bold text-[#142017]">Explainable AI Lab</div>
              <div className="text-[#5A6B5E]">Grad-CAM & IEEE export</div>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
