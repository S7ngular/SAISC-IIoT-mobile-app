import { Check, Copy, Cpu, X } from 'lucide-react';
import { useState } from 'react';
import type { ConnectionMode, SaiscState } from '../types/saisc';

interface ConnectionModalProps {
  open: boolean;
  onClose: () => void;
  state: SaiscState;
  onApply: (mode: ConnectionMode, endpointUrl: string) => void;
}

const FIRMWARE_PROTOCOL_SAMPLE = `// Contrato JSON ESP32-WROOM -> App S.A.I.S.C (WebSocket :81 ou HTTP /api/telemetry)
{
  "totalPieces": 1428,
  "metalPieces": 512,
  "plasticPieces": 916,
  "servoAngle": 45,
  "pwmPercent": 75,
  "motorRunning": true,
  "estopActive": false,
  "sensors": {
    "capacitiveMv": 882,
    "capacitiveActive": true,
    "inductiveV": 3.28,
    "inductiveDetected": true,
    "opticalBeamIntact": true,
    "motorCurrentMa": 412,
    "motorVoltageV": 12.1
  }
}`;

export function ConnectionModal({ open, onClose, state, onApply }: ConnectionModalProps) {
  const [mode, setMode] = useState<ConnectionMode>(state.connectionMode);
  const [endpoint, setEndpoint] = useState<string>(state.endpointUrl);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleSave = () => {
    onApply(mode, endpoint.trim() || 'ws://192.168.4.102:81');
    onClose();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(FIRMWARE_PROTOCOL_SAMPLE);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Configuração de Conexão ESP32"
    >
      <div className="w-full max-w-lg bg-surface-container border border-outline-variant rounded-t-2xl sm:rounded-xl overflow-hidden shadow-2xl max-h-[90dvh] flex flex-col">
        <div className="px-4 py-3 bg-surface-container-high border-b border-outline-variant flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-primary-container" />
            <h3 className="text-sm font-display font-bold text-primary uppercase">
              CONEXÃO COM NÓ ESP32-WROOM
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] min-w-[36px] rounded-lg bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-primary cursor-pointer"
            aria-label="Fechar configuração de conexão"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto saisc-scroll space-y-4">
          <div className="space-y-2">
            <label className="text-[11px] font-mono text-on-surface-variant uppercase block font-bold">
              FONTE DE DADOS / TRANSPORTE
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'simulator' as const, label: 'SIMULADOR', desc: 'Gêmeo local' },
                { id: 'websocket' as const, label: 'WEBSOCKET', desc: 'ws:// tempo real' },
                { id: 'http' as const, label: 'HTTP REST', desc: 'Polling 1 Hz' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setMode(opt.id);
                    if (opt.id === 'websocket' && !endpoint.startsWith('ws')) {
                      setEndpoint('ws://192.168.4.102:81');
                    } else if (opt.id === 'http' && !endpoint.startsWith('http')) {
                      setEndpoint('http://192.168.4.102');
                    }
                  }}
                  className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                    mode === opt.id
                      ? 'bg-primary-container/15 border-primary-container text-primary glow-cyan'
                      : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <span className="block text-[11px] font-mono font-bold">{opt.label}</span>
                  <span className="text-[10px] opacity-80">{opt.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {mode !== 'simulator' && (
            <div className="space-y-1.5">
              <label
                htmlFor="esp32-endpoint"
                className="text-[11px] font-mono text-on-surface-variant uppercase block font-bold"
              >
                ENDEREÇO DO CONTROLADOR ESP32
              </label>
              <input
                id="esp32-endpoint"
                type="text"
                value={endpoint}
                onChange={(e) => setEndpoint(e.target.value)}
                placeholder={mode === 'websocket' ? 'ws://192.168.4.102:81' : 'http://192.168.4.102'}
                className="w-full px-3 py-2.5 rounded-lg bg-surface-container-lowest border border-outline-variant focus:border-primary-container outline-none text-xs font-mono text-primary"
              />
              <p className="text-[10px] font-mono text-on-surface-variant">
                Comandos de atuação são enviados via JSON ({'{ cmd: "motor" | "servo" | "pwm" | "estop" }'}).
              </p>
            </div>
          )}

          {/* ESP32 Protocol Preview */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-on-surface-variant uppercase font-bold">
                CONTRATO DE TELEMETRIA JSON (ESP32)
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="px-2 py-1 rounded bg-surface-container-high border border-outline-variant text-[10px] font-mono text-primary flex items-center gap-1 cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-tertiary" /> : <Copy className="w-3 h-3" />}
                {copied ? 'COPIADO' : 'COPIAR'}
              </button>
            </div>
            <pre className="p-3 rounded-lg bg-surface-container-lowest border border-outline-variant text-[10px] font-mono text-on-surface-variant overflow-x-auto leading-relaxed">
              {FIRMWARE_PROTOCOL_SAMPLE}
            </pre>
          </div>
        </div>

        <div className="px-4 py-3 bg-surface-container-high border-t border-outline-variant flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-4 py-2 rounded-lg bg-surface-container border border-outline-variant text-xs font-mono text-on-surface-variant cursor-pointer"
          >
            CANCELAR
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="min-h-[40px] px-4 py-2 rounded-lg bg-primary-container text-background text-xs font-mono font-bold cursor-pointer glow-cyan"
          >
            APLICAR MODO
          </button>
        </div>
      </div>
    </div>
  );
}
