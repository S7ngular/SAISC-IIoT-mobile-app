import { StatusBar, Style } from '@capacitor/status-bar';
import { useEffect, useState } from 'react';
import { ActuationTab } from './components/ActuationTab';
import { BottomNav } from './components/BottomNav';
import { CadModal } from './components/CadModal';
import { ConnectionModal } from './components/ConnectionModal';
import { OverviewTab } from './components/OverviewTab';
import { SystemTab } from './components/SystemTab';
import { TelemetryTab } from './components/TelemetryTab';
import { TopHeader } from './components/TopHeader';
import { useSaiscController } from './hooks/useSaiscController';
import type { TabId } from './types/saisc';

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [cadModalOpen, setCadModalOpen] = useState(false);
  const [connectionModalOpen, setConnectionModalOpen] = useState(false);
  const { state, actions } = useSaiscController();

  useEffect(() => {
    StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
    StatusBar.setBackgroundColor({ color: '#0f131c' }).catch(() => {});
  }, []);

  const handleSelectTab = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-dvh bg-background text-on-background industrial-grid flex flex-col overflow-x-hidden">
      {/* Mobile-first Industrial Frame */}
      <div className="w-full max-w-lg mx-auto min-h-dvh flex flex-col border-x border-outline-variant/25 bg-background/70 shadow-2xl min-w-0">
        <TopHeader
          state={state}
          onSync={actions.syncDevice}
          onOpenConnection={() => setConnectionModalOpen(true)}
        />

        <main className="flex-1 px-3.5 pt-3.5 pb-24 space-y-4">
          {activeTab === 'overview' && (
            <OverviewTab
              state={state}
              onToggleEstop={actions.toggleEstop}
              onToggleMotor={() => actions.toggleMotor()}
              onChangePwm={(val) => actions.setPwmPercent(val, false)}
              onSetServoAngle={(angle, label) => actions.setServoAngle(angle, label)}
              onZoomCad={() => setCadModalOpen(true)}
              onInjectPiece={actions.injectPiece}
            />
          )}

          {activeTab === 'telemetry' && <TelemetryTab state={state} />}

          {activeTab === 'actuation' && (
            <ActuationTab
              state={state}
              onToggleMotor={actions.toggleMotor}
              onChangePwm={actions.setPwmPercent}
              onSetDirection={actions.setMotorDirection}
              onSetSoftRamp={actions.setSoftRamp}
              onSetServoAngle={actions.setServoAngle}
              onRunSweep={actions.runServoSweep}
              onSetRoutingMode={actions.setRoutingMode}
              onSetCapacitiveThreshold={actions.setCapacitiveThreshold}
              onToggleAutoSpawn={actions.toggleAutoSpawn}
              onInjectPiece={actions.injectPiece}
            />
          )}

          {activeTab === 'system' && (
            <SystemTab
              state={state}
              onClearLogs={actions.clearLogs}
              onExportCsv={actions.exportCsv}
              onOpenConnection={() => setConnectionModalOpen(true)}
            />
          )}
        </main>
      </div>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        estopActive={state.estopActive}
      />

      <CadModal
        open={cadModalOpen}
        onClose={() => setCadModalOpen(false)}
        state={state}
        onInjectPiece={actions.injectPiece}
      />

      <ConnectionModal
        open={connectionModalOpen}
        onClose={() => setConnectionModalOpen(false)}
        state={state}
        onApply={actions.configureConnection}
      />
    </div>
  );
}

export default App;
