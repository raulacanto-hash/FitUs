import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Plus,
  RotateCcw,
  Trash2,
  FileText,
  Calendar,
  Trophy
} from 'lucide-react';
import { WorkoutExercise, WorkoutSession, WorkoutSet } from '../../types/workout';
import { RestTimerState } from '../../hooks/useRestTimer';
import { QuickTimerBar } from './QuickTimerBar';
import { GuideTip } from '../guide/GuideTip';
import { useTheme } from '../../context/ThemeContext';

interface ExerciseDetailModalProps {
  exercise: WorkoutExercise | null;
  timer: RestTimerState;
  timerFontScale?: number;
  onClose: () => void;
  onUpdateExercise: (exercise: WorkoutExercise) => void;
  onRegisterSet: (setId: string, rir?: string) => void;
  onUnregisterSet: (setId: string) => void;
  inputFontScale?: number;
  history?: WorkoutSession[]; 
  currentSessionId?: string;
}

export const ExerciseDetailModal: React.FC<ExerciseDetailModalProps> = ({
  exercise,
  timer,
  timerFontScale = 1,
  onClose,
  onUpdateExercise,
  onRegisterSet,
  onUnregisterSet,
  inputFontScale = 1,
  history = [],
  currentSessionId
}) => {
  const { accent, isDark } = useTheme();
  const [showWarmup, setShowWarmup] = useState(true);
  const [selectedSetId, setSelectedSetId] = useState<string | null>(null);
  const [showRirModal, setShowRirModal] = useState(false);
  const [targetRirSetId, setTargetRirSetId] = useState<string | null>(null);
  const inputFontSize = `${Math.round(15 * inputFontScale)}px`;

  // Al abrir un ejercicio, seleccionamos la siguiente serie pendiente.
  useEffect(() => {
    if (!exercise) {
      setSelectedSetId(null);
      return;
    }
    const workingSets = exercise.sets.filter((set) => !set.isWarmup);
    const nextWorking = workingSets.find((set) => !set.completed);
    const nextAny = exercise.sets.find((set) => !set.completed);
    const fallback = workingSets[0] ?? exercise.sets[0];
    setSelectedSetId((nextWorking ?? nextAny ?? fallback)?.id ?? null);
  }, [exercise?.id]);

  if (!exercise) return null;

  const lastExerciseSession = (history ?? [])
    .filter((session) => session.id !== currentSessionId)
    .slice()
    .sort((a, b) => (b.updatedAt ?? b.startTime ?? 0) - (a.updatedAt ?? a.startTime ?? 0))
    .flatMap((session) => session.exercises ?? [])
    .find((sessionExercise) => sessionExercise.name.trim().toLowerCase() === exercise.name.trim().toLowerCase()) ?? null;

  const allHistoricalSets = (history ?? [])
    .flatMap((session) => session.exercises ?? [])
    .filter((sessionExercise) => sessionExercise.name.trim().toLowerCase() === exercise.name.trim().toLowerCase())
    .flatMap((sessionExercise) => sessionExercise.sets ?? []);

  const allExerciseSets = [...allHistoricalSets, ...exercise.sets];

  const maxWeight = allExerciseSets.reduce((max, set) => {
    const w = typeof set.weight === 'number' ? set.weight : Number(set.weight) || 0;
    return w > max ? w : max;
  }, 0);

  const warmupSets = exercise.sets.filter((set) => set.isWarmup);
  const workingSets = exercise.sets.filter((set) => !set.isWarmup);
  const selectedSet = exercise.sets.find((set) => set.id === selectedSetId) ?? null;
  const selectedSetLabel = selectedSet
    ? selectedSet.isWarmup
      ? `calentamiento #${warmupSets.findIndex((set) => set.id === selectedSet.id) + 1}`
      : `serie #${workingSets.findIndex((set) => set.id === selectedSet.id) + 1}`
    : null;
  const canRegister = Boolean(selectedSet && !selectedSet.completed);

  const updateSets = (sets: WorkoutSet[]) => {
    onUpdateExercise({ ...exercise, sets });
  };

  const handleUpdateSet = (setId: string, field: 'weight' | 'reps', value: string) => {
    const parsed = value === '' ? '' : Math.max(0, Number(value));
    updateSets(exercise.sets.map((set) => (set.id === setId ? { ...set, [field]: parsed } : set)));
  };

  const handleAddWorkingSet = () => {
    const lastWorking = workingSets[workingSets.length - 1];
    const newSet: WorkoutSet = {
      id: `st-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      weight: lastWorking?.weight ?? 40,
      reps: lastWorking?.reps ?? 8,
      completed: false,
      isWarmup: false
    };
    updateSets([...exercise.sets, newSet]);
    setSelectedSetId(newSet.id);
  };

  const handleAddWarmupSet = () => {
    const newSet: WorkoutSet = {
      id: `st-warmup-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      weight: 20,
      reps: 12,
      completed: false,
      isWarmup: true
    };
    updateSets([newSet, ...exercise.sets]);
    setSelectedSetId(newSet.id);
  };

  const handleRemoveSet = (setId: string) => {
    if (exercise.sets.length <= 1) return;
    if (!window.confirm('¿Eliminar esta serie?')) return;
    updateSets(exercise.sets.filter((set) => set.id !== setId));
    if (selectedSetId === setId) {
      setSelectedSetId(null);
    }
  };

  const handleRegister = () => {
    if (!selectedSet || selectedSet.completed) return;
    setTargetRirSetId(selectedSet.id);
    setShowRirModal(true);
  };

  const handleConfirmRir = (rir?: string) => {
    const targetId = targetRirSetId || selectedSetId;
    if (!targetId) {
      setShowRirModal(false);
      return;
    }

    const setItem = exercise.sets.find((s) => s.id === targetId);
    if (!setItem) {
      setShowRirModal(false);
      return;
    }

    if (setItem.completed) {
      // Modificando RIR de una serie ya registrada
      const rpeValue = rir === '1-2 reps' ? 8.5 : rir === '3-4 reps' ? 7 : rir === '5 o más' ? 5 : undefined;
      const updatedSets = exercise.sets.map((s) =>
        s.id === targetId ? { ...s, rir, rpe: rpeValue } : s
      );
      updateSets(updatedSets);
      setShowRirModal(false);
      setTargetRirSetId(null);
      return;
    }

    // Registrando una nueva serie con RIR
    onRegisterSet(targetId, rir);

    const nextWorking = exercise.sets.find(
      (set) => !set.isWarmup && !set.completed && set.id !== targetId
    );
    const nextAny = exercise.sets.find(
      (set) => !set.completed && set.id !== targetId
    );
    setSelectedSetId((nextWorking ?? nextAny)?.id ?? null);
    setShowRirModal(false);
    setTargetRirSetId(null);
  };

  const handleUnregister = () => {
    if (!selectedSet?.completed) return;
    if (!window.confirm('¿Desmarcar esta serie? Dejará de contar como registrada.')) return;
    onUnregisterSet(selectedSet.id);
  };

  const renderSetRow = (set: WorkoutSet, index: number) => {
    const isSelected = selectedSetId === set.id;
    return (
      <div
        key={set.id}
        onClick={() => setSelectedSetId(set.id)}
        className={`grid grid-cols-12 items-center gap-1.5 px-2.5 py-2 rounded-2xl border transition-all cursor-pointer ${
          isSelected
            ? isDark
              ? 'bg-zinc-900/90'
              : 'bg-white'
            : set.completed
              ? isDark
                ? 'bg-zinc-900/60 border-zinc-800'
                : 'bg-zinc-100 border-zinc-300'
              : isDark
                ? 'bg-zinc-950/60 border-zinc-800/70'
                : 'bg-zinc-50 border-zinc-200'
        }`}
        style={isSelected ? { borderColor: accent.hex } : undefined}
        aria-selected={isSelected}
      >
        <div className="col-span-2 flex flex-col justify-center min-w-0">
          <span
            className="font-mono text-xs font-bold flex items-center gap-1"
            style={{ color: set.completed ? accent.hex : isDark ? '#a1a1aa' : '#52525b' }}
          >
            #{index + 1}
            {set.completed && <Check className="w-3 h-3 flex-shrink-0" />}
          </span>
          {set.completed && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                setTargetRirSetId(set.id);
                setShowRirModal(true);
              }}
              className={`text-[9px] font-mono font-bold leading-tight truncate px-1 py-0.5 rounded mt-0.5 transition-colors text-left ${
                set.rir === '1-2 reps'
                  ? 'text-emerald-400 bg-emerald-500/15 hover:bg-emerald-500/25'
                  : set.rir === '3-4 reps'
                    ? 'text-amber-400 bg-amber-500/15 hover:bg-amber-500/25'
                    : set.rir === '5 o más'
                      ? 'text-blue-400 bg-blue-500/15 hover:bg-blue-500/25'
                      : isDark
                        ? 'text-zinc-400 bg-zinc-800 hover:bg-zinc-700'
                        : 'text-zinc-600 bg-zinc-200 hover:bg-zinc-300'
              }`}
              title="Pulsar para cambiar RIR"
            >
              {set.rir ? set.rir : '+RIR'}
            </button>
          )}
        </div>

        <div className="col-span-4 px-0.5">
          <input
            type="number"
            inputMode="numeric"
            value={set.reps}
            onChange={(event) => handleUpdateSet(set.id, 'reps', event.target.value)}
            onFocus={() => setSelectedSetId(set.id)}
            className={`w-full rounded-xl py-2 px-1 text-center font-bold focus:outline-none ${
              isDark
                ? 'bg-zinc-800/80 border border-zinc-700/60 text-white'
                : 'bg-white border border-zinc-300 text-zinc-900'
            }`}
            style={{ fontSize: inputFontSize }}
            aria-label={`Repeticiones serie ${index + 1}`}
          />
        </div>

        <div className="col-span-4 px-0.5">
          <input
            type="number"
            step="any"
            inputMode="decimal"
            value={set.weight}
            onChange={(event) => handleUpdateSet(set.id, 'weight', event.target.value)}
            onFocus={() => setSelectedSetId(set.id)}
            className={`w-full rounded-xl py-2 px-1 text-center font-bold focus:outline-none ${
              isDark
                ? 'bg-zinc-800/80 border border-zinc-700/60 text-white'
                : 'bg-white border border-zinc-300 text-zinc-900'
            }`}
            style={{ fontSize: inputFontSize }}
            aria-label={`Carga serie ${index + 1}`}
          />
        </div>

        <div className="col-span-2 flex justify-end">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              handleRemoveSet(set.id);
            }}
            disabled={exercise.sets.length <= 1}
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors disabled:opacity-30 ${
              isDark ? 'text-zinc-500 hover:text-red-400' : 'text-zinc-400 hover:text-red-600'
            }`}
            title="Eliminar serie"
            aria-label={`Eliminar serie ${index + 1}`}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[70] bg-zinc-950/90 backdrop-blur-md flex items-stretch sm:items-center justify-center p-0 sm:p-3 animate-in fade-in duration-200">
      <div className={`border max-w-lg w-full h-full sm:h-[92vh] flex flex-col shadow-2xl overflow-hidden sm:rounded-3xl ${
        isDark ? 'bg-zinc-900 border-zinc-800 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-900'
      }`}>
        {/* Header con botón atrás y título */}
        <div className={`p-4 border-b flex justify-between items-center flex-shrink-0 ${isDark ? 'border-zinc-800' : 'border-zinc-200'}`}>
          <button
            type="button"
            onClick={onClose}
            className={`p-1.5 rounded-xl transition-colors ${
              isDark ? 'hover:bg-zinc-800/40 text-zinc-400 hover:text-white' : 'hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900'
            }`}
            aria-label="Volver a la sesión"
            title="Volver a la sesión"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <h2 className="text-base font-black truncate max-w-[240px]">
            {exercise.name}
          </h2>

          <span className="w-9" aria-hidden="true" />
        </div>

        {/* Temporizador de descanso integrado en la captura */}
        <div className="px-4 pt-3 flex-shrink-0">
          <div className={`rounded-2xl border px-3 py-2 ${
            isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-zinc-50 border-zinc-200'
          }`}>
            <QuickTimerBar timer={timer} fontScale={timerFontScale} embedded />
          </div>
        </div>

          {/* Contenido scrolleable */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
          {/* Guía temporal de captura de series */}
          <GuideTip tipId="exercise_detail" />

          {/* Sets de calentamiento */}
          <div className="space-y-2">
            <div className="flex justify-between items-start gap-2 text-xs">
              <div>
                <span className={`font-bold uppercase tracking-wider text-[11px] block ${
                  isDark ? 'text-zinc-400' : 'text-zinc-500'
                }`}>
                  Sets de calentamiento
                </span>
                <span className="text-[10px] text-zinc-500">
                  Peso ligero para preparar el músculo (opcional)
                </span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0 pt-0.5">
                <button
                  type="button"
                  onClick={handleAddWarmupSet}
                  className="font-bold text-[11px] flex items-center gap-0.5"
                  style={{ color: accent.hex }}
                >
                  <Plus className="w-3 h-3" /> Añadir
                </button>
                {warmupSets.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowWarmup(!showWarmup)}
                    className="font-bold text-[11px] text-zinc-400"
                  >
                    {showWarmup ? 'Ocultar' : 'Mostrar'}
                  </button>
                )}
              </div>
            </div>

            {showWarmup && (
              <div className="space-y-1.5">
                <div className="grid grid-cols-12 text-[10px] font-semibold text-zinc-500 px-2.5 text-center uppercase tracking-wider">
                  <span className="col-span-2 text-left">SERIE</span>
                  <span className="col-span-4">REPS</span>
                  <span className="col-span-4">TOTAL KG</span>
                  <span className="col-span-2 text-right" />
                </div>

                {warmupSets.length === 0 ? (
                  <p className="text-[11px] italic text-zinc-500 px-1">
                    Sin sets de calentamiento.
                  </p>
                ) : (
                  warmupSets.map((set, index) => renderSetRow(set, index))
                )}
              </div>
            )}
          </div>

          {/* Series efectivas */}
          <div className="space-y-2 pt-1">
            <div className="flex justify-between items-start gap-2 text-xs">
              <div>
                <span className={`font-bold uppercase tracking-wider text-[11px] block ${isDark ? 'text-white' : 'text-zinc-900'}`}>
                  Series efectivas
                </span>
                <span className="text-[10px] text-zinc-500">
                  Tus series principales: ajusta reps y peso, luego pulsa Registrar
                </span>
              </div>
              <span className={`text-[10px] font-mono flex items-center gap-0.5 flex-shrink-0 ${
                isDark ? 'text-amber-400' : 'text-amber-600'
              }`}>
                ↗ Progresión
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="grid grid-cols-12 text-[10px] font-semibold text-zinc-500 px-2.5 text-center uppercase tracking-wider">
                <span className="col-span-2 text-left">SERIE</span>
                <span className="col-span-4">REPS</span>
                <span className="col-span-4">TOTAL KG</span>
                <span className="col-span-2 text-right" />
              </div>

              {workingSets.length === 0 ? (
                <p className="text-[11px] italic text-zinc-500 px-1">
                  Aún no hay series efectivas. Agrega una serie para comenzar.
                </p>
              ) : (
                workingSets.map((set, index) => renderSetRow(set, index))
              )}

              <button
                type="button"
                onClick={handleAddWorkingSet}
                className={`w-full py-2.5 border border-dashed rounded-2xl text-xs font-bold flex items-center justify-center gap-1 transition-colors ${
                  isDark
                    ? 'border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white'
                    : 'border-zinc-300 hover:border-zinc-400 text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <Plus className="w-4 h-4" style={{ color: accent.hex }} /> Añadir serie
              </button>
            </div>
          </div>

          {/* Notas */}
          <div className={`p-3 rounded-2xl border ${isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-zinc-50 border-zinc-200'}`}>
            <span className="text-[11px] font-bold text-zinc-400 flex items-center gap-1 mb-1">
              <FileText className="w-3.5 h-3.5" /> Notas del ejercicio
            </span>
            <input
              type="text"
              value={exercise.notes ?? ''}
              onChange={(event) => onUpdateExercise({ ...exercise, notes: event.target.value })}
              placeholder="No se han añadido notas..."
              className={`w-full bg-transparent text-xs placeholder-zinc-500 focus:outline-none ${
                isDark ? 'text-zinc-300' : 'text-zinc-900'
              }`}
            />
          </div>

          {/* 👇 ÚLTIMA SESIÓN DINÁMICA */}
          {lastExerciseSession && lastExerciseSession.sets.length > 0 && (
            <div className={`p-3.5 rounded-2xl border space-y-2 ${isDark ? 'bg-zinc-950/80 border-zinc-800' : 'bg-zinc-100 border-zinc-200'}`}>
              <div className="flex justify-between items-center text-xs">
                <div className="flex items-center gap-1.5 font-bold">
                  <Calendar className="w-3.5 h-3.5" style={{ color: accent.hex }} />
                  <span>Última Sesión Registrada</span>
                </div>
                <span className={`text-[10px] font-mono font-bold ${
                  isDark ? 'text-lime-400' : 'text-lime-600'
                }`}>
                  Esfuerzo: {lastExerciseSession.sets.find((s) => s.rir)?.rir || (lastExerciseSession.sets[0]?.rpe ? `${lastExerciseSession.sets[0].rpe} RIR` : '1-2 RIR')}
                </span>
              </div>

              <div className={`grid grid-cols-2 gap-1.5 text-[11px] font-mono pt-1 ${
                isDark ? 'text-zinc-400' : 'text-zinc-600'
              }`}>
                {lastExerciseSession.sets.map((set, index) => (
                  <div key={set.id || index}>
                    Serie {index + 1}: <strong className={isDark ? 'text-white' : 'text-zinc-900'}>
                      {set.weight ? `${set.weight} kg` : '-'} × {set.reps || '-'} reps
                    </strong>
                    {set.rir && (
                      <span className="ml-1 text-[10px] font-semibold text-emerald-400">
                        ({set.rir})
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {/* Peso máx. registrado del ejercicio */}
              {maxWeight > 0 && (
                <div className={`pt-2 mt-1 border-t flex items-center justify-between text-[11px] font-mono ${
                  isDark ? 'border-zinc-800/80 text-zinc-400' : 'border-zinc-200 text-zinc-600'
                }`}>
                  <span className="flex items-center gap-1.5 font-bold">
                    <Trophy className="w-3.5 h-3.5 text-amber-400" />
                    Peso máx. registrado
                  </span>
                  <span className={`font-black text-xs px-2 py-0.5 rounded-lg border ${
                    isDark
                      ? 'text-amber-400 bg-amber-500/10 border-amber-500/25'
                      : 'text-amber-700 bg-amber-50 border-amber-200'
                  }`}>
                    {maxWeight} kg
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer fijo: registrar serie y volver */}
        <div className={`p-4 border-t flex items-center gap-2 flex-shrink-0 ${
          isDark ? 'border-zinc-800 bg-zinc-900' : 'border-zinc-200 bg-white'
        }`}>
          {selectedSet?.completed ? (
            <button
              type="button"
              onClick={handleUnregister}
              className={`flex-1 py-3.5 rounded-full font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 border active:scale-95 transition-all ${
                isDark
                  ? 'border-red-500/40 text-red-300 hover:bg-red-950/30'
                  : 'border-red-300 text-red-600 hover:bg-red-50'
              }`}
              title="Desmarcar la serie seleccionada"
            >
              <RotateCcw className="w-4 h-4" /> Desmarcar serie
            </button>
          ) : (
            <button
              type="button"
              onClick={handleRegister}
              disabled={!canRegister}
              style={canRegister ? { backgroundColor: accent.hex } : undefined}
              className={`flex-1 py-3.5 rounded-full font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl active:scale-95 transition-all disabled:cursor-not-allowed ${
                canRegister
                  ? accent.contrastText
                  : isDark
                    ? 'bg-zinc-800 text-zinc-500'
                    : 'bg-zinc-200 text-zinc-500'
              }`}
              title={canRegister ? 'Marcar esta serie como registrada e indicar esfuerzo (RIR)' : 'Selecciona una serie pendiente'}
            >
              <Check className="w-4 h-4" />
              {selectedSet && selectedSetLabel
                ? `Registrar ${selectedSetLabel}`
                : 'Todas las series registradas'}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className={`px-4 h-12 rounded-full border flex items-center justify-center text-xs font-bold transition-colors flex-shrink-0 ${
              isDark
                ? 'border-zinc-700 text-zinc-200 hover:bg-zinc-800'
                : 'border-zinc-300 text-zinc-700 hover:bg-zinc-100'
            }`}
            title="Volver a la lista de ejercicios"
            aria-label="Volver a la sesión"
          >
            Listo
          </button>
        </div>

        {/* Modal de selección de RIR */}
        {showRirModal && (
          <div className="fixed inset-0 z-[80] bg-zinc-950/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
            <div
              className={`w-full max-w-sm rounded-3xl p-5 border shadow-2xl space-y-4 animate-in zoom-in-95 duration-200 ${
                isDark ? 'bg-zinc-900 border-zinc-800 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-900'
              }`}
            >
              <div className="text-center space-y-1">
                <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-400">
                  Nivel de esfuerzo (opcional)
                </span>
                <h3 className="text-base font-black">
                  ¿Qué tan exigente fue esta serie?
                </h3>
                <p className={`text-xs leading-relaxed ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  Elige cuántas repeticiones más podrías haber hecho con buena técnica (RIR). Si eres nuevo, puedes omitirlo.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleConfirmRir('1-2 reps')}
                  className="w-full py-3 px-4 rounded-2xl font-bold text-xs flex items-center justify-between border transition-all active:scale-95 bg-emerald-500/10 border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/20"
                >
                  <span className="flex items-center gap-2.5 text-left">
                    <span className="w-3 h-3 rounded-full bg-emerald-500 flex-shrink-0" />
                    <span>
                      <span className="text-sm font-black block">Muy exigente</span>
                      <span className="text-[10px] font-normal opacity-80">Te quedaban 1-2 reps</span>
                    </span>
                  </span>
                  <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-emerald-500/90">
                    Casi al límite
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleConfirmRir('3-4 reps')}
                  className="w-full py-3 px-4 rounded-2xl font-bold text-xs flex items-center justify-between border transition-all active:scale-95 bg-amber-500/10 border-amber-500/40 text-amber-400 hover:bg-amber-500/20"
                >
                  <span className="flex items-center gap-2.5 text-left">
                    <span className="w-3 h-3 rounded-full bg-amber-500 flex-shrink-0" />
                    <span>
                      <span className="text-sm font-black block">Retador pero controlado</span>
                      <span className="text-[10px] font-normal opacity-80">Te quedaban 3-4 reps</span>
                    </span>
                  </span>
                  <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-amber-500/90">
                    Moderado
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleConfirmRir('5 o más')}
                  className="w-full py-3 px-4 rounded-2xl font-bold text-xs flex items-center justify-between border transition-all active:scale-95 bg-blue-500/10 border-blue-500/40 text-blue-400 hover:bg-blue-500/20"
                >
                  <span className="flex items-center gap-2.5 text-left">
                    <span className="w-3 h-3 rounded-full bg-blue-500 flex-shrink-0" />
                    <span>
                      <span className="text-sm font-black block">Suave / ligero</span>
                      <span className="text-[10px] font-normal opacity-80">Podías hacer 5 o más</span>
                    </span>
                  </span>
                  <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-blue-500/90">
                    Bajo esfuerzo
                  </span>
                </button>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-zinc-800/40">
                <button
                  type="button"
                  onClick={() => handleConfirmRir()}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                    isDark ? 'text-zinc-300 hover:text-white bg-zinc-800/70 hover:bg-zinc-800' : 'text-zinc-700 hover:text-zinc-900 bg-zinc-100 hover:bg-zinc-200'
                  }`}
                >
                  Guardar sin esfuerzo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowRirModal(false);
                    setTargetRirSetId(null);
                  }}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-colors ${
                    isDark ? 'border-zinc-800 text-zinc-400 hover:bg-zinc-800' : 'border-zinc-300 text-zinc-600 hover:bg-zinc-100'
                  }`}
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
