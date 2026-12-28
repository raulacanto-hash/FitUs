import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { WorkoutSettings } from '../types/workout';
import { WorkoutSettingsUpdater } from '../hooks/useWorkoutSettings';
import { ALL_GUIDE_TIP_IDS, GuideTipId, MAX_GUIDE_VIEWS } from '../data/guideContent';

interface GuideContextValue {
  guideEnabled: boolean;
  guideViews: Record<string, number>;
  maxViews: number;
  resetVersion: number;
  isTourOpen: boolean;
  isTourManual: boolean;
  tourViewNumber: number | null;
  hasAnyViews: boolean;
  allTipsCompleted: boolean;
  claimTip: (tipId: GuideTipId) => number | null;
  getTipViewNumber: (tipId: GuideTipId) => number | null;
  isTipDismissed: (tipId: GuideTipId) => boolean;
  dismissTipForSession: (tipId: GuideTipId) => void;
  openTourManual: () => void;
  closeTour: () => void;
  setGuideEnabled: (enabled: boolean) => void;
  disableGuide: () => void;
  resetGuide: () => void;
}

const GuideContext = createContext<GuideContextValue | undefined>(undefined);

interface GuideProviderProps {
  settings: WorkoutSettings;
  onUpdateSettings: (updates: WorkoutSettingsUpdater) => void;
  children: React.ReactNode;
}

export const GuideProvider: React.FC<GuideProviderProps> = ({
  settings,
  onUpdateSettings,
  children
}) => {
  const guideEnabled = settings.guideEnabled !== false;
  const guideViews = settings.guideViews ?? {};

  // Mantiene el conteo por sesión (evita doble conteo con React StrictMode
  // y al cambiar entre pestañas durante la misma visita a la app).
  const claimedInSessionRef = useRef<Map<GuideTipId, number>>(new Map());
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const [sessionTipViews, setSessionTipViews] = useState<Partial<Record<GuideTipId, number>>>({});
  const [dismissedInSession, setDismissedInSession] = useState<Record<string, boolean>>({});
  const [resetVersion, setResetVersion] = useState(0);
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [isTourManual, setIsTourManual] = useState(false);
  const [tourViewNumber, setTourViewNumber] = useState<number | null>(null);

  const claimTip = useCallback(
    (tipId: GuideTipId): number | null => {
      const currentSettings = settingsRef.current;
      if (currentSettings.guideEnabled === false) {
        return null;
      }

      const existingSessionView = claimedInSessionRef.current.get(tipId);
      if (existingSessionView !== undefined) {
        return existingSessionView;
      }

      const persistedCount = currentSettings.guideViews?.[tipId] ?? 0;
      if (persistedCount >= MAX_GUIDE_VIEWS) {
        return null;
      }

      const nextCount = persistedCount + 1;
      claimedInSessionRef.current.set(tipId, nextCount);
      setSessionTipViews((prev) =>
        prev[tipId] === nextCount ? prev : { ...prev, [tipId]: nextCount }
      );

      onUpdateSettings((prev) => {
        const prevCount = prev.guideViews?.[tipId] ?? 0;
        const clamped = Math.min(MAX_GUIDE_VIEWS, Math.max(prevCount, nextCount));
        return {
          guideViews: {
            ...(prev.guideViews ?? {}),
            [tipId]: clamped
          }
        };
      });

      return nextCount;
    },
    [onUpdateSettings]
  );

  // Muestra el recorrido rápido automáticamente las primeras 2 veces que entra un usuario nuevo.
  useEffect(() => {
    if (!guideEnabled) return;
    if (claimedInSessionRef.current.has('welcome_tour')) return;

    const viewNum = claimTip('welcome_tour');
    if (viewNum !== null) {
      setTourViewNumber(viewNum);
      setIsTourManual(false);
      setIsTourOpen(true);
    }
  }, [claimTip, guideEnabled, resetVersion]);

  const getTipViewNumber = useCallback(
    (tipId: GuideTipId): number | null => {
      if (!guideEnabled) return null;
      return sessionTipViews[tipId] ?? claimedInSessionRef.current.get(tipId) ?? null;
    },
    [guideEnabled, sessionTipViews]
  );

  const isTipDismissed = useCallback(
    (tipId: GuideTipId): boolean => Boolean(dismissedInSession[tipId]),
    [dismissedInSession]
  );

  const dismissTipForSession = useCallback((tipId: GuideTipId) => {
    setDismissedInSession((prev) => ({ ...prev, [tipId]: true }));
  }, []);

  const openTourManual = useCallback(() => {
    setIsTourManual(true);
    setTourViewNumber(null);
    setIsTourOpen(true);
  }, []);

  const closeTour = useCallback(() => {
    setIsTourOpen(false);
    setIsTourManual(false);
  }, []);

  const hasAnyViews = useMemo(
    () => ALL_GUIDE_TIP_IDS.some((id) => (guideViews[id] ?? 0) > 0),
    [guideViews]
  );

  const allTipsCompleted = useMemo(
    () => ALL_GUIDE_TIP_IDS.every((id) => (guideViews[id] ?? 0) >= MAX_GUIDE_VIEWS),
    [guideViews]
  );

  const setGuideEnabled = useCallback(
    (enabled: boolean) => {
      if (!enabled) {
        onUpdateSettings({ guideEnabled: false });
        if (!isTourManual) {
          setIsTourOpen(false);
        }
        return;
      }

      const currentViews = settingsRef.current.guideViews ?? {};
      const allExhausted = ALL_GUIDE_TIP_IDS.every(
        (id) => (currentViews[id] ?? 0) >= MAX_GUIDE_VIEWS
      );

      if (allExhausted) {
        claimedInSessionRef.current.clear();
        setSessionTipViews({});
        setDismissedInSession({});
        onUpdateSettings({ guideEnabled: true, guideViews: {} });
        setResetVersion((v) => v + 1);
      } else {
        setDismissedInSession({});
        onUpdateSettings({ guideEnabled: true });
      }
    },
    [isTourManual, onUpdateSettings]
  );

  const disableGuide = useCallback(() => {
    setGuideEnabled(false);
  }, [setGuideEnabled]);

  const resetGuide = useCallback(() => {
    claimedInSessionRef.current.clear();
    setSessionTipViews({});
    setDismissedInSession({});
    onUpdateSettings({ guideEnabled: true, guideViews: {} });
    setResetVersion((v) => v + 1);
  }, [onUpdateSettings]);

  const value = useMemo<GuideContextValue>(
    () => ({
      guideEnabled,
      guideViews,
      maxViews: MAX_GUIDE_VIEWS,
      resetVersion,
      isTourOpen,
      isTourManual,
      tourViewNumber,
      hasAnyViews,
      allTipsCompleted,
      claimTip,
      getTipViewNumber,
      isTipDismissed,
      dismissTipForSession,
      openTourManual,
      closeTour,
      setGuideEnabled,
      disableGuide,
      resetGuide
    }),
    [
      allTipsCompleted,
      claimTip,
      closeTour,
      disableGuide,
      dismissTipForSession,
      getTipViewNumber,
      guideEnabled,
      guideViews,
      hasAnyViews,
      isTipDismissed,
      isTourManual,
      isTourOpen,
      openTourManual,
      resetGuide,
      resetVersion,
      setGuideEnabled,
      tourViewNumber
    ]
  );

  return <GuideContext.Provider value={value}>{children}</GuideContext.Provider>;
};

export function useGuide(): GuideContextValue {
  const context = useContext(GuideContext);
  if (!context) {
    throw new Error('useGuide debe usarse dentro de GuideProvider');
  }
  return context;
}
