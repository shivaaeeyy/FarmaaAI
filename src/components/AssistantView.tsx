import React, { useRef, useState } from 'react';
import {
  Bot,
  ImagePlus,
  Send,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { useFarmaa } from '../context/FarmaaContext';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';
import { VoiceMicButton } from './VoiceMicButton';

const SUGGESTED_PROMPTS = [
  'What preventive sprays or organic steps fit today’s weather for my crops?',
  'Which central or state subsidies apply to drip irrigation and solar pumps?',
  'How do I tell Early Blight apart from Nitrogen deficiency in Tomato?',
  'Calculate whether holding my harvest for 3 weeks or selling now makes sense.',
];

export const AssistantView: React.FC = () => {
  const {
    language,
    t,
    farmProfile,
    weatherData,
    scanHistory,
    chatMessages,
    setChatMessages,
    speakText,
  } = useFarmaa();

  const [input, setInput] = useState('');
  const [attachedImage, setAttachedImage] = useState<string>('');
  const [sending, setSending] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const activeLang = SUPPORTED_LANGUAGES.find((l) => l.code === language);

  const handleAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (ev.target?.result) setAttachedImage(ev.target.result as string);
    };
    reader.readAsDataURL(file);
  };

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text && !attachedImage) return;
    if (sending) return;

    const userMsg = {
      id: `USR_${Date.now()}`,
      role: 'user' as const,
      text: text || 'Please examine this attached crop photo.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      imageUri: attachedImage || undefined,
      language,
    };

    const nextHistory = [...chatMessages, userMsg];
    setChatMessages(nextHistory);
    setInput('');
    const imageToSend = attachedImage;
    setAttachedImage('');
    setSending(true);

    try {
      const latestScan = scanHistory[0];
      const farmContext = {
        farmName: farmProfile.farmName,
        location: `${farmProfile.district}, ${farmProfile.state}`,
        totalAreaAcres: farmProfile.totalAreaAcres,
        soilType: farmProfile.soilType,
        irrigationMethod: farmProfile.irrigationMethod,
        primaryCrops: farmProfile.primaryCrops,
        weatherSummary: weatherData
          ? `${weatherData.currentTemp}°C, ${weatherData.condition}, Humidity ${weatherData.humidity}%, Wind ${weatherData.windSpeedKmH} km/h`
          : undefined,
        recentDiagnosis: latestScan
          ? `${latestScan.diseaseInfo.cropName} - ${latestScan.diseaseInfo.predictedDisease} (${latestScan.confidenceScore}% confidence)`
          : undefined,
      };

      const resp = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg.text,
          history: chatMessages.slice(-8),
          language,
          farmContext,
          imageBase64: imageToSend || undefined,
          mimeType: 'image/jpeg',
        }),
      });

      const data = await resp.json();
      const assistantMsg = {
        id: `AST_${Date.now()}`,
        role: 'assistant' as const,
        text:
          data.reply ||
          'Unable to reach AI Assistant right now. Try again shortly or use offline Crop Doctor tools.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        language,
        sources: Array.isArray(data.sources) ? data.sources : ['FARMAA.AI Assistant'],
      };
      setChatMessages([...nextHistory, assistantMsg]);
      // Only auto-speaks when Voice Assistance (Output) toggle is ON
      speakText(assistantMsg.text, { autoTriggered: true }).catch(() => {});
    } catch {
      setChatMessages([
        ...nextHistory,
        {
          id: `AST_ERR_${Date.now()}`,
          role: 'assistant',
          text: 'Network error contacting the server assistant. Your saved farm logs and calculators remain available offline.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          language,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-[#15803D] flex items-center gap-1.5">
            <Bot className="w-4 h-4" />
            <span>AI Farm Assistant · Responding in {activeLang?.nativeName}</span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#142017] mt-1">
            Context-Aware Agronomy, Schemes & Crop Chat
          </h1>
          <p className="text-xs text-[#445648] mt-0.5">
            Aware of {farmProfile.farmName} ({farmProfile.district}),{' '}
            {weatherData ? `${weatherData.currentTemp}°C live weather` : 'farm profile'}, and recent leaf scans.
          </p>
        </div>

        {chatMessages.length > 0 && (
          <button
            onClick={() => setChatMessages([])}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] hover:bg-red-50 hover:text-red-700 text-xs font-semibold cursor-pointer self-start sm:self-auto"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Chat</span>
          </button>
        )}
      </div>

      {/* Chat Thread Box */}
      <div className="rounded-2xl bg-white border border-[#DDE5DA] flex flex-col min-h-[460px] max-h-[65vh]">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {chatMessages.length === 0 ? (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[#142017]">
                <Sparkles className="w-4 h-4 text-[#15803D]" />
                <span>Try asking in {activeLang?.name} or speak with the mic:</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SUGGESTED_PROMPTS.map((p) => (
                  <button
                    key={p}
                    onClick={() => sendMessage(p)}
                    className="p-3 rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] hover:bg-[#EDF3EC] text-left text-xs font-medium text-[#142017] transition cursor-pointer"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            chatMessages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-3.5 text-xs space-y-2 ${
                    m.role === 'user'
                      ? 'bg-[#14532D] text-white'
                      : 'bg-[#FAFBF9] border border-[#E4EBE1] text-[#142017]'
                  }`}
                >
                  {m.imageUri && (
                    <img
                      src={m.imageUri}
                      alt="Attached crop"
                      className="w-40 h-40 object-cover rounded-xl border border-black/10"
                    />
                  )}
                  <div className="whitespace-pre-wrap leading-relaxed">{m.text}</div>
                  <div
                    className={`flex items-center justify-between gap-3 text-[10px] pt-1 ${
                      m.role === 'user' ? 'text-white/75' : 'text-[#5A6B5E]'
                    }`}
                  >
                    <span>{m.timestamp}</span>
                    {m.role === 'assistant' && (
                      <button
                        onClick={() => speakText(m.text)}
                        className="inline-flex items-center gap-1 font-semibold text-[#15803D] hover:underline cursor-pointer"
                      >
                        <Volume2 className="w-3 h-3" />
                        <span>{t.listenAloud}</span>
                      </button>
                    )}
                  </div>
                  {m.sources && m.sources.length > 0 && (
                    <div className="text-[10px] text-[#5A6B5E] border-t border-[#E4EBE1] pt-1">
                      Context: {m.sources.join(' · ')}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
          {sending && (
            <div className="text-xs text-[#5A6B5E] italic">FARMAA.AI is thinking...</div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-3 border-t border-[#E4EBE1] bg-[#FAFBF9] rounded-b-2xl space-y-2">
          {attachedImage && (
            <div className="inline-flex items-center gap-2 bg-white border border-[#DDE5DA] rounded-xl p-1.5 text-xs">
              <img src={attachedImage} alt="Preview" className="w-10 h-10 rounded-lg object-cover" />
              <span className="text-[#445648]">Photo attached</span>
              <button
                onClick={() => setAttachedImage('')}
                className="p-1 hover:bg-[#EDF3EC] rounded-lg cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="file"
              ref={fileRef}
              onChange={handleAttach}
              accept="image/*"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              title="Attach crop photo"
              className="p-2.5 rounded-xl border border-[#DDE5DA] bg-white hover:bg-[#EDF3EC] text-[#14532D] cursor-pointer shrink-0"
            >
              <ImagePlus className="w-4 h-4" />
            </button>

            <VoiceMicButton
              onTranscript={(txt) => setInput((prev) => `${prev} ${txt}`.trim())}
            />

            <input
              type="text"
              placeholder={`Ask about crops, pests, weather, or schemes in ${activeLang?.name}...`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 bg-white border border-[#DDE5DA] rounded-xl px-3.5 py-2.5 text-xs text-[#142017] focus:outline-none focus:border-[#15803D]"
            />

            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold cursor-pointer shrink-0 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
