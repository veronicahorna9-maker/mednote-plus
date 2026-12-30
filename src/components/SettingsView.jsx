import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Download, Upload, KeyRound, Shield, ExternalLink, RotateCcw } from 'lucide-react';

export default function SettingsView() {
  const { authUser, isDemo, resetDemoData, state, updateState, geminiApiKey, saveGeminiKey, showToast } = useApp();
  const [apiInput, setApiInput] = useState(geminiApiKey);
  const [bankName, setBankName] = useState(state.settings?.bankName || 'BanqueApp');
  const [bankUrl, setBankUrl] = useState(state.settings?.bankUrl || '');
  const [pin, setPin] = useState(state.settings?.medNotePin || '');

  const savePrefs = (e) => {
    e.preventDefault();
    updateState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        bankName: bankName.trim() || 'Mi plataforma',
        bankUrl: bankUrl.trim(),
        medNotePin: pin.trim().slice(0, 4)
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
        updateState((prev) => ({ ...prev, ...parsed }));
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
        <p className="text-xs text-slate-400">
          Cuenta actual: {isDemo ? 'Modo Demo local' : `${authUser?.email} (Verificada ✓)`}
        </p>
      </div>

      {/* Gemini API Key */}
      <div className="card-surface p-5 space-y-3">
        <h2 className="font-bold text-sm flex items-center gap-2 text-lilac">
          <KeyRound className="w-4 h-4" /> Tu API Key de Gemini (guardada solo en este dispositivo)
        </h2>
        <p className="text-xs text-slate-400">
          Usa tu propia clave gratuita de Google AI Studio para el análisis clínico de MedNote sin gastar cuota compartida.
        </p>
        <div className="flex gap-2">
          <input
            type="password"
            value={apiInput}
            onChange={(e) => setApiInput(e.target.value)}
            placeholder="AIzaSy..."
            className="input-field flex-1 text-xs"
          />
          <button
            onClick={() => saveGeminiKey(apiInput)}
            className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold"
          >
            Guardar
          </button>
        </div>
      </div>

      {/* Plataforma externa y PIN */}
      <form onSubmit={savePrefs} className="card-surface p-5 space-y-4">
        <h2 className="font-bold text-sm flex items-center gap-2 text-sky-400">
          <ExternalLink className="w-4 h-4" /> Acceso directo a tu plataforma de banqueo
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="Nombre (ej. BanqueApp)" className="input-field text-xs" />
          <input value={bankUrl} onChange={(e) => setBankUrl(e.target.value)} placeholder="https://..." className="input-field text-xs" />
        </div>

        <div className="pt-3 border-t border-purple-500/15 space-y-2">
          <h2 className="font-bold text-sm flex items-center gap-2 text-rose-400">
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
        <h2 className="font-bold text-sm text-emerald-400">💾 Respaldo portátil (.json)</h2>
        <p className="text-xs text-slate-400">
          Exporta todo tu planificador, notas rápidas, tablas editadas e historias clínicas en un archivo liviano.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={exportBackup} className="px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-400 text-xs font-semibold flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5" /> Exportar respaldo
          </button>
          <label className="px-4 py-2 rounded-xl border border-purple-400/35 text-xs font-semibold cursor-pointer flex items-center gap-1.5 hover:bg-purple-500/10">
            <Upload className="w-3.5 h-3.5" /> Importar respaldo
            <input type="file" accept=".json" onChange={importBackup} className="hidden" />
          </label>
          {isDemo && (
            <button onClick={resetDemoData} className="px-4 py-2 rounded-xl border border-amber-400/35 text-amber-400 text-xs font-semibold flex items-center gap-1.5">
              <RotateCcw className="w-3.5 h-3.5" /> Restaurar datos demo
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
