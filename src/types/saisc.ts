export type TabId = 'overview' | 'telemetry' | 'actuation' | 'system';

export type ConnectionMode = 'simulator' | 'websocket' | 'http';

export type ConnectionStatus = 'connected' | 'connecting' | 'disconnected' | 'error';

export type ServoAngle = -45 | 0 | 45;

export type MotorDirection = 'CW' | 'CCW';

export type RoutingMode = 'AUTO' | 'MANUAL';

export type PieceType = 'METAL' | 'PLASTIC';

export interface ConveyorPiece {
  id: number;
  type: PieceType;
  /** 0 (entry) -> 100 (ramp exit) -> >100 (falling into bin) */
  progress: number;
  routedAngle?: ServoAngle;
  counted?: boolean;
  classified?: boolean;
}

export interface SensorTelemetry {
  capacitiveMv: number; // S1 GPIO 34 (ADC1_CH6)
  capacitiveThresholdMv: number;
  capacitiveActive: boolean;
  inductiveV: number; // S2 GPIO 35 (ADC1_CH7)
  inductiveDetected: boolean;
  opticalBeamIntact: boolean; // S3 GPIO 19 Interrupt
  opticalLastTrigger: string;
  motorCurrentMa: number; // ACS712
  motorVoltageV: number;
  motorPeakMa: number;
}

export interface NodeDiagnostics {
  espTempC: number;
  ambientTempC: number;
  ambientHumidity: number;
  freeHeapKb: number;
  totalHeapKb: number;
  spiffsFreeMb: number;
  spiffsTotalMb: number;
  ssid: string;
  rssiDbm: number;
  localIp: string;
  latencyMs: number;
  bootCount: number;
  watchdogOk: boolean;
  firmwareVersion: string;
  cycleTimeMs: number;
  batchCode: string;
  uptimeSeconds: number;
}

export interface ThroughputPoint {
  timeLabel: string;
  plasticPpm: number;
  metalPpm: number;
}

export type LogSeverity = 'info' | 'cyan' | 'secondary' | 'emerald' | 'error' | 'warning';

export interface SerialLogEntry {
  id: string;
  timestamp: string;
  tag: string;
  message: string;
  badge: string;
  severity: LogSeverity;
}

export interface SaiscState {
  connectionMode: ConnectionMode;
  connectionStatus: ConnectionStatus;
  endpointUrl: string;
  estopActive: boolean;
  motorRunning: boolean;
  pwmPercent: number;
  motorDirection: MotorDirection;
  softRampEnabled: boolean;
  routingMode: RoutingMode;
  manualOverrideCountdown: number;
  servoAngle: number;
  servoTargetLabel: string;
  autoSpawnEnabled: boolean;
  totalPieces: number;
  metalPieces: number;
  plasticPieces: number;
  efficiencyPercent: number;
  currentRatePpm: number;
  pieces: ConveyorPiece[];
  sensors: SensorTelemetry;
  diagnostics: NodeDiagnostics;
  throughputHistory: ThroughputPoint[];
  logs: SerialLogEntry[];
  isSweepRunning: boolean;
}
