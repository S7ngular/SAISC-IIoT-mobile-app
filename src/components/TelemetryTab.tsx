import { useState } from 'react';
import type { SaiscState } from '../types/saisc';

interface TelemetryTabProps {
  state: SaiscState;
}

export function TelemetryTab({ state }: TelemetryTabProps) {
  const { sensors, throughputHistory, estopActive, metalPieces, plasticPieces, totalPieces } = state;
  const [selectedPointIdx, setSelectedPointIdx] = useState<number | null>(null);

  const capPct = Math.min(100, Math.round((sensors.capacitiveMv / 1200) * 100));
  const indPct = Math.min(100, Math.round((sensors.inductiveV / 3.5) * 100));
  const currentPct = Math.min(100, Math.round((sensors.motorCurrentMa / 850) * 100));
  const watts = ((sensors.motorCurrentMa / 1000) * sensors.motorVoltageV).toFixed(1).replace('.', ',');

  // Build dynamic SVG smooth polyline paths from throughputHistory
  const chartW = 560;
  const chartH = 140;
  const maxPpm = 16;
  const stepX = chartW / Math.max(1, throughputHistory.length - 1);

  const plasticPts = throughputHistory.map((pt, i) => ({
    x: i * stepX,
    y: chartH - (Math.min(maxPpm, pt.plasticPpm) / maxPpm) * (chartH - 20),
    val: pt.plasticPpm,
    label: pt.timeLabel,
  }));

  const metalPts = throughputHistory.map((pt, i) => ({
    x: i * stepX,
    y: chartH - (Math.min(maxPpm, pt.metalPpm) / maxPpm) * (chartH - 20),
    val: pt.metalPpm,
    label: pt.timeLabel,
  }));

  const buildSmoothPath = (pts: Array<{ x: number; y: number }>) => {
    if (pts.length === 0) return '';
    return pts.reduce((acc, pt, idx, arr) => {
      if (idx === 0) return `M${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      const prev = arr[idx - 1];
      const cx = ((prev.x + pt.x) / 2).toFixed(1);
      return `${acc} C${cx},${prev.y.toFixed(1)} ${cx},${pt.y.toFixed(1)} ${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    }, '');
  };

  const plasticLine = buildSmoothPath(plasticPts);
  const plasticArea = `${plasticLine} L${chartW},${chartH} L0,${chartH} Z`;
  const metalLine = buildSmoothPath(metalPts);
  const metalArea = `${metalLine} L${chartW},${chartH} L0,${chartH} Z`;

  const lastPlastic = plasticPts[plasticPts.length - 1];
  const lastMetal = metalPts[metalPts.length - 1];
  const inspectedIdx = selectedPointIdx ?? throughputHistory.length - 1;
  const inspectedPt = throughputHistory[inspectedIdx];

  const metalRatio = totalPieces > 0 ? Math.round((metalPieces / totalPieces) * 100) : 36;
  const plasticRatio = 100 - metalRatio;

  return (
    <div className="space-y-4 animate-tab-enter">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-2 border-b border-outline-variant pb-2.5">
        <div>
          <h2 className="text-sm font-display font-bold text-primary uppercase tracking-wide">
            TELEMETRIA ANALÓGICA &amp; DIGITAL EM TEMPO REAL
          </h2>
          <p className="text-[11px] font-mono text-on-surface-variant">
            Amostragem: 50 Hz • Calibração ADC 12 bits
          </p>
        </div>
        <span
          className={`px-2.5 py-1 rounded bg-surface-container-high border border-outline-variant text-[10px] font-mono flex items-center gap-1.5 font-bold ${
            estopActive ? 'text-[#ffb4ab]' : 'text-tertiary'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              estopActive ? 'bg-[#ef4444]' : 'bg-tertiary animate-pulse'
            }`}
          />
          {estopActive ? 'FLUXO PAUSADO' : 'FLUXO ATIVO'}
        </span>
      </div>

      {/* 4 Sensor Telemetry Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Capacitive S1 */}
        <div
          className={`bg-surface-container border rounded-xl p-3.5 flex flex-col justify-between shadow-sm transition-all ${
            sensors.capacitiveActive ? 'border-primary-container/60 glow-cyan' : 'border-outline-variant'
          }`}
        >
          <div className="flex justify-between items-center text-[11px] font-mono text-on-surface-variant pb-1.5 border-b border-outline-variant">
            <span>CAPACITIVO [S1]</span>
            <span className="text-tertiary">ADC 12-BITS</span>
          </div>
          <div className="py-2.5 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-mono text-primary font-bold tabular-telemetry">
              {sensors.capacitiveMv}{' '}
              <span className="text-xs font-normal text-on-surface-variant">mV</span>
            </span>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-mono border font-bold uppercase ${
                sensors.capacitiveActive
                  ? 'bg-tertiary/20 text-tertiary border-tertiary/30'
                  : 'bg-surface-container-high text-on-surface-variant border-outline-variant'
              }`}
            >
              {sensors.capacitiveActive ? 'OBJETO DETECTADO' : 'EM ESPERA'}
            </span>
          </div>
          <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
            <div
              className="bg-primary-container h-full transition-all duration-150"
              style={{ width: `${capPct}%` }}
            />
          </div>
          <span className="text-[10px] font-mono text-on-surface-variant mt-2 tabular-telemetry">
            Limite de Disparo: &gt; {sensors.capacitiveThresholdMv} mV
          </span>
        </div>

        {/* Inductive S2 */}
        <div
          className={`bg-surface-container border rounded-xl p-3.5 flex flex-col justify-between shadow-sm transition-all ${
            sensors.inductiveDetected ? 'border-secondary/60 glow-cyan' : 'border-outline-variant'
          }`}
        >
          <div className="flex justify-between items-center text-[11px] font-mono text-on-surface-variant pb-1.5 border-b border-outline-variant">
            <span>INDUTIVO [S2]</span>
            <span className="text-secondary">PINO D35</span>
          </div>
          <div className="py-2.5 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-mono text-secondary font-bold tabular-telemetry">
              {sensors.inductiveV.toFixed(2).replace('.', ',')}{' '}
              <span className="text-xs font-normal text-on-surface-variant">V</span>
            </span>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-mono border font-bold uppercase ${
                sensors.inductiveDetected
                  ? 'bg-secondary/20 text-secondary border-secondary/40 animate-pulse'
                  : 'bg-surface-container-high text-on-surface-variant border-outline-variant'
              }`}
            >
              {sensors.inductiveDetected ? 'METAL DETECTADO' : 'SEM FERROSO'}
            </span>
          </div>
          <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
            <div
              className="bg-secondary h-full transition-all duration-150"
              style={{ width: `${indPct}%` }}
            />
          </div>
          <span className="text-[10px] font-mono text-on-surface-variant mt-2">
            Classificação: Elemento Ferromagnético
          </span>
        </div>

        {/* Optical S3 */}
        <div
          className={`bg-surface-container border rounded-xl p-3.5 flex flex-col justify-between shadow-sm transition-all ${
            !sensors.opticalBeamIntact ? 'border-[#f59e0b]/60 glow-amber' : 'border-outline-variant'
          }`}
        >
          <div className="flex justify-between items-center text-[11px] font-mono text-on-surface-variant pb-1.5 border-b border-outline-variant">
            <span>ÓPTICO [S3]</span>
            <span className="text-tertiary">INTERRUPÇÃO 19</span>
          </div>
          <div className="py-2.5 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-mono text-on-background font-bold tabular-telemetry">
              {sensors.opticalBeamIntact ? 'ALTO' : 'BAIXO'}{' '}
              <span className="text-xs font-normal text-on-surface-variant">
                ({sensors.opticalBeamIntact ? '1' : '0'})
              </span>
            </span>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-mono border font-bold uppercase ${
                sensors.opticalBeamIntact
                  ? 'bg-tertiary/10 text-tertiary border-tertiary/25'
                  : 'bg-[#f59e0b]/20 text-[#fcd34d] border-[#f59e0b]/45'
              }`}
            >
              {sensors.opticalBeamIntact ? 'FEIXE LIVRE' : 'INTERROMPIDO'}
            </span>
          </div>
          <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-100 ${
                sensors.opticalBeamIntact ? 'bg-tertiary' : 'bg-[#f59e0b]'
              }`}
              style={{ width: sensors.opticalBeamIntact ? '100%' : '22%' }}
            />
          </div>
          <span className="text-[10px] font-mono text-on-surface-variant mt-2 tabular-telemetry">
            Último disparo: {sensors.opticalLastTrigger}
          </span>
        </div>

        {/* ACS712 Motor Current */}
        <div className="bg-surface-container border border-outline-variant rounded-xl p-3.5 flex flex-col justify-between shadow-sm">
          <div className="flex justify-between items-center text-[11px] font-mono text-on-surface-variant pb-1.5 border-b border-outline-variant">
            <span>CORRENTE (ACS712)</span>
            <span className="text-on-surface-variant">CARGA MOTOR CC</span>
          </div>
          <div className="py-2.5 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-mono text-on-background font-bold tabular-telemetry">
              {sensors.motorCurrentMa}{' '}
              <span className="text-xs font-normal text-on-surface-variant">mA</span>
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-surface-container-high text-on-surface border border-outline-variant tabular-telemetry">
              {sensors.motorVoltageV.toFixed(1).replace('.', ',')} V ({watts}W)
            </span>
          </div>
          <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
            <div
              className="bg-primary-container h-full transition-all duration-150"
              style={{ width: `${currentPct}%` }}
            />
          </div>
          <span className="text-[10px] font-mono text-on-surface-variant mt-2 tabular-telemetry">
            Corrente de Pico: {sensors.motorPeakMa} mA (arranque)
          </span>
        </div>
      </div>

      {/* Real-time 15-min Throughput Chart */}
      <section className="bg-surface-container border border-outline-variant rounded-xl p-3.5 shadow-sm space-y-3">
        <div className="flex flex-wrap justify-between items-center gap-2 border-b border-outline-variant pb-2.5">
          <div>
            <h3 className="text-xs font-display text-primary uppercase font-bold tracking-wide">
              HISTÓRICO DA TAXA DE SEPARAÇÃO (15 MIN)
            </h3>
            <p className="text-[10px] font-mono text-on-surface-variant">
              Vazão expressa em Peças por Minuto (PPM) • Toque nos pontos para inspecionar
            </p>
          </div>
          <div className="flex items-center gap-3 text-[10px] font-mono">
            <span className="flex items-center gap-1.5 text-primary font-medium">
              <span className="w-3 h-1.5 bg-primary-container rounded-full" /> PLÁSTICO
            </span>
            <span className="flex items-center gap-1.5 text-secondary font-medium">
              <span className="w-3 h-1.5 bg-secondary rounded-full" /> METAL
            </span>
          </div>
        </div>

        {/* Selected Point Telemetry Pill */}
        {inspectedPt && (
          <div className="bg-surface-container-low border border-outline-variant rounded-lg px-3 py-1.5 flex items-center justify-between text-[11px] font-mono tabular-telemetry">
            <span className="text-on-surface-variant">JANELA: <strong className="text-primary">{inspectedPt.timeLabel}</strong></span>
            <div className="flex items-center gap-3">
              <span className="text-primary-container font-bold">
                PLÁSTICO: {inspectedPt.plasticPpm.toFixed(1).replace('.', ',')} ppm
              </span>
              <span className="text-secondary font-bold">
                METAL: {inspectedPt.metalPpm.toFixed(1).replace('.', ',')} ppm
              </span>
            </div>
          </div>
        )}

        <div className="w-full h-44 relative flex items-end pt-2">
          <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox={`0 0 ${chartW} ${chartH}`}>
            <defs>
              <linearGradient id="gradientePlastico" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#00e5ff" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#00e5ff" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="gradienteMetal" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#7bd0ff" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#7bd0ff" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {[20, 60, 100, 140].map((y) => (
              <line
                key={y}
                stroke="#3b494c"
                strokeDasharray="3 3"
                strokeOpacity={y === 140 ? 0.55 : 0.32}
                x1="0"
                x2={chartW}
                y1={y}
                y2={y}
              />
            ))}

            <path d={plasticArea} fill="url(#gradientePlastico)" />
            <path d={plasticLine} fill="none" stroke="#00e5ff" strokeWidth="2.5" />

            <path d={metalArea} fill="url(#gradienteMetal)" />
            <path d={metalLine} fill="none" stroke="#7bd0ff" strokeDasharray="4 2" strokeWidth="2" />

            {/* Interactive touch targets */}
            {plasticPts.map((pt, idx) => (
              <g
                key={pt.label}
                className="cursor-pointer"
                onClick={() => setSelectedPointIdx(idx)}
              >
                <rect x={pt.x - 18} y={0} width={36} height={chartH} fill="transparent" />
                {selectedPointIdx === idx && (
                  <line
                    x1={pt.x}
                    y1={0}
                    x2={pt.x}
                    y2={chartH}
                    stroke="#00e5ff"
                    strokeOpacity="0.35"
                    strokeDasharray="2 2"
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={selectedPointIdx === idx ? 5 : 2.5}
                  fill="#00e5ff"
                />
                <circle
                  cx={metalPts[idx].x}
                  cy={metalPts[idx].y}
                  r={selectedPointIdx === idx ? 5 : 2.5}
                  fill="#7bd0ff"
                />
              </g>
            ))}

            {lastPlastic && <circle cx={lastPlastic.x} cy={lastPlastic.y} fill="#00e5ff" r="4.5" />}
            {lastMetal && <circle cx={lastMetal.x} cy={lastMetal.y} fill="#7bd0ff" r="4.5" />}
          </svg>
        </div>

        <div className="flex justify-between text-[10px] font-mono text-on-surface-variant pt-2 border-t border-outline-variant">
          <span>-15 MIN</span>
          <span>-10 MIN</span>
          <span>-5 MIN</span>
          <span className="text-primary font-bold">AGORA (T-0s)</span>
        </div>
      </section>

      {/* Sorting Distribution Breakdown */}
      <section className="bg-surface-container border border-outline-variant rounded-xl p-3.5 space-y-2.5">
        <div className="flex justify-between items-center text-[11px] font-mono">
          <span className="text-on-surface font-bold uppercase">PROPORÇÃO DE TRIAGEM (LOTE ATUAL)</span>
          <span className="text-on-surface-variant tabular-telemetry">{totalPieces} PEÇAS</span>
        </div>
        <div className="w-full h-3 rounded-full overflow-hidden flex bg-surface-container-lowest border border-outline-variant">
          <div
            className="bg-primary-container h-full transition-all duration-300"
            style={{ width: `${plasticRatio}%` }}
            title={`Plástico: ${plasticRatio}%`}
          />
          <div
            className="bg-secondary h-full transition-all duration-300"
            style={{ width: `${metalRatio}%` }}
            title={`Metal: ${metalRatio}%`}
          />
        </div>
        <div className="flex justify-between text-[10px] font-mono">
          <span className="text-primary-container font-bold tabular-telemetry">
            PLÁSTICO (+45°): {plasticPieces} ({plasticRatio}%)
          </span>
          <span className="text-secondary font-bold tabular-telemetry">
            METAL (-45°): {metalPieces} ({metalRatio}%)
          </span>
        </div>
      </section>
    </div>
  );
}
