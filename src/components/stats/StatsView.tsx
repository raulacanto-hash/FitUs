import React, { useMemo, useState } from 'react';
import { BarChart2, Check, ChevronDown, Dumbbell, Search, TrendingUp, Trophy, X } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { MuscleCategory, WorkoutSession } from '../../types/workout';
import { EXERCISE_DATABASE } from '../../data/exerciseDatabase';
import { useTheme } from '../../context/ThemeContext';
import {
  formatVolume,
  getExercisePerformance,
  getWorkoutSummary,
  sortWorkoutsByDateDesc
} from '../../utils/workoutStats';
import { WorkoutBreakdownSection } from './WorkoutBreakdownSection';
import { GuideTip } from '../guide/GuideTip';

interface StatsViewProps {
  history: WorkoutSession[];
}

interface RegisteredExerciseItem {
  name: string;
  category: MuscleCategory;
  sessions: number;
  maxWeight: number;
  totalVolume: number;
}

export const StatsView: React.FC<StatsViewProps> = ({ history }) => {
  const { accent, isDark } = useTheme();

  const sortedHistory = useMemo(() => sortWorkoutsByDateDesc(history), [history]);

  // Colección completa de ejercicios registrados con sus métricas y categoría
  const registeredExercises = useMemo(() => {
    const map = new Map<string, RegisteredExerciseItem>();

    history.forEach((workout) => {
      workout.exercises?.forEach((exercise) => {
        const name = exercise.name.trim();
        if (!name) return;

        const defaultDef = EXERCISE_DATABASE.find(
          (d) => d.name.toLowerCase() === name.toLowerCase()
        );
        const category = exercise.category || defaultDef?.category || ('Pecho' as MuscleCategory);
        const performance = getExercisePerformance(exercise);

        const existing = map.get(name);
        if (!existing) {
          map.set(name, {
            name,
            category,
            sessions: 1,
            maxWeight: performance.maxWeight,
            totalVolume: performance.totalVolume
          });
        } else {
          existing.sessions += 1;
          existing.maxWeight = Math.max(existing.maxWeight, performance.maxWeight);
          existing.totalVolume += performance.totalVolume;
          if (!existing.category && category) {
            existing.category = category;
          }
        }
      });
    });

    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name, 'es'));
  }, [history]);

  const trainedExerciseNames = useMemo(() => {
    return registeredExercises.map((ex) => ex.name);
  }, [registeredExercises]);

  // Categorías presentes en los ejercicios registrados
  const availableCategories = useMemo(() => {
    const categoriesSet = new Set<string>();
    registeredExercises.forEach((ex) => {
      if (ex.category) categoriesSet.add(ex.category);
    });
    return ['Todos', ...Array.from(categoriesSet).sort((a, b) => a.localeCompare(b, 'es'))];
  }, [registeredExercises]);

  // Estados del selector / buscador
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');

  // Ejercicio seleccionado para las gráficas; por defecto, el del último entrenamiento
  const [selectedStatExercise, setSelectedStatExercise] = useState<string>(() => {
    const latestWorkout = sortWorkoutsByDateDesc(history).find(
      (workout) => (workout.exercises?.length ?? 0) > 0
    );
    return latestWorkout?.exercises[0]?.name ?? '';
  });

  const activeExercise = registeredExercises.some((ex) => ex.name === selectedStatExercise)
    ? selectedStatExercise
    : registeredExercises[0]?.name ?? '';

  const activeExerciseCategory = useMemo(() => {
    return registeredExercises.find((ex) => ex.name === activeExercise)?.category || 'General';
  }, [registeredExercises, activeExercise]);

  const filteredRegisteredExercises = useMemo(() => {
    return registeredExercises.filter((ex) => {
      const matchesSearch = ex.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'Todos' || ex.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [registeredExercises, searchQuery, selectedCategory]);

  const totals = useMemo(() => {
    return history.reduce(
      (acc, workout) => {
        const summary = getWorkoutSummary(workout);
        acc.volume += summary.totalVolume;
        acc.sets += summary.completedSets;
        return acc;
      },
      { volume: 0, sets: 0 }
    );
  }, [history]);

  const activeExerciseStats = useMemo(() => {
    let sessions = 0;
    let best = 0;
    let volume = 0;
    let sets = 0;

    sortedHistory.forEach((workout) => {
      const exercise = workout.exercises?.find((item) => item.name === activeExercise);
      if (!exercise) return;
      const performance = getExercisePerformance(exercise);
      sessions += 1;
      best = Math.max(best, performance.maxWeight);
      volume += performance.totalVolume;
      sets += performance.completedSets;
    });

    return { sessions, best, volume, sets };
  }, [sortedHistory, activeExercise]);

  const chartData = useMemo(() => {
    const chronological = [...sortedHistory].reverse();
    const weight: Array<{ date: string; fullDate: string; maxWeight: number }> = [];
    const volume: Array<{ date: string; fullDate: string; volumen: number }> = [];

    chronological.forEach((workout) => {
      const exercise = workout.exercises?.find((item) => item.name === activeExercise);
      if (!exercise) return;

      const performance = getExercisePerformance(exercise);
      const parts = workout.date.split('-');
      const shortDate = parts.length === 3 ? `${parts[2]}/${parts[1]}` : workout.date;

      if (performance.maxWeight > 0) {
        weight.push({ date: shortDate, fullDate: workout.date, maxWeight: performance.maxWeight });
      }
      if (performance.totalVolume > 0) {
        volume.push({ date: shortDate, fullDate: workout.date, volumen: performance.totalVolume });
      }
    });

    return { weight, volume };
  }, [sortedHistory, activeExercise]);

  const cardClass = isDark
    ? 'bg-zinc-900/80 border-zinc-800/80 backdrop-blur-md'
    : 'bg-white border-zinc-200 shadow-sm';

  const tooltipStyle = {
    backgroundColor: isDark ? '#18181b' : '#ffffff',
    borderColor: isDark ? '#27272a' : '#e4e4e7',
    borderRadius: '0.75rem',
    fontSize: '11px',
    color: isDark ? '#ffffff' : '#09090b',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
  };

  if (history.length === 0) {
    return (
      <div className={`space-y-4 animate-in fade-in duration-200 ${isDark ? 'text-zinc-100' : 'text-zinc-900'}`}>
        <div>
          <h2 className="text-lg font-black flex items-center gap-2">
            <TrendingUp className="w-5 h-5" style={{ color: accent.hex }} />
            Progresión y Métricas
          </h2>
          <p className="text-[11px] text-zinc-500">Tu evolución de fuerza y volumen a lo largo del tiempo</p>
        </div>
        <GuideTip tipId="progress" />
        <div className={`text-center py-14 px-4 border border-dashed rounded-3xl ${
          isDark ? 'border-zinc-800/80 bg-zinc-900/30' : 'border-zinc-300 bg-white'
        }`}>
          <BarChart2 className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
          <p className="text-zinc-400 font-bold text-xs">Aún no hay entrenamientos registrados</p>
          <p className="text-[10px] text-zinc-500 mt-1">
            Completa una sesión en la pestaña Entrenar para ver el desglose por ejercicio y tus gráficas.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-4 animate-in fade-in duration-200 ${isDark ? 'text-zinc-100' : 'text-zinc-900'}`}>
      <div>
        <h2 className="text-lg font-black flex items-center gap-2">
          <TrendingUp className="w-5 h-5" style={{ color: accent.hex }} />
          Progresión y Métricas
        </h2>
        <p className="text-[11px] text-zinc-500">Tu evolución de fuerza y volumen a lo largo del tiempo</p>
      </div>

      {/* Guía temporal de progreso */}
      <GuideTip tipId="progress" />

      {/* Resumen general */}
      <div className="grid grid-cols-3 gap-2">
        <div className={`rounded-2xl border p-2.5 ${cardClass}`}>
          <Dumbbell className="w-3.5 h-3.5 mb-1" style={{ color: accent.hex }} />
          <p className="text-sm font-black leading-none">{history.length}</p>
          <p className="text-[9px] uppercase tracking-wider text-zinc-500 mt-1">Sesiones</p>
        </div>
        <div className={`rounded-2xl border p-2.5 ${cardClass}`}>
          <Trophy className="w-3.5 h-3.5 mb-1" style={{ color: accent.hex }} />
          <p className="text-sm font-black leading-none">{trainedExerciseNames.length}</p>
          <p className="text-[9px] uppercase tracking-wider text-zinc-500 mt-1">Ejercicios</p>
        </div>
        <div className={`rounded-2xl border p-2.5 ${cardClass}`}>
          <BarChart2 className="w-3.5 h-3.5 mb-1" style={{ color: accent.hex }} />
          <p className="text-sm font-black leading-none">{formatVolume(totals.volume)}</p>
          <p className="text-[9px] uppercase tracking-wider text-zinc-500 mt-1">Volumen</p>
        </div>
      </div>

      {/* Lista de entrenamientos con desglose por ejercicio */}
      <WorkoutBreakdownSection workouts={sortedHistory} />

      {/* Progreso del ejercicio seleccionado */}
      <section
        className={`rounded-3xl border p-4 space-y-3 ${cardClass}`}
        aria-labelledby="exercise-progress-title"
      >
        <div className="flex items-center justify-between">
          <h3 id="exercise-progress-title" className="text-sm font-bold flex items-center gap-2">
            <TrendingUp className="w-4 h-4" style={{ color: accent.hex }} />
            Progreso por Ejercicio
          </h3>
          <span className="text-[10px] font-mono text-zinc-500">
            {activeExerciseStats.sessions} {activeExerciseStats.sessions === 1 ? 'sesión' : 'sesiones'}
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-bold uppercase tracking-wider block text-zinc-400">
              Selecciona un ejercicio entrenado
            </label>
            <span className="text-[10px] text-zinc-500 font-mono">
              {registeredExercises.length} {registeredExercises.length === 1 ? 'registrado' : 'registrados'}
            </span>
          </div>

          {/* Botón selector con diseño moderno y buscador modal */}
          <button
            type="button"
            onClick={() => setIsPickerOpen(true)}
            className={`w-full p-3 rounded-2xl border transition-all flex items-center justify-between text-left group active:scale-[0.99] cursor-pointer ${
              isDark
                ? 'bg-zinc-950/80 hover:bg-zinc-800/60 border-zinc-800 hover:border-zinc-700'
                : 'bg-zinc-50 hover:bg-white border-zinc-200 hover:border-zinc-300 shadow-sm'
            }`}
            style={{ borderColor: `${accent.hex}60` }}
            aria-label="Abrir buscador de ejercicios registrados"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0"
                style={{
                  backgroundColor: `${accent.hex}18`,
                  borderColor: `${accent.hex}35`
                }}
              >
                <Dumbbell className="w-5 h-5" style={{ color: accent.hex }} />
              </span>
              <div className="min-w-0">
                <span className="text-xs font-black truncate block">
                  {activeExercise || 'Seleccionar ejercicio'}
                </span>
                <span className="text-[10px] text-zinc-400 font-mono flex items-center gap-2 mt-0.5">
                  <span className="font-bold" style={{ color: accent.hex }}>{activeExerciseCategory}</span>
                  <span>•</span>
                  <span>{activeExerciseStats.sessions} {activeExerciseStats.sessions === 1 ? 'sesión' : 'sesiones'}</span>
                  {activeExerciseStats.best > 0 && (
                    <>
                      <span>•</span>
                      <span>Máx: {activeExerciseStats.best} kg</span>
                    </>
                  )}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-shrink-0 pl-2">
              <span
                className="text-[10px] font-bold px-2 py-1 rounded-lg border transition-colors flex items-center gap-1"
                style={{
                  backgroundColor: `${accent.hex}15`,
                  borderColor: `${accent.hex}40`,
                  color: accent.hex
                }}
              >
                <Search className="w-3 h-3" />
                Buscar
              </span>
              <ChevronDown className="w-4 h-4 text-zinc-400 group-hover:text-white transition-colors" />
            </div>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          <div className={`rounded-xl px-2 py-1.5 border text-center ${
            isDark ? 'bg-zinc-950/50 border-zinc-800' : 'bg-zinc-50 border-zinc-200'
          }`}>
            <p className="text-[8px] uppercase tracking-wider text-zinc-500">Mejor carga</p>
            <p className="text-[11px] font-black mt-0.5" style={{ color: accent.hex }}>
              {activeExerciseStats.best || 0} kg
            </p>
          </div>
          <div className={`rounded-xl px-2 py-1.5 border text-center ${
            isDark ? 'bg-zinc-950/50 border-zinc-800' : 'bg-zinc-50 border-zinc-200'
          }`}>
            <p className="text-[8px] uppercase tracking-wider text-zinc-500">Volumen</p>
            <p className="text-[11px] font-black mt-0.5">{formatVolume(activeExerciseStats.volume)}</p>
          </div>
          <div className={`rounded-xl px-2 py-1.5 border text-center ${
            isDark ? 'bg-zinc-950/50 border-zinc-800' : 'bg-zinc-50 border-zinc-200'
          }`}>
            <p className="text-[8px] uppercase tracking-wider text-zinc-500">Series</p>
            <p className="text-[11px] font-black mt-0.5 font-mono">{activeExerciseStats.sets}</p>
          </div>
        </div>

        <div className="pt-2 border-t" style={{ borderColor: isDark ? '#27272a' : '#e4e4e7' }}>
          <h4 className="text-xs font-bold mb-3 flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-amber-400" /> Carga Máxima Registrada (KG)
          </h4>
          <div className="h-48 w-full">
            {chartData.weight.length === 0 ? (
              <div className={`h-full flex items-center justify-center text-xs border border-dashed rounded-2xl px-4 text-center ${
                isDark ? 'text-zinc-500 border-zinc-800' : 'text-zinc-400 border-zinc-300'
              }`}>
                Sin cargas registradas para {activeExercise}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData.weight} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#27272a' : '#e4e4e7'} />
                  <XAxis dataKey="date" stroke="#71717a" fontSize={10} tickLine={false} />
                  <YAxis stroke="#71717a" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    itemStyle={{ color: accent.hex, fontWeight: 'bold' }}
                    formatter={(value: number) => [`${value} kg`, 'Carga máx.']}
                    labelFormatter={(label, payload) => payload?.[0]?.payload?.fullDate || label}
                  />
                  <Line
                    type="monotone"
                    dataKey="maxWeight"
                    stroke={accent.hex}
                    strokeWidth={2.5}
                    dot={{ fill: accent.hex, r: 4 }}
                    activeDot={{ r: 6, fill: accent.hex }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="pt-3 border-t" style={{ borderColor: isDark ? '#27272a' : '#e4e4e7' }}>
          <h4 className="text-xs font-bold mb-3 flex items-center gap-1.5">
            <BarChart2 className="w-3.5 h-3.5" style={{ color: accent.hex }} />
            Volumen del Ejercicio por Sesión (Reps × KG)
          </h4>
          <div className="h-40 w-full">
            {chartData.volume.length === 0 ? (
              <div className={`h-full flex items-center justify-center text-xs border border-dashed rounded-2xl px-4 text-center ${
                isDark ? 'text-zinc-500 border-zinc-800' : 'text-zinc-400 border-zinc-300'
              }`}>
                Sin volumen registrado para {activeExercise}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData.volume} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#27272a' : '#e4e4e7'} />
                  <XAxis dataKey="date" stroke="#71717a" fontSize={10} tickLine={false} />
                  <YAxis stroke="#71717a" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    itemStyle={{ color: accent.hex, fontWeight: 'bold' }}
                    formatter={(value: number) => [`${value.toLocaleString('es-MX')} kg·rep`, 'Volumen']}
                    labelFormatter={(label, payload) => payload?.[0]?.payload?.fullDate || label}
                  />
                  <Bar dataKey="volumen" fill={accent.hex} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </section>

      {/* Modal de búsqueda y filtros de ejercicios registrados */}
      {isPickerOpen && (
        <div className="fixed inset-0 z-[70] bg-zinc-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-3 animate-in fade-in duration-200">
          <div
            className={`border rounded-3xl w-full max-w-lg h-[85vh] max-h-[92vh] flex flex-col shadow-2xl overflow-hidden ${
              isDark ? 'bg-zinc-900 border-zinc-800 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-900'
            }`}
          >
            {/* Header del modal */}
            <div
              className={`p-4 border-b flex justify-between items-center flex-shrink-0 ${
                isDark ? 'border-zinc-800' : 'border-zinc-200'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="w-9 h-9 rounded-xl border flex items-center justify-center flex-shrink-0"
                  style={{
                    backgroundColor: `${accent.hex}15`,
                    borderColor: `${accent.hex}30`
                  }}
                >
                  <Dumbbell className="w-4 h-4" style={{ color: accent.hex }} />
                </span>
                <div>
                  <h3 className="font-bold text-sm">Ejercicios Registrados</h3>
                  <p className="text-[10px] text-zinc-400 font-mono">
                    {registeredExercises.length} {registeredExercises.length === 1 ? 'ejercicio entrenado' : 'ejercicios entrenados'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsPickerOpen(false);
                  setSearchQuery('');
                  setSelectedCategory('Todos');
                }}
                className={`p-1.5 rounded-xl transition-colors ${
                  isDark ? 'text-zinc-400 hover:text-white hover:bg-zinc-800' : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100'
                }`}
                aria-label="Cerrar buscador"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 min-h-0 flex flex-col overflow-hidden p-4 space-y-3">
              {/* Buscador */}
              <div className="relative flex-shrink-0">
                <Search className={`w-4 h-4 absolute left-3 top-3 ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar ejercicio registrado..."
                  className={`w-full rounded-2xl py-2.5 pl-9 pr-8 text-xs border focus:outline-none transition-colors ${
                    isDark
                      ? 'bg-zinc-950 border-zinc-800 text-white placeholder-zinc-500'
                      : 'bg-zinc-50 border-zinc-200 text-zinc-900 placeholder-zinc-400'
                  }`}
                  style={{ borderColor: searchQuery ? accent.hex : undefined }}
                  autoFocus
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-2.5 text-zinc-400 hover:text-white p-1"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Filtros de grupos musculares */}
              {availableCategories.length > 2 && (
                <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin flex-shrink-0">
                  {availableCategories.map((group) => {
                    const isSelected = selectedCategory === group;
                    return (
                      <button
                        key={group}
                        type="button"
                        onClick={() => setSelectedCategory(group)}
                        className={`px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition-all font-bold cursor-pointer ${
                          isSelected
                            ? 'shadow-md'
                            : isDark
                              ? 'bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 border border-zinc-700/40'
                              : 'bg-zinc-100 text-zinc-600 border border-zinc-200'
                        }`}
                        style={
                          isSelected
                            ? {
                                backgroundColor: accent.hex,
                                color: accent.contrastText === 'text-white' ? '#fff' : '#000'
                              }
                            : undefined
                        }
                      >
                        {group}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Lista de resultados filtrados de los ejercicios registrados */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {filteredRegisteredExercises.length === 0 ? (
                  <div className="text-center py-12 px-4 border border-dashed rounded-2xl">
                    <Dumbbell className="w-6 h-6 text-zinc-500 mx-auto mb-2" />
                    <p className="text-xs font-bold text-zinc-400">No se encontraron ejercicios</p>
                    <p className="text-[10px] text-zinc-500 mt-1">Prueba con otro término de búsqueda o categoría.</p>
                  </div>
                ) : (
                  filteredRegisteredExercises.map((item) => {
                    const isSelected = item.name === activeExercise;
                    return (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => {
                          setSelectedStatExercise(item.name);
                          setIsPickerOpen(false);
                          setSearchQuery('');
                          setSelectedCategory('Todos');
                        }}
                        className={`w-full p-3 rounded-2xl border transition-all flex items-center justify-between text-left group cursor-pointer active:scale-[0.99] ${
                          isSelected
                            ? isDark
                              ? 'bg-zinc-800/90 border-zinc-600 shadow-md'
                              : 'bg-zinc-100 border-zinc-400 font-bold shadow-sm'
                            : isDark
                              ? 'bg-zinc-950/60 hover:bg-zinc-800/50 border-zinc-800/80 hover:border-zinc-700'
                              : 'bg-zinc-50 hover:bg-white border-zinc-200 hover:border-zinc-300 shadow-sm'
                        }`}
                        style={isSelected ? { borderColor: accent.hex } : undefined}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0"
                            style={{
                              backgroundColor: isSelected ? `${accent.hex}25` : `${accent.hex}10`,
                              borderColor: isSelected ? accent.hex : `${accent.hex}25`
                            }}
                          >
                            <Dumbbell className="w-4 h-4" style={{ color: accent.hex }} />
                          </span>
                          <div className="min-w-0">
                            <span className="text-xs font-bold truncate block">{item.name}</span>
                            <span className="text-[10px] text-zinc-400 font-mono flex items-center gap-2 mt-0.5">
                              <span style={{ color: accent.hex }}>{item.category}</span>
                              <span>•</span>
                              <span>{item.sessions} {item.sessions === 1 ? 'sesión' : 'sesiones'}</span>
                              {item.maxWeight > 0 && (
                                <>
                                  <span>•</span>
                                  <span>Máx: {item.maxWeight} kg</span>
                                </>
                              )}
                            </span>
                          </div>
                        </div>

                        {isSelected && (
                          <span
                            className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ml-2"
                            style={{
                              backgroundColor: accent.hex,
                              color: accent.contrastText === 'text-white' ? '#fff' : '#000'
                            }}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
