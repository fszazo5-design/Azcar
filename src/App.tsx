import { useCallback, useEffect, useState } from 'react';
import { Splash } from '@/components/Splash';
import { Onboarding } from '@/components/Onboarding';
import { Capacitor } from '@capacitor/core';
import { CapacitorUpdater } from '@capgo/capacitor-updater';
import { AppProvider, useApp } from '@/context/AppContext';
import { Header } from '@/components/Header';
import { HomeView } from '@/views/HomeView';
import { StoriesView } from '@/views/StoriesView';
import { AdhkarView } from '@/views/AdhkarView';
import { DuasView } from '@/views/DuasView';
import { LibraryView } from '@/views/LibraryView';
import { SettingsView } from '@/views/SettingsView';
import { QuranView } from '@/views/QuranView';

function MainContent() {
  const { tab } = useApp();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [tab]);

  return (
    <main className="mx-auto min-h-[calc(100vh-56px)] max-w-2xl pb-8">
      {tab === 'home' && <HomeView />}
      {tab === 'stories' && <StoriesView />}
      {tab === 'adhkar' && <AdhkarView />}
      {tab === 'quran' && <QuranView />}
      {tab === 'duas' && <DuasView />}
      {tab === 'library' && <LibraryView />}
      {tab === 'settings' && <SettingsView />}
    </main>
  );
}

function App() {
  const [splash, setSplash] = useState(() => !location.search.includes('nosplash'));
  const [onboarded, setOnboarded] = useState(() => localStorage.getItem('nour-onboarded') === '1' || location.search.includes('nosplash'));
  const endSplash = useCallback(() => setSplash(false), []);
  const endOnboarding = useCallback(() => { localStorage.setItem('nour-onboarded', '1'); setOnboarded(true); }, []);
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    void CapacitorUpdater.notifyAppReady().catch(() => {
      // OTA is unavailable until a native build containing the plugin is installed.
    });
  }, []);

  useEffect(() => {
    if (!location.search.includes('still')) return;
    const st = document.createElement('style');
    st.textContent = '*{animation-duration:0s !important;animation-delay:0s !important;animation-fill-mode:both !important;transition:none !important}.star-streak{display:none}';
    document.head.appendChild(st);
  }, []);

  return (
    <AppProvider>
      <div className="min-h-screen bg-gray-50 transition-colors dark:bg-gray-950">
        {splash && <Splash onDone={endSplash} />}
        {!splash && !onboarded && <Onboarding onDone={endOnboarding} />}
        <Header />
        <MainContent />
      </div>
    </AppProvider>
  );
}

export default App;
