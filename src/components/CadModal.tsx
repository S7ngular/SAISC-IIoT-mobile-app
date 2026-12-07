import { X } from 'lucide-react';
import { useState } from 'react';
import type { PieceType, SaiscState } from '../types/saisc';
import { DigitalTwinCad } from './DigitalTwinCad';

interface CadModalProps {
  open: boolean;
  onClose: () => void;
  state: SaiscState;
  onInjectPiece: (type: PieceType) => void;
}

export function CadModal({ open, onClose, state, onInjectPiece }: CadModalProps) {
  const [view, setView] = useState<'twin' | 'blueprint'>('twin');

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Inspeção CAD do Conjunto Mecânico"
    >
      <div className="w-full max-w-2xl bg-surface-container border border-outline-variant rounded-t-2xl sm:rounded-xl overflow-hidden shadow-2xl max-h-[92dvh] flex flex-col">
        <div className="px-4 py-3 bg-surface-container-high border-b border-outline-variant flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-display font-bold text-primary uppercase">
              INSPEÇÃO CAD // CONJUNTO MECÂNICO V2.1
            </h3>
            <p className="text-[10px] font-mono text-on-surface-variant">
              Estrutura Perfil Alumínio 20x20 • Sensores S1/S2/S3 &amp; Servo
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] min-w-[38px] rounded-lg bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-primary cursor-pointer"
            aria-label="Fechar modal CAD"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 py-2.5 bg-surface-container-low border-b border-outline-variant flex gap-2">
          <button
            type="button"
            onClick={() => setView('twin')}
            className={`min-h-[34px] px-3 py-1 rounded text-[11px] font-mono font-bold cursor-pointer ${
              view === 'twin'
                ? 'bg-primary-container text-background'
                : 'bg-surface-container-high text-on-surface-variant hover:text-primary'
            }`}
          >
            GÊMEO DIGITAL AO VIVO
          </button>
          <button
            type="button"
            onClick={() => setView('blueprint')}
            className={`min-h-[34px] px-3 py-1 rounded text-[11px] font-mono font-bold cursor-pointer ${
              view === 'blueprint'
                ? 'bg-primary-container text-background'
                : 'bg-surface-container-high text-on-surface-variant hover:text-primary'
            }`}
          >
            DESENHO CAD ORIGINAL
          </button>
        </div>

        <div className="p-4 overflow-y-auto saisc-scroll space-y-3">
          {view === 'twin' ? (
            <DigitalTwinCad
              state={state}
              onZoomCad={onClose}
              onInjectPiece={onInjectPiece}
              compact
            />
          ) : (
            <div className="bg-white rounded-lg p-3 border border-outline-variant">
              <img
                src="/cad_ref.png"
                alt="Esquema CAD original da esteira transportadora SAISC com sensores e servomotor"
                className="w-full h-auto object-contain rounded"
              />
            </div>
          )}

          <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-3 text-[11px] font-mono text-on-surface-variant space-y-1">
            <p>
              <strong className="text-primary">S1 (GPIO 34):</strong> Sensor Capacitivo de presença na entrada da esteira.
            </p>
            <p>
              <strong className="text-secondary">S2 (GPIO 35):</strong> Sensor Indutivo para discriminação de elementos metálicos.
            </p>
            <p>
              <strong className="text-tertiary">S3 (GPIO 19):</strong> Barreira Óptica de interrupção para contagem na saída da rampa.
            </p>
            <p>
              <strong className="text-on-surface">M1 (GPIO 18 / 21):</strong> Motor CC 12V (PWM 20 kHz) + Servomotor da rampa (-45° / 0° / +45°).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
