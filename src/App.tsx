import React from 'react';
import { FarmaaProvider, useFarmaa } from './context/FarmaaContext';
import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { InferenceView } from './components/InferenceView';
import { WeatherView } from './components/WeatherView';
import { MarketplaceView } from './components/MarketplaceView';
import { GovernmentSchemesView } from './components/GovernmentSchemesView';
import { NewsroomView } from './components/NewsroomView';
import { AnalyticsView } from './components/AnalyticsView';
import { FarmManagementView } from './components/FarmManagementView';
import { TransportMoveView } from './components/TransportMoveView';
import { AssistantView } from './components/AssistantView';
import { BuyerMarketView } from './components/BuyerMarketView';
import { CommunityView } from './components/CommunityView';
import { ProfileSettingsView } from './components/ProfileSettingsView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { DatasetView } from './components/DatasetView';
import { TrainingView } from './components/TrainingView';
import { EvaluationView } from './components/EvaluationView';
import { ComparisonView } from './components/ComparisonView';
import { XAILabView } from './components/XAILabView';
import { ErrorAnalysisView } from './components/ErrorAnalysisView';
import { ResearchPaperView } from './components/ResearchPaperView';

const FarmaaContent: React.FC = () => {
  const { activeTab, selectedModel, setSelectedModel } = useFarmaa();

  const renderResearchPanel = (node: React.ReactNode) => (
    <div className="rounded-2xl bg-[#0e1116] p-4 sm:p-5 border border-[#DDE5DA] text-[#d1d5db]">
      {node}
    </div>
  );

  return (
    <AppShell>
      {activeTab === 'dashboard' && <DashboardView />}
      {activeTab === 'inference' && <InferenceView />}
      {activeTab === 'marketplace' && <MarketplaceView />}
      {activeTab === 'analytics' && <AnalyticsView />}
      {activeTab === 'government' && <GovernmentSchemesView />}
      {activeTab === 'weather' && <WeatherView />}
      {activeTab === 'transport' && <TransportMoveView />}
      {activeTab === 'farm' && <FarmManagementView />}
      {activeTab === 'assistant' && <AssistantView />}
      {activeTab === 'buyer_market' && <BuyerMarketView />}
      {activeTab === 'community' && <CommunityView />}
      {activeTab === 'news' && <NewsroomView />}
      {activeTab === 'profile' && <ProfileSettingsView />}
      {activeTab === 'admin' && <AdminDashboardView />}

      {activeTab === 'dataset' && renderResearchPanel(<DatasetView />)}
      {activeTab === 'training' &&
        renderResearchPanel(
          <TrainingView selectedModel={selectedModel} setSelectedModel={setSelectedModel} />
        )}
      {activeTab === 'evaluation' &&
        renderResearchPanel(<EvaluationView selectedModel={selectedModel} />)}
      {activeTab === 'comparison' &&
        renderResearchPanel(
          <ComparisonView selectedModel={selectedModel} setSelectedModel={setSelectedModel} />
        )}
      {activeTab === 'xai' && renderResearchPanel(<XAILabView />)}
      {activeTab === 'error' && renderResearchPanel(<ErrorAnalysisView />)}
      {activeTab === 'paper' && renderResearchPanel(<ResearchPaperView />)}
    </AppShell>
  );
};

export default function App() {
  return (
    <FarmaaProvider>
      <FarmaaContent />
    </FarmaaProvider>
  );
}
