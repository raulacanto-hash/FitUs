import React, { useState } from 'react'; // <-- Añadido useState
import { Calendar, Clock, Edit, Trash2, FileText, CopyPlus, ChevronDown, ChevronUp } from 'lucide-react'; // <-- Añadidos los iconos de flechas
import { WorkoutSession } from '../../types/workout';
import { formatDisplayDate } from '../../utils/dates';
import { formatDuration } from '../../utils/duration';
import { useTheme } from '../../context/ThemeContext';

interface WorkoutHistoryCardProps {
  workout: WorkoutSession;
  onEdit: (workout: WorkoutSession) => void;
  onDelete: (workoutId: string) => void;
  onConvertToRoutine: (workout: WorkoutSession) => void;
  defaultExpanded?: boolean;
}

export const WorkoutHistoryCard: React.FC<WorkoutHistoryCardProps> = ({
  workout,
  onEdit,
  onDelete,
  onConvertToRoutine,
  defaultExpanded = false
}) => {
  const { accent, isDark } = useTheme();
  const canConvertToRoutine = Boolean(workout.exercises && workout.exercises.length > 0);

  // Estado para controlar si la tarjeta completa está expandida o contraída
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  // Estado para controlar qué ejercicios individuales están contraídos
  const [collapsedExerciseIds, setCollapsedExerciseIds] = useState<Set<string>>(new Set());

  const exercises = workout.exercises ?? [];
  const allCollapsed = exercises.length > 0 && exercises.every((ex) => collapsedExerciseIds.has(ex.id));

  const toggleExercise = (exerciseId: string) => {
    setCollapsedExerciseIds((prev) => {
      const next = new Set(prev);
      if (next.has(exerciseId)) {
        next.delete(exerciseId);
      } else {
        next.add(exerciseId);
      }
      return next;
    });
  };

  const toggleAllExercises = () => {
    if (allCollapsed) {
      setCollapsedExerciseIds(new Set());
    } else {
      setCollapsedExerciseIds(new Set(exercises.map((ex) => ex.id)));
    }
  };

  return (
    <div className={`p-4 rounded-3xl border space-y-3 transition-all ${
      isDark 
        ? 'bg-zinc-900/80 border-zinc-800/80 backdrop-blur-md' 
        : 'bg-white border-zinc-200 shadow-sm'
    }`}>
      
      <div className="flex justify-between items-start pb-2.5" style={{ borderBottom: isExpanded ? `1px solid ${isDark ? '#27272a' : '#e4e4e7'}` : 'none' }}>
        
        {/* Hacemos el área del título/fecha clickable */}
        <div 
          className="flex-1 cursor-pointer pr-2" 
          onClick={() => setIsExpanded(!isExpanded)}
          role="button"
          tabIndex={0}
          aria-expanded={isExpanded}
        >
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-sm">{workout.routineName}</h3>
            {/* Icono indicador de estado */}
            {isExpanded ? (
              <ChevronUp className="w-4 h-4 text-zinc-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-zinc-400" />
            )}
          </div>
          
          <div className="flex items-center gap-3 text-xs text-zinc-400 mt-1">
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" style={{ color: accent.hex }} /> {formatDisplayDate(workout.date)}
            </span>
            <span className="flex items-center gap-1 font-mono">
              <Clock className="w-3 h-3" style={{ color: accent.hex }} /> {formatDuration(workout.durationMinutes ?? 45)}
            </span>
          </div>
        </div>

        {/* Botones de acción (siempre visibles) */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(workout)}
            className={`p-1.5 rounded-xl transition-colors ${
              isDark 
                ? 'text-zinc-400 hover:text-white bg-zinc-800/60 hover:bg-zinc-800' 
                : 'text-zinc-600 hover:text-zinc-900 bg-zinc-100 hover:bg-zinc-200'
            }`}
            title="Editar entrenamiento"
          >
            <Edit className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(workout.id)}
            className={`p-1.5 rounded-xl transition-colors ${
              isDark 
                ? 'text-zinc-400 hover:text-red-400 bg-zinc-800/60 hover:bg-zinc-800' 
                : 'text-zinc-400 hover:text-red-600 bg-zinc-100 hover:bg-zinc-200'
            }`}
            title="Eliminar registro"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ENVOLVEMOS EL RESTO DEL CONTENIDO EN UNA CONDICIÓN */}
      {isExpanded && (
        <div className="space-y-3 animate-in slide-in-from-top-2 duration-200">
          
          {/* Cabecera de ejercicios con opción para contraer/expandir todos */}
          <div className="flex items-center justify-between text-xs pt-0.5">
            <span className="font-bold uppercase tracking-wider text-[10px] text-zinc-400">
              Ejercicios ({exercises.length})
            </span>
            {exercises.length > 1 && (
              <button
                type="button"
                onClick={toggleAllExercises}
                className="text-[11px] font-bold transition-opacity hover:opacity-80 cursor-pointer"
                style={{ color: accent.hex }}
              >
                {allCollapsed ? 'Expandir todos' : 'Contraer todos'}
              </button>
            )}
          </div>

          {/* Resumen de Ejercicios */}
          <div className="space-y-2">
            {exercises.map((ex) => {
              const isCollapsed = collapsedExerciseIds.has(ex.id);
              return (
                <div key={ex.id} className={`text-xs rounded-2xl p-2.5 border transition-all ${
                  isDark ? 'bg-zinc-950/40 border-zinc-800/50' : 'bg-zinc-50 border-zinc-200'
                }`}>
                  <button
                    type="button"
                    onClick={() => toggleExercise(ex.id)}
                    className="w-full flex justify-between items-center font-bold text-left cursor-pointer group"
                  >
                    <span className="truncate pr-2 group-hover:opacity-80 transition-opacity">{ex.name}</span>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <span className="text-zinc-400 text-[11px] font-mono">{ex.sets.length} {ex.sets.length === 1 ? 'serie' : 'series'}</span>
                      {isCollapsed ? (
                        <ChevronDown className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white transition-colors" />
                      ) : (
                        <ChevronUp className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white transition-colors" />
                      )}
                    </div>
                  </button>

                  {!isCollapsed && (
                    <div className="mt-2 pt-2 border-t border-zinc-800/20 dark:border-zinc-800/50 animate-in fade-in duration-150">
                      <div className="text-[11px] text-zinc-400 flex flex-wrap gap-1">
                        {ex.sets.map((s, idx) => (
                          <span 
                            key={s.id || idx} 
                            className={`px-2 py-0.5 rounded-lg font-mono text-[10px] border flex items-center gap-1 ${
                              s.completed 
                                ? isDark 
                                  ? 'bg-zinc-800/90 border-zinc-700' 
                                  : 'bg-zinc-100 border-zinc-300 font-bold'
                                : isDark ? 'bg-zinc-900 text-zinc-500 border-zinc-800' : 'bg-white text-zinc-400 border-zinc-200'
                            }`}
                            style={s.completed ? { color: accent.hex } : undefined}
                          >
                            <span>{s.weight !== '' ? `${s.weight}kg` : '-'} × {s.reps !== '' ? s.reps : '-'}</span>
                            {s.rir && (
                              <span className="text-[9px] text-emerald-400 font-semibold opacity-90">
                                ({s.rir})
                              </span>
                            )}
                          </span>
                        ))}
                      </div>
                      {ex.notes && (
                        <p className="text-[10px] italic mt-1.5 flex items-center gap-1 text-zinc-400">
                          <FileText className="w-3 h-3 flex-shrink-0" style={{ color: accent.hex }} /> {ex.notes}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onConvertToRoutine(workout)}
            disabled={!canConvertToRoutine}
            className={`w-full pt-2.5 border-t text-[10px] font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-30 disabled:cursor-not-allowed ${
              isDark ? 'hover:text-lime-300' : 'hover:text-lime-600'
            }`}
            style={{ borderColor: isDark ? '#27272a' : '#e4e4e7', color: accent.hex }}
            title={canConvertToRoutine ? 'Convertir en rutina' : 'Añade ejercicios para convertirla en rutina'}
          >
            <CopyPlus className="w-3.5 h-3.5" /> Convertir en rutina
          </button>

        </div>
      )}
    </div>
  );
};