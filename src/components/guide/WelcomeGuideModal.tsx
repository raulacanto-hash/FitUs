import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Dumbbell,
  EyeOff,
  Sparkles,
  Timer,
  TrendingUp,
  X
} from 'lucide-react';
import { MAX_GUIDE_VIEWS, WELCOME_TOUR_STEPS, WelcomeTourStep } from '../../data/guideContent';
import { useGuide } from '../../context/GuideContext';
import { useTheme } from '../../context/ThemeContext';

const STEP_ICONS: Record<WelcomeTourStep['icon'], React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  dumbbell: Dumbbell,
  clipboard: ClipboardList,
  timer: Timer,
  trending: TrendingUp
};

export const WelcomeGuideModal: React.FC = () => {
  const { accent, isDark } = useTheme();
  const { isTourOpen, isTourManual, tourViewNumber, closeTour, disableGuide } = useGuide();
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (isTourOpen) {
      setStepIndex(0);
    }
  }, [isTourOpen]);

  if (!isTourOpen) return null;

  const step = WELCOME_TOUR_STEPS[stepIndex];
  const Icon = STEP_ICONS[step.icon];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === WELCOME_TOUR_STEPS.length - 1;

  return (
    <div
      className="fixed inset-0 z-[90] bg-zinc-950/80 backdrop-blur-md flex items-end sm:items-center justify-center p-3 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-guide-title"
    >
      <div
        className={`w-full max-w-sm rounded-3xl border shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 ${
          isDark ? 'bg-zinc-900 border-zinc-800 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-900'
        }`}
      >
        {/* Cabecera */}
        <div className="px-5 pt-5 pb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider"
              style={{ backgroundColor: `${accent.hex}20`, color: accent.hex }}
            >
              <Sparkles className="w-3 h-3" />
              {isTourManual
                ? 'Guía rápida'
                : tourViewNumber
                  ? `Guía ${tourViewNumber} de ${MAX_GUIDE_VIEWS}${
                      tourViewNumber >= MAX_GUIDE_VIEWS ? ' · Última vez' : ''
                    }`
                  : 'Guía rápida'}
            </span>
          </div>

          <button
            type="button"
            onClick={closeTour}
            className={`p-1.5 rounded-xl transition-colors ${
              isDark ? 'text-zinc-400 hover:text-white hover:bg-zinc-800' : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100'
            }`}
            aria-label="Cerrar guía"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Contenido del paso */}
        <div className="px-5 pb-4 space-y-4">
          <div className="flex flex-col items-center text-center space-y-2.5 pt-1">
            <div
              className="w-16 h-16 rounded-3xl border flex items-center justify-center shadow-lg"
              style={{
                backgroundColor: `${accent.hex}18`,
                borderColor: `${accent.hex}40`
              }}
            >
              <Icon className="w-8 h-8" style={{ color: accent.hex }} />
            </div>

            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                {step.subtitle}
              </p>
              <h2 id="welcome-guide-title" className="text-lg font-black tracking-tight">
                {step.title}
              </h2>
              <p className={`text-xs leading-relaxed ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                {step.description}
              </p>
            </div>
          </div>

          <div
            className={`rounded-2xl border p-3.5 space-y-2 ${
              isDark ? 'bg-zinc-950/70 border-zinc-800' : 'bg-zinc-50 border-zinc-200'
            }`}
          >
            {step.highlights.map((item, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-left">
                <CheckCircle2
                  className="w-4 h-4 flex-shrink-0 mt-0.5"
                  style={{ color: accent.hex }}
                />
                <p className={`text-xs leading-snug ${isDark ? 'text-zinc-200' : 'text-zinc-700'}`}>
                  {item}
                </p>
              </div>
            ))}
          </div>

          {/* Indicadores de pasos */}
          <div className="flex items-center justify-center gap-1.5 pt-1">
            {WELCOME_TOUR_STEPS.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setStepIndex(idx)}
                aria-label={`Ir al paso ${idx + 1}`}
                className="h-2 rounded-full transition-all"
                style={{
                  width: idx === stepIndex ? '24px' : '8px',
                  backgroundColor:
                    idx === stepIndex ? accent.hex : isDark ? '#3f3f46' : '#d4d4d8'
                }}
              />
            ))}
          </div>
        </div>

        {/* Acciones */}
        <div
          className={`px-5 py-4 border-t space-y-2.5 ${
            isDark ? 'border-zinc-800 bg-zinc-950/40' : 'border-zinc-200 bg-zinc-50/70'
          }`}
        >
          <div className="flex items-center gap-2">
            {!isFirst ? (
              <button
                type="button"
                onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
                className={`px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-1 transition-colors ${
                  isDark
                    ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                    : 'bg-zinc-200 hover:bg-zinc-300 text-zinc-800'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
                Atrás
              </button>
            ) : (
              <button
                type="button"
                onClick={closeTour}
                className={`px-4 py-3 rounded-2xl text-xs font-bold transition-colors ${
                  isDark
                    ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
                    : 'bg-zinc-200 hover:bg-zinc-300 text-zinc-700'
                }`}
              >
                Omitir
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (isLast) {
                  closeTour();
                } else {
                  setStepIndex((prev) => Math.min(WELCOME_TOUR_STEPS.length - 1, prev + 1));
                }
              }}
              style={{ backgroundColor: accent.hex }}
              className={`flex-1 py-3 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg active:scale-95 transition-all ${accent.contrastText}`}
            >
              {isLast ? '¡Entendido, empezar!' : 'Siguiente'}
              {!isLast && <ChevronRight className="w-4 h-4" />}
            </button>
          </div>

          {!isTourManual && (
            <button
              type="button"
              onClick={() => {
                disableGuide();
                closeTour();
              }}
              className={`w-full py-1.5 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                isDark ? 'text-zinc-500 hover:text-zinc-300' : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              <EyeOff className="w-3.5 h-3.5" />
              No mostrar la guía automática (puedes reactivarla en Ajustes)
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
