import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Download, Upload, KeyRound, Shield, ExternalLink, RotateCcw, Sparkles, Trash2 } from 'lucide-react';

export default function SettingsView() {
  const {
    authUser,
    isDemo,
    resetDemoData,
    resetUserAccount,
    setOnboardingOpen,
    state,
    updateState,
    geminiApiKey,
    saveGeminiKey,
    showToast
  } = useApp();

  const [apiInput, setApiInput] = useState(geminiApiKey);
  const [bankName, setBankName] = useState(state.settings?.bankName || 'BanqueApp');
  const [bankUrl, setBankUrl] = useState(state.settings?.bankUrl || '');
  const [pin, setPin] = useState(state.settings?.medNotePin || '');
  const [geminiModel, setGeminiModel] = useState(state.settings?.geminiModel || 'gemini-3.5-flash');
  const [confirmReset, setConfirmReset] = useState(false);

  const savePrefs = (e) => {
    e.preventDefault();
    updateState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        bankName: bankName.trim() || 'Mi plataforma',
        bankUrl: bankUrl.trim(),
        medNotePin: pin.trim().slice(0, 4),
        geminiModel
      }
    }));
    showToast('Preferencias guardadas');
  };

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mednote_plus_respaldo_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Respaldo .json descargado');
  };

  const importBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (!parsed.plans) throw new Error('Formato inválido');
        updateState((prev) => ({ ...prev, ...parsed, onboardingCompleted: true }));
        showToast('Respaldo importado con éxito');
      } catch {
        showToast('El archivo JSON no es válido', 'warn');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold gradient-title">Ajustes y Respaldo</h1>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Cuenta actual: {isDemo ? 'Modo Demo local' : `${authUser?.email} (Verificada ✓)`}
        </p>
      </div>

      {/* Perfil, Metas y Restablecimiento */}
      <div className="card-surface p-5 space-y-3">
        <h2 className="font-bold text-sm flex items-center gap-2 text-purple-700 dark:text-lilac">
          <Sparkles className="w-4 h-4" /> Perfil, metas y restablecimiento
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Cambia tu etapa (Estudiante, Preinternado, ENAM, Residentado), fecha objetivo o limpia tu cuenta para empezar en blanco.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          {!isDemo && (
            <button
              onClick={() => setOnboardingOpen(true)}
              className="px-4 py-2 rounded-xl bg-purple-100 dark:bg-purple-500/20 border border-purple-300 dark:border-purple-400/40 text-purple-800 dark:text-lilac text-xs font-bold flex items-center gap-1.5 hover:bg-purple-200/80 dark:hover:bg-purple-500/30"
            >
              <Sparkles className="w-3.5 h-3.5" /> Reconfigurar perfil y metas
            </button>
          )}

          {isDemo ? (
            <button
              onClick={resetDemoData}
              className="px-4 py-2 rounded-xl bg-amber-100 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-400/35 text-amber-800 dark:text-amber-300 text-xs font-bold flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Restaurar datos demo
            </button>
          ) : !confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="px-4 py-2 rounded-xl bg-rose-100 dark:bg-rose-500/15 border border-rose-300 dark:border-rose-400/35 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-1.5 hover:bg-rose-200/70"
            >
              <Trash2 className="w-3.5 h-3.5" /> Restablecer cuenta en blanco
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-300 dark:border-rose-500/30">
              <span className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                ¿Borrar temas, horario, notas y pacientes actuales?
              </span>
              <button
                onClick={() => {
                  setConfirmReset(false);
                  resetUserAccount();
                }}
                className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold"
              >
                Sí, empezar en blanco
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Gemini API Key */}
      <div className="card-surface p-5 space-y-3">
        <h2 className="font-bold text-sm flex items-center gap-2 text-purple-700 dark:text-lilac">
          <KeyRound className="w-4 h-4" /> Tu API Key de Gemini (guardada solo en este dispositivo)
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Usa tu propia clave gratuita de Google AI Studio para el análisis clínico de MedNote sin gastar cuota compartida.
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="password"
            value={apiInput}
            onChange={(e) => setApiInput(e.target.value)}
            placeholder="Pega tu API Key (AIzaSy...)"
            className="flex-1 min-w-0 rounded-xl bg-purple-50/70 dark:bg-obsidian/80 border border-purple-200 dark:border-purple-500/25 px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-lilac/60"
          />
          <select
            value={geminiModel}
            onChange={(e) => {
              const m = e.target.value;
              setGeminiModel(m);
              updateState((prev) => ({ ...prev, settings: { ...prev.settings, geminiModel: m } }));
              showToast(`Modelo cambiado a ${m}`);
            }}
            className="sm:w-60 shrink-0 rounded-xl bg-purple-50/70 dark:bg-obsidian/80 border border-purple-200 dark:border-purple-500/25 px-3 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-lilac/60"
          >
            <option value="gemini-3.5-flash">Gemini 3.5 Flash (Recomendado)</option>
            <option value="gemini-3.5-flash-lite">Gemini 3.5 Flash-Lite (Rápido)</option>
            <option value="gemini-3.8-flash">Gemini 3.8 Flash (Avanzado)</option>
            <option value="gemini-helium">Gemini Helium (Nuevo)</option>
            <option value="gemini-4-neon">Gemini 4 Neon (Pro / Pago)</option>
          </select>
          <button
            onClick={() => saveGeminiKey(apiInput)}
            className="px-4 py-2.5 rounded-xl bg-purple-600 text-white text-xs font-bold shrink-0"
          >
            Guardar
          </button>
        </div>
      </div>

      {/* Plataforma externa y PIN */}
      <form onSubmit={savePrefs} className="card-surface p-5 space-y-4">
        <h2 className="font-bold text-sm flex items-center gap-2 text-sky-700 dark:text-sky-400">
          <ExternalLink className="w-4 h-4" /> Acceso directo a tu plataforma de banqueo
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="Nombre (ej. BanqueApp)" className="input-field text-xs" />
          <input value={bankUrl} onChange={(e) => setBankUrl(e.target.value)} placeholder="https://..." className="input-field text-xs" />
        </div>

        <div className="pt-3 border-t border-purple-200/70 dark:border-purple-500/15 space-y-2">
          <h2 className="font-bold text-sm flex items-center gap-2 text-rose-700 dark:text-rose-400">
            <Shield className="w-4 h-4" /> PIN de privacidad para Clínica MedNote (opcional)
          </h2>
          <input
            type="password"
            maxLength={4}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
            placeholder="4 dígitos (deja vacío para desactivar)"
            className="input-field max-w-xs text-xs"
          />
        </div>

        <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white text-xs font-semibold">
          Guardar preferencias
        </button>
      </form>

      {/* Respaldo JSON */}
      <div className="card-surface p-5 space-y-3">
        <h2 className="font-bold text-sm text-emerald-700 dark:text-emerald-400">💾 Respaldo portátil (.json)</h2>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Exporta todo tu planificador, notas rápidas, tablas editadas e historias clínicas en un archivo liviano.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={exportBackup} className="px-4 py-2 rounded-xl bg-emerald-100 dark:bg-emerald-500/20 border border-emerald-300 dark:border-emerald-400/40 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5" /> Exportar respaldo
          </button>
          <label className="px-4 py-2 rounded-xl border border-purple-300 dark:border-purple-400/35 text-slate-800 dark:text-slate-200 text-xs font-bold cursor-pointer flex items-center gap-1.5 hover:bg-purple-50 dark:hover:bg-purple-500/10">
            <Upload className="w-3.5 h-3.5" /> Importar respaldo
            <input type="file" accept=".json" onChange={importBackup} className="hidden" />
          </label>
        </div>
      </div>
    </div>
  );
}
