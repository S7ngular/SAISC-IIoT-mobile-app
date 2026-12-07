import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ConnectionMode,
  MotorDirection,
  PieceType,
  RoutingMode,
  SaiscState,
  SerialLogEntry,
  ServoAngle,
  ThroughputPoint,
} from '../types/saisc';
import { triggerAlertHaptic, triggerImpact } from '../utils/haptics';

function formatTimestamp(date = new Date()): string {
  const base = date.toTimeString().split(' ')[0];
  const ms = String(date.getMilliseconds()).padStart(3, '0');
  return `[${base}.${ms}]`;
}

function formatShortTime(date = new Date()): string {
  return date.toTimeString().split(' ')[0];
}

const INITIAL_THROUGHPUT: ThroughputPoint[] = [
  { timeLabel: '-15m', plasticPpm: 8.4, metalPpm: 4.1 },
  { timeLabel: '-13m', plasticPpm: 9.8, metalPpm: 3.8 },
  { timeLabel: '-11m', plasticPpm: 7.9, metalPpm: 5.2 },
  { timeLabel: '-9m', plasticPpm: 11.2, metalPpm: 4.6 },
  { timeLabel: '-7m', plasticPpm: 10.4, metalPpm: 4.9 },
  { timeLabel: '-5m', plasticPpm: 9.1, metalPpm: 5.8 },
  { timeLabel: '-3m', plasticPpm: 10.8, metalPpm: 5.1 },
  { timeLabel: '-1m', plasticPpm: 9.6, metalPpm: 5.3 },
  { timeLabel: 'AGORA', plasticPpm: 9.4, metalPpm: 4.8 },
];

const INITIAL_LOGS: SerialLogEntry[] = [
  {
    id: 'init-1',
    timestamp: '[14:32:08.120]',
    tag: '<EVT_TRIAGEM>',
    message: 'Item #1428: Metal Detectado (Indutivo S2 = 3,28V) -> Rampa acionada para -45° [Calha: METAL]',
    badge: 'CLASSIFICADO',
    severity: 'secondary',
  },
  {
    id: 'init-2',
    timestamp: '[14:32:04.890]',
    tag: '<EVT_TRIAGEM>',
    message: 'Item #1427: Plástico Detectado (Capacitivo S1 = 882mV, S2 = 0,04V) -> Rampa acionada +45° [Calha: PLÁSTICO]',
    badge: 'CLASSIFICADO',
    severity: 'cyan',
  },
  {
    id: 'init-3',
    timestamp: '[14:31:59.340]',
    tag: '<OPT_CONTAGEM>',
    message: 'Barreira óptica S3 interrompida e restabelecida. Contagem total incrementada para 1426.',
    badge: 'CONTABILIZADO',
    severity: 'emerald',
  },
  {
    id: 'init-4',
    timestamp: '[14:31:55.102]',
    tag: '<EVT_TRIAGEM>',
    message: 'Item #1426: Plástico Detectado (Capacitivo S1) -> Rampa defletida +45°',
    badge: 'CLASSIFICADO',
    severity: 'cyan',
  },
  {
    id: 'init-5',
    timestamp: '[14:31:48.610]',
    tag: '<MOTOR_PWM>',
    message: 'Modulação PWM do motor CC estabilizada em 75%. Corrente nominal em 412 mA.',
    badge: 'SISTEMA_OK',
    severity: 'info',
  },
];

const INITIAL_STATE: SaiscState = {
  connectionMode: 'simulator',
  connectionStatus: 'connected',
  endpointUrl: 'ws://192.168.4.102:81',
  estopActive: false,
  motorRunning: true,
  pwmPercent: 75,
  motorDirection: 'CW',
  softRampEnabled: true,
  routingMode: 'AUTO',
  manualOverrideCountdown: 0,
  servoAngle: 45,
  servoTargetLabel: 'PLÁSTICO',
  autoSpawnEnabled: true,
  totalPieces: 1428,
  metalPieces: 512,
  plasticPieces: 916,
  efficiencyPercent: 98.6,
  currentRatePpm: 14.2,
  pieces: [
    { id: 1429, type: 'PLASTIC', progress: 30, classified: false, counted: false },
  ],
  sensors: {
    capacitiveMv: 882,
    capacitiveThresholdMv: 450,
    capacitiveActive: true,
    inductiveV: 0.08,
    inductiveDetected: false,
    opticalBeamIntact: true,
    opticalLastTrigger: '14:32:08',
    motorCurrentMa: 412,
    motorVoltageV: 12.1,
    motorPeakMa: 680,
  },
  diagnostics: {
    espTempC: 42.4,
    ambientTempC: 24.8,
    ambientHumidity: 58.4,
    freeHeapKb: 194.2,
    totalHeapKb: 320,
    spiffsFreeMb: 1.1,
    spiffsTotalMb: 1.5,
    ssid: 'SAISC_LAB_5G',
    rssiDbm: -58,
    localIp: '192.168.4.102',
    latencyMs: 14,
    bootCount: 14,
    watchdogOk: true,
    firmwareVersion: 'ESP-IDF v5.1.2 // ESTÁVEL',
    cycleTimeMs: 1240,
    batchCode: '#2024-B10',
    uptimeSeconds: 8 * 3600 + 42 * 60 + 19,
  },
  throughputHistory: INITIAL_THROUGHPUT,
  logs: INITIAL_LOGS,
  isSweepRunning: false,
};

function makeLog(
  tag: string,
  message: string,
  badge: string,
  severity: SerialLogEntry['severity'] = 'info',
): SerialLogEntry {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: formatTimestamp(),
    tag,
    message,
    badge,
    severity,
  };
}

