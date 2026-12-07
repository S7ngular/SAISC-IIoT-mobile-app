import { Cpu, Download, Settings2, Terminal, Thermometer, Trash2, Wifi } from 'lucide-react';
import { useState } from 'react';
import type { SaiscState, SerialLogEntry } from '../types/saisc';

interface SystemTabProps {
  state: SaiscState;
  onClearLogs: () => void;
  onExportCsv: () => void;
  onOpenConnection: () => void;
}

const BADGE_STYLE: Record<SerialLogEntry['severity'], string> = {
  info: 'text-on-surface-variant',
  cyan: 'text-primary-container font-bold',
  secondary: 'text-secondary font-bold',
  emerald: 'text-tertiary font-bold',
  warning: 'text-[#fcd34d] font-bold',
  error: 'text-[#ffb4ab] font-bold',
};

export function SystemTab({
  state,
  onClearLogs,
  onExportCsv,
  onOpenConnection,
}: SystemTabProps) {
  const { diagnostics, logs, connectionMode, endpointUrl } = state;
  const [tagFilter, setTagFilter] = useState<'ALL' | 'TRIAGEM' | 'CONTAGEM' | 'SISTEMA'>('ALL');

  const heapPct = Math.round((diagnostics.freeHeapKb / diagnostics.totalHeapKb) * 100);
  const spiffsPct = Math.round((diagnostics.spiffsFreeMb / diagnostics.spiffsTotalMb) * 100);

  const filteredLogs = logs.filter((entry) => {
    if (tagFilter === 'ALL') return true;
    if (tagFilter === 'TRIAGEM') return entry.tag.includes('TRIAGEM') || entry.tag.includes('SERVO');
    if (tagFilter === 'CONTAGEM') return entry.tag.includes('CONTAGEM') || entry.tag.includes('ALIMENTADOR');
    return !entry.tag.includes('TRIAGEM') && !entry.tag.includes('CONTAGEM');
  });

  return (
    <div className="space-y-4 animate-tab-enter">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-2 border-b border-outline-variant pb-2.5">
        <div>
          <h2 className="text-sm font-display font-bold text-primary uppercase tracking-wide">
            DIAGNÓSTICOS DO SISTEMA &amp; LOG SERIAL ESP32
          </h2>
          <p className="text-[11px] font-mono text-on-surface-variant">
            Microcontrolador, Partições, Memória e Barramento UART
          </p>
        </div>
        <span className="px-2.5 py-1 rounded bg-surface-container-high border border-outline-variant text-[10px] font-mono text-tertiary">
          {diagnostics.firmwareVersion}
        </span>
      </div>

      {/* Hardware Connection Bridge Banner */}
      <div className="bg-surface-container border border-primary-container/35 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-[10px] font-mono text-primary uppercase font-bold block">
            MODO DE COMUNICAÇÃO ATIVO
          </span>
          <span className="text-xs font-mono text-on-surface truncate block">
            {connectionMode === 'simulator'
              ? 'GÊMEO DIGITAL LOCAL (Simulação Física em Tempo Real)'
              : `${connectionMode.toUpperCase()} -> ${endpointUrl}`}
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenConnection}
          className="min-h-[38px] px-3 py-1.5 rounded bg-surface-container-highest hover:bg-surface-variant border border-outline-variant hover:border-primary-container text-[11px] font-mono text-primary font-bold flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
        >
          <Settings2 className="w-3.5 h-3.5" /> CONFIGURAR ESP32
        </button>
      </div>

      {/* Hardware Health Cards */}
      <div className="grid grid-cols-1 gap-3">
        {/* Temperatures */}
        <div className="bg-surface-container border border-outline-variant rounded-xl p-3.5 space-y-2.5">
          <span className="text-[11px] font-mono text-primary font-bold uppercase tracking-wide flex items-center gap-1.5">
            <Thermometer className="w-4 h-4 text-primary-container" /> TEMPERATURAS &amp; AMBIENTE
          </span>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-on-surface-variant">Núcleo do ESP32 (Interno)</span>
              <span className="font-mono font-bold text-on-surface tabular-telemetry flex items-center gap-1.5">
                {diagnostics.espTempC.toFixed(1).replace('.', ',')} °C
                <span className="w-2 h-2 rounded-full bg-tertiary" />
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-on-surface-variant">Sensor DHT22 (Ambiente)</span>
              <span className="font-mono font-bold text-on-surface tabular-telemetry">
                {diagnostics.ambientTempC.toFixed(1).replace('.', ',')} °C
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-on-surface-variant">Umidade Relativa do Ar</span>
              <span className="font-mono font-bold text-secondary tabular-telemetry">
                {diagnostics.ambientHumidity.toFixed(1).replace('.', ',')} %
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Memory & Storage */}
          <div className="bg-surface-container border border-outline-variant rounded-xl p-3.5 space-y-3">
            <span className="text-[11px] font-mono text-primary font-bold uppercase tracking-wide flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-primary-container" /> MEMÓRIA &amp; SPIFFS
            </span>
            <div className="space-y-2.5 text-xs">
              <div>
                <div className="flex justify-between font-mono text-[11px] mb-1">
                  <span className="text-on-surface-variant">Heap Livre</span>
                  <span className="text-primary font-bold tabular-telemetry">
                    {diagnostics.freeHeapKb.toFixed(1).replace('.', ',')} / {diagnostics.totalHeapKb} KB
                  </span>
                </div>
                <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden">
                  <div className="bg-primary-container h-full" style={{ width: `${heapPct}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between font-mono text-[11px] mb-1">
                  <span className="text-on-surface-variant">Flash SPIFFS</span>
                  <span className="text-tertiary font-bold tabular-telemetry">
                    {diagnostics.spiffsFreeMb.toFixed(1).replace('.', ',')} MB Livre
                  </span>
                </div>
                <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden">
                  <div className="bg-tertiary h-full" style={{ width: `${spiffsPct}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Network & Watchdog */}
          <div className="bg-surface-container border border-outline-variant rounded-xl p-3.5 space-y-2.5">
            <span className="text-[11px] font-mono text-primary font-bold uppercase tracking-wide flex items-center gap-1.5">
              <Wifi className="w-4 h-4 text-primary-container" /> REDE &amp; WATCHDOG
            </span>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-on-surface-variant">SSID</span>
                <span className="font-mono text-on-surface">{diagnostics.ssid}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-on-surface-variant">IP Local</span>
                <span className="font-mono text-on-surface tabular-telemetry">{diagnostics.localIp}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-on-surface-variant">Watchdog</span>
                <span className="text-tertiary font-mono font-bold">
                  {diagnostics.watchdogOk ? 'OPERACIONAL' : 'ALERTA'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-on-surface-variant">Reinicializações</span>
                <span className="font-mono text-on-surface tabular-telemetry">{diagnostics.bootCount} (0 falhas)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Real-time Serial Event Log Terminal */}
      <section className="bg-surface-container border border-outline-variant rounded-xl overflow-hidden shadow-sm">
        <div className="px-3.5 py-2.5 bg-surface-container-high border-b border-outline-variant flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-primary-container" />
            <h3 className="text-[11px] font-display font-bold text-primary uppercase tracking-wide">
              TERMINAL SERIAL UART (115200 BAUD)
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onClearLogs}
              className="min-h-[32px] px-2.5 py-1 bg-surface-container hover:bg-surface-variant border border-outline-variant rounded text-[10px] font-mono text-on-surface-variant flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
            >
              <Trash2 className="w-3 h-3" /> LIMPAR
            </button>
            <button
              type="button"
              onClick={onExportCsv}
              className="min-h-[32px] px-2.5 py-1 bg-surface-container hover:bg-surface-variant border border-outline-variant hover:border-primary-container rounded text-[10px] font-mono text-primary flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
            >
              <Download className="w-3 h-3" /> CSV
            </button>
          </div>
        </div>

        {/* Log Filter Pills */}
        <div className="px-3 py-2 bg-surface-container-low border-b border-outline-variant flex gap-1.5 overflow-x-auto">
          {(['ALL', 'TRIAGEM', 'CONTAGEM', 'SISTEMA'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setTagFilter(tab)}
              className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold shrink-0 cursor-pointer transition-colors ${
                tagFilter === tab
                  ? 'bg-primary-container text-background'
                  : 'bg-surface-container-high text-on-surface-variant hover:text-primary'
              }`}
            >
              {tab === 'ALL' ? `TODOS (${logs.length})` : tab}
            </button>
          ))}
        </div>

        <div className="bg-surface-container-lowest p-2.5 max-h-64 overflow-y-auto saisc-scroll space-y-1.5 text-[11px] font-mono border-b border-outline-variant">
          {filteredLogs.map((entry) => (
            <div
              key={entry.id}
              className="text-on-surface-variant hover:bg-surface-container-high px-2 py-1.5 rounded flex flex-col sm:flex-row sm:items-center justify-between gap-1 transition-colors"
            >
              <span className="leading-relaxed break-words">
                <strong className="text-primary">{entry.timestamp}</strong>{' '}
                <span className="text-secondary">{entry.tag}</span> {entry.message}
              </span>
              <span className={`text-[9px] shrink-0 self-end sm:self-center ${BADGE_STYLE[entry.severity]}`}>
                {entry.badge}
              </span>
            </div>
          ))}
        </div>

        <div className="px-3.5 py-2 bg-surface-container-high flex flex-wrap justify-between items-center gap-2 text-[10px] font-mono text-on-surface-variant">
          <span>BAUD: 115200 • BUFFER: 128 KB</span>
          <span className="flex items-center gap-1.5 text-tertiary">
            <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse" />
            TRANSMISSÃO SERIAL ATIVA
          </span>
        </div>
      </section>
    </div>
  );
}
