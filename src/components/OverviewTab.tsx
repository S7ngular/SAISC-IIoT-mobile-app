import {
  Archive,
  Box,
  Pause,
  Play,
  Power,
  Recycle,
  ShieldAlert,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import type { PieceType, SaiscState } from '../types/saisc';
import { DigitalTwinCad } from './DigitalTwinCad';

interface OverviewTabProps {
  state: SaiscState;
  onToggleEstop: () => void;
  onToggleMotor: () => void;
  onChangePwm: (val: number) => void;
  onSetServoAngle: (angle: number, label: string) => void;
  onZoomCad: () => void;
  onInjectPiece: (type: PieceType) => void;
}

export function OverviewTab({
  state,
  onToggleEstop,
  onToggleMotor,
  onChangePwm,
  onSetServoAngle,
  onZoomCad,
  onInjectPiece,
}: OverviewTabProps) {
  const {
    estopActive,
    motorRunning,
    pwmPercent,
    servoAngle,
    servoTargetLabel,
    manualOverrideCountdown,
    totalPieces,
    metalPieces,
    plasticPieces,
    efficiencyPercent,
    currentRatePpm,
  } = state;

  const rpm = Math.round((pwmPercent / 100) * 240);
  const metalPct = totalPieces > 0 ? ((metalPieces / totalPieces) * 100).toFixed(2).replace('.', ',') : '0,00';
  const plasticPct = totalPieces > 0 ? ((plasticPieces / totalPieces) * 100).toFixed(2).replace('.', ',') : '0,00';

  return (
    <div className="space-y-4 animate-tab-enter">
      {/* Safety Interlock / E-STOP Module */}
      <section
        className={`bg-surface-container-lowest border-2 rounded-xl p-3.5 flex flex-col gap-3 shadow-lg transition-all ${
          estopActive ? 'border-[#ef4444] glow-crimson hazard-stripes' : 'border-[#ef4444]/45'
        }`}
      >
        <div className="flex items-center justify-between border-b border-outline-variant pb-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#ef4444]" />
            <span className="text-[11px] font-mono text-[#ffb4ab] tracking-wider font-bold uppercase">
              INTERTRAVAMENTO DE SEGURANÇA
            </span>
          </div>
          <span
            className={`text-[10px] font-mono font-bold ${
              estopActive ? 'text-[#ffb4ab]' : 'text-tertiary'
            }`}
          >
            {estopActive ? 'RELÉ #K1 ABERTO' : 'RELÉ #K1 PRONTO'}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleEstop}
          className={`w-full min-h-[64px] py-3.5 px-4 border-2 rounded-lg flex items-center justify-center gap-3 transition-all duration-150 active:scale-[0.98] cursor-pointer group ${
            estopActive
              ? 'bg-[#dc2626] hover:bg-[#ef4444] border-white/80 glow-crimson animate-pulse'
              : 'bg-[#93000a] hover:bg-[#b91c1c] border-[#ef4444] glow-crimson'
          }`}
        >
          <Power className="w-7 h-7 text-white shrink-0 group-hover:scale-110 transition-transform" strokeWidth={2.5} />
          <div className="text-left">
            <span className="block text-sm sm:text-base font-display font-bold text-white uppercase tracking-wider leading-tight">
              {estopActive ? 'REARMAR SISTEMA (E-STOP ATIVO)' : 'PARADA DE EMERGÊNCIA'}
            </span>
            <span className="text-[10px] font-mono text-white/90 uppercase block mt-0.5">
              {estopActive
                ? 'TOQUE PARA RESTABELECER MOTOR CC E BARRAMENTO SERVO'
                : 'DESCONECTAR MOTOR CC E BARRAMENTO SERVO'}
            </span>
          </div>
        </button>

        <div className="flex flex-wrap justify-between items-center gap-1.5 text-[10px] font-mono text-on-surface-variant pt-1.5 border-t border-outline-variant">
          <span>
            DISPARO POR HARDWARE:{' '}
            <strong className={estopActive ? 'text-[#ffb4ab]' : 'text-tertiary'}>
              {estopActive ? 'TRAVADO' : 'NORMAL'}
            </strong>
          </span>
          <span className="text-[#ffb4ab] font-bold tracking-wider">
            {estopActive ? 'BLOQUEIO ATIVO' : 'PRESSIONE P/ PARAR'}
          </span>
        </div>
      </section>

      {/* Quick Conveyor & Servo Ramp Actuation */}
      <section className="bg-surface-container border border-outline-variant rounded-xl p-3.5 space-y-3 shadow-md">
        <div className="flex items-center justify-between border-b border-outline-variant pb-2">
          <span className="text-[11px] font-mono text-primary font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-primary-container" />
            ACIONAMENTO RÁPIDO DA ESTEIRA &amp; RAMPA
          </span>
          <span className="text-[10px] font-mono text-tertiary bg-surface-container-high px-2 py-0.5 border border-outline-variant rounded">
            PWM 20 kHz
          </span>
        </div>

        {/* Motor CC Control */}
        <div className="bg-surface-container-low p-3 rounded-lg border border-outline-variant space-y-2.5">
          <div className="flex justify-between items-center gap-2">
            <span className="text-xs font-mono font-bold text-on-surface">MOTOR CC (ESTEIRA)</span>
            <button
              type="button"
              onClick={onToggleMotor}
              disabled={estopActive}
              className={`min-h-[36px] px-3 py-1.5 font-mono text-[11px] font-bold rounded flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer disabled:opacity-45 ${
                motorRunning && !estopActive
                  ? 'bg-primary-container text-background shadow-sm glow-cyan'
                  : 'bg-surface-variant text-on-surface border border-outline-variant'
              }`}
            >
              {motorRunning && !estopActive ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>EM OPERAÇÃO</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>{estopActive ? 'BLOQUEADO' : 'PARADO'}</span>
                </>
              )}
            </button>
          </div>

          <div>
            <div className="flex justify-between text-[11px] font-mono text-on-surface-variant mb-1.5">
              <span>VELOCIDADE / ROTAÇÃO</span>
              <span className="text-primary font-bold tabular-telemetry">
                {pwmPercent}% ({estopActive || !motorRunning ? 0 : rpm} RPM)
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={pwmPercent}
              disabled={estopActive}
              onChange={(e) => onChangePwm(Number(e.target.value))}
              className="saisc-slider w-full bg-surface-variant cursor-pointer disabled:opacity-45"
              aria-label="Controle de velocidade PWM da esteira"
            />
          </div>
        </div>

        {/* Servo Diverter Ramp */}
        <div className="bg-surface-container-low p-3 rounded-lg border border-outline-variant space-y-2.5">
          <div className="flex justify-between items-center gap-2">
            <span className="text-xs font-mono font-bold text-on-surface">RAMPA DE DIREÇÃO</span>
            <span className="text-xs font-mono text-secondary font-bold tabular-telemetry">
              {servoAngle > 0 ? `+${servoAngle}°` : `${servoAngle}°`} ({servoTargetLabel})
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { angle: -45, label: 'METAL', sub: 'METAL', color: 'text-secondary' },
              { angle: 0, label: 'NEUTRO', sub: 'CENTRO', color: 'text-on-surface' },
              { angle: 45, label: 'PLÁSTICO', sub: 'PLÁSTICO', color: 'text-primary-container' },
            ].map((btn) => {
              const isSelected = Math.round(servoAngle) === btn.angle;
              return (
                <button
                  key={btn.angle}
                  type="button"
                  disabled={estopActive}
                  onClick={() => onSetServoAngle(btn.angle, btn.label)}
                  className={`min-h-[50px] px-2 py-2 rounded border font-mono text-center transition-all active:scale-95 cursor-pointer disabled:opacity-45 ${
                    isSelected
                      ? 'bg-primary-container text-background border-primary font-bold glow-cyan'
                      : 'bg-surface-container-high hover:bg-surface-variant border-outline-variant text-on-surface'
                  }`}
                >
                  <span className={`block text-xs font-bold ${isSelected ? 'text-background' : btn.color}`}>
                    {btn.angle > 0 ? `+${btn.angle}°` : `${btn.angle}°`}
                  </span>
                  <span
                    className={`text-[9px] uppercase tracking-wider ${
                      isSelected ? 'text-background/85' : 'text-on-surface-variant'
                    }`}
                  >
                    {btn.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap justify-between items-center gap-2 text-[10px] font-mono text-on-surface-variant border-t border-outline-variant pt-2">
          <span>
            CLASSIFICAÇÃO: <strong className="text-primary">PAR CAPACITIVO / INDUTIVO</strong>
          </span>
          <span className={manualOverrideCountdown > 0 ? 'text-[#fcd34d] font-bold' : 'text-tertiary'}>
            {manualOverrideCountdown > 0
              ? `MANUAL: ${manualOverrideCountdown}s P/ AUTO`
              : 'TEMPO LIMITE MANUAL: 10s'}
          </span>
        </div>
      </section>

      {/* Main Sorting KPIs */}
      <section className="grid grid-cols-1 gap-3">
        {/* Total Pieces */}
        <div className="bg-surface-container border border-outline-variant rounded-xl p-3.5 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-mono text-on-surface-variant uppercase tracking-wider">
                TOTAL DE PEÇAS CLASSIFICADAS
              </p>
              <p className="text-3xl font-mono text-on-background mt-1 font-bold tabular-telemetry">
                {totalPieces.toLocaleString('pt-BR')}{' '}
                <span className="text-xs font-sans font-normal text-on-surface-variant">unid.</span>
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-surface-container-highest text-primary">
              <Archive className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2.5 pt-2 border-t border-outline-variant flex justify-between items-center text-[11px] font-mono">
            <span className="text-tertiary flex items-center gap-1 font-semibold tabular-telemetry">
              <TrendingUp className="w-3.5 h-3.5" /> +{currentRatePpm.toFixed(1).replace('.', ',')} pçs/min
            </span>
            <span className="text-on-surface-variant tabular-telemetry">
              EFICIÊNCIA: {efficiencyPercent.toFixed(1).replace('.', ',')}%
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Metallic Parts */}
          <div className="bg-surface-container border border-outline-variant rounded-xl p-3.5 shadow-sm">
            <div className="flex justify-between items-start gap-1">
              <div className="min-w-0">
                <p className="text-[10px] font-mono text-secondary uppercase tracking-wider truncate">
                  METÁLICAS (S2)
                </p>
                <p className="text-2xl font-mono text-secondary-fixed mt-1 font-bold tabular-telemetry">
                  {metalPieces.toLocaleString('pt-BR')}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-surface-container-highest text-secondary shrink-0">
                <Box className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 pt-2 border-t border-outline-variant flex flex-col gap-0.5 text-[10px] font-mono">
              <span className="text-secondary font-bold tabular-telemetry">{metalPct}% DO TOTAL</span>
              <span className="text-on-surface-variant">CALHA: ESQ (-45°)</span>
            </div>
          </div>

          {/* Plastic Parts */}
          <div className="bg-surface-container border border-primary/40 rounded-xl p-3.5 shadow-sm glow-cyan">
            <div className="flex justify-between items-start gap-1">
              <div className="min-w-0">
                <p className="text-[10px] font-mono text-primary uppercase tracking-wider truncate">
                  PLÁSTICAS (S1)
                </p>
                <p className="text-2xl font-mono text-primary-container mt-1 font-bold tabular-telemetry">
                  {plasticPieces.toLocaleString('pt-BR')}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-primary-container/20 text-primary shrink-0">
                <Recycle className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 pt-2 border-t border-outline-variant flex flex-col gap-0.5 text-[10px] font-mono">
              <span className="text-primary font-bold tabular-telemetry">{plasticPct}% DO TOTAL</span>
              <span className="text-on-surface-variant">CALHA: DIR (+45°)</span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Digital Twin CAD & GPIO Pin Mapping */}
      <DigitalTwinCad state={state} onZoomCad={onZoomCad} onInjectPiece={onInjectPiece} />
    </div>
  );
}
