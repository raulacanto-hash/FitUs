import React, { useState, useMemo } from 'react';
import { Search, Plus, LayoutGrid, Dumbbell, Pencil, Trash2, MoreVertical, Eraser, RotateCcw } from 'lucide-react';
import { RoutineTemplate, ExerciseDefinition } from '../../types/workout';
import { GuideTip } from '../guide/GuideTip';
import { useTheme } from '../../context/ThemeContext';

interface LibraryViewProps {
  routines: RoutineTemplate[];
  exerciseList: ExerciseDefinition[];
  onSelectRoutine: (routine: RoutineTemplate) => void;
  onOpenCreateRoutine: () => void;
  onEditRoutine: (routine: RoutineTemplate) => void;
  onDeleteRoutine: (id: string) => void;
  onOpenExerciseModal: () => void;
  onOpenBlankCanvas: () => void;
  onRestorePredefinedRoutines: () => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  routines,
  exerciseList,
  onSelectRoutine,
  onOpenCreateRoutine,
  onEditRoutine,
  onDeleteRoutine,
  onOpenExerciseModal,
  onOpenBlankCanvas,
  onRestorePredefinedRoutines
}) => {
  const { accent, isDark } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [libraryFilter, setLibraryFilter] = useState<'all' | 'routines' | 'exercises'>('routines');

  const filteredRoutines = useMemo(() => {
    return routines.filter(r => 
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [routines, searchQuery]);

  const filteredExercises = useMemo(() => {
    return exerciseList.filter(e =>
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [exerciseList, searchQuery]);

  return (
    <div className={`space-y-4 animate-in fade-in duration-200 ${isDark ? 'text-zinc-100' : 'text-zinc-900'}`}>
      {/* Header Biblioteca */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <h1 className="text-xl font-black tracking-tight">Biblioteca</h1>
          <p className="text-[11px] text-zinc-500">Rutinas listas para usar y catálogo de ejercicios</p>
        </div>
        <button 
          type="button"
          onClick={onOpenCreateRoutine}
          style={{ backgroundColor: accent.hex }}
          className={`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1 shadow-md active:scale-95 transition-all ${accent.contrastText}`}
          title="Crear nueva rutina"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Nueva</span>
        </button>
      </div>

      {/* Guía temporal de biblioteca */}
      <GuideTip tipId="library" />

      {/* Buscador */}
      <div className="relative">
        <Search className={`w-4 h-4 absolute left-3.5 top-3.5 ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`} />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Busca en tu biblioteca..."
          className={`w-full rounded-2xl pl-10 pr-4 py-3 text-xs focus:outline-none transition-all ${
            isDark 
              ? 'bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-500' 
              : 'bg-white border border-zinc-200 text-zinc-900 placeholder-zinc-400 shadow-sm'
          }`}
          style={{ borderColor: searchQuery ? accent.hex : undefined }}
        />
      </div>

      {/* Filtros Chips (Screenshot 2: Ejercicios / Rutinas / Entrenamientos) */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setLibraryFilter('routines')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            libraryFilter === 'routines'
              ? 'text-zinc-950 font-black shadow-md'
              : isDark ? 'bg-zinc-900 text-zinc-400 border border-zinc-800' : 'bg-zinc-100 text-zinc-600 border border-zinc-200'
          }`}
          style={libraryFilter === 'routines' ? { backgroundColor: accent.hex } : undefined}
        >
          Rutinas
        </button>

        <button
          type="button"
          onClick={() => setLibraryFilter('exercises')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            libraryFilter === 'exercises'
              ? 'text-zinc-950 font-black shadow-md'
              : isDark ? 'bg-zinc-900 text-zinc-400 border border-zinc-800' : 'bg-zinc-100 text-zinc-600 border border-zinc-200'
          }`}
          style={libraryFilter === 'exercises' ? { backgroundColor: accent.hex } : undefined}
        >
          Ejercicios ({exerciseList.length})
        </button>
      </div>

      {/* Subsección: Recientes / Orden */}
      <div className="flex items-center justify-between text-xs pt-1">
        <span className="font-bold uppercase tracking-wider text-[11px] text-zinc-400">
          {libraryFilter === 'routines' ? `Tus rutinas (${filteredRoutines.length})` : 'Catálogo'}
        </span>
        {libraryFilter === 'routines' && routines.length > 0 ? (
          <button
            type="button"
            onClick={onOpenBlankCanvas}
            className={`text-[11px] font-semibold flex items-center gap-1 transition-colors ${
              isDark ? 'text-zinc-500 hover:text-zinc-200' : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            <Eraser className="w-3 h-3" />
            Limpiar todo
          </button>
        ) : (
          <span className="text-[11px] text-zinc-500 font-mono">Por defecto</span>
        )}
      </div>

      {/* Listado de Rutinas de la Biblioteca */}
      {libraryFilter === 'routines' && (
        <div className="space-y-2">
          {filteredRoutines.length === 0 ? (
            <div className={`text-center py-10 px-4 border border-dashed rounded-3xl space-y-3 ${
              isDark ? 'border-zinc-800 bg-zinc-900/40' : 'border-zinc-300 bg-white'
            }`}>
              <LayoutGrid className="w-7 h-7 mx-auto text-zinc-500" />
              <div className="space-y-1">
                <p className="text-xs font-bold">
                  {routines.length === 0
                    ? 'Tu biblioteca está en blanco'
                    : 'No hay rutinas que coincidan con tu búsqueda'}
                </p>
                <p className="text-[11px] text-zinc-500">
                  {routines.length === 0
                    ? 'Crea tu primera rutina personalizada o carga las de ejemplo si lo prefieres.'
                    : 'Prueba con otro nombre o crea una nueva rutina.'}
                </p>
              </div>
              <div className="flex flex-col gap-2 max-w-xs mx-auto pt-1">
                <button
                  type="button"
                  onClick={onOpenCreateRoutine}
                  style={{ backgroundColor: accent.hex }}
                  className={`py-2.5 px-4 rounded-2xl text-xs font-black flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all ${accent.contrastText}`}
                >
                  <Plus className="w-3.5 h-3.5" /> Crear nueva rutina
                </button>
                {routines.length === 0 && (
                  <button
                    type="button"
                    onClick={onRestorePredefinedRoutines}
                    className={`py-2 px-3 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                      isDark ? 'text-zinc-400 hover:text-white hover:bg-zinc-800' : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
                    }`}
                  >
                    <RotateCcw className="w-3 h-3" /> Cargar rutinas de ejemplo
                  </button>
                )}
              </div>
            </div>
          ) : (
            filteredRoutines.map((routine) => (
            <div
              key={routine.id}
              onClick={() => onSelectRoutine(routine)}
              className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between cursor-pointer group ${
                isDark 
                  ? 'bg-zinc-900/80 border-zinc-800/80 hover:border-zinc-700' 
                  : 'bg-white border-zinc-200 hover:border-zinc-300 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-3">
                {/* Icono de collage/grid estilo screenshot */}
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `${accent.hex}18` }}
                >
                  <LayoutGrid className="w-5 h-5" style={{ color: accent.hex }} />
                </div>

                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h3 className={`text-xs font-bold transition-colors ${
                      isDark ? 'text-zinc-100 group-hover:text-white' : 'text-zinc-900 group-hover:text-black'
                    }`}>
                      {routine.name}
                    </h3>
                    {routine.isActiveRoutine && (
                      <span 
                        className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md"
                        style={{ backgroundColor: accent.hex, color: accent.contrastText === 'text-white' ? '#fff' : '#000' }}
                      >
                        Activo
                      </span>
                    )}
                  </div>
                  <p className={`text-[11px] ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    Entrenamiento · {routine.exercises.length} ejercicios
                    {routine.daysPerWeek && ` · ${routine.daysPerWeek} d/sem`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onEditRoutine(routine);
                  }}
                  className={`p-1.5 rounded-lg transition-colors ${
                    isDark ? 'text-zinc-500 hover:text-white hover:bg-zinc-800' : 'text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100'
                  }`}
                  title="Editar rutina"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onDeleteRoutine(routine.id);
                  }}
                  className={`p-1.5 rounded-lg transition-colors ${
                    isDark ? 'text-zinc-500 hover:text-red-400 hover:bg-zinc-800' : 'text-zinc-400 hover:text-red-600 hover:bg-zinc-100'
                  }`}
                  title="Eliminar rutina"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
          )}
        </div>
      )}

      {/* Listado de Ejercicios */}
      {libraryFilter === 'exercises' && (
        <div className="space-y-1.5">
          {filteredExercises.slice(0, 40).map((ex) => (
            <div
              key={ex.id}
              onClick={onOpenExerciseModal}
              className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer ${
                isDark 
                  ? 'bg-zinc-900/60 border-zinc-800 hover:bg-zinc-800' 
                  : 'bg-white border-zinc-200 hover:bg-zinc-50 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Dumbbell className="w-4 h-4" style={{ color: accent.hex }} />
                <div>
                  <h4 className="text-xs font-bold">{ex.name}</h4>
                  <span className="text-[10px] uppercase font-semibold text-zinc-400">
                    {ex.category} • {ex.equipment || 'General'}
                  </span>
                </div>
              </div>
              <MoreVertical className="w-4 h-4 text-zinc-500" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
