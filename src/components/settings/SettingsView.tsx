import React, { useRef, useState } from 'react';
import { Settings, FileSpreadsheet, FileText, Upload, AlertTriangle, Moon, Sun, Palette, Check, ChevronRight, User, Compass, HelpCircle, RotateCcw, Eraser } from 'lucide-react';
import { useTheme, ACCENT_PALETTES, AccentColor } from '../../context/ThemeContext';
import { useGuide } from '../../context/GuideContext';
import { UserProfile } from '../../types/workout';
import { CloudAccountCard } from './CloudAccountCard';

interface SettingsViewProps {
  profile: UserProfile;
  routinesCount: number;
  historyCount: number;
  onOpenProfile: () => void;
  onOpenBlankCanvas: () => void;
  onRestorePredefinedRoutines: () => void;
  onExportExcel: () => void;
  onExportCsv: () => void;
  onImportData: (file: File) => void;
  onResetAllData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  profile,
  routinesCount,
  historyCount,
  onOpenProfile,
  onOpenBlankCanvas,
  onRestorePredefinedRoutines,
  onExportExcel,
  onExportCsv,
  onImportData,
  onResetAllData
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { themeMode, setThemeMode, accentColor, setAccentColor, accent, isDark } = useTheme();
  const {
    guideEnabled,
    allTipsCompleted,
    hasAnyViews,
    maxViews,
    setGuideEnabled,
    openTourManual,
    resetGuide
  } = useGuide();
  const [justResetGuide, setJustResetGuide] = useState(false);

