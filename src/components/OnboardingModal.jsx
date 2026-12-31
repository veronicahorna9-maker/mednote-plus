import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { STAGE_PRESETS, DEFAULT_CHECKLIST_STEPS } from '../data/defaultData';
import { Sparkles, Calendar, Clock, Target, CheckCircle2, X, Plus, Trash2, ListChecks } from 'lucide-react';

export default function OnboardingModal() {
  const {
    authUser,
    isDemo,
    state,
    activePlan,
    onboardingOpen,
    setOnboardingOpen,
    completeOnboarding
  } = useApp();

  const shouldShow =
    !isDemo &&
    authUser?.emailVerified &&
    (onboardingOpen || state.onboardingCompleted === false || state.onboardingCompleted === undefined);

  const [selectedStageId, setSelectedStageId] = useState(
    activePlan?.stage || state.profileStage || STAGE_PRESETS[0]?.id || 'preinternado'
  );
  const [planName, setPlanName] = useState(
    activePlan?.name && !activePlan.name.includes('(Ejemplo)')
      ? activePlan.name
      : 'Preinternado / EsSalud'
  );
  const [goalTitle, setGoalTitle] = useState(
    activePlan?.goalTitle && !activePlan.goalTitle.includes('Meta Principal')
      ? activePlan.goalTitle
      : 'Examen EsSalud 2027'
  );
  const [targetDate, setTargetDate] = useState(
    activePlan?.targetDate || '2027-03-31'
  );
  const [weeklyGoalHours, setWeeklyGoalHours] = useState(
    state.weeklyGoalHours || 15
  );
  const [checklistSteps, setChecklistSteps] = useState(
    Array.isArray(activePlan?.checklistSteps) && activePlan.checklistSteps.length
      ? activePlan.checklistSteps
      : [...DEFAULT_CHECKLIST_STEPS]
  );
  const [newStepLabel, setNewStepLabel] = useState('');
  const [bankName, setBankName] = useState(state.settings?.bankName || 'BanqueApp');
  const [bankUrl, setBankUrl] = useState(
    state.settings?.bankUrl || 'https://banqueapp.qxmedic-aulavirtual.com'
  );
  const [startMode, setStartMode] = useState('blank');

  if (!shouldShow) return null;

  const isReconfigure = state.onboardingCompleted === true;

  const handleStageSelect = (preset) => {
    setSelectedStageId(preset.id);
    setPlanName(preset.label);
    if (preset.id === 'pregrado') setGoalTitle('Parciales del Ciclo');
    else if (preset.id === 'preinternado') setGoalTitle('Examen EsSalud / Preinternado');
    else if (preset.id === 'enam') setGoalTitle('Examen ENAM');
    else if (preset.id === 'serums') setGoalTitle('Evaluación SERUMS');
    else if (preset.id === 'enarm') setGoalTitle('Residentado Médico (ENARM)');
    else setGoalTitle('Mi Meta Médica Principal');
  };

  const addStep = (label) => {
    const clean = (label || newStepLabel).trim();
    if (!clean || checklistSteps.includes(clean)) return;
    setChecklistSteps((prev) => [...prev, clean]);
    if (!label) setNewStepLabel('');
  };

  const removeStep = (idx) => {
    if (checklistSteps.length <= 1) return;
    setChecklistSteps((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const preset = STAGE_PRESETS.find((p) => p.id === selectedStageId) || STAGE_PRESETS[0];
    completeOnboarding({
      stageId: preset.id,
      defaultPhases: preset.defaultPhases || ['Fase 1', 'Fase 2'],
      planName: planName.trim() || preset.label,
      goalTitle: goalTitle.trim() || 'Mi Meta Principal',
      targetDate: targetDate || '2027-03-31',
      weeklyGoalHours: Math.max(1, Number(weeklyGoalHours) || 15),
      checklistSteps: checklistSteps.length ? checklistSteps : [...DEFAULT_CHECKLIST_STEPS],
      bankName: bankName.trim() || 'BanqueApp',
      bankUrl: bankUrl.trim(),
      resetToBlank: !isReconfigure && startMode === 'blank'
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="card-surface w-full max-w-2xl p-6 space-y-5 my-auto border-purple-500/35 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-lilac mb-2">
              <Sparkles className="w-3.5 h-3.5" /> Configura tu MedNote+
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold gradient-title">
              ¡Hola{authUser?.displayName ? `, ${authUser.displayName.split(' ')[0]}` : ''}! Personaliza tu perfil y metas
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Responde estas 4 cosas rápidas para adaptar tus fases, contador de días y método de estudio.
            </p>
          </div>
          {isReconfigure && (
            <button
              type="button"
              onClick={() => setOnboardingOpen(false)}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-purple-500/10"
              title="Cerrar"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* 1. Etapa / Perfil */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
              1. ¿Cuál es tu etapa o perfil actual?
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {STAGE_PRESETS.map((preset) => {
                const active = selectedStageId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleStageSelect(preset)}
                    className={`text-left p-3 rounded-xl border transition-all ${
                      active
                        ? 'bg-purple-100 dark:bg-purple-600/25 border-purple-500 ring-1 ring-purple-500/50'
                        : 'bg-purple-50/50 dark:bg-obsidian/60 border-purple-200 dark:border-purple-500/20 hover:border-purple-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
                        {preset.label}
                      </span>
                      {active && <CheckCircle2 className="w-4 h-4 text-purple-600 dark:text-lilac shrink-0" />}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 line-clamp-1">
                      Fases: {(preset.defaultPhases || []).join(' · ')}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Meta principal, fecha y horas */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
              2. Tu meta principal, fecha objetivo y horas por semana
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1 mb-1">
                  <Target className="w-3.5 h-3.5 text-purple-600 dark:text-lilac" /> Título de la meta
                </label>
                <input
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  placeholder="Ej. Examen EsSalud 2027"
                  className="input-field text-xs"
                  required
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                  Nombre de tu plan
                </label>
                <input
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                  placeholder="Ej. Preinternado 2027"
                  className="input-field text-xs"
                  required
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1 mb-1">
                  <Calendar className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" /> Fecha objetivo (contador)
                </label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="input-field text-xs"
                  required
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1 mb-1">
                  <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Meta semanal (horas)
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={weeklyGoalHours}
                  onChange={(e) => setWeeklyGoalHours(e.target.value)}
                  className="input-field text-xs"
                  required
                />
              </div>
            </div>
          </div>

          {/* 3. Checklist personal de estudio por tema */}
          <div className="space-y-2 pt-2 border-t border-purple-200/70 dark:border-purple-500/20">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <ListChecks className="w-4 h-4 text-purple-600 dark:text-lilac" /> 3. ¿Cómo estudias cada tema? (Checklist editable)
            </label>
            <div className="flex flex-wrap gap-2">
              {checklistSteps.map((step, idx) => (
                <span
                  key={`${step}_${idx}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-100 dark:bg-purple-500/20 text-purple-800 dark:text-purple-200 text-xs font-semibold"
                >
                  {step}
                  {checklistSteps.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeStep(idx)}
                      className="text-purple-600 dark:text-purple-300 hover:text-rose-500"
                      title="Quitar paso"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                value={newStepLabel}
                onChange={(e) => setNewStepLabel(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addStep();
                  }
                }}
                placeholder="Agregar paso propio (ej. Flashcards / Anki, Casos clínicos)..."
                className="input-field flex-1 min-w-[200px] text-xs"
              />
              <button
                type="button"
                onClick={() => addStep()}
                className="px-3 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Agregar
              </button>
              <button
                type="button"
                onClick={() => addStep('Flashcards / Anki')}
                className="px-3 py-2 rounded-xl border border-purple-300 dark:border-purple-500/30 text-xs font-semibold text-purple-700 dark:text-lilac hover:bg-purple-50 dark:hover:bg-purple-500/10"
              >
                + Anki
              </button>
            </div>
          </div>

          {/* 4. Plataforma de banqueo */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-purple-200/70 dark:border-purple-500/20">
            <div>
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                4. Plataforma de banqueo (acceso directo)
              </label>
              <input
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="Ej. BanqueApp, AMIR, Anki..."
                className="input-field text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Enlace directo (opcional)
              </label>
              <input
                value={bankUrl}
                onChange={(e) => setBankUrl(e.target.value)}
                placeholder="https://..."
                className="input-field text-xs"
              />
            </div>
          </div>

          {/* 5. Empezar en blanco vs mantener ejemplos */}
          {!isReconfigure && (
            <div className="p-3.5 rounded-xl bg-purple-50/80 dark:bg-obsidian/70 border border-purple-200 dark:border-purple-500/20 space-y-2">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                ¿Cómo quieres iniciar tu cuenta?
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <label className={`flex items-start gap-2 p-2.5 rounded-lg border cursor-pointer text-xs ${
                  startMode === 'blank'
                    ? 'bg-white dark:bg-plum border-purple-500 text-slate-900 dark:text-slate-100'
                    : 'border-transparent text-slate-600 dark:text-slate-400'
                }`}>
                  <input
                    type="radio"
                    name="startMode"
                    checked={startMode === 'blank'}
                    onChange={() => setStartMode('blank')}
                    className="mt-0.5 accent-purple-600"
                  />
                  <div>
                    <div className="font-bold">Empezar en blanco (Recomendado)</div>
                    <div className="text-[11px] opacity-80">Limpia los ejemplos para cargar tu propio temario y horario.</div>
                  </div>
                </label>
                <label className={`flex items-start gap-2 p-2.5 rounded-lg border cursor-pointer text-xs ${
                  startMode === 'keep'
                    ? 'bg-white dark:bg-plum border-purple-500 text-slate-900 dark:text-slate-100'
                    : 'border-transparent text-slate-600 dark:text-slate-400'
                }`}>
                  <input
                    type="radio"
                    name="startMode"
                    checked={startMode === 'keep'}
                    onChange={() => setStartMode('keep')}
                    className="mt-0.5 accent-purple-600"
                  />
                  <div>
                    <div className="font-bold">Con datos de ejemplo</div>
                    <div className="text-[11px] opacity-80">Conserva ejemplos para explorar; luego podrás restablecer en Ajustes.</div>
                  </div>
                </label>
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-1">
            {isReconfigure && (
              <button
                type="button"
                onClick={() => setOnboardingOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-purple-300 dark:border-purple-500/30 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Cancelar
              </button>
            )}
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-sky-600 text-white text-sm font-bold shadow-lg hover:opacity-95"
            >
              {isReconfigure ? 'Guardar cambios' : 'Guardar y comenzar mi plan →'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
