import { Box, Plus, ZoomIn } from 'lucide-react';
import type { PieceType, SaiscState } from '../types/saisc';

interface DigitalTwinCadProps {
  state: SaiscState;
  onZoomCad: () => void;
  onInjectPiece: (type: PieceType) => void;
  compact?: boolean;
}

export function DigitalTwinCad({
  state,
  onZoomCad,
  onInjectPiece,
  compact = false,
}: DigitalTwinCadProps) {
  const { pieces, sensors, servoAngle, motorRunning, estopActive, pwmPercent, motorDirection } = state;

  const isBeltMoving = motorRunning && !estopActive && pwmPercent > 0;
  const cleatDurationSec = isBeltMoving ? Math.max(0.35, 2.2 - (pwmPercent / 100) * 1.7) : 0;

  return (
    <section className="bg-surface-container border border-outline-variant rounded-xl overflow-hidden shadow-md">
      {/* Header */}
      <div className="px-3.5 py-2.5 border-b border-outline-variant flex flex-wrap justify-between items-center gap-2 bg-surface-container-high">
        <div className="flex items-center gap-2">
          <Box className="w-4 h-4 text-primary-container shrink-0" />
          <h2 className="text-xs font-display text-primary uppercase font-bold tracking-wide">
            ESTRUTURA FÍSICA &amp; GÊMEO DIGITAL CAD
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-on-surface-variant uppercase hidden sm:inline">
            PERFIL ALUMÍNIO 20x20
          </span>
          <button
            type="button"
            onClick={onZoomCad}
            className="min-h-[32px] px-2.5 py-1 bg-surface-container border border-outline-variant hover:border-primary-container text-[10px] font-mono text-on-surface rounded flex items-center gap-1 transition-colors cursor-pointer active:scale-95"
          >
            <ZoomIn className="w-3.5 h-3.5 text-primary-container" />
            <span>AMPLIAR CAD</span>
          </button>
        </div>
      </div>

      <div className="p-3.5 space-y-3.5 bg-surface-container-lowest">
        {/* Interactive Live Conveyor SVG (Dark Industrial Blueprint) */}
        <div className="relative border border-outline-variant rounded-lg bg-[#0b1019] p-2.5 overflow-hidden">
          <div className="flex items-center justify-between mb-1.5">
            <span className="bg-surface-container-highest/90 px-2 py-0.5 rounded border border-outline-variant text-[10px] font-mono text-primary flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  estopActive ? 'bg-[#ef4444]' : isBeltMoving ? 'bg-tertiary animate-pulse' : 'bg-[#f59e0b]'
                }`}
              />
              CONJUNTO MECÂNICO V2.1 • {isBeltMoving ? `${pwmPercent}% ${motorDirection}` : estopActive ? 'BLOQUEADO' : 'PARADO'}
            </span>
            <span className="text-[10px] font-mono text-secondary">
              RAMPA: {servoAngle > 0 ? `+${servoAngle}°` : `${servoAngle}°`}
            </span>
          </div>

          <svg
            viewBox="0 0 420 185"
            className="w-full h-auto select-none"
            role="img"
            aria-label="Diagrama animado da esteira separadora SAISC com sensores S1, S2, S3 e rampa com servomotor"
          >
            <defs>
              <linearGradient id="aluRail" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#64748b" />
                <stop offset="50%" stopColor="#334155" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
              <linearGradient id="beltGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1e2430" />
                <stop offset="100%" stopColor="#0e121a" />
              </linearGradient>
            </defs>

            {/* 20x20 Extruded Aluminum Base Frame */}
            <rect x="18" y="148" width="384" height="10" rx="2" fill="url(#aluRail)" stroke="#475569" strokeWidth="1" />
            <rect x="44" y="108" width="8" height="40" fill="url(#aluRail)" />
            <rect x="158" y="42" width="8" height="106" fill="url(#aluRail)" />
            <rect x="266" y="108" width="8" height="40" fill="url(#aluRail)" />
            <rect x="310" y="116" width="8" height="32" fill="url(#aluRail)" />

            {/* Overhead Separation Module Bracket */}
            <rect x="150" y="28" width="60" height="12" rx="2" fill="#1d4ed8" fillOpacity="0.65" stroke="#60a5fa" strokeWidth="1" />
            <text x="180" y="22" textAnchor="middle" fill="#94a3b8" fontSize="7" fontFamily="JetBrains Mono">
              MÓDULO SUPERIOR
            </text>

            {/* Conveyor Belt Chassis */}
            <rect x="30" y="84" width="256" height="30" rx="15" fill="url(#beltGrad)" stroke="#3b494c" strokeWidth="1.5" />

            {/* Animated Belt Cleats */}
            <g stroke="#38bdf8" strokeOpacity="0.35" strokeWidth="1.5">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((idx) => {
                const x = 44 + idx * 24;
                return (
                  <line key={idx} x1={x} y1="86" x2={x} y2="95">
                    {isBeltMoving && (
                      <animateTransform
                        attributeName="transform"
                        type="translate"
                        from={motorDirection === 'CW' ? '0 0' : '24 0'}
                        to={motorDirection === 'CW' ? '24 0' : '0 0'}
                        dur={`${cleatDurationSec}s`}
                        repeatCount="indefinite"
                      />
                    )}
                  </line>
                );
              })}
            </g>

            {/* Rollers */}
            <circle cx="45" cy="99" r="11" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
            <circle cx="271" cy="99" r="11" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />

            {/* DC Gearmotor M1 (Yellow housing from CAD) */}
            <rect x="22" y="90" width="26" height="18" rx="3" fill="#eab308" stroke="#fef08a" strokeWidth="1" />
            <circle cx="35" cy="99" r="4" fill="#0f131c" />
            <text x="35" y="126" textAnchor="middle" fill="#eab308" fontSize="7.5" fontFamily="JetBrains Mono" fontWeight="bold">
              M1 PWM
            </text>

            {/* S1 Capacitive Sensor (GPIO 34) */}
            <g>
              <rect
                x="96"
                y="54"
                width="14"
                height="24"
                rx="2"
                fill={sensors.capacitiveActive ? '#00e5ff' : '#1e293b'}
                fillOpacity={sensors.capacitiveActive ? 0.3 : 1}
                stroke={sensors.capacitiveActive ? '#00e5ff' : '#64748b'}
                strokeWidth="1.5"
              />
              <line
                x1="103"
                y1="78"
                x2="103"
                y2="92"
                stroke="#00e5ff"
                strokeWidth={sensors.capacitiveActive ? '2.5' : '1'}
                strokeDasharray="2 2"
                strokeOpacity={sensors.capacitiveActive ? 1 : 0.45}
              />
              <text x="103" y="48" textAnchor="middle" fill="#c3f5ff" fontSize="8" fontFamily="JetBrains Mono" fontWeight="bold">
                S1 CAP
              </text>
            </g>

            {/* S2 Inductive Sensor (GPIO 35) */}
            <g>
              <rect
                x="155"
                y="54"
                width="14"
                height="24"
                rx="2"
                fill={sensors.inductiveDetected ? '#7bd0ff' : '#1e293b'}
                fillOpacity={sensors.inductiveDetected ? 0.35 : 1}
                stroke={sensors.inductiveDetected ? '#7bd0ff' : '#64748b'}
                strokeWidth="1.5"
              />
              <line
                x1="162"
                y1="78"
                x2="162"
                y2="92"
                stroke="#7bd0ff"
                strokeWidth={sensors.inductiveDetected ? '2.5' : '1'}
                strokeDasharray="2 2"
                strokeOpacity={sensors.inductiveDetected ? 1 : 0.45}
              />
              <text x="162" y="48" textAnchor="middle" fill="#7bd0ff" fontSize="8" fontFamily="JetBrains Mono" fontWeight="bold">
                S2 IND
              </text>
            </g>

            {/* S3 Optical Barrier Sensor (GPIO 19) */}
            <g>
              <rect
                x="246"
                y="58"
                width="12"
                height="20"
                rx="2"
                fill={!sensors.opticalBeamIntact ? '#f59e0b' : '#1e293b'}
                fillOpacity={!sensors.opticalBeamIntact ? 0.35 : 1}
                stroke={!sensors.opticalBeamIntact ? '#f59e0b' : '#5be9ad'}
                strokeWidth="1.5"
              />
              <line
                x1="252"
                y1="78"
                x2="252"
                y2="96"
                stroke={!sensors.opticalBeamIntact ? '#ef4444' : '#5be9ad'}
                strokeWidth={!sensors.opticalBeamIntact ? '2.5' : '1.5'}
                strokeDasharray={!sensors.opticalBeamIntact ? 'none' : '3 2'}
              />
              <text x="252" y="51" textAnchor="middle" fill="#a8ffd2" fontSize="8" fontFamily="JetBrains Mono" fontWeight="bold">
                S3 ÓPT
              </text>
            </g>

            {/* Animated Pieces on Conveyor + Ramp */}
            {pieces.map((piece) => {
              const clampedBelt = Math.min(100, Math.max(0, piece.progress));
              let cx = 42 + (clampedBelt / 100) * 232;
              let cy = 77;
              if (piece.progress > 100) {
                const extra = piece.progress - 100; // 0..26
                const route = piece.routedAngle ?? servoAngle;
                cx = 285 + extra * 2.6;
                cy = 82 + extra * (route < 0 ? -1.1 : route > 0 ? 1.15 : 0.1);
              }
              const isMetal = piece.type === 'METAL';
              return (
                <g key={piece.id} transform={`translate(${cx}, ${cy})`}>
                  {isMetal ? (
                    <>
                      <rect
                        x="-9"
                        y="-9"
                        width="18"
                        height="14"
                        rx="2"
                        fill="#7bd0ff"
                        stroke="#c4e7ff"
                        strokeWidth="1.5"
                      />
                      <text x="0" y="1" textAnchor="middle" fill="#001e2c" fontSize="7" fontFamily="JetBrains Mono" fontWeight="bold">
                        FE
                      </text>
                    </>
                  ) : (
                    <>
                      <rect
                        x="-9"
                        y="-9"
                        width="18"
                        height="14"
                        rx="4"
                        fill="#00e5ff"
                        stroke="#c3f5ff"
                        strokeWidth="1.5"
                      />
                      <text x="0" y="1" textAnchor="middle" fill="#001f24" fontSize="7" fontFamily="JetBrains Mono" fontWeight="bold">
                        PL
                      </text>
                    </>
                  )}
                </g>
              );
            })}

            {/* Servo Motor & Diverter Ramp (Right Exit) */}
            <g transform="translate(292, 95)">
              {/* Diverter Paddle rotated by servoAngle */}
              <g
                transform={`rotate(${servoAngle * 0.55})`}
                style={{ transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)' }}
              >
                <rect
                  x="0"
                  y="-6"
                  width="64"
                  height="12"
                  rx="2"
                  fill="#31353e"
                  stroke={servoAngle < 0 ? '#7bd0ff' : servoAngle > 0 ? '#00e5ff' : '#849396'}
                  strokeWidth="1.5"
                />
                <line x1="8" y1="0" x2="56" y2="0" stroke="#94a3b8" strokeDasharray="3 2" strokeWidth="1" />
              </g>
              {/* Servo Hub */}
              <circle cx="0" cy="0" r="8" fill="#00a6e0" stroke="#c3f5ff" strokeWidth="1.5" />
              <text x="-2" y="25" textAnchor="middle" fill="#7bd0ff" fontSize="7" fontFamily="JetBrains Mono" fontWeight="bold">
                SERVO
              </text>
            </g>

            {/* Sorting Chutes / Bins */}
            <g>
              <rect
                x="358"
                y="42"
                width="50"
                height="32"
                rx="4"
                fill={servoAngle <= -20 ? 'rgba(123, 208, 255, 0.18)' : '#141923'}
                stroke={servoAngle <= -20 ? '#7bd0ff' : '#3b494c'}
                strokeWidth="1.2"
              />
              <text x="383" y="56" textAnchor="middle" fill="#7bd0ff" fontSize="7.5" fontFamily="JetBrains Mono" fontWeight="bold">
                -45°
              </text>
              <text x="383" y="67" textAnchor="middle" fill="#bac9cc" fontSize="7" fontFamily="JetBrains Mono">
                METAL
              </text>

              <rect
                x="358"
                y="112"
                width="50"
                height="32"
                rx="4"
                fill={servoAngle >= 20 ? 'rgba(0, 229, 255, 0.18)' : '#141923'}
                stroke={servoAngle >= 20 ? '#00e5ff' : '#3b494c'}
                strokeWidth="1.2"
              />
              <text x="383" y="126" textAnchor="middle" fill="#00e5ff" fontSize="7.5" fontFamily="JetBrains Mono" fontWeight="bold">
                +45°
              </text>
              <text x="383" y="137" textAnchor="middle" fill="#bac9cc" fontSize="7" fontFamily="JetBrains Mono">
                PLÁSTICO
              </text>
            </g>
          </svg>

          {/* Quick Feed Simulation Triggers */}
          {state.connectionMode === 'simulator' && (
            <div className="mt-2 pt-2 border-t border-outline-variant/60 flex items-center justify-between gap-2">
              <span className="text-[10px] font-mono text-on-surface-variant">
                TESTE DE TRIAGEM:
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={estopActive}
                  onClick={() => onInjectPiece('METAL')}
                  className="min-h-[32px] px-2.5 py-1 rounded bg-secondary/15 hover:bg-secondary/25 disabled:opacity-40 border border-secondary/40 text-secondary text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
                >
                  <Plus className="w-3 h-3" /> METAL
                </button>
                <button
                  type="button"
                  disabled={estopActive}
                  onClick={() => onInjectPiece('PLASTIC')}
                  className="min-h-[32px] px-2.5 py-1 rounded bg-primary-container/15 hover:bg-primary-container/25 disabled:opacity-40 border border-primary-container/40 text-primary text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
                >
                  <Plus className="w-3 h-3" /> PLÁSTICO
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ESP32 GPIO Pinout Mapping */}
        {!compact && (
          <div className="space-y-2">
            <div className="text-[10px] font-mono text-on-surface-variant uppercase tracking-wider pb-1 border-b border-outline-variant font-bold">
              CORRESPONDÊNCIA DE PINOS NO ESP32 (GPIO)
            </div>

            <div
              className={`p-2.5 rounded-lg bg-surface-container border flex items-center justify-between gap-2 transition-colors ${
                sensors.capacitiveActive ? 'border-primary-container/60 glow-cyan' : 'border-outline-variant'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-7 h-7 shrink-0 rounded bg-primary/10 text-primary text-xs font-mono flex items-center justify-center font-bold">
                  S1
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-on-surface leading-snug truncate">
                    Sensor Capacitivo (Presença/Opacidade)
                  </p>
                  <p className="text-[10px] font-mono text-on-surface-variant truncate">
                    GPIO 34 (ADC1_CH6) • Entrada da Peça
                  </p>
                </div>
              </div>
              <span className="shrink-0 bg-primary/15 text-primary text-[10px] font-mono px-2 py-0.5 rounded border border-primary/30 font-bold tabular-telemetry">
                {sensors.capacitiveActive ? `LENDO (${sensors.capacitiveMv}mV)` : `${sensors.capacitiveMv}mV`}
              </span>
            </div>

            <div
              className={`p-2.5 rounded-lg bg-surface-container border flex items-center justify-between gap-2 transition-colors ${
                sensors.inductiveDetected ? 'border-secondary/60 glow-cyan' : 'border-outline-variant'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-7 h-7 shrink-0 rounded bg-secondary/10 text-secondary text-xs font-mono flex items-center justify-center font-bold">
                  S2
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-on-surface leading-snug truncate">
                    Sensor Indutivo (Detecção de Metal)
                  </p>
                  <p className="text-[10px] font-mono text-on-surface-variant truncate">
                    GPIO 35 (ADC1_CH7) • Análise Ferrosa
                  </p>
                </div>
              </div>
              <span
                className={`shrink-0 text-[10px] font-mono px-2 py-0.5 rounded border font-bold ${
                  sensors.inductiveDetected
                    ? 'bg-secondary/25 text-secondary border-secondary/50 animate-pulse'
                    : 'bg-surface-container-highest text-on-surface-variant border-outline-variant'
                }`}
              >
                {sensors.inductiveDetected ? 'DETECTADO' : 'AGUARDANDO'}
              </span>
            </div>

            <div
              className={`p-2.5 rounded-lg bg-surface-container border flex items-center justify-between gap-2 transition-colors ${
                !sensors.opticalBeamIntact ? 'border-[#f59e0b]/60 glow-amber' : 'border-outline-variant'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-7 h-7 shrink-0 rounded bg-tertiary/10 text-tertiary text-xs font-mono flex items-center justify-center font-bold">
                  S3
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-on-surface leading-snug truncate">
                    Sensor Óptico (Contador na Rampa)
                  </p>
                  <p className="text-[10px] font-mono text-on-surface-variant truncate">
                    GPIO 19 (Interrupção) • Descarte
                  </p>
                </div>
              </div>
              <span
                className={`shrink-0 text-[10px] font-mono px-2 py-0.5 rounded border font-bold ${
                  sensors.opticalBeamIntact
                    ? 'bg-tertiary/10 text-tertiary border-tertiary/30'
                    : 'bg-[#f59e0b]/20 text-[#fcd34d] border-[#f59e0b]/50'
                }`}
              >
                {sensors.opticalBeamIntact ? 'FEIXE LIVRE' : 'INTERROMPIDO'}
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-surface-container border border-outline-variant flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-7 h-7 shrink-0 rounded bg-on-surface-variant/15 text-on-surface text-xs font-mono flex items-center justify-center font-bold">
                  M1
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-on-surface leading-snug truncate">
                    Motor CC da Esteira &amp; Micro Servo
                  </p>
                  <p className="text-[10px] font-mono text-on-surface-variant truncate">
                    GPIO 18 (PWM) / GPIO 21 (LEDC Servo)
                  </p>
                </div>
              </div>
              <span className="shrink-0 bg-surface-container-highest text-on-surface text-[10px] font-mono px-2 py-0.5 rounded border border-outline-variant tabular-telemetry">
                {estopActive
                  ? 'DESLIGADO'
                  : `ATIVO (${servoAngle > 0 ? `+${servoAngle}°` : `${servoAngle}°`})`}
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
