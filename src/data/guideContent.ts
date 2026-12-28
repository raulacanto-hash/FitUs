export const MAX_GUIDE_VIEWS = 2;

export type GuideTipId =
  | 'welcome_tour'
  | 'train_hub'
  | 'routine_detail'
  | 'active_workout'
  | 'exercise_detail'
  | 'library'
  | 'history'
  | 'progress'
  | 'body';

export const ALL_GUIDE_TIP_IDS: GuideTipId[] = [
  'welcome_tour',
  'train_hub',
  'routine_detail',
  'active_workout',
  'exercise_detail',
  'library',
  'history',
  'progress',
  'body'
];

export interface GuideTipContent {
  id: Exclude<GuideTipId, 'welcome_tour'>;
  title: string;
  description: string;
  steps: string[];
}

export const GUIDE_TIPS: Record<Exclude<GuideTipId, 'welcome_tour'>, GuideTipContent> = {
  train_hub: {
    id: 'train_hub',
    title: '¿Cómo empezar a entrenar?',
    description: 'Aquí ves tu meta de la semana y las rutinas listas para usar.',
    steps: [
      'Pulsa "Iniciar Entrenamiento Ahora" en tu rutina principal para empezar de inmediato.',
      'Toca cualquier tarjeta de rutina si primero quieres revisar o cambiar sus ejercicios.',
      '¿Prefieres ir sin plan? Usa "Iniciar Sesión Libre" al final para agregar ejercicios sobre la marcha.'
    ]
  },
  routine_detail: {
    id: 'routine_detail',
    title: 'Revisa y adapta esta rutina',
    description: 'Antes de empezar puedes ver qué músculos trabaja y personalizarla a tu nivel.',
    steps: [
      'Toca el botón de tres puntos (⋮) en cualquier ejercicio para cambiarlo por otro o ajustar series y peso.',
      'Usa el botón "+" para sumar ejercicios adicionales a la plantilla.',
      'Cuando estés listo, toca "Comenzar Entrenamiento" abajo.'
    ]
  },
  active_workout: {
    id: 'active_workout',
    title: 'Registra tu entrenamiento en 3 pasos',
    description: 'No te preocupes: tu avance se guarda automáticamente mientras entrenas.',
    steps: [
      '1. Toca cualquier ejercicio de la lista para anotar tus repeticiones y peso (kg).',
      '2. Usa el temporizador de descanso (60s, 90s o 120s) entre series.',
      '3. Al terminar todos tus ejercicios, pulsa "Finalizar" abajo para guardarlo en tu historial.'
    ]
  },
  exercise_detail: {
    id: 'exercise_detail',
    title: 'Cómo anotar cada serie',
    description: 'Lleva el control exacto de lo que levantas en cada serie.',
    steps: [
      'Escribe las repeticiones (REPS) y el peso (TOTAL KG) en la fila resaltada.',
      'Pulsa "Registrar serie" abajo para marcarla hecha e iniciar tu descanso automático.',
      'El RIR (esfuerzo) es opcional: indica cuántas repeticiones más habrías podido hacer.'
    ]
  },
  library: {
    id: 'library',
    title: 'Tu biblioteca de rutinas y ejercicios',
    description: 'Organiza aquí todos tus planes de entrenamiento y explora el catálogo.',
    steps: [
      'Cambia entre "Rutinas" y "Ejercicios" con los botones de arriba.',
      'Toca "+ Nueva" para armar tu propia rutina desde cero.',
      'Usa el buscador para encontrar cualquier rutina o músculo rápidamente.'
    ]
  },
  history: {
    id: 'history',
    title: 'Tu calendario e historial',
    description: 'Cada entrenamiento que finalices quedará marcado en el calendario.',
    steps: [
      'Toca cualquier día con punto en el calendario para ver las rutinas de esa fecha.',
      'Desde la tarjeta del día puedes editar la sesión o convertirla en una rutina reutilizable.',
      'Si entrenaste sin la app, usa "Registrar entrenamiento anterior" para agregarlo.'
    ]
  },
  progress: {
    id: 'progress',
    title: 'Mira cómo mejoras con el tiempo',
    description: 'Estas gráficas se actualizan solas cada vez que completas un entrenamiento.',
    steps: [
      'Toca el botón "Buscar" para elegir un ejercicio y ver tu evolución de peso máximo y volumen.',
      'El volumen (reps × kg) mide cuánto trabajo total hiciste en cada sesión.'
    ]
  },
  body: {
    id: 'body',
    title: 'Control de peso y medidas',
    description: 'Acompaña tus entrenamientos registrando tu evolución física.',
    steps: [
      'Cambia entre "Peso Corporal" y "Medidas Corporales" con las pestañas superiores.',
      'Usa "+ Registrar Peso" o "+ Registrar Medidas" para añadir un nuevo control con su fecha.'
    ]
  }
};

export interface WelcomeTourStep {
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  icon: 'dumbbell' | 'clipboard' | 'timer' | 'trending';
}

export const WELCOME_TOUR_STEPS: WelcomeTourStep[] = [
  {
    title: 'Bienvenido a FitUs',
    subtitle: 'Paso 1 de 4 · Elige cómo entrenar',
    description:
      'Usar la app es muy sencillo, aunque sea tu primera vez en el gimnasio. En la pestaña Entrenar ya tienes rutinas listas para empezar.',
    highlights: [
      'Elige una rutina predefinida y pulsa "Iniciar Entrenamiento Ahora".',
      'O usa "Iniciar Sesión Libre" si quieres elegir tus ejercicios sobre la marcha.'
    ],
    icon: 'dumbbell'
  },
  {
    title: 'Anota tus series fácilmente',
    subtitle: 'Paso 2 de 4 · Registra peso y repeticiones',
    description:
      'Durante tu entrenamiento, toca cualquier ejercicio para abrir su tabla de series y anotar cuánto levantaste.',
    highlights: [
      'Ajusta las repeticiones (REPS) y el peso (KG) de cada serie.',
      'Pulsa "Registrar serie" para marcarla como completada y llevar tu récord.'
    ],
    icon: 'clipboard'
  },
  {
    title: 'Descansa con el temporizador',
    subtitle: 'Paso 3 de 4 · Controla tus pausas',
    description:
      'Al registrar una serie, el temporizador de descanso puede iniciar automáticamente para avisarte cuándo seguir.',
    highlights: [
      'Usa accesos rápidos de 60s, 90s o 120s, o suma/resta 15 segundos.',
      'Cuando termines tu rutina, pulsa "Finalizar" para guardar la sesión.'
    ],
    icon: 'timer'
  },
  {
    title: 'Observa tu progreso real',
    subtitle: 'Paso 4 de 4 · Historial, gráficas y medidas',
    description:
      'Cada entrenamiento guardado alimenta tu calendario, tus gráficas de fuerza y tu registro de peso y medidas corporales.',
    highlights: [
      'Verás breves consejos temporales (solo 2 veces) en cada pantalla nueva.',
      'Puedes desactivar o volver a ver esta guía cuando quieras desde Ajustes.'
    ],
    icon: 'trending'
  }
];
