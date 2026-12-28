import React, { useEffect } from 'react';
import { Check, EyeOff, Lightbulb, X } from 'lucide-react';
import { GUIDE_TIPS, GuideTipId, MAX_GUIDE_VIEWS } from '../../data/guideContent';
import { useGuide } from '../../context/GuideContext';
import { useTheme } from '../../context/ThemeContext';

interface GuideTipProps {
  tipId: Exclude<GuideTipId, 'welcome_tour'>;
  compact?: boolean;
}

export const GuideTip: React.FC<GuideTipProps> = ({ tipId, compact = false }) => {
  const { accent, isDark } = useTheme();
  const {
    guideEnabled,
    resetVersion,
    claimTip,
    getTipViewNumber,
    isTipDismissed,
    dismissTipForSession,
    disableGuide
  } = useGuide();

  useEffect(() => {
    if (!guideEnabled) return;
    claimTip(tipId);
  }, [claimTip, guideEnabled, resetVersion, tipId]);

  if (!guideEnabled || isTipDismissed(tipId)) {
    return null;
  }

  const viewNumber = getTipViewNumber(tipId);
  if (!viewNumber) {
    return null;
  }

  const content = GUIDE_TIPS[tipId];
  const isLastTime = viewNumber >= MAX_GUIDE_VIEWS;

  return (
    <aside
      role="note"
      aria-label={`Guía de uso: ${content.title}`}
      className={`rounded-2xl border p-3.5 space-y-2.5 animate-in fade-in duration-200 ${
        isDark
          ? 'bg-zinc-900/90 border-zinc-800 text-zinc-100'
          : 'bg-white border-zinc-200 text-zinc-900 shadow-sm'
      }`}
      style={{
        borderColor: `${accent.hex}45`,
        backgroundImage: isDark
          ? `linear-gradient(135deg, ${accent.hex}12 0%, transparent 65%)`
          : `linear-gradient(135deg, ${accent.hex}10 0%, transparent 65%)`
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
            style={{ backgroundColor: `${accent.hex}20` }}
          >
            <Lightbulb className="w-4 h-4" style={{ color: accent.hex }} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center flex-wrap gap-1.5">
              <span
                className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: `${accent.hex}20`,
                  color: accent.hex
                }}
              >
                Guía {viewNumber}/{MAX_GUIDE_VIEWS}
                {isLastTime ? ' · Última vez' : ''}
              </span>
            </div>
            <h3 className="text-xs font-black mt-1 leading-snug">{content.title}</h3>
            <p className={`text-[11px] leading-relaxed mt-0.5 ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
              {content.description}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => dismissTipForSession(tipId)}
          className={`p-1 rounded-lg transition-colors flex-shrink-0 ${
            isDark ? 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800' : 'text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100'
          }`}
          title="Ocultar por ahora"
          aria-label="Ocultar guía por ahora"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {!compact && content.steps.length > 0 && (
        <ul className="space-y-1.5 pl-1">
          {content.steps.map((step, index) => (
            <li
              key={index}
              className={`text-[11px] leading-snug flex items-start gap-2 ${
                isDark ? 'text-zinc-300' : 'text-zinc-700'
              }`}
            >
              <span
                className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
                style={{ backgroundColor: accent.hex }}
              />
              <span>{step}</span>
            </li>
          ))}
        </ul>
      )}

      <div
        className={`flex items-center justify-between gap-2 pt-2 border-t ${
          isDark ? 'border-zinc-800/80' : 'border-zinc-200/80'
        }`}
      >
        <button
          type="button"
          onClick={disableGuide}
          className={`text-[10px] font-semibold flex items-center gap-1 transition-colors ${
            isDark ? 'text-zinc-500 hover:text-zinc-300' : 'text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <EyeOff className="w-3 h-3" />
          Desactivar guía
        </button>

        <button
          type="button"
          onClick={() => dismissTipForSession(tipId)}
          style={{ backgroundColor: `${accent.hex}20`, color: accent.hex }}
          className="px-3 py-1 rounded-xl text-[11px] font-black flex items-center gap-1 active:scale-95 transition-transform"
        >
          <Check className="w-3 h-3" />
          Entendido
        </button>
      </div>
    </aside>
  );
};
