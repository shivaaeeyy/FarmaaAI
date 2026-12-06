import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Globe,
  KeyRound,
  Lock,
  LogOut,
  MapPin,
  Mic,
  Plus,
  Shield,
  Sprout,
  Trash2,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useFarmaa } from '../context/FarmaaContext';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';
import { FarmProfile, FarmUnit, LanguageCode } from '../types';

export const ProfileSettingsView: React.FC = () => {
  const {
    authUser,
    isGuest,
    setAuthModalOpen,
    logout,
    updateUserProfile,
    deleteAccount,
    authFetch,
    language,
    setLanguage,
    farmProfile,
    setFarmProfile,
    farmUnits,
    saveFarmUnit,
    deleteFarmUnit,
    scanHistory,
    deleteScanResult,
    orders,
    transportHistory,
    soilRecords,
    savedSchemeIds,
    voiceSettings,
    setVoiceSettings,
    speakText,
    stopSpeaking,
    isSpeaking,
    notifPrefs,
    setNotifPrefs,
    setLegalModalOpen,
    setLegalModalTab,
    setReportModalOpen,
    setActiveTab,
  } = useFarmaa();

  const [fullName, setFullName] = useState(authUser?.fullName || farmProfile.farmerName || '');
  const [stateVal, setStateVal] = useState(authUser?.state || farmProfile.state || 'Maharashtra');
  const [district, setDistrict] = useState(authUser?.district || farmProfile.district || 'Nashik');
  const [village, setVillage] = useState(authUser?.village || farmProfile.villageOrCity || '');
  const [profileSavedMsg, setProfileSavedMsg] = useState('');

  // Change Email / Mobile OTP state
  const [changeChannel, setChangeChannel] = useState<'email' | 'mobile' | null>(null);
  const [newContact, setNewContact] = useState('');
  const [contactOtp, setContactOtp] = useState('');
  const [contactStep, setContactStep] = useState<'enter' | 'verify'>('enter');
  const [contactMsg, setContactMsg] = useState('');
  const [sandboxOtp, setSandboxOtp] = useState<string | null>(null);

  // Add Farm Modal/Form state
  const [showAddFarm, setShowAddFarm] = useState(false);
  const [newFarm, setNewFarm] = useState<Partial<FarmUnit>>({
    farmName: '',
    areaValue: 2,
    areaUnit: 'Acres',
    soilType: 'Black Cotton (Regur)',
    irrigationMethod: 'Drip',
    crops: ['Tomato'],
    season: 'Kharif',
    sowingDate: '',
    expectedHarvestDate: '',
    locationLabel: '',
  });
  const [newCropInput, setNewCropInput] = useState('Tomato, Onion');

  // Voices available in browser
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setFullName(authUser?.fullName || farmProfile.farmerName || '');
    setStateVal(authUser?.state || farmProfile.state || 'Maharashtra');
    setDistrict(authUser?.district || farmProfile.district || 'Nashik');
    setVillage(authUser?.village || farmProfile.villageOrCity || '');
  }, [authUser, farmProfile]);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const load = () => setAvailableVoices(window.speechSynthesis.getVoices());
      load();
      window.speechSynthesis.onvoiceschanged = load;
    }
  }, []);

  const handleSavePersonal = async (e: React.FormEvent) => {
    e.preventDefault();
    setFarmProfile((prev) => ({
      ...prev,
      farmerName: fullName.trim(),
      state: stateVal.trim(),
      district: district.trim(),
      villageOrCity: village.trim(),
    }));
    if (authUser && authUser.role === 'farmer') {
      await updateUserProfile({
        fullName: fullName.trim(),
        state: stateVal.trim(),
        district: district.trim(),
        village: village.trim(),
        preferredLanguage: language,
      });
    }
    setProfileSavedMsg('Profile preferences updated.');
    setTimeout(() => setProfileSavedMsg(''), 3000);
  };

  const handleAddFarmSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFarm.farmName?.trim()) return;
    const crops = newCropInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    await saveFarmUnit({
      id: `FRM_${Date.now().toString().slice(-6)}`,
      farmName: newFarm.farmName.trim(),
      areaValue: Number(newFarm.areaValue || 1),
      areaUnit: (newFarm.areaUnit as any) || 'Acres',
      soilType: (newFarm.soilType as FarmProfile['soilType']) || 'Black Cotton (Regur)',
      irrigationMethod: (newFarm.irrigationMethod as FarmProfile['irrigationMethod']) || 'Drip',
      crops: crops.length ? crops : ['Tomato'],
      season: (newFarm.season as any) || 'Kharif',
      sowingDate: newFarm.sowingDate || '',
      expectedHarvestDate: newFarm.expectedHarvestDate || '',
      locationLabel: newFarm.locationLabel || `${district}, ${stateVal}`,
    });
    setShowAddFarm(false);
    setNewFarm({ ...newFarm, farmName: '' });
  };

  const handleExportPersonalData = async (format: 'json' | 'csv') => {
    let payload: any = {
      exportedAt: new Date().toISOString(),
      mode: isGuest ? 'guest-local' : 'registered-account',
      profile: { fullName, state: stateVal, district, village, preferredLanguage: language },
      farms: farmUnits,
      scanHistory,
      soilRecords,
      orders,
      transportHistory,
      savedSchemeIds,
    };

    if (authUser) {
      try {
        const resp = await authFetch('/api/user/export');
        if (resp.ok) {
          payload = await resp.json();
        }
      } catch {
        // fallback to client snapshot
      }
    }

    if (format === 'json') {
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `farmaa-records-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      const rows = [
        ['RecordType', 'Date', 'TitleOrCrop', 'DetailsOrStatus'],
        ...farmUnits.map((f) => ['Farm', f.sowingDate || '-', f.farmName, `${f.areaValue} ${f.areaUnit} · ${f.crops.join('/')}`]),
        ...scanHistory.map((s) => ['CropScan', s.timestamp, s.diseaseInfo.predictedDisease, `${s.diseaseInfo.cropName} (${s.confidenceScore}%)`]),
        ...orders.map((o) => ['InputOrder', o.createdAt, o.id, `Rs.${o.totalAmount} · ${o.status}`]),
        ...transportHistory.map((tr) => ['Transport', tr.createdAt, `${tr.pickupLocation} -> ${tr.destination}`, `Rs.${tr.estimatedCostInr}`]),
      ];
      const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `farmaa-records-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const requestChangeIdentifierOtp = async () => {
    if (!changeChannel || !newContact.trim()) return;
    setContactMsg('');
    setSandboxOtp(null);
    const resp = await authFetch('/api/auth/request-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channel: changeChannel, identifier: newContact.trim(), purpose: 'update' }),
    });
    const json = await resp.json();
    if (!resp.ok) {
      setContactMsg(json.error || 'Could not send OTP.');
      return;
    }
    setContactStep('verify');
    setContactMsg(json.message);
    if (json.sandboxVerificationCode) setSandboxOtp(json.sandboxVerificationCode);
  };

  const confirmChangeIdentifierOtp = async () => {
    if (!changeChannel) return;
    const resp = await authFetch('/api/auth/update-identifier', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channel: changeChannel, identifier: newContact.trim(), otp: contactOtp.trim() }),
    });
    const json = await resp.json();
    if (!resp.ok) {
      setContactMsg(json.error || 'Verification failed.');
      return;
    }
    setContactMsg(`Verified ${changeChannel} updated successfully.`);
    setChangeChannel(null);
    setContactStep('enter');
    setContactOtp('');
    setSandboxOtp(null);
  };

  return (
    <div className="space-y-6">
      {/* Account Status Banner */}
      <section className="p-5 sm:p-6 rounded-2xl bg-white border border-[#DDE5DA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#14532D] text-white flex items-center justify-center font-display font-bold text-lg shrink-0">
            {authUser?.fullName ? authUser.fullName[0].toUpperCase() : <User className="w-5 h-5" />}
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display font-extrabold text-xl text-[#142017]">
                Profile & Settings
              </h1>
              <span
                className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                  isGuest
                    ? 'bg-amber-50 text-amber-800 border border-amber-200'
                    : 'bg-[#DCFCE7] text-[#14532D]'
                }`}
              >
                {isGuest ? 'Guest Mode (Local Browser)' : `Verified ${authUser?.role === 'admin' ? 'Admin' : 'Farmer Account'}`}
              </span>
            </div>
            <p className="text-xs text-[#445648]">
              {isGuest
                ? 'Guest data is stored temporarily in this browser and does not sync across devices. Create a free OTP account anytime to save securely.'
                : `Signed in via ${authUser?.email || authUser?.phone || 'OTP Account'} · Records isolated & synced to your private workspace.`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isGuest ? (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white text-xs font-bold cursor-pointer flex items-center gap-1.5"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Sign In / Create Account</span>
            </button>
          ) : (
            <button
              onClick={logout}
              className="px-3.5 py-2 rounded-xl border border-[#DDE5DA] bg-white hover:bg-red-50 hover:text-red-700 text-xs font-bold cursor-pointer flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Personal Info + Login Details */}
        <section className="lg:col-span-6 p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-4">
          <h2 className="font-display font-bold text-base text-[#142017] flex items-center gap-2 border-b border-[#E4EBE1] pb-2.5">
            <User className="w-4 h-4 text-[#15803D]" />
            <span>Personal & Regional Details</span>
          </h2>

          <form onSubmit={handleSavePersonal} className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-[#445648] mb-1">
                Full Name (Private to your Profile — Dashboard greeting always remains &quot;Namaste&quot;)
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your name (optional)"
                className="w-full px-3 py-2 rounded-xl border border-[#DDE5DA]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block font-semibold text-[#445648] mb-1">State</label>
                <input
                  type="text"
                  value={stateVal}
                  onChange={(e) => setStateVal(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#DDE5DA]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#445648] mb-1">District</label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#DDE5DA]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#445648] mb-1">Village / Locality</label>
                <input
                  type="text"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  placeholder="Optional"
                  className="w-full px-3 py-2 rounded-xl border border-[#DDE5DA]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white font-bold cursor-pointer"
              >
                Save Personal Info
              </button>
              {profileSavedMsg && (
                <span className="text-[#15803D] font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {profileSavedMsg}
                </span>
              )}
            </div>
          </form>

          {/* Verified Email / Phone Change (Authenticated Farmer) */}
          {authUser && authUser.role === 'farmer' && (
            <div className="border-t border-[#E4EBE1] pt-3 space-y-2.5 text-xs">
              <div className="font-bold text-[#142017]">Verified Sign-In Identifiers</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="p-2.5 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1] flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-[#5A6B5E] uppercase">Mobile</div>
                    <div className="font-mono font-semibold">{authUser.phone || 'Not linked'}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setChangeChannel('mobile');
                      setContactStep('enter');
                      setNewContact('');
                    }}
                    className="text-[#15803D] font-semibold hover:underline cursor-pointer"
                  >
                    {authUser.phone ? 'Change' : 'Link'}
                  </button>
                </div>
                <div className="p-2.5 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1] flex items-center justify-between">
                  <div className="min-w-0">
                    <div className="text-[10px] text-[#5A6B5E] uppercase">Email</div>
                    <div className="font-mono font-semibold truncate">{authUser.email || 'Not linked'}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setChangeChannel('email');
                      setContactStep('enter');
                      setNewContact('');
                    }}
                    className="text-[#15803D] font-semibold hover:underline cursor-pointer shrink-0 ml-2"
                  >
                    {authUser.email ? 'Change' : 'Link'}
                  </button>
                </div>
              </div>

              {changeChannel && (
                <div className="p-3 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] space-y-2">
                  <div className="font-bold text-[#14532D]">
                    Verify new {changeChannel} via OTP
                  </div>
                  {contactStep === 'enter' ? (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newContact}
                        onChange={(e) => setNewContact(e.target.value)}
                        placeholder={changeChannel === 'email' ? 'new@example.com' : '10-digit mobile'}
                        className="flex-1 px-3 py-1.5 rounded-lg border border-[#DDE5DA] bg-white"
                      />
                      <button
                        type="button"
                        onClick={requestChangeIdentifierOtp}
                        className="px-3 py-1.5 rounded-lg bg-[#14532D] text-white font-bold cursor-pointer"
                      >
                        Send OTP
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {sandboxOtp && (
                        <div className="text-[11px] bg-amber-50 border border-amber-200 p-2 rounded">
                          Sandbox Verification Code: <strong className="font-mono">{sandboxOtp}</strong>
                        </div>
                      )}
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={contactOtp}
                          onChange={(e) => setContactOtp(e.target.value)}
                          placeholder="6-digit OTP"
                          className="flex-1 px-3 py-1.5 rounded-lg border border-[#DDE5DA] bg-white font-mono"
                        />
                        <button
                          type="button"
                          onClick={confirmChangeIdentifierOtp}
                          className="px-3 py-1.5 rounded-lg bg-[#14532D] text-white font-bold cursor-pointer"
                        >
                          Verify
                        </button>
                      </div>
                    </div>
                  )}
                  {contactMsg && <div className="text-[11px] text-[#445648]">{contactMsg}</div>}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Language & Independent Voice Assistance Controls */}
        <section className="lg:col-span-6 p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-4">
          <h2 className="font-display font-bold text-base text-[#142017] flex items-center gap-2 border-b border-[#E4EBE1] pb-2.5">
            <Globe className="w-4 h-4 text-[#15803D]" />
            <span>Language, Voice Output & Mic Controls</span>
          </h2>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-[#445648] mb-1">
                Interface & AI Response Language (12 Indian Languages)
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] font-semibold"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName} ({l.name})
                  </option>
                ))}
              </select>
            </div>

            {/* Independent Voice Assistance (Output) Toggle */}
            <div className="p-3.5 rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-[#142017] flex items-center gap-1.5">
                    {voiceSettings.voiceOutputEnabled ? (
                      <Volume2 className="w-4 h-4 text-[#15803D]" />
                    ) : (
                      <VolumeX className="w-4 h-4 text-[#5A6B5E]" />
                    )}
                    <span>Voice Assistance (Audio Output)</span>
                  </div>
                  <p className="text-[11px] text-[#5A6B5E] mt-0.5">
                    Independent from Mic Input. When OFF, FARMAA.AI will never auto-play audio responses.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setVoiceSettings((v) => ({ ...v, voiceOutputEnabled: !v.voiceOutputEnabled }))
                  }
                  className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer transition ${
                    voiceSettings.voiceOutputEnabled
                      ? 'bg-[#14532D] text-white'
                      : 'bg-white border border-[#DDE5DA] text-[#445648]'
                  }`}
                >
                  {voiceSettings.voiceOutputEnabled ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] font-semibold text-[#445648] mb-1">
                    Speaker Volume ({Math.round(voiceSettings.voiceVolume * 100)}%)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={voiceSettings.voiceVolume}
                    onChange={(e) =>
                      setVoiceSettings((v) => ({ ...v, voiceVolume: Number(e.target.value) }))
                    }
                    className="w-full accent-[#15803D]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#445648] mb-1">
                    Preferred Voice
                  </label>
                  <select
                    value={voiceSettings.preferredVoiceName}
                    onChange={(e) =>
                      setVoiceSettings((v) => ({ ...v, preferredVoiceName: e.target.value }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#DDE5DA] bg-white text-[11px]"
                  >
                    <option value="">Auto (Gemini TTS / System Default)</option>
                    {availableVoices.slice(0, 20).map((voice) => (
                      <option key={voice.name} value={voice.name}>
                        {voice.name} ({voice.lang})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    speakText(
                      language === 'hi'
                        ? 'नमस्ते, फार्मए.एआई में आपका स्वागत है।'
                        : 'Namaste. Voice playback check at your selected volume.'
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-[#EDF3EC] hover:bg-[#DCE8DA] text-[#14532D] font-semibold cursor-pointer"
                >
                  Test Voice Playback
                </button>
                {isSpeaking && (
                  <button
                    type="button"
                    onClick={stopSpeaking}
                    className="px-3 py-1.5 rounded-lg bg-amber-100 text-amber-900 font-semibold cursor-pointer"
                  >
                    Stop Audio
                  </button>
                )}
              </div>
            </div>

            {/* Independent Voice Input (Mic) Toggle */}
            <div className="p-3.5 rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-[#142017] flex items-center gap-1.5">
                  <Mic className="w-4 h-4 text-[#15803D]" />
                  <span>Voice Input (Microphone Dictation)</span>
                </div>
                <p className="text-[11px] text-[#5A6B5E] mt-0.5">
                  Speak commands or ask the AI Assistant in your regional language.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setVoiceSettings((v) => ({ ...v, voiceInputEnabled: !v.voiceInputEnabled }))
                }
                className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer transition ${
                  voiceSettings.voiceInputEnabled
                    ? 'bg-[#14532D] text-white'
                    : 'bg-white border border-[#DDE5DA] text-[#445648]'
                }`}
              >
                {voiceSettings.voiceInputEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Multiple Farms Management */}
      <section className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-4">
        <div className="flex items-center justify-between border-b border-[#E4EBE1] pb-3">
          <div className="flex items-center gap-2">
            <Sprout className="w-4 h-4 text-[#15803D]" />
            <h2 className="font-display font-bold text-base text-[#142017]">
              My Farms & Land Units ({farmUnits.length})
            </h2>
          </div>
          <button
            onClick={() => setShowAddFarm((v) => !v)}
            className="px-3 py-1.5 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white text-xs font-bold cursor-pointer flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Farm</span>
          </button>
        </div>

        {showAddFarm && (
          <form onSubmit={handleAddFarmSubmit} className="p-4 rounded-xl bg-[#FAFBF9] border border-[#DDE5DA] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <input
              type="text"
              placeholder="Farm Name (e.g. East Orchard)"
              value={newFarm.farmName || ''}
              onChange={(e) => setNewFarm({ ...newFarm, farmName: e.target.value })}
              className="px-3 py-2 rounded-lg border border-[#DDE5DA] bg-white"
              required
            />
            <div className="flex gap-2">
              <input
                type="number"
                step="0.1"
                value={newFarm.areaValue || 1}
                onChange={(e) => setNewFarm({ ...newFarm, areaValue: Number(e.target.value) })}
                className="w-24 px-3 py-2 rounded-lg border border-[#DDE5DA] bg-white"
              />
              <select
                value={newFarm.areaUnit || 'Acres'}
                onChange={(e) => setNewFarm({ ...newFarm, areaUnit: e.target.value as any })}
                className="flex-1 px-2 py-2 rounded-lg border border-[#DDE5DA] bg-white"
              >
                <option>Acres</option>
                <option>Hectares</option>
                <option>Bigha</option>
              </select>
            </div>
            <select
              value={newFarm.soilType || 'Black Cotton (Regur)'}
              onChange={(e) => setNewFarm({ ...newFarm, soilType: e.target.value as any })}
              className="px-3 py-2 rounded-lg border border-[#DDE5DA] bg-white"
            >
              <option>Alluvial</option>
              <option>Black Cotton (Regur)</option>
              <option>Red & Yellow</option>
              <option>Laterite</option>
              <option>Sandy Loam</option>
              <option>Clay Loam</option>
            </select>
            <select
              value={newFarm.irrigationMethod || 'Drip'}
              onChange={(e) => setNewFarm({ ...newFarm, irrigationMethod: e.target.value as any })}
              className="px-3 py-2 rounded-lg border border-[#DDE5DA] bg-white"
            >
              <option>Drip</option>
              <option>Sprinkler</option>
              <option>Canal / Flood</option>
              <option>Tube Well</option>
              <option>Rainfed</option>
            </select>
            <select
              value={newFarm.season || 'Kharif'}
              onChange={(e) => setNewFarm({ ...newFarm, season: e.target.value as any })}
              className="px-3 py-2 rounded-lg border border-[#DDE5DA] bg-white"
            >
              <option>Kharif</option>
              <option>Rabi</option>
              <option>Zaid</option>
              <option>Perennial</option>
            </select>
            <input
              type="text"
              placeholder="Crops (comma separated)"
              value={newCropInput}
              onChange={(e) => setNewCropInput(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#DDE5DA] bg-white"
            />
            <input
              type="date"
              value={newFarm.sowingDate || ''}
              onChange={(e) => setNewFarm({ ...newFarm, sowingDate: e.target.value })}
              className="px-3 py-2 rounded-lg border border-[#DDE5DA] bg-white"
              title="Sowing date"
            />
            <input
              type="date"
              value={newFarm.expectedHarvestDate || ''}
              onChange={(e) => setNewFarm({ ...newFarm, expectedHarvestDate: e.target.value })}
              className="px-3 py-2 rounded-lg border border-[#DDE5DA] bg-white"
              title="Expected harvest date"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#14532D] text-white font-bold cursor-pointer"
            >
              Save Farm Unit
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {farmUnits.map((unit) => (
            <div key={unit.id} className="p-4 rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] space-y-2 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-sm text-[#142017]">{unit.farmName}</div>
                  <div className="text-[#5A6B5E] flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3" />
                    <span>{unit.locationLabel || `${district}, ${stateVal}`}</span>
                  </div>
                </div>
                {farmUnits.length > 1 && (
                  <button
                    onClick={() => deleteFarmUnit(unit.id)}
                    className="p-1.5 rounded-lg text-[#5A6B5E] hover:text-red-700 hover:bg-red-50 cursor-pointer"
                    title="Delete farm"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-1.5 pt-1 text-[11px] text-[#445648]">
                <div><strong>Area:</strong> {unit.areaValue} {unit.areaUnit}</div>
                <div><strong>Season:</strong> {unit.season}</div>
                <div><strong>Soil:</strong> {unit.soilType}</div>
                <div><strong>Irrigation:</strong> {unit.irrigationMethod}</div>
              </div>
              <div className="text-[11px] text-[#14532D] font-semibold">
                Crops: {unit.crops.join(', ')}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Saved Records, Export, Alerts, Privacy & Admin Access */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4EBE1] pb-3">
            <h2 className="font-display font-bold text-base text-[#142017]">
              Saved Records & Data Export
            </h2>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleExportPersonalData('json')}
                className="px-3 py-1.5 rounded-lg border border-[#DDE5DA] hover:bg-[#EDF3EC] text-xs font-semibold cursor-pointer flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-[#15803D]" />
                <span>Export JSON</span>
              </button>
              <button
                onClick={() => handleExportPersonalData('csv')}
                className="px-3 py-1.5 rounded-lg border border-[#DDE5DA] hover:bg-[#EDF3EC] text-xs font-semibold cursor-pointer flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-[#15803D]" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
            <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
              <div className="font-display font-extrabold text-xl text-[#14532D] tabular-nums">{scanHistory.length}</div>
              <div className="text-[#5A6B5E]">Crop Scans</div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
              <div className="font-display font-extrabold text-xl text-[#14532D] tabular-nums">{soilRecords.length}</div>
              <div className="text-[#5A6B5E]">Soil Tests</div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
              <div className="font-display font-extrabold text-xl text-[#14532D] tabular-nums">{orders.length}</div>
              <div className="text-[#5A6B5E]">Input Orders</div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#E4EBE1]">
              <div className="font-display font-extrabold text-xl text-[#14532D] tabular-nums">{transportHistory.length}</div>
              <div className="text-[#5A6B5E]">Transport Logs</div>
            </div>
          </div>

          {scanHistory.length > 0 && (
            <div className="space-y-2 max-h-56 overflow-y-auto">
              <div className="text-xs font-bold text-[#445648]">Recent Saved Crop Diagnoses</div>
              {scanHistory.map((scan) => (
                <div
                  key={scan.id}
                  className="p-2.5 rounded-xl border border-[#E4EBE1] bg-[#FAFBF9] flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-[#142017] truncate">
                      {scan.diseaseInfo.predictedDisease} ({scan.diseaseInfo.cropName})
                    </div>
                    <div className="text-[11px] text-[#5A6B5E]">
                      {scan.timestamp} · {scan.confidenceScore}% confidence
                    </div>
                  </div>
                  <button
                    onClick={() => deleteScanResult(scan.id)}
                    className="p-1.5 rounded hover:bg-red-50 text-[#5A6B5E] hover:text-red-700 cursor-pointer"
                    title="Delete scan record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Privacy, Governance, Alerts & Admin Portal */}
        <section className="lg:col-span-5 p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-4">
          <h2 className="font-display font-bold text-base text-[#142017] flex items-center gap-2 border-b border-[#E4EBE1] pb-2.5">
            <Shield className="w-4 h-4 text-[#15803D]" />
            <span>Notifications, Privacy & Support</span>
          </h2>

          <div className="space-y-2 text-xs">
            <label className="flex items-center justify-between cursor-pointer">
              <span>Weather & Spraying Alerts</span>
              <input
                type="checkbox"
                checked={notifPrefs.weatherAlerts}
                onChange={(e) => setNotifPrefs({ ...notifPrefs, weatherAlerts: e.target.checked })}
                className="accent-[#15803D]"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span>Disease Outbreak Advisories</span>
              <input
                type="checkbox"
                checked={notifPrefs.diseaseOutbreaks}
                onChange={(e) => setNotifPrefs({ ...notifPrefs, diseaseOutbreaks: e.target.checked })}
                className="accent-[#15803D]"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span>Mandi Price Movement Alerts</span>
              <input
                type="checkbox"
                checked={notifPrefs.mandiPriceMoves}
                onChange={(e) => setNotifPrefs({ ...notifPrefs, mandiPriceMoves: e.target.checked })}
                className="accent-[#15803D]"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span>Government Scheme Deadlines</span>
              <input
                type="checkbox"
                checked={notifPrefs.schemeDeadlines}
                onChange={(e) => setNotifPrefs({ ...notifPrefs, schemeDeadlines: e.target.checked })}
                className="accent-[#15803D]"
              />
            </label>
          </div>

          <div className="border-t border-[#E4EBE1] pt-3 flex flex-wrap gap-2 text-xs">
            <button
              onClick={() => {
                setLegalModalTab('privacy');
                setLegalModalOpen(true);
              }}
              className="px-3 py-1.5 rounded-lg border border-[#DDE5DA] hover:bg-[#EDF3EC] font-semibold cursor-pointer"
            >
              Privacy Policy (DPDP)
            </button>
            <button
              onClick={() => {
                setLegalModalTab('terms');
                setLegalModalOpen(true);
              }}
              className="px-3 py-1.5 rounded-lg border border-[#DDE5DA] hover:bg-[#EDF3EC] font-semibold cursor-pointer"
            >
              Terms & Conditions
            </button>
            <button
              onClick={() => setReportModalOpen(true)}
              className="px-3 py-1.5 rounded-lg border border-[#DDE5DA] hover:bg-[#EDF3EC] font-semibold cursor-pointer"
            >
              Report Issue / Complaint
            </button>
            <button
              onClick={() => setActiveTab('admin')}
              className="px-3 py-1.5 rounded-lg border border-[#DDE5DA] bg-[#FAFBF9] hover:bg-[#EDF3EC] font-semibold text-[#14532D] cursor-pointer flex items-center gap-1"
            >
              <Lock className="w-3 h-3" />
              <span>Admin Portal</span>
            </button>
          </div>

          {authUser && authUser.role === 'farmer' && (
            <div className="border-t border-[#E4EBE1] pt-3">
              {!confirmDelete ? (
                <button
                  onClick={() => setConfirmDelete(true)}
                  className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                >
                  Delete My FARMAA.AI Account & Data
                </button>
              ) : (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 space-y-2 text-xs">
                  <div className="font-bold text-red-800">
                    Permanently erase account and all saved records?
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => deleteAccount()}
                      className="px-3 py-1.5 rounded-lg bg-red-700 text-white font-bold cursor-pointer"
                    >
                      Yes, Permanently Delete
                    </button>
                    <button
                      onClick={() => setConfirmDelete(false)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-[#DDE5DA] font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