  const handleResetGuide = () => {
    resetGuide();
    setJustResetGuide(true);
    window.setTimeout(() => setJustResetGuide(false), 2500);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportData(file);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const accentList = Object.values(ACCENT_PALETTES);

  return (
    <div className={`space-y-4 animate-in fade-in duration-200 ${isDark ? 'text-zinc-100' : 'text-zinc-900'}`}>
      <h2 className="text-lg font-black flex items-center gap-2 mb-1">
        <Settings className="w-5 h-5" style={{ color: accent.hex }} />
        Ajustes y Personalización
      </h2>

      {/* SECCIÓN 0: CUENTA Y SINCRONIZACIÓN EN LA NUBE */}
      <CloudAccountCard />

      {/* SECCIÓN 0.1: PERFIL DE USUARIO */}
      <button
        type="button"
        onClick={onOpenProfile}
        className={`w-full rounded-2xl p-4 border flex items-center gap-3 text-left transition-colors ${
          isDark
            ? 'bg-zinc-900/80 border-zinc-800/80 hover:bg-zinc-900'
            : 'bg-white border-zinc-200 shadow-sm hover:bg-zinc-50'
        }`}
      >
        <div className="w-11 h-11 rounded-full bg-purple-600 flex items-center justify-center text-white font-black text-base shadow-md shadow-purple-600/30 flex-shrink-0">
          {profile.name.trim().charAt(0).toUpperCase() || '?'}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1">
            <User className="w-3 h-3" style={{ color: accent.hex }} />
            Perfil de usuario
          </p>
          <p className="text-sm font-black truncate mt-0.5">{profile.name}</p>
          <p className="text-[10px] text-zinc-500">Toca para cambiar tu nombre y objetivo semanal</p>
        </div>
        <ChevronRight className="w-4 h-4 text-zinc-500 flex-shrink-0" />
      </button>

      {/* SECCIÓN 0.2: GUÍA DE USO PARA PRINCIPIANTES */}
      <div className={`rounded-2xl p-4 space-y-3 border ${
        isDark ? 'bg-zinc-900/80 border-zinc-800/80 backdrop-blur-md' : 'bg-white border-zinc-200 shadow-sm'
      }`}>
        <div className="flex items-center gap-2 border-b pb-2.5" style={{ borderColor: isDark ? '#27272a' : '#e4e4e7' }}>
          <Compass className="w-4 h-4" style={{ color: accent.hex }} />
          <h3 className="text-xs font-black uppercase tracking-wider">Guía de Uso y Ayuda</h3>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold leading-snug">
              Guía temporal para nuevos usuarios
            </p>
            <p className={`text-[11px] leading-relaxed mt-0.5 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
              {!guideEnabled
                ? 'Deshabilitada. Los consejos y el recorrido automático no aparecerán.'
                : allTipsCompleted
                  ? `Completada. Ya viste los consejos temporales (${maxViews} veces por sección).`
                  : `Activa. Muestra breves consejos en cada pantalla (máximo ${maxViews} veces).`}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={guideEnabled}
            aria-label="Habilitar o deshabilitar guía temporal de uso"
            onClick={() => setGuideEnabled(!guideEnabled)}
            className={`relative inline-flex h-7 w-12 flex-shrink-0 items-center rounded-full transition-colors focus:outline-none ${
              guideEnabled ? '' : isDark ? 'bg-zinc-700' : 'bg-zinc-300'
            }`}
            style={guideEnabled ? { backgroundColor: accent.hex } : undefined}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform ${
                guideEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={openTourManual}
            className={`font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 border transition-colors active:scale-95 ${
              isDark
                ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border-zinc-700/60'
                : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border-zinc-300'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" style={{ color: accent.hex }} />
            Ver guía rápida
          </button>

          <button
            type="button"
            onClick={handleResetGuide}
            disabled={!hasAnyViews && guideEnabled}
            className={`font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 border transition-colors active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed ${
              isDark
                ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border-zinc-700/60'
                : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border-zinc-300'
            }`}
          >
            {justResetGuide ? (
              <>
                <Check className="w-3.5 h-3.5" style={{ color: accent.hex }} />
                ¡Reiniciada!
              </>
            ) : (
              <>
                <RotateCcw className="w-3.5 h-3.5" style={{ color: accent.hex }} />
                Reiniciar guía
              </>
            )}
          </button>
        </div>
      </div>

      {/* SECCIÓN 0.3: LIENZO EN BLANCO (LIMPIAR RUTINAS PRECARGADAS Y REALIZADAS) */}
      <div className={`rounded-2xl p-4 space-y-3 border ${
        isDark ? 'bg-zinc-900/80 border-zinc-800/80 backdrop-blur-md' : 'bg-white border-zinc-200 shadow-sm'
      }`}>
        <div className="flex items-center gap-2 border-b pb-2.5" style={{ borderColor: isDark ? '#27272a' : '#e4e4e7' }}>
          <Eraser className="w-4 h-4" style={{ color: accent.hex }} />
          <h3 className="text-xs font-black uppercase tracking-wider">Lienzo en Blanco</h3>
        </div>

        <p className={`text-xs leading-relaxed ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
          Quita todas las rutinas precargadas y los entrenamientos realizados para empezar desde cero sin enredos. Tu perfil, apariencia y catálogo de ejercicios se conservan.
        </p>

        <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-500">
          <span>{routinesCount} {routinesCount === 1 ? 'rutina' : 'rutinas'}</span>
          <span>•</span>
          <span>{historyCount} {historyCount === 1 ? 'entrenamiento realizado' : 'entrenamientos realizados'}</span>
        </div>

        <button
          type="button"
          onClick={onOpenBlankCanvas}
          disabled={routinesCount === 0 && historyCount === 0}
          className={`w-full font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-2 border transition-colors active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed ${
            isDark
              ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border-zinc-700/60'
              : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border-zinc-300'
          }`}
        >
          <Eraser className="w-3.5 h-3.5" style={{ color: accent.hex }} />
          {routinesCount === 0 && historyCount === 0
            ? 'Ya estás en lienzo en blanco'
            : 'Limpiar rutinas y empezar en blanco'}
        </button>

        {routinesCount === 0 && (
          <button
            type="button"
            onClick={onRestorePredefinedRoutines}
            className={`w-full py-2 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              isDark ? 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60' : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" style={{ color: accent.hex }} />
            Restaurar rutinas de ejemplo
          </button>
        )}
      </div>

      {/* SECCIÓN 1: PERSONALIZACIÓN DE TEMA Y COLORES */}
      <div className={`rounded-2xl p-4 space-y-4 border ${
        isDark ? 'bg-zinc-900/80 border-zinc-800/80 backdrop-blur-md' : 'bg-white border-zinc-200 shadow-sm'
      }`}>
        <div className="flex items-center gap-2 border-b pb-2.5" style={{ borderColor: isDark ? '#27272a' : '#e4e4e7' }}>
          <Palette className="w-4 h-4" style={{ color: accent.hex }} />
          <h3 className="text-xs font-black uppercase tracking-wider">Apariencia y Colores</h3>
        </div>

        {/* Modo Oscuro / Modo Claro */}
        <div className="space-y-2">
          <label className={`text-xs font-bold block ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
            Modo de Interfaz
          </label>
          <div className={`flex rounded-2xl p-1 border ${
            isDark ? 'bg-zinc-950 border-zinc-800' : 'bg-zinc-100 border-zinc-200'
          }`}>
            <button
              type="button"
              onClick={() => setThemeMode('dark')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                themeMode === 'dark'
                  ? 'bg-zinc-800 text-white shadow-md'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <Moon className="w-4 h-4 text-indigo-400" />
              <span>Modo Oscuro</span>
            </button>
            <button
              type="button"
              onClick={() => setThemeMode('light')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                themeMode === 'light'
                  ? 'bg-white text-zinc-950 shadow-md font-black'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <Sun className="w-4 h-4 text-amber-500" />
              <span>Modo Claro</span>
            </button>
          </div>
        </div>

        {/* Color de Botones y Acentos */}
        <div className="space-y-2.5 pt-1">
          <label className={`text-xs font-bold block ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
            Color de Botones y Elementos Activos
          </label>

          <div className="grid grid-cols-2 gap-2">
            {accentList.map((item) => {
              const isSelected = accentColor === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAccentColor(item.id as AccentColor)}
                  className={`p-3 rounded-2xl border transition-all flex items-center gap-2.5 text-left ${
                    isSelected
                      ? isDark ? 'bg-zinc-950 border-zinc-700 shadow-md' : 'bg-zinc-50 border-zinc-400 shadow-sm'
                      : isDark ? 'bg-zinc-950/40 border-zinc-800/80 hover:bg-zinc-950' : 'bg-white border-zinc-200 hover:bg-zinc-50'
                  }`}
                  style={isSelected ? { borderColor: item.hex } : undefined}
                >
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center shadow-sm flex-shrink-0"
                    style={{ backgroundColor: item.hex }}
                  >
                    {isSelected && <Check className="w-3 h-3 stroke-[3]" style={{ color: item.contrastText === 'text-white' ? '#fff' : '#000' }} />}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate leading-tight">{item.name}</p>
                    <span className="text-[10px] text-zinc-500 font-mono">{item.hex}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Vista previa en vivo del botón */}
          <div className={`p-3 rounded-2xl border flex items-center justify-between gap-3 ${
            isDark ? 'bg-zinc-950/60 border-zinc-800' : 'bg-zinc-100 border-zinc-200'
          }`}>
            <span className="text-xs text-zinc-400 font-medium">Previsualización del botón:</span>
            <button
              type="button"
              style={{ backgroundColor: accent.hex }}
              className={`px-4 py-2 rounded-xl text-xs font-black shadow-md ${accent.contrastText}`}
            >
              Botón de Ejemplo
            </button>
          </div>
        </div>
      </div>

      {/* SECCIÓN 2: COPIAS DE SEGURIDAD Y RESPALDOS */}
      <div className={`rounded-2xl p-4 space-y-4 border ${
        isDark ? 'bg-zinc-900/80 border-zinc-800/80 backdrop-blur-md' : 'bg-white border-zinc-200 shadow-sm'
      }`}>
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider mb-1">Copia de Seguridad y Restauración</h3>
          <p className={`text-xs mb-3 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
            Exporta tus entrenamientos, rutinas, pesajes y medidas a Excel o CSV. También puedes
            importar una copia en Excel, CSV o JSON.
          </p>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onExportExcel}
              style={{ backgroundColor: accent.hex, borderColor: accent.hex }}
              className={`font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-2 border transition-colors active:scale-95 ${accent.contrastText}`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" /> Exportar Excel
            </button>
            <button
              type="button"
              onClick={onExportCsv}
              className={`font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-2 border transition-colors active:scale-95 ${
                isDark
                  ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border-zinc-700/60'
                  : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border-zinc-300'
              }`}
            >
              <FileText className="w-3.5 h-3.5" style={{ color: accent.hex }} /> Exportar CSV
            </button>
          </div>

          <label className={`mt-2 w-full font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-2 border cursor-pointer transition-colors active:scale-95 ${
            isDark
              ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border-zinc-700/60'
              : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border-zinc-300'
          }`}>
            <Upload className="w-3.5 h-3.5 text-teal-400" /> Importar Excel, CSV o JSON
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv,.json,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv,application/json"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          <p className={`mt-2 text-[10px] leading-relaxed ${isDark ? 'text-zinc-500' : 'text-zinc-500'}`}>
            Excel incluye todas las hojas: entrenamientos, rutinas, ejercicios personalizados,
            pesajes, medidas y perfil. El CSV incluye la hoja de entrenamientos.
          </p>
        </div>

        {/* Zona de Peligro */}
        <div className="pt-3 border-t" style={{ borderColor: isDark ? '#27272a' : '#e4e4e7' }}>
          <div className="flex items-center gap-2 text-red-500 mb-1">
            <AlertTriangle className="w-4 h-4" />
            <h3 className="text-xs font-black uppercase tracking-wider">Zona de Peligro</h3>
          </div>
          <p className={`text-xs mb-3 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
            Elimina todo el historial, los entrenamientos registrados y las medidas. Si la
            sincronización está activa, también se borrarán de la nube.
          </p>
          <button
            type="button"
            onClick={onResetAllData}
            className="w-full bg-red-950/30 hover:bg-red-900/40 text-red-400 font-bold py-2.5 rounded-xl text-xs border border-red-900/40 transition-colors active:scale-95"
          >
            Borrar Todo el Historial y Datos
          </button>
        </div>
      </div>
    </div>
  );
};