export function useSaiscController() {
  const [state, setState] = useState<SaiscState>(INITIAL_STATE);
  const nextPieceIdRef = useRef<number>(1430);
  const spawnCooldownRef = useRef<number>(28);
  const wsRef = useRef<WebSocket | null>(null);
  const sweepTimersRef = useRef<number[]>([]);

  const sendHardwareCommand = useCallback(
    (payload: Record<string, unknown>) => {
      if (state.connectionMode === 'websocket' && wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify(payload));
      } else if (state.connectionMode === 'http' && state.endpointUrl) {
        const base = state.endpointUrl.replace(/\/+$/, '');
        fetch(`${base}/api/command`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }).catch(() => {
          // Network failure is handled on telemetry polling
        });
      }
    },
    [state.connectionMode, state.endpointUrl],
  );

  // Uptime + manual override 1-second clock
  useEffect(() => {
    const timer = window.setInterval(() => {
      setState((prev) => {
        const nextCountdown =
          prev.manualOverrideCountdown > 0 ? prev.manualOverrideCountdown - 1 : 0;
        const backToAuto = prev.manualOverrideCountdown === 1 && prev.routingMode === 'AUTO';
        const logs = backToAuto
          ? [
              makeLog(
                '<ROTEAMENTO>',
                'Tempo limite de sobreposição manual expirado (10s). Retornando ao modo automático S1/S2.',
                'AUTO_ATIVO',
                'emerald',
              ),
              ...prev.logs.slice(0, 79),
            ]
          : prev.logs;

        // Subtle sensor/thermal drift in simulator
        const tempNoise = (Math.random() - 0.5) * 0.2;
        const rssiNoise = Math.round((Math.random() - 0.5) * 2);

        return {
          ...prev,
          manualOverrideCountdown: nextCountdown,
          logs,
          diagnostics: {
            ...prev.diagnostics,
            uptimeSeconds: prev.diagnostics.uptimeSeconds + 1,
            espTempC: Number(
              Math.min(58, Math.max(36, prev.diagnostics.espTempC + tempNoise)).toFixed(1),
            ),
            rssiDbm:
              prev.connectionMode === 'simulator'
                ? Math.min(-45, Math.max(-72, -58 + rssiNoise))
                : prev.diagnostics.rssiDbm,
            latencyMs:
              prev.connectionMode === 'simulator'
                ? Math.max(9, Math.min(24, 14 + Math.round((Math.random() - 0.5) * 4)))
                : prev.diagnostics.latencyMs,
          },
        };
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  // Simulator physics loop (~60ms tick)
  useEffect(() => {
    if (state.connectionMode !== 'simulator') return;

    const interval = window.setInterval(() => {
      setState((prev) => {
        if (prev.connectionMode !== 'simulator') return prev;

        const isMoving = prev.motorRunning && !prev.estopActive && prev.pwmPercent > 0;
        const speedStep = isMoving ? (prev.pwmPercent / 100) * 1.45 : 0;
        const dirSign = prev.motorDirection === 'CW' ? 1 : -1;

        let nextPieces = prev.pieces.map((p) => ({
          ...p,
          progress: p.progress + speedStep * dirSign,
        }));

        let nextServoAngle = prev.servoAngle;
        let nextServoLabel = prev.servoTargetLabel;
        let nextTotal = prev.totalPieces;
        let nextMetal = prev.metalPieces;
        let nextPlastic = prev.plasticPieces;
        let nextLogs = prev.logs;
        let lastOpticalTrigger = prev.sensors.opticalLastTrigger;
        let nextHistory = prev.throughputHistory;

        // Auto-spawn parts when belt is clear at entry
        if (isMoving && prev.autoSpawnEnabled && prev.motorDirection === 'CW') {
          spawnCooldownRef.current -= 1;
          const hasEntryPiece = nextPieces.some((p) => p.progress < 28);
          if (spawnCooldownRef.current <= 0 && !hasEntryPiece && nextPieces.length < 3) {
            const type: PieceType = Math.random() < 0.36 ? 'METAL' : 'PLASTIC';
            const id = nextPieceIdRef.current++;
            nextPieces.push({
              id,
              type,
              progress: 2,
              classified: false,
              counted: false,
            });
            spawnCooldownRef.current = 38 + Math.floor(Math.random() * 24);
          }
        }

        // Sensor evaluation & classification
        let capacitiveDetected = false;
        let inductiveDetected = false;
        let opticalBroken = false;

        nextPieces = nextPieces.map((piece) => {
          const updated = { ...piece };

          // S1 Capacitive zone: 20% - 38%
          if (updated.progress >= 20 && updated.progress <= 38) {
            capacitiveDetected = true;
          }

          // S2 Inductive zone: 46% - 62%
          if (updated.progress >= 46 && updated.progress <= 62) {
            if (updated.type === 'METAL') {
              inductiveDetected = true;
            }
            if (!updated.classified && updated.progress >= 52) {
              updated.classified = true;
              if (prev.routingMode === 'AUTO' && prev.manualOverrideCountdown === 0 && !prev.isSweepRunning) {
                const targetAngle: ServoAngle = updated.type === 'METAL' ? -45 : 45;
                const targetLabel = updated.type === 'METAL' ? 'METAL' : 'PLÁSTICO';
                nextServoAngle = targetAngle;
                nextServoLabel = targetLabel;
                updated.routedAngle = targetAngle;

                const s2Text = updated.type === 'METAL' ? '3,31V' : '0,04V';
                const s1Text = updated.type === 'METAL' ? '865mV' : '894mV';
                nextLogs = [
                  makeLog(
                    '<EVT_TRIAGEM>',
                    `Item #${updated.id}: ${updated.type === 'METAL' ? 'Metal Detectado' : 'Plástico Detectado'} (S1 = ${s1Text}, Indutivo S2 = ${s2Text}) -> Rampa ${targetAngle > 0 ? '+45°' : '-45°'} [Calha: ${targetLabel}]`,
                    'CLASSIFICADO',
                    updated.type === 'METAL' ? 'secondary' : 'cyan',
                  ),
                  ...nextLogs.slice(0, 79),
                ];
              } else {
                updated.routedAngle = (prev.servoAngle >= 20 ? 45 : prev.servoAngle <= -20 ? -45 : 0) as ServoAngle;
              }
            }
          }

          // S3 Optical exit barrier: 86% - 95%
          if (updated.progress >= 86 && updated.progress <= 95) {
            opticalBroken = true;
            if (!updated.counted && updated.progress >= 90) {
              updated.counted = true;
              nextTotal += 1;
              if (updated.type === 'METAL') {
                nextMetal += 1;
              } else {
                nextPlastic += 1;
              }
              lastOpticalTrigger = formatShortTime();
              nextLogs = [
                makeLog(
                  '<OPT_CONTAGEM>',
                  `Barreira óptica S3 interrompida e restabelecida. Contagem total incrementada para ${nextTotal}.`,
                  'CONTABILIZADO',
                  'emerald',
                ),
                ...nextLogs.slice(0, 79),
              ];

              // Slightly update live chart tail
              const lastPoint = nextHistory[nextHistory.length - 1];
              const deltaPlastic = updated.type === 'PLASTIC' ? 0.35 : -0.1;
              const deltaMetal = updated.type === 'METAL' ? 0.35 : -0.08;
              nextHistory = [
                ...nextHistory.slice(0, -1),
                {
                  ...lastPoint,
                  plasticPpm: Number(Math.max(4, Math.min(18, lastPoint.plasticPpm + deltaPlastic)).toFixed(1)),
                  metalPpm: Number(Math.max(2, Math.min(12, lastPoint.metalPpm + deltaMetal)).toFixed(1)),
                },
              ];
            }
          }

          return updated;
        });

        // Remove pieces that completed the chute
        nextPieces = nextPieces.filter((p) => p.progress <= 126 && p.progress >= -15);

        const capMv = capacitiveDetected
          ? Math.round(865 + Math.random() * 52)
          : Math.round(98 + Math.random() * 24);
        const indV = inductiveDetected
          ? Number((3.22 + Math.random() * 0.22).toFixed(2))
          : Number((0.03 + Math.random() * 0.06).toFixed(2));

        const baseLoadMa = isMoving
          ? 145 + prev.pwmPercent * 3.45 + (nextPieces.length > 0 ? 18 : 0) + (Math.random() - 0.5) * 14
          : prev.estopActive
            ? 0
            : 28 + Math.random() * 4;

        const motorCurrentMa = Math.round(Math.max(0, baseLoadMa));
        const motorVoltageV = prev.estopActive ? 0 : Number((12.0 + (prev.motorRunning ? 0.1 : 0.2)).toFixed(1));
        const currentRatePpm = isMoving
          ? Number(((prev.pwmPercent / 75) * 14.2).toFixed(1))
          : 0;

        return {
          ...prev,
          servoAngle: nextServoAngle,
          servoTargetLabel: nextServoLabel,
          totalPieces: nextTotal,
          metalPieces: nextMetal,
          plasticPieces: nextPlastic,
          currentRatePpm,
          pieces: nextPieces,
          logs: nextLogs,
          throughputHistory: nextHistory,
          sensors: {
            ...prev.sensors,
            capacitiveMv: capMv,
            capacitiveActive: capacitiveDetected || capMv >= prev.sensors.capacitiveThresholdMv,
            inductiveV: indV,
            inductiveDetected,
            opticalBeamIntact: !opticalBroken,
            opticalLastTrigger: lastOpticalTrigger,
            motorCurrentMa,
            motorVoltageV,
            motorPeakMa: Math.max(prev.sensors.motorPeakMa, motorCurrentMa),
          },
        };
      });
    }, 60);

    return () => window.clearInterval(interval);
  }, [state.connectionMode]);

  // Real hardware connection effect (WebSocket or HTTP)
  useEffect(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    if (state.connectionMode === 'simulator') {
      return;
    }

    if (state.connectionMode === 'websocket') {
      try {
        const ws = new WebSocket(state.endpointUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          setState((prev) => ({
            ...prev,
            connectionStatus: 'connected',
            logs: [
              makeLog('<REDE_WS>', `WebSocket conectado ao nó ESP32 (${state.endpointUrl}).`, 'ONLINE', 'emerald'),
              ...prev.logs.slice(0, 79),
            ],
          }));
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data as string);
            setState((prev) => ({
              ...prev,
              totalPieces: data.totalPieces ?? prev.totalPieces,
              metalPieces: data.metalPieces ?? prev.metalPieces,
              plasticPieces: data.plasticPieces ?? prev.plasticPieces,
              servoAngle: data.servoAngle ?? prev.servoAngle,
              pwmPercent: data.pwmPercent ?? prev.pwmPercent,
              motorRunning: data.motorRunning ?? prev.motorRunning,
              estopActive: data.estopActive ?? prev.estopActive,
              sensors: {
                ...prev.sensors,
                ...(data.sensors || {}),
              },
              diagnostics: {
                ...prev.diagnostics,
                ...(data.diagnostics || {}),
              },
            }));
          } catch {
            // Ignore malformed telemetry frame
          }
        };

        ws.onerror = () => {
          setState((prev) => ({
            ...prev,
            connectionStatus: 'error',
            logs: [
              makeLog('<REDE_ERR>', `Falha ao conectar WebSocket em ${state.endpointUrl}.`, 'OFFLINE', 'error'),
              ...prev.logs.slice(0, 79),
            ],
          }));
        };

        ws.onclose = () => {
          setState((prev) =>
            prev.connectionMode === 'websocket' && prev.connectionStatus === 'connected'
              ? { ...prev, connectionStatus: 'disconnected' }
              : prev,
          );
        };

        return () => ws.close();
      } catch {
        setState((prev) => ({ ...prev, connectionStatus: 'error' }));
      }
      return;
    }

    if (state.connectionMode === 'http') {
      const base = state.endpointUrl.replace(/\/+$/, '');
      const poll = async () => {
        try {
          const started = performance.now();
          const res = await fetch(`${base}/api/telemetry`);
          if (!res.ok) throw new Error('HTTP error');
          const data = await res.json();
          const latency = Math.round(performance.now() - started);
          setState((prev) => ({
            ...prev,
            connectionStatus: 'connected',
            totalPieces: data.totalPieces ?? prev.totalPieces,
            metalPieces: data.metalPieces ?? prev.metalPieces,
            plasticPieces: data.plasticPieces ?? prev.plasticPieces,
            sensors: { ...prev.sensors, ...(data.sensors || {}) },
            diagnostics: {
              ...prev.diagnostics,
              ...(data.diagnostics || {}),
              latencyMs: latency,
            },
          }));
        } catch {
          setState((prev) => ({ ...prev, connectionStatus: 'error' }));
        }
      };
      poll();
      const id = window.setInterval(poll, 1000);
      return () => window.clearInterval(id);
    }
  }, [state.connectionMode, state.endpointUrl]);

  // Actions
  const toggleEstop = useCallback(() => {
    setState((prev) => {
      const nextEstop = !prev.estopActive;
      if (nextEstop) {
        triggerAlertHaptic('error');
        sendHardwareCommand({ cmd: 'estop', active: true });
        return {
          ...prev,
          estopActive: true,
          motorRunning: false,
          isSweepRunning: false,
          sensors: {
            ...prev.sensors,
            motorCurrentMa: 0,
            motorVoltageV: 0,
          },
          logs: [
            makeLog(
              '<INTERTRAVAMENTO>',
              'EMERGÊNCIA DISPARADA! Relé #K1 aberto — motor CC e barramento servo desenergizados.',
              'E-STOP_ATIVO',
              'error',
            ),
            ...prev.logs.slice(0, 79),
          ],
        };
      } else {
        triggerAlertHaptic('success');
        sendHardwareCommand({ cmd: 'estop', active: false });
        return {
          ...prev,
          estopActive: false,
          logs: [
            makeLog(
              '<INTERTRAVAMENTO>',
              'Intertravamento de segurança rearmado pelo operador. Relé #K1 pronto.',
              'REARMADO',
              'emerald',
            ),
            ...prev.logs.slice(0, 79),
          ],
        };
      }
    });
  }, [sendHardwareCommand]);

  const toggleMotor = useCallback(
    (forceState?: boolean) => {
      setState((prev) => {
        if (prev.estopActive) {
          triggerAlertHaptic('warning');
          return {
            ...prev,
            logs: [
              makeLog(
                '<BLOQUEIO_SEG>',
                'Comando ignorado: Parada de Emergência (E-STOP) ativa. Rearme o relé #K1 primeiro.',
                'BLOQUEADO',
                'error',
              ),
              ...prev.logs.slice(0, 79),
            ],
          };
        }

        const nextRunning = typeof forceState === 'boolean' ? forceState : !prev.motorRunning;
        triggerImpact('medium');
        sendHardwareCommand({ cmd: 'motor', running: nextRunning, pwm: prev.pwmPercent });

        return {
          ...prev,
          motorRunning: nextRunning,
          logs: [
            makeLog(
              '<MOTOR_CC>',
              nextRunning
                ? `Motor CC da esteira iniciado (${prev.pwmPercent}% PWM • ${Math.round((prev.pwmPercent / 100) * 240)} RPM).`
                : 'Motor CC da esteira parado manualmente pelo operador.',
              nextRunning ? 'EM_OPERAÇÃO' : 'PARADO',
              nextRunning ? 'cyan' : 'warning',
            ),
            ...prev.logs.slice(0, 79),
          ],
        };
      });
    },
    [sendHardwareCommand],
  );

  const setPwmPercent = useCallback(
    (val: number, logAction = false) => {
      const clamped = Math.max(0, Math.min(100, Math.round(val)));
      sendHardwareCommand({ cmd: 'pwm', value: clamped });
      setState((prev) => {
        const rpm = Math.round((clamped / 100) * 240);
        return {
          ...prev,
          pwmPercent: clamped,
          logs: logAction
            ? [
                makeLog(
                  '<AJUSTE_PWM>',
                  `Ciclo de trabalho PWM ajustado para ${clamped}% (${rpm} RPM @ 20 kHz).`,
                  'PWM_OK',
                  'cyan',
                ),
                ...prev.logs.slice(0, 79),
              ]
            : prev.logs,
        };
      });
    },
    [sendHardwareCommand],
  );

  const setMotorDirection = useCallback(
    (direction: MotorDirection) => {
      triggerImpact('light');
      sendHardwareCommand({ cmd: 'direction', direction });
      setState((prev) => ({
        ...prev,
        motorDirection: direction,
        logs: [
          makeLog(
            '<PONTE_H>',
            `Sentido de giro do motor alterado para ${direction === 'CW' ? 'HORÁRIO (Avanço)' : 'ANTI-HORÁRIO (Reverso)'}.`,
            direction,
            'info',
          ),
          ...prev.logs.slice(0, 79),
        ],
      }));
    },
    [sendHardwareCommand],
  );

  const setSoftRamp = useCallback(
    (enabled: boolean) => {
      triggerImpact('light');
      sendHardwareCommand({ cmd: 'softRamp', enabled });
      setState((prev) => ({
        ...prev,
        softRampEnabled: enabled,
        logs: [
          makeLog(
            '<PONTE_H>',
            `Rampa suave de aceleração ${enabled ? 'ATIVADA (300ms)' : 'DESATIVADA (partida direta)'}.`,
            enabled ? 'RAMPA_ON' : 'RAMPA_OFF',
            'info',
          ),
          ...prev.logs.slice(0, 79),
        ],
      }));
    },
    [sendHardwareCommand],
  );

  const setServoAngle = useCallback(
    (angle: number, label?: string) => {
      setState((prev) => {
        if (prev.estopActive) {
          triggerAlertHaptic('warning');
          return {
            ...prev,
            logs: [
              makeLog(
                '<BLOQUEIO_SEG>',
                'Posicionamento do servo bloqueado: E-STOP ativo.',
                'BLOQUEADO',
                'error',
              ),
              ...prev.logs.slice(0, 79),
            ],
          };
        }

        triggerImpact('light');
        const clamped = Math.max(-45, Math.min(45, Math.round(angle)));
        const resolvedLabel =
          label ?? (clamped <= -15 ? 'METAL' : clamped >= 15 ? 'PLÁSTICO' : 'NEUTRO');
        const formattedAngle = `${clamped > 0 ? '+' : ''}${clamped}°`;
        sendHardwareCommand({ cmd: 'servo', angle: clamped });

        return {
          ...prev,
          servoAngle: clamped,
          servoTargetLabel: resolvedLabel,
          manualOverrideCountdown: prev.routingMode === 'AUTO' ? 10 : 0,
          logs: [
            makeLog(
              '<SERVO_POS>',
              `Rampa desviadora posicionada em ${formattedAngle} [Calha: ${resolvedLabel}].`,
              'POSICIONADO',
              clamped < 0 ? 'secondary' : clamped > 0 ? 'cyan' : 'info',
            ),
            ...prev.logs.slice(0, 79),
          ],
        };
      });
    },
    [sendHardwareCommand],
  );

  const setRoutingMode = useCallback((mode: RoutingMode) => {
    triggerImpact('medium');
    setState((prev) => ({
      ...prev,
      routingMode: mode,
      manualOverrideCountdown: 0,
      logs: [
        makeLog(
          '<ROTEAMENTO>',
          mode === 'AUTO'
            ? 'Algoritmo automático S1 (Capacitivo) + S2 (Indutivo) ativado.'
            : 'Modo Manual Permissivo ativado (desvio automático pausado).',
          mode,
          mode === 'AUTO' ? 'emerald' : 'warning',
        ),
        ...prev.logs.slice(0, 79),
      ],
    }));
  }, []);

  const toggleAutoSpawn = useCallback(() => {
    triggerImpact('light');
    setState((prev) => ({
      ...prev,
      autoSpawnEnabled: !prev.autoSpawnEnabled,
    }));
  }, []);

  const injectPiece = useCallback((type: PieceType) => {
    setState((prev) => {
      if (prev.estopActive) {
        triggerAlertHaptic('warning');
        return prev;
      }
      triggerImpact('light');
      const id = nextPieceIdRef.current++;
      const newPiece = { id, type, progress: 2, classified: false, counted: false };
      return {
        ...prev,
        motorRunning: true,
        pieces: [...prev.pieces, newPiece],
        logs: [
          makeLog(
            '<ALIMENTADOR>',
            `Peça #${id} (${type === 'METAL' ? 'Metálica' : 'Plástica'}) inserida na entrada da esteira.`,
            'INJETADA',
            type === 'METAL' ? 'secondary' : 'cyan',
          ),
          ...prev.logs.slice(0, 79),
        ],
      };
    });
  }, []);

  const runServoSweep = useCallback(() => {
    setState((prev) => {
      if (prev.estopActive || prev.isSweepRunning) return prev;
      triggerImpact('medium');
      sweepTimersRef.current.forEach((t) => window.clearTimeout(t));
      sweepTimersRef.current = [];

      const t1 = window.setTimeout(() => {
        setState((s) => (s.estopActive ? s : { ...s, servoAngle: -45, servoTargetLabel: 'METAL' }));
      }, 150);
      const t2 = window.setTimeout(() => {
        setState((s) => (s.estopActive ? s : { ...s, servoAngle: 0, servoTargetLabel: 'NEUTRO' }));
      }, 750);
      const t3 = window.setTimeout(() => {
        setState((s) =>
          s.estopActive
            ? s
            : {
                ...s,
                servoAngle: 45,
                servoTargetLabel: 'PLÁSTICO',
                isSweepRunning: false,
                logs: [
                  makeLog(
                    '<TESTE_SERVO>',
                    'Varredura mecânica (-45° -> 0° -> +45°) concluída sem obstrução na calha.',
                    'APROVADO',
                    'emerald',
                  ),
                  ...s.logs.slice(0, 79),
                ],
              },
        );
      }, 1350);

      sweepTimersRef.current = [t1, t2, t3];

      return {
        ...prev,
        isSweepRunning: true,
        logs: [
          makeLog(
            '<TESTE_SERVO>',
            'Iniciando rotina de varredura mecânica do servomotor (-45° -> 0° -> +45°)...',
            'EXECUTANDO',
            'cyan',
          ),
          ...prev.logs.slice(0, 79),
        ],
      };
    });
  }, []);

  const setCapacitiveThreshold = useCallback((mv: number) => {
    setState((prev) => ({
      ...prev,
      sensors: {
        ...prev.sensors,
        capacitiveThresholdMv: Math.max(200, Math.min(900, mv)),
      },
    }));
  }, []);

  const syncDevice = useCallback(() => {
    triggerImpact('light');
    sendHardwareCommand({ cmd: 'sync' });
    setState((prev) => ({
      ...prev,
      logs: [
        makeLog(
          '<REDE_SYNC>',
          `Pacote de sincronização transmitido ao ESP32 (${prev.diagnostics.localIp}) — RSSI ${prev.diagnostics.rssiDbm} dBm.`,
          'SINCRONIZADO',
          'emerald',
        ),
        ...prev.logs.slice(0, 79),
      ],
    }));
  }, [sendHardwareCommand]);

  const clearLogs = useCallback(() => {
    triggerImpact('light');
    setState((prev) => ({
      ...prev,
      logs: [makeLog('<SISTEMA>', 'Buffer do terminal serial UART limpo pelo operador.', 'LIMPO', 'info')],
    }));
  }, []);

  const exportCsv = useCallback(() => {
    triggerImpact('medium');
    const headers = ['Timestamp', 'Tag', 'Status', 'Mensagem'];
    const rows = state.logs.map((l) => [
      l.timestamp,
      l.tag,
      l.badge,
      `"${l.message.replace(/"/g, '""')}"`,
    ]);
    const summary = [
      `# SAISC ESP32-WROOM Export - ${new Date().toISOString()}`,
      `# Total: ${state.totalPieces} | Metal: ${state.metalPieces} | Plastico: ${state.plasticPieces}`,
      headers.join(','),
      ...rows.map((r) => r.join(',')),
    ].join('\n');

    const blob = new Blob([summary], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `telemetria_saisc_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setState((prev) => ({
      ...prev,
      logs: [
        makeLog('<EXPORTAÇÃO>', 'Relatório telemetria_saisc.csv gerado e baixado.', 'CSV_OK', 'emerald'),
        ...prev.logs.slice(0, 79),
      ],
    }));
  }, [state.logs, state.metalPieces, state.plasticPieces, state.totalPieces]);

  const configureConnection = useCallback((mode: ConnectionMode, endpointUrl: string) => {
    triggerImpact('medium');
    setState((prev) => ({
      ...prev,
      connectionMode: mode,
      connectionStatus: mode === 'simulator' ? 'connected' : 'connecting',
      endpointUrl,
      logs: [
        makeLog(
          '<CONEXÃO>',
          mode === 'simulator'
            ? 'Alternado para Gêmeo Digital / Simulador local em tempo real.'
            : `Configurando ponte ${mode.toUpperCase()} para ${endpointUrl}...`,
          mode.toUpperCase(),
          'cyan',
        ),
        ...prev.logs.slice(0, 79),
      ],
    }));
  }, []);

  return {
    state,
    actions: {
      toggleEstop,
      toggleMotor,
      setPwmPercent,
      setMotorDirection,
      setSoftRamp,
      setServoAngle,
      setRoutingMode,
      toggleAutoSpawn,
      injectPiece,
      runServoSweep,
      setCapacitiveThreshold,
      syncDevice,
      clearLogs,
      exportCsv,
      configureConnection,
    },
  };
}
