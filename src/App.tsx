import { useEffect, useMemo, useState } from 'react';
import { History, Home, Settings, WifiOff } from 'lucide-react';
import { FinishTripModal } from './components/FinishTripModal';
import { HistoryView } from './components/HistoryView';
import { HomeView } from './components/HomeView';
import { SettingsView } from './components/SettingsView';
import { StartTripModal } from './components/StartTripModal';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import {
  clearAllTrips,
  computeSummary,
  deleteTrip,
  finishActiveTrip,
  getCompletedTripsSorted,
  loadTrips,
  saveTrips,
  startNewTrip,
  updateCompletedTrip,
} from './services/tripStorage';
import { AppTab, TripRecord } from './types/trip';
import { formatKm } from './utils/kmMath';

export default function App() {
  const [records, setRecords] = useState<TripRecord[]>(() => loadTrips());
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [isStartModalOpen, setIsStartModalOpen] = useState(false);
  const [isFinishModalOpen, setIsFinishModalOpen] = useState(false);
  const [completionMessage, setCompletionMessage] = useState<string | null>(null);
  const isOnline = useOnlineStatus();

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'km_particular_records_v1') {
        setRecords(loadTrips());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const summary = useMemo(() => computeSummary(records), [records]);
  const completedTrips = useMemo(
    () => getCompletedTripsSorted(records),
    [records]
  );

  const handleStartTrip = (startKm: number, description?: string) => {
    const updated = startNewTrip(records, startKm, description);
    setRecords(updated);
    setCompletionMessage(null);
    setIsStartModalOpen(false);
  };

  const handleFinishTrip = (endKm: number) => {
    const { updated, finishedTrip } = finishActiveTrip(records, endKm);
    setRecords(updated);
    setIsFinishModalOpen(false);
    const dist = finishedTrip.distanceKm ?? 0;
    setCompletionMessage(
      `Saída particular finalizada. Você percorreu ${formatKm(dist)} km.`
    );
  };

  const handleEditTrip = (
    id: string,
    startKm: number,
    endKm: number,
    description?: string
  ) => {
    const updated = updateCompletedTrip(records, id, startKm, endKm, description);
    setRecords(updated);
  };

  const handleDeleteTrip = (id: string) => {
    const updated = deleteTrip(records, id);
    setRecords(updated);
  };

  const handleImportRecords = (imported: TripRecord[]) => {
    saveTrips(imported);
    setRecords(imported);
    setCompletionMessage(null);
  };

  const handleClearAll = () => {
    const updated = clearAllTrips();
    setRecords(updated);
    setCompletionMessage(null);
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      {/* Mobile-exclusive app shell */}
      <div className="mx-auto flex min-h-screen w-full max-w-[440px] flex-col bg-white sm:border-x sm:border-gray-200">
        {/* Compact mobile top bar (non-sticky to keep fixed height <= 15% of viewport) */}
        <header className="border-b border-gray-200 bg-white">
          <div className="flex h-14 items-center justify-between px-4">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-gray-900 whitespace-nowrap"
            >
              <img
                src="/src/assets/images/km_livre_icon_1796043169313.jpg"
                onError={(e) => {
                  e.currentTarget.src = '/icon.svg';
                }}
                alt="Ícone do KM Livre"
                referrerPolicy="no-referrer"
                className="h-7 w-7 rounded-lg object-cover"
              />
              <span>KM Livre</span>
            </button>
          </div>
        </header>

        {/* Scrollable mobile viewport content */}
        <main className="flex-1 px-4 pt-4 pb-24">
          {!isOnline && (
            <div
              role="status"
              className="mb-4 flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-gray-800"
            >
              <WifiOff
                className="h-4 w-4 shrink-0 text-[#B45309]"
                aria-hidden="true"
              />
              <span>
                Modo offline — seus dados continuam salvos neste celular.
              </span>
            </div>
          )}

          {activeTab === 'home' && (
            <HomeView
              summary={summary}
              completionMessage={completionMessage}
              onDismissMessage={() => setCompletionMessage(null)}
              onOpenStartModal={() => setIsStartModalOpen(true)}
              onOpenFinishModal={() => setIsFinishModalOpen(true)}
              onNavigateHistory={() => setActiveTab('history')}
            />
          )}

          {activeTab === 'history' && (
            <HistoryView
              completedTrips={completedTrips}
              onEditTrip={handleEditTrip}
              onDeleteTrip={handleDeleteTrip}
              onGoHome={() => setActiveTab('home')}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              records={records}
              onImportRecords={handleImportRecords}
              onClearAll={handleClearAll}
            />
          )}
        </main>

        {/* Fixed Mobile Bottom Tab Bar (Thumb-zone navigation) */}
        <nav
          aria-label="Navegação principal"
          className="fixed bottom-0 left-1/2 z-30 w-full max-w-[440px] -translate-x-1/2 border-t border-gray-200 bg-white/95 backdrop-blur-sm pb-safe"
        >
          <div className="grid h-16 grid-cols-3">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-1 ${
                activeTab === 'home'
                  ? 'font-semibold text-[#059568]'
                  : 'text-gray-500 active:text-gray-900'
              }`}
            >
              <Home className="h-5 w-5" aria-hidden="true" />
              <span className="text-[11px] leading-none">Início</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-1 ${
                activeTab === 'history'
                  ? 'font-semibold text-[#059568]'
                  : 'text-gray-500 active:text-gray-900'
              }`}
            >
              <History className="h-5 w-5" aria-hidden="true" />
              <span className="text-[11px] leading-none">Histórico</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-1 ${
                activeTab === 'settings'
                  ? 'font-semibold text-[#059568]'
                  : 'text-gray-500 active:text-gray-900'
              }`}
            >
              <Settings className="h-5 w-5" aria-hidden="true" />
              <span className="text-[11px] leading-none">Configurações</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Bottom Sheet Modals */}
      <StartTripModal
        open={isStartModalOpen}
        onClose={() => setIsStartModalOpen(false)}
        onStart={handleStartTrip}
      />

      <FinishTripModal
        open={isFinishModalOpen}
        activeTrip={summary.activeTrip}
        onClose={() => setIsFinishModalOpen(false)}
        onFinish={handleFinishTrip}
      />
    </div>
  );
}
