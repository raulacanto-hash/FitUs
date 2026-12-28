import React, { useEffect, useState } from 'react';
import { Check, Eraser, Sparkles, X } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface BlankCanvasModalProps {
  isOpen: boolean;
  routinesCount: number;
  historyCount: number;
  hasBodyLogs: boolean;
  onClose: () => void;
  onConfirm: (options: { clearBodyLogs: boolean }) => void;
}

export const BlankCanvasModal: React.FC<BlankCanvasModalProps> = ({
  isOpen,
  routinesCount,
  historyCount,
  hasBodyLogs,
  onClose,
  onConfirm
}) => {
  const { accent, isDark } = useTheme();
  const [clearBodyLogs, setClearBodyLogs] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setClearBodyLogs(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[85] bg-zinc-950/80 backdrop-blur-md flex items-end sm:items-center justify-center p-3 animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="blank-canvas-title"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className={`w-full max-w-sm rounded-3xl border shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 ${
          isDark ? 'bg-zinc-900 border-zinc-800 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-900'
        }`}
      >
        <div className={`px-5 py-4 border-b flex items-center justify-between gap-2 ${
          isDark ? 'border-zinc-800' : 'border-zinc-200'
        }`}>
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: `${accent.hex}20` }}
            >
              <Eraser className="w-4 h-4" style={{ color: accent.hex }} />
            </div>
            <h3 id="blank-canvas-title" className="text-sm font-black">
              Dejar un lienzo en blanco
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`p-1 rounded-lg transition-colors ${
              isDark ? 'text-zinc-400 hover:text-white hover:bg-zinc-800' : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100'
            }`}
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className={`text-xs leading-relaxed ${isDark ? 'text-zinc-300' : 'text-zinc-600'}`}>
            Esta opción limpia las rutinas y entrenamientos existentes para que empieces desde cero sin distracciones.
          </p>

          <div
            className={`rounded-2xl border p-3.5 space-y-2 text-xs ${
              isDark ? 'bg-zinc-950/70 border-zinc-800' : 'bg-zinc-50 border-zinc-200'
            }`}
          >
            <p className="text-[10px] font-black uppercase tracking-wider text-zinc-500">
              Se limpiará:
            </p>
            <ul className={`space-y-1.5 text-[11px] ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: accent.hex }} />
                <span>
                  Todas las rutinas precargadas y propias ({routinesCount})
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: accent.hex }} />
                <span>
                  Todos los entrenamientos realizados del historial ({historyCount}) y la sesión activa
                </span>
              </li>
            </ul>
            <p className={`text-[10px] pt-1.5 border-t flex items-center gap-1.5 ${
              isDark ? 'border-zinc-800 text-zinc-400' : 'border-zinc-200 text-zinc-500'
            }`}>
              <Sparkles className="w-3 h-3 flex-shrink-0" style={{ color: accent.hex }} />
              Tu perfil, colores y el catálogo de ejercicios seguirán disponibles.
            </p>
          </div>

          {hasBodyLogs && (
            <button
              type="button"
              onClick={() => setClearBodyLogs((prev) => !prev)}
              className={`w-full p-3 rounded-2xl border flex items-center gap-2.5 text-left transition-colors ${
                clearBodyLogs
                  ? isDark
                    ? 'bg-zinc-800/80 border-zinc-700'
                    : 'bg-zinc-100 border-zinc-300'
                  : isDark
                    ? 'bg-zinc-950/40 border-zinc-800/80 hover:bg-zinc-950'
                    : 'bg-white border-zinc-200 hover:bg-zinc-50'
              }`}
              style={clearBodyLogs ? { borderColor: `${accent.hex}70` } : undefined}
              role="checkbox"
              aria-checked={clearBodyLogs}
            >
              <span
                className={`w-5 h-5 rounded-lg border flex items-center justify-center flex-shrink-0 transition-colors ${
                  clearBodyLogs
                    ? ''
                    : isDark
                      ? 'border-zinc-700 bg-zinc-900'
                      : 'border-zinc-300 bg-white'
                }`}
                style={clearBodyLogs ? { backgroundColor: accent.hex, borderColor: accent.hex } : undefined}
              >
                {clearBodyLogs && (
                  <Check
                    className="w-3.5 h-3.5 stroke-[3]"
                    style={{ color: accent.contrastText === 'text-white' ? '#fff' : '#000' }}
                  />
                )}
              </span>
              <span className="text-[11px] leading-snug">
                <strong className="block">También limpiar pesajes y medidas</strong>
                <span className="text-zinc-500">Borra también los registros de ejemplo de la pestaña Medidas</span>
              </span>
            </button>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className={`flex-1 py-3 rounded-2xl text-xs font-bold transition-colors ${
                isDark ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700'
              }`}
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => onConfirm({ clearBodyLogs })}
              style={{ backgroundColor: accent.hex }}
              className={`flex-1 py-3 rounded-2xl text-xs font-black uppercase tracking-wider active:scale-95 transition-all shadow-lg ${accent.contrastText}`}
            >
              Dejar en blanco
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
