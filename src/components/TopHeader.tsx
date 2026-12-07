import { Cpu, RefreshCw, Wifi } from 'lucide-react';
import type { SaiscState } from '../types/saisc';

interface TopHeaderProps {
  state: SaiscState;
  onSync: () => void;
  onOpenConnection: () => void;
}

function formatUptime(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}

export function TopHeader({ state, onSync, onOpenConnection }: TopHeaderProps) {
  const { diagnostics, estopActive, motorRunning, connectionMode, connectionStatus } = state;

  const isOnline = connectionStatus === 'connected';
  const statusLabel =
    connectionMode === 'simulator'
      ? `CONECTADO (${diagnostics.latencyMs}ms)`
      : isOnline
        ? `ESP32 ONLINE (${diagnostics.latencyMs}ms)`
        : connectionStatus === 'connecting'
          ? 'CONECTANDO...'
          : 'DESCONECTADO';

  const stateBadge = estopActive
    ? {
        text: 'ESTADO: PARADA_EMERGÊNCIA_ATIVA',
        cls: 'bg-[#ef4444]/15 text-[#ffb4ab] border-[#ef4444]/50',
        dot: 'bg-[#ef4444]',
      }
    : motorRunning
      ? {
          text: 'ESTADO: CICLO_AUTOMÁTICO_ATIVO',
          cls: 'bg-tertiary/10 text-tertiary border-tertiary/30',
          dot: 'bg-tertiary',
        }
      : {
          text: 'ESTADO: ESTEIRA_EM_ESPERA',
          cls: 'bg-[#f59e0b]/15 text-[#fcd34d] border-[#f59e0b]/40',
          dot: 'bg-[#f59e0b]',
        };

  return (
    <div className="sticky top-0 z-40">
      <header className="bg-surface/95 backdrop-blur-md border-b border-outline-variant px-3.5 pt-safe pb-2.5 flex justify-between items-center gap-2 shadow-md">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 shrink-0 rounded bg-surface-container-high border border-outline-variant flex items-center justify-center text-primary glow-cyan">
            <Cpu className="w-5 h-5 text-primary-container" strokeWidth={2} />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-display font-bold tracking-wider text-primary uppercase flex items-center gap-2 truncate">
              <span className="truncate">NÓ SAISC // ESP32-WROOM</span>
              <span className="relative flex h-2 w-2 shrink-0">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    estopActive ? 'bg-[#ef4444]' : isOnline ? 'bg-tertiary' : 'bg-[#f59e0b]'
                  }`}
                />
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    estopActive ? 'bg-[#ef4444]' : isOnline ? 'bg-tertiary' : 'bg-[#f59e0b]'
                  }`}
                />
              </span>
            </h1>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10px] font-mono text-on-surface-variant">
              <span
                className={`flex items-center gap-1 font-semibold ${
                  isOnline ? 'text-tertiary' : 'text-[#fcd34d]'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isOnline ? 'bg-tertiary' : 'bg-[#f59e0b]'
                  }`}
                />
                {statusLabel}
              </span>
              <span>SINAL: {diagnostics.rssiDbm} dBm</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenConnection}
            className="min-h-[38px] bg-surface-container-high hover:bg-surface-variant active:scale-95 px-2.5 py-1.5 rounded border border-outline-variant hover:border-primary/50 flex items-center gap-1.5 transition-all cursor-pointer"
            title="Configurar Conexão ESP32"
          >
            <Wifi className="w-3.5 h-3.5 text-primary-container" />
            <span className="text-[10px] font-mono text-primary font-bold tracking-wider">
              {connectionMode === 'simulator' ? 'SIM/Wi-Fi' : '4G/Wi-Fi'}
            </span>
          </button>
          <button
            type="button"
            onClick={onSync}
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded bg-surface-container-high hover:bg-surface-variant active:scale-95 border border-outline-variant text-on-surface-variant hover:text-primary transition-all cursor-pointer"
            title="Sincronizar Telemetria"
            aria-label="Sincronizar Telemetria"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Operation State Strip */}
      <section className="bg-surface-container-low/95 backdrop-blur-sm border-b border-outline-variant px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
        <span
          className={`${stateBadge.cls} border px-2 py-0.5 rounded flex items-center gap-1.5 font-bold tracking-wide`}
        >
          <span className={`w-2 h-2 rounded-full ${stateBadge.dot} animate-pulse`} />
          {stateBadge.text}
        </span>

        <div className="flex items-center gap-2 text-[10px]">
          <span className="text-on-surface-variant">LOTE: {diagnostics.batchCode}</span>
          <span className="text-primary font-bold bg-surface-container-highest px-2 py-0.5 rounded border border-outline-variant tabular-telemetry">
            ATIVO: {formatUptime(diagnostics.uptimeSeconds)}
          </span>
        </div>
      </section>
    </div>
  );
}
