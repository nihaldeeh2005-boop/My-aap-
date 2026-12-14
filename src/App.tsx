import { useState } from 'react';
import { Check } from 'lucide-react';
import type { AppTab, CreateSubTab } from './types';
import { TRANSLATIONS } from './i18n/translations';
import { useAppState } from './hooks/useAppState';
import { AppShell } from './components/AppShell';
import { HomeView } from './components/HomeView';
import { ChatView } from './components/ChatView';
import { CreateView } from './components/CreateView';
import { ProjectsView } from './components/ProjectsView';
import { ProfileView } from './components/ProfileView';
import { PremiumSheet, VideoComingSoonSheet } from './components/PlanSheets';

export default function App() {
  const state = useAppState();
  const t = TRANSLATIONS[state.language];

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [createSubTab, setCreateSubTab] = useState<CreateSubTab>('tools');
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [premiumOpen, setPremiumOpen] = useState(false);
  const [videoSoonOpen, setVideoSoonOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  const handleStartChatWithPrompt = (prompt: string) => {
    setPendingPrompt(prompt);
    setActiveTab('chat');
  };

  const handleOpenCreateSubTab = (sub: CreateSubTab) => {
    setCreateSubTab(sub);
    setActiveTab('create');
  };

  return (
    <>
      <AppShell
        activeTab={activeTab}
        onTabChange={setActiveTab}
        language={state.language}
        onToggleLanguage={state.toggleLanguage}
        compactMode={state.profile.compactMode}
        t={t}
      >
        {activeTab === 'home' ? (
          <HomeView
            profile={state.profile}
            credits={state.credits}
            t={t}
            onStartChatWithPrompt={handleStartChatWithPrompt}
            onOpenChat={() => setActiveTab('chat')}
            onOpenCreate={handleOpenCreateSubTab}
            onOpenPremium={() => setPremiumOpen(true)}
            onOpenVideoSoon={() => setVideoSoonOpen(true)}
          />
        ) : null}

        {activeTab === 'chat' ? (
          <ChatView
            threads={state.threads}
            credits={state.credits}
            backendStatus={state.backendStatus}
            language={state.language}
            outputLanguage={state.resolvedOutputLanguage}
            pendingPrompt={pendingPrompt}
            onConsumePendingPrompt={() => setPendingPrompt(null)}
            onUpsertThread={state.upsertThread}
            onDeleteThread={state.deleteThread}
            onConsumeCredit={() => state.consumeCredit(1)}
            onSaveToProject={(title, content) => {
              state.saveProject({ title, category: 'chat', content });
              showToast(t.chat.saved);
            }}
            onOpenPremium={() => setPremiumOpen(true)}
            t={t}
          />
        ) : null}

        {activeTab === 'create' ? (
          <CreateView
            activeSubTab={createSubTab}
            onSubTabChange={setCreateSubTab}
            credits={state.credits}
            backendStatus={state.backendStatus}
            outputLanguage={state.resolvedOutputLanguage}
            onConsumeCredit={() => state.consumeCredit(1)}
            onSaveProject={(title, category, content, meta) => {
              state.saveProject({ title, category, content, meta });
              showToast(t.chat.saved);
            }}
            onOpenPremium={() => setPremiumOpen(true)}
            t={t}
          />
        ) : null}

        {activeTab === 'projects' ? (
          <ProjectsView
            projects={state.projects}
            language={state.language}
            onCreateProject={(title, category, content) => {
              state.saveProject({ title, category, content });
              showToast(t.chat.saved);
            }}
            onUpdateProject={state.updateProject}
            onDeleteProject={state.deleteProject}
            t={t}
          />
        ) : null}

        {activeTab === 'profile' ? (
          <ProfileView
            profile={state.profile}
            credits={state.credits}
            language={state.language}
            backendStatus={state.backendStatus}
            onSetLanguage={state.setLanguage}
            onUpdateProfile={state.updateProfile}
            onRefreshBackendStatus={() => void state.refreshBackendStatus()}
            onClearLocalData={state.clearLocalData}
            onOpenPremium={() => setPremiumOpen(true)}
            t={t}
          />
        ) : null}
      </AppShell>

      <PremiumSheet
        open={premiumOpen}
        onClose={() => setPremiumOpen(false)}
        t={t}
      />

      <VideoComingSoonSheet
        open={videoSoonOpen}
        onClose={() => setVideoSoonOpen(false)}
        onOpenVideoTab={() => handleOpenCreateSubTab('video')}
        t={t}
      />

      {/* Subtle Bottom Feedback Toast */}
      {toastMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 md:bottom-8 left-1/2 z-50 -translate-x-1/2 flex items-center gap-2 rounded-xl border border-violet-400/35 bg-[#16151D] px-4 py-2.5 text-xs font-medium text-white shadow-xl"
        >
          <Check className="h-4 w-4 text-violet-400" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      ) : null}
    </>
  );
}
