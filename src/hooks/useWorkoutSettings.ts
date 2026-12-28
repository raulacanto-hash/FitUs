import { useState, useEffect, useCallback } from 'react';
import { WorkoutSettings } from '../types/workout';
import { WORKOUT_SETTINGS_DEFAULTS } from '../data/workoutSettingsDefaults';
import { APP_STORAGE_KEYS } from '../utils/appData';
import { getStoredItem, setStoredItem } from '../utils/storage';

export type WorkoutSettingsUpdater =
  | Partial<WorkoutSettings>
  | ((prev: WorkoutSettings) => Partial<WorkoutSettings>);

export function useWorkoutSettings() {
  const [settings, setSettings] = useState<WorkoutSettings>(() => {
    const stored = getStoredItem<Partial<WorkoutSettings>>(
      APP_STORAGE_KEYS.WORKOUT_SETTINGS,
      {}
    );
    // Mezclamos con los valores por defecto para que los ajustes nuevos
    // (escala de letra, guía temporal, etc.) existan aunque la copia guardada sea anterior.
    return {
      ...WORKOUT_SETTINGS_DEFAULTS,
      ...stored,
      guideViews: {
        ...WORKOUT_SETTINGS_DEFAULTS.guideViews,
        ...(stored.guideViews ?? {})
      }
    };
  });

  useEffect(() => {
    setStoredItem(APP_STORAGE_KEYS.WORKOUT_SETTINGS, settings);
  }, [settings]);

  const updateSettings = useCallback((updates: WorkoutSettingsUpdater) => {
    setSettings((prev) => {
      const patch = typeof updates === 'function' ? updates(prev) : updates;
      return {
        ...prev,
        ...patch,
        updatedAt: Date.now()
      };
    });
  }, []);

  return { settings, updateSettings };
}
