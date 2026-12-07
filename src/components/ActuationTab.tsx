import { Gauge, Play, Plus, RefreshCw, RotateCw, SlidersHorizontal, Square } from 'lucide-react';
import type { MotorDirection, PieceType, RoutingMode, SaiscState } from '../types/saisc';

interface ActuationTabProps {
  state: SaiscState;
  onToggleMotor: (forceState?: boolean) => void;
  onChangePwm: (val: number, logAction?: boolean) => void;
  onSetDirection: (dir: MotorDirection) => void;
  onSetSoftRamp: (enabled: boolean) => void;
  onSetServoAngle: (angle: number, label?: string) => void;
  onRunSweep: () => void;
  onSetRoutingMode: (mode: RoutingMode) => void;
  onSetCapacitiveThreshold: (mv: number) => void;
  onToggleAutoSpawn: () => void;
  onInjectPiece: (type: PieceType) => void;
}

export function ActuationTab({
  state,
  onToggleMotor,
  onChangePwm,
  onSetDirection,
  onSetSoftRamp,
  onSetServoAngle,
  onRunSweep,
  onSetRoutingMode,
  onSetCapacitiveThreshold,
  onToggleAutoSpawn,
  onInjectPiece,
}: ActuationTabProps) {
  const {
    estopActive,
    motorRunning,
    pwmPercent,
    motorDirection,
    softRampEnabled,
    servoAngle,
    servoTargetLabel,
    routingMode,
    isSweepRunning,
    autoSpawnEnabled,
    sensors,
  } = state;

  const rpm = Math.round((pwmPercent / 100) * 240);
  // Servo pulse width mapping: -45° => 1.0 ms, 0° => 1.5 ms, +45° => 2.0 ms
  const pulseMs = (1.5 + (servoAngle / 45) * 0.5).toFixed(2).replace('.', ',');

  return (
    <div className="space-y-4 animate-tab-enter">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-2 border-b border-outline-variant pb-2.5">
        <div>
          <h2 className="text-sm font-display font-bold text-primary uppercase tracking-wide">
            CONTROLE MANUAL &amp; CALIBRAÇÃO DOS ATUADORES
          </h2>
          <p className="text-[11px] font-mono text-on-surface-variant">
            Controle direto de Ponte H PWM e Servoposicionamento
          </p>
        </div>
        <div className="flex items-center gap-1.5 bg-surface-container-high p-1 rounded-lg border border-outline-variant">
          {(['AUTO', 'MANUAL'] as RoutingMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onSetRoutingMode(mode)}
              className={`min-h-[30px] px-2.5 py-1 rounded text-[10px] font-mono font-bold transition-all cursor-pointer ${
                routingMode === mode
                  ? 'bg-primary-container text-background'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* H-Bridge DC Conveyor Motor Panel */}
      <section className="bg-surface-container border border-outline-variant rounded-xl p-4 space-y-4 shadow-sm">
        <div className="flex justify-between items-center border-b border-outline-variant pb-2">
          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-primary-container" />
            <h3 className="text-xs font-display font-bold text-on-surface uppercase">
              MOTOR DA ESTEIRA (DRIVER PONTE H)
            </h3>
          </div>
          <span className="text-[10px] font-mono text-tertiary">GPIO 18 • 20 kHz</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 bg-surface-container-low p-3 rounded-lg border border-outline-variant">
          <div>
            <span className="text-[10px] font-mono text-on-surface-variant block">STATUS DO MOTOR</span>
            <span
              className={`text-xs font-mono font-bold ${
                estopActive
                  ? 'text-[#ffb4ab]'
                  : motorRunning
                    ? 'text-tertiary'
                    : 'text-[#fcd34d]'
              }`}
            >
              {estopActive
                ? 'BLOQUEADO (E-STOP)'
                : motorRunning
                  ? 'EM OPERAÇÃO (CONTÍNUO)'
                  : 'PARADO MANUALMENTE'}
            </span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={estopActive}
              onClick={() => onToggleMotor(true)}
              className={`min-h-[40px] px-3.5 py-1.5 font-mono text-[11px] font-bold rounded flex items-center gap-1 transition-all active:scale-95 cursor-pointer disabled:opacity-40 ${
                motorRunning && !estopActive
                  ? 'bg-primary-container text-background glow-cyan'
                  : 'bg-primary text-background hover:bg-primary-container'
              }`}
            >
              <Play className="w-3.5 h-3.5" /> INICIAR
            </button>
            <button
              type="button"
              onClick={() => onToggleMotor(false)}
              className="min-h-[40px] px-3.5 py-1.5 bg-surface-container-high text-on-surface border border-outline-variant font-mono text-[11px] font-bold rounded hover:bg-surface-variant flex items-center gap-1 transition-all active:scale-95 cursor-pointer"
            >
              <Square className="w-3.5 h-3.5" /> PARAR
            </button>
          </div>
        </div>

        {/* PWM Slider */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-[11px] font-mono">
            <span className="text-on-surface-variant">LARGURA DE PULSO (PWM)</span>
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
            onChange={(e) => onChangePwm(Number(e.target.value), false)}
            onMouseUp={(e) => onChangePwm(Number((e.target as HTMLInputElement).value), true)}
            onTouchEnd={(e) => onChangePwm(Number((e.target as HTMLInputElement).value), true)}
            className="saisc-slider w-full bg-surface-variant cursor-pointer disabled:opacity-45"
            aria-label="Largura de pulso PWM do motor"
          />
          <div className="flex justify-between text-[10px] font-mono text-on-surface-variant">
            <span>0 RPM (0%)</span>
            <span>120 RPM (50%)</span>
            <span>240 RPM (100%)</span>
          </div>
        </div>

        {/* Direction & Soft Ramp */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="bg-surface-container-low p-3 rounded-lg border border-outline-variant">
            <span className="text-[10px] font-mono text-on-surface-variant block mb-1.5">
              SENTIDO DO GIRO
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {(['CW', 'CCW'] as MotorDirection[]).map((dir) => {
                const active = motorDirection === dir;
                return (
                  <button
                    key={dir}
                    type="button"
                    disabled={estopActive}
                    onClick={() => onSetDirection(dir)}
                    className={`min-h-[38px] py-1.5 text-[11px] font-mono rounded font-bold transition-all cursor-pointer disabled:opacity-45 ${
                      active
                        ? 'bg-surface-container-highest border border-primary-container text-primary'
                        : 'bg-surface-container-high text-on-surface-variant border border-outline-variant hover:text-on-surface'
                    }`}
                  >
                    {dir === 'CW' ? 'HORÁRIO' : 'ANTI-HOR.'}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-surface-container-low p-3 rounded-lg border border-outline-variant">
            <span className="text-[10px] font-mono text-on-surface-variant block mb-1.5">
              RAMPA SUAVE
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { val: true, label: 'ATIVA (300ms)' },
                { val: false, label: 'DESLIGADA' },
              ].map((opt) => {
                const active = softRampEnabled === opt.val;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => onSetSoftRamp(opt.val)}
                    className={`min-h-[38px] py-1.5 text-[11px] font-mono rounded font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-surface-container-highest border border-tertiary text-tertiary'
                        : 'bg-surface-container-high text-on-surface-variant border border-outline-variant hover:text-on-surface'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Servo Motor Diverter Ramp Panel */}
      <section className="bg-surface-container border border-outline-variant rounded-xl p-4 space-y-4 shadow-sm">
        <div className="flex justify-between items-center border-b border-outline-variant pb-2">
          <div className="flex items-center gap-2">
            <RotateCw className="w-4 h-4 text-secondary" />
            <h3 className="text-xs font-display font-bold text-on-surface uppercase">
              SERVO MOTOR DA RAMPA DESVIADORA
            </h3>
          </div>
          <span className="text-[10px] font-mono text-secondary">GPIO 21 • 50 Hz</span>
        </div>

        <div className="bg-surface-container-low p-3 rounded-lg border border-outline-variant flex justify-between items-center gap-2">
          <div>
            <span className="text-[10px] font-mono text-on-surface-variant block">
              ÂNGULO DE DEFLEXÃO ATUAL
            </span>
            <span className="text-sm font-mono font-bold text-primary tabular-telemetry">
              {servoAngle > 0 ? `+${servoAngle}°` : `${servoAngle}°`} — {servoTargetLabel}
            </span>
          </div>
          <span className="text-[11px] font-mono text-on-surface-variant tabular-telemetry">
            PULSO: {pulseMs} ms
          </span>
        </div>

        {/* Fine Servo Angle Slider */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-[10px] font-mono text-on-surface-variant">
            <span>AJUSTE FINO (-45° A +45°)</span>
            <span className="text-secondary font-bold tabular-telemetry">
              {servoAngle > 0 ? `+${servoAngle}°` : `${servoAngle}°`}
            </span>
          </div>
          <input
            type="range"
            min={-45}
            max={45}
            step={5}
            value={servoAngle}
            disabled={estopActive}
            onChange={(e) => onSetServoAngle(Number(e.target.value))}
            className="saisc-slider w-full bg-surface-variant cursor-pointer disabled:opacity-45"
            aria-label="Ajuste fino do ângulo do servomotor"
          />
        </div>

        {/* Quick Preset Buttons */}
        <div className="space-y-2">
          <span className="text-[10px] font-mono text-on-surface-variant block">
            POSICIONAMENTO RÁPIDO
          </span>
          <div className="grid grid-cols-3 gap-2">
            {[
              { angle: -45, label: 'METAL', sub: 'CALHA METAL', color: 'text-secondary' },
              { angle: 0, label: 'NEUTRO', sub: 'NEUTRO/CENTRAL', color: 'text-on-surface' },
              { angle: 45, label: 'PLÁSTICO', sub: 'CALHA PLÁSTICO', color: 'text-primary-container' },
            ].map((btn) => {
              const selected = Math.round(servoAngle) === btn.angle;
              return (
                <button
                  key={btn.angle}
                  type="button"
                  disabled={estopActive}
                  onClick={() => onSetServoAngle(btn.angle, btn.label)}
                  className={`min-h-[54px] p-2 rounded-lg border text-center transition-all active:scale-95 cursor-pointer disabled:opacity-45 ${
                    selected
                      ? 'bg-primary-container text-background border-primary glow-cyan'
                      : 'bg-surface-container-high hover:bg-surface-variant border-outline-variant'
                  }`}
                >
                  <span
                    className={`block font-mono font-bold text-sm ${
                      selected ? 'text-background' : btn.color
                    }`}
                  >
                    {btn.angle > 0 ? `+${btn.angle}°` : `${btn.angle}°`}
                  </span>
                  <span
                    className={`text-[9px] font-mono uppercase ${
                      selected ? 'text-background/85 font-bold' : 'text-on-surface-variant'
                    }`}
                  >
                    {btn.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Diagnostic Sweep Test */}
        <div className="pt-2 border-t border-outline-variant space-y-2">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <span className="text-[10px] font-mono text-on-surface-variant">
              ROTINA DE DIAGNÓSTICO
            </span>
            <button
              type="button"
              disabled={estopActive || isSweepRunning}
              onClick={onRunSweep}
              className="min-h-[38px] px-3 py-1.5 bg-surface-container-highest hover:bg-surface-variant border border-outline-variant hover:border-primary-container text-primary text-[11px] font-mono rounded font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-45 active:scale-95 transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSweepRunning ? 'animate-spin' : ''}`} />
              {isSweepRunning ? 'VARREDURA EM CURSO...' : 'EXECUTAR CICLO DE TESTE'}
            </button>
          </div>
          <p className="text-[11px] text-on-surface-variant leading-relaxed">
            O ciclo de teste varre de -45° a +45° para validar ausência de travamentos mecânicos na calha articulada.
          </p>
        </div>
      </section>

      {/* Sensor Calibration & Simulator Feeder */}
      <section className="bg-surface-container border border-outline-variant rounded-xl p-4 space-y-3 shadow-sm">
        <div className="flex justify-between items-center border-b border-outline-variant pb-2">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-tertiary" />
            <h3 className="text-xs font-display font-bold text-on-surface uppercase">
              CALIBRAÇÃO DO SENSOR S1 &amp; ALIMENTADOR
            </h3>
          </div>
          <span className="text-[10px] font-mono text-tertiary tabular-telemetry">
            LIMITE: {sensors.capacitiveThresholdMv} mV
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-[10px] font-mono text-on-surface-variant">
            <span>LIMITE DE DISPARO CAPACITIVO (S1)</span>
            <span className="text-primary font-bold tabular-telemetry">
              {sensors.capacitiveThresholdMv} mV
            </span>
          </div>
          <input
            type="range"
            min={250}
            max={800}
            step={10}
            value={sensors.capacitiveThresholdMv}
            onChange={(e) => onSetCapacitiveThreshold(Number(e.target.value))}
            className="saisc-slider w-full bg-surface-variant cursor-pointer"
            aria-label="Calibração do limite de disparo do sensor capacitivo S1"
          />
        </div>

        {state.connectionMode === 'simulator' && (
          <div className="pt-2 border-t border-outline-variant flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={onToggleAutoSpawn}
              className={`min-h-[38px] px-3 py-1.5 rounded border text-[10px] font-mono font-bold cursor-pointer transition-all ${
                autoSpawnEnabled
                  ? 'bg-tertiary/15 border-tertiary/40 text-tertiary'
                  : 'bg-surface-container-high border-outline-variant text-on-surface-variant'
              }`}
            >
              ALIMENTAÇÃO AUTO: {autoSpawnEnabled ? 'ATIVA' : 'PAUSADA'}
            </button>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={estopActive}
                onClick={() => onInjectPiece('METAL')}
                className="min-h-[38px] px-3 py-1.5 rounded bg-secondary/15 border border-secondary/40 text-secondary text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer disabled:opacity-40"
              >
                <Plus className="w-3.5 h-3.5" /> METAL
              </button>
              <button
                type="button"
                disabled={estopActive}
                onClick={() => onInjectPiece('PLASTIC')}
                className="min-h-[38px] px-3 py-1.5 rounded bg-primary-container/15 border border-primary-container/40 text-primary text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer disabled:opacity-40"
              >
                <Plus className="w-3.5 h-3.5" /> PLÁSTICO
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
