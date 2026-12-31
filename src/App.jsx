import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import AuthScreen from './components/AuthScreen';
import Layout from './components/Layout';
import DashboardView from './components/DashboardView';
import PlannerView from './components/PlannerView';
import ScheduleView from './components/ScheduleView';
import SimulacrosView from './components/SimulacrosView';
import PdfLibraryView from './components/PdfLibraryView';
import QuickNotesView from './components/QuickNotesView';
import MedNoteView from './components/MedNoteView';
import PocketGuardView from './components/PocketGuardView';
import SettingsView from './components/SettingsView';
import QuickNoteModal from './components/QuickNoteModal';
import GlobalSearchModal from './components/GlobalSearchModal';
import OnboardingModal from './components/OnboardingModal';

function MainRouter() {
  const { authUser, authLoading, isDemo, activeTab } = useApp();

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-obsidian text-lilac text-sm font-semibold">
        Cargando MedNote+...
      </div>
    );
  }

  if (!isDemo && (!authUser || !authUser.emailVerified)) {
    return <AuthScreen />;
  }

  return (
    <Layout>
      {activeTab === 'dashboard' && <DashboardView />}
      {activeTab === 'planner' && <PlannerView />}
      {activeTab === 'schedule' && <ScheduleView />}
      {activeTab === 'simulacros' && <SimulacrosView />}
      {activeTab === 'pdf' && <PdfLibraryView />}
      {activeTab === 'notes' && <QuickNotesView />}
      {activeTab === 'mednote' && <MedNoteView />}
      {activeTab === 'pocket' && <PocketGuardView />}
      {activeTab === 'settings' && <SettingsView />}
      <QuickNoteModal />
      <GlobalSearchModal />
      <OnboardingModal />
    </Layout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainRouter />
    </AppProvider>
  );
}
