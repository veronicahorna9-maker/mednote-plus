import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { STAGE_PRESETS, DEFAULT_CHECKLIST_STEPS } from '../data/defaultData';
import {
  Plus,
  Upload,
  Trash2,
  FolderPlus,
  SlidersHorizontal,
  Link2,
  ExternalLink
} from 'lucide-react';

const RENT_OPTIONS = {
  alta: { label: '🔴 Rentab. Alta', cls: 'bg-rose-100 text-rose-700 border-rose-300 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/40' },
  media: { label: '🟡 Rentab. Media', cls: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40' },
  baja: { label: '🟢 Rentab. Baja', cls: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/40' }
};

const DOM_OPTIONS = {
  ninguno: { label: '⚪ Sin iniciar', cls: 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-500/15 dark:text-slate-300 dark:border-slate-500/30' },
  nivel1: { label: '🟣 Nivel 1 (<60% - Débil)', cls: 'bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-500/25 dark:text-purple-200 dark:border-purple-400/50' },
  nivel2: { label: '🔵 Nivel 2 (60–79%)', cls: 'bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-500/25 dark:text-sky-200 dark:border-sky-400/50' },
  estrella: { label: '⭐ Dominado (≥80%)', cls: 'bg-amber-100 text-amber-900 border-amber-400 dark:bg-amber-500/25 dark:text-amber-200 dark:border-amber-400/60' }
};

export default function PlannerView() {
  const { state, updateState, activePlan, showToast } = useApp();
  const [filterSpec, setFilterSpec] = useState('all');
  const [filterRent, setFilterRent] = useState('all');
  const [filterDom, setFilterDom] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // New topic form
  const [spec, setSpec] = useState('');
  const [title, setTitle] = useState('');
  const [rentabilidad, setRentabilidad] = useState('alta');

  // Modals
  const [newPlanOpen, setNewPlanOpen] = useState(false);
  const [planName, setPlanName] = useState('');
  const [planStage, setPlanStage] = useState('preinternado');
  const [planDate, setPlanDate] = useState('');

  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');

  const [checkModalOpen, setCheckModalOpen] = useState(false);
  const [newStepInput, setNewStepInput] = useState('');

  const [driveInput, setDriveInput] = useState('');
  const [editingDrive, setEditingDrive] = useState(false);

  const steps = activePlan?.checklistSteps || DEFAULT_CHECKLIST_STEPS;

  const updateActivePlan = (fn) => {
    updateState((prev) => ({
      ...prev,
      plans: prev.plans.map((p) => (p.id === activePlan.id ? fn(p) : p))
    }));
  };

  const addTopic = (e) => {
    e.preventDefault();
    if (!title.trim() || !spec.trim()) return;
    updateActivePlan((p) => ({
      ...p,
      topics: [
        {
          id: 't_' + Date.now(),
          specialty: spec.trim(),
          title: title.trim(),
          phaseIndex: p.activePhaseIndex ?? 0,
          rentabilidad,
          dominio: 'ninguno',
          vueltas: 0,
          checklist: steps.map(() => false),
          nextReview: new Date().toISOString().slice(0, 10)
        },
        ...p.topics
      ]
    }));
    setTitle('');
    showToast('Tema agregado al temario');
  };

  const setTopicDominio = (topicId, domVal) => {
    const days = domVal === 'nivel1' ? 3 : domVal === 'nivel2' ? 7 : domVal === 'estrella' ? 21 : 1;
    const nextReview = new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
    updateActivePlan((p) => ({
      ...p,
      topics: p.topics.map((t) => (t.id === topicId ? { ...t, dominio: domVal, nextReview } : t))
    }));
  };

  const toggleChecklistStep = (topicId, stepIdx) => {
    updateActivePlan((p) => ({
      ...p,
      topics: p.topics.map((t) => {
        if (t.id !== topicId) return t;
        const curr = Array.isArray(t.checklist) ? [...t.checklist] : steps.map(() => false);
        while (curr.length < steps.length) curr.push(false);
        curr[stepIdx] = !curr[stepIdx];
        return { ...t, checklist: curr };
      })
    }));
  };

  const addVuelta = (topicId) => {
    updateActivePlan((p) => ({
      ...p,
      topics: p.topics.map((t) => (t.id === topicId ? { ...t, vueltas: (t.vueltas || 0) + 1 } : t))
    }));
  };

  const deleteTopic = (topicId) => {
    updateActivePlan((p) => ({
      ...p,
      topics: p.topics.filter((t) => t.id !== topicId)
    }));
  };

  const createPlan = (e) => {
    e.preventDefault();
    if (!planName.trim()) return;
    const preset = STAGE_PRESETS.find((s) => s.id === planStage) || STAGE_PRESETS[0];
    const id = 'plan_' + Date.now();
    const newPlan = {
      id,
      name: planName.trim(),
      goalTitle: planName.trim(),
      stage: planStage,
      targetDate: planDate || '',
      phases: preset.defaultPhases.map((name) => ({ name, desc: 'Etapa personalizable' })),
      activePhaseIndex: 0,
      checklistSteps: [...DEFAULT_CHECKLIST_STEPS],
      driveLinks: {},
      simulacros: [],
      topics: []
    };
    updateState((prev) => ({
      ...prev,
      activePlanId: id,
      plans: [...prev.plans, newPlan]
    }));
    setPlanName('');
    setNewPlanOpen(false);
    showToast('Nuevo plan creado');
  };

  const handleBulkImport = () => {
    const lines = bulkText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return;
    const parsed = [];
    lines.forEach((line, idx) => {
      const parts = line.split(/[;,|\t]/).map((s) => s.trim());
      if (parts.length >= 2) {
        const [sp, tm, pr] = parts;
        if (sp.toLowerCase() === 'especialidad' && tm.toLowerCase() === 'tema') return;
        const cleanPr = ['alta', 'media', 'baja'].includes((pr || '').toLowerCase()) ? pr.toLowerCase() : 'alta';
        parsed.push({
          id: `t_${Date.now()}_${idx}`,
          specialty: sp,
          title: tm,
          phaseIndex: activePlan?.activePhaseIndex ?? 0,
          rentabilidad: cleanPr,
          dominio: 'ninguno',
          vueltas: 0,
          checklist: steps.map(() => false),
          nextReview: new Date().toISOString().slice(0, 10)
        });
      }
    });
    if (!parsed.length) {
      showToast('Usa el formato: Especialidad, Tema, alta/media/baja', 'warn');
      return;
    }
    updateActivePlan((p) => ({ ...p, topics: [...p.topics, ...parsed] }));
    setBulkText('');
    setBulkOpen(false);
    showToast(`${parsed.length} temas importados correctamente`);
  };

  const handleCsvFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setBulkText(String(reader.result || ''));
    reader.readAsText(file);
  };

  const updateStepLabel = (idx, val) => {
    updateActivePlan((p) => {
      const nextSteps = [...(p.checklistSteps || DEFAULT_CHECKLIST_STEPS)];
      nextSteps[idx] = val;
      return { ...p, checklistSteps: nextSteps };
    });
  };

  const addChecklistStep = (e) => {
    e.preventDefault();
    if (!newStepInput.trim()) return;
    updateActivePlan((p) => ({
      ...p,
      checklistSteps: [...(p.checklistSteps || DEFAULT_CHECKLIST_STEPS), newStepInput.trim()]
    }));
    setNewStepInput('');
  };

  const removeChecklistStep = (idx) => {
    updateActivePlan((p) => ({
      ...p,
      checklistSteps: (p.checklistSteps || DEFAULT_CHECKLIST_STEPS).filter((_, i) => i !== idx)
    }));
  };

  const saveDriveLink = () => {
    if (filterSpec === 'all') return;
    updateActivePlan((p) => ({
      ...p,
      driveLinks: { ...(p.driveLinks || {}), [filterSpec]: driveInput.trim() }
    }));
    setEditingDrive(false);
    showToast(`Enlace de Drive guardado para ${filterSpec}`);
  };

  const allTopics = activePlan?.topics || [];
  const specialties = Array.from(new Set(allTopics.map((t) => t.specialty)));

  const visibleTopics = allTopics.filter((t) => {
    const okSpec = filterSpec === 'all' || t.specialty === filterSpec;
    const rent = t.rentabilidad || t.priority || 'alta';
    const okRent = filterRent === 'all' || rent === filterRent;
    const okDom = filterDom === 'all' || t.dominio === filterDom;
    const okSearch = !searchTerm.trim() || t.title.toLowerCase().includes(searchTerm.toLowerCase());
    return okSpec && okRent && okDom && okSearch;
  });

  // Specialty Progress Bar stats
  const specTopics = filterSpec === 'all' ? allTopics : allTopics.filter((t) => t.specialty === filterSpec);
  const specAdvanced = specTopics.filter((t) => (t.checklist || []).some(Boolean) || t.dominio !== 'ninguno').length;
  const specMastered = specTopics.filter((t) => t.dominio === 'estrella').length;
  const specAdvPct = specTopics.length ? Math.round((specAdvanced / specTopics.length) * 100) : 0;
  const specMastPct = specTopics.length ? Math.round((specMastered / specTopics.length) * 100) : 0;
  const currentDriveUrl = filterSpec !== 'all' ? activePlan?.driveLinks?.[filterSpec] || '' : '';

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold gradient-title">Temario</h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Rentabilidad (🔴🟡🟢) separada de tu Dominio Propio (⚪🟣🔵⭐) · Checklist personalizable por tema.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={activePlan?.id || ''}
            onChange={(e) => updateState((prev) => ({ ...prev, activePlanId: e.target.value }))}
            className="input-field w-auto py-2 text-xs font-semibold"
          >
            {state.plans.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button
            onClick={() => setCheckModalOpen(true)}
            className="px-3 py-2 rounded-xl bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-lilac text-xs font-semibold flex items-center gap-1.5"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> Editar checklist
          </button>
          <button
            onClick={() => setNewPlanOpen(true)}
            className="px-3 py-2 rounded-xl border border-purple-300 dark:border-purple-500/30 text-xs font-semibold flex items-center gap-1.5"
          >
            <FolderPlus className="w-3.5 h-3.5" /> Nuevo plan
          </button>
          <button
            onClick={() => setBulkOpen(true)}
            className="px-3 py-2 rounded-xl bg-sky-100 border border-sky-300 text-sky-800 dark:bg-sky-500/20 dark:border-sky-400/40 dark:text-sky-300 text-xs font-semibold flex items-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" /> Importar (.csv)
          </button>
        </div>
      </div>

      {/* Filters + Specialty Progress Bar + Drive Folder Link */}
      <div className="card-surface p-4 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <select value={filterSpec} onChange={(e) => { setFilterSpec(e.target.value); setEditingDrive(false); }} className="input-field text-xs font-semibold">
            <option value="all">Todas las especialidades ({allTopics.length})</option>
            {specialties.map((sp) => <option key={sp} value={sp}>{sp}</option>)}
          </select>
          <select value={filterRent} onChange={(e) => setFilterRent(e.target.value)} className="input-field text-xs">
            <option value="all">Rentabilidad: Todas</option>
            <option value="alta">🔴 Rentab. Alta</option>
            <option value="media">🟡 Rentab. Media</option>
            <option value="baja">🟢 Rentab. Baja</option>
          </select>
          <select value={filterDom} onChange={(e) => setFilterDom(e.target.value)} className="input-field text-xs">
            <option value="all">Dominio propio: Todos</option>
            <option value="ninguno">⚪ Sin iniciar</option>
            <option value="nivel1">🟣 Nivel 1 (&lt;60% - Débil)</option>
            <option value="nivel2">🔵 Nivel 2 (60–79%)</option>
            <option value="estrella">⭐ Dominado (≥80%)</option>
          </select>
          <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Buscar tema..." className="input-field text-xs" />
        </div>

        {/* Progress Bar */}
        <div className="space-y-2 pt-2 border-t border-purple-500/15">
          <div className="flex flex-wrap items-center justify-between text-xs gap-2">
            <span className="font-bold">
              📊 Avance en {filterSpec === 'all' ? 'todo el plan' : filterSpec}
            </span>
            <span className="text-slate-600 dark:text-slate-300 font-medium">
              Avanzados: <strong>{specAdvanced}/{specTopics.length} ({specAdvPct}%)</strong> · Dominados ⭐: <strong className="text-amber-600 dark:text-amber-400">{specMastered}/{specTopics.length} ({specMastPct}%)</strong>
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-purple-100 dark:bg-obsidian overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-purple-600 via-fuchsia-500 to-sky-400 transition-all" style={{ width: `${specAdvPct}%` }} />
          </div>

          {filterSpec !== 'all' && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
              <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-purple-600 dark:text-lilac" />
                Carpeta de resúmenes en Drive de <strong>{filterSpec}</strong>:
              </span>
              {editingDrive ? (
                <div className="flex items-center gap-1.5">
                  <input value={driveInput} onChange={(e) => setDriveInput(e.target.value)} placeholder="https://drive.google.com/..." className="input-field py-1 text-xs w-56" />
                  <button onClick={saveDriveLink} className="px-2.5 py-1 rounded-lg bg-purple-600 text-white text-xs font-semibold">Guardar</button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  {currentDriveUrl ? (
                    <a href={currentDriveUrl} target="_blank" rel="noopener noreferrer" className="text-sky-700 dark:text-sky-400 font-semibold hover:underline flex items-center gap-1">
                      Abrir Drive <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="text-slate-400 italic">Sin enlace</span>
                  )}
                  <button
                    onClick={() => { setDriveInput(currentDriveUrl); setEditingDrive(true); }}
                    className="px-2.5 py-1 rounded-lg border border-purple-300 dark:border-purple-500/30 text-xs font-semibold"
                  >
                    + Pegar link Drive
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Add Topic Form */}
        <form onSubmit={addTopic} className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 border-t border-purple-500/15">
          <input value={spec} onChange={(e) => setSpec(e.target.value)} placeholder="Especialidad o Curso" className="input-field sm:col-span-4 text-xs" required />
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nombre del tema..." className="input-field sm:col-span-5 text-xs" required />
          <select value={rentabilidad} onChange={(e) => setRentabilidad(e.target.value)} className="input-field sm:col-span-2 text-xs">
            <option value="alta">🔴 Alta</option>
            <option value="media">🟡 Media</option>
            <option value="baja">🟢 Baja</option>
          </select>
          <button type="submit" className="sm:col-span-1 rounded-xl bg-purple-600 hover:bg-purple-500 text-white flex items-center justify-center py-2">
            <Plus className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Topic Cards with Editable Checklist */}
      <div className="space-y-3">
        {visibleTopics.length === 0 ? (
          <div className="card-surface p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No hay temas que coincidan. Agrega uno arriba o usa <strong>Importar (.csv)</strong>.
          </div>
        ) : (
          visibleTopics.map((t) => {
            const rent = RENT_OPTIONS[t.rentabilidad || t.priority || 'alta'] || RENT_OPTIONS.alta;
            const dom = DOM_OPTIONS[t.dominio || 'ninguno'] || DOM_OPTIONS.ninguno;
            return (
              <div key={t.id} className="card-surface p-4 space-y-3">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-lilac font-bold">
                        {t.specialty}
                      </span>
                      <span className={`px-2 py-0.5 rounded-md border font-semibold ${rent.cls}`}>{rent.label}</span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 dark:bg-obsidian dark:text-slate-300 font-medium">
                        Vueltas: {t.vueltas || 0}
                      </span>
                      {t.nextReview && (
                        <span className="px-2 py-0.5 rounded-md bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-500/20 dark:text-fuchsia-300 font-medium">
                          Repaso: {t.nextReview}
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-base">{t.title}</h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      value={t.dominio || 'ninguno'}
                      onChange={(e) => setTopicDominio(t.id, e.target.value)}
                      className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold cursor-pointer focus:outline-none ${dom.cls}`}
                    >
                      {Object.entries(DOM_OPTIONS).map(([k, v]) => (
                        <option key={k} value={k} className="bg-white text-slate-900 dark:bg-plum dark:text-white">
                          {v.label}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => addVuelta(t.id)}
                      className="px-2.5 py-1.5 rounded-xl border border-purple-300 dark:border-purple-500/30 text-xs font-semibold hover:bg-purple-500/10"
                    >
                      +1 Vuelta
                    </button>
                    <button onClick={() => deleteTopic(t.id)} className="p-1.5 text-slate-400 hover:text-rose-500">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Editable Checklist Steps */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {steps.map((stepLabel, sIdx) => {
                    const checked = Boolean(t.checklist?.[sIdx]);
                    return (
                      <label
                        key={sIdx}
                        className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium cursor-pointer transition ${
                          checked
                            ? 'bg-emerald-100/80 border-emerald-300 text-emerald-900 dark:bg-emerald-500/20 dark:border-emerald-500/40 dark:text-emerald-200'
                            : 'bg-purple-50/50 border-purple-200/70 text-slate-700 dark:bg-obsidian/60 dark:border-purple-500/20 dark:text-slate-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleChecklistStep(t.id, sIdx)}
                          className="accent-purple-600 w-3.5 h-3.5"
                        />
                        <span className="truncate">{stepLabel}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Editor de Pasos del Checklist */}
      {checkModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="card-surface max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base gradient-title">Personalizar pasos del checklist</h3>
              <button onClick={() => setCheckModalOpen(false)} className="text-xs text-slate-400">Cerrar ✕</button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Adapta las casillas de cada tema a tu propia forma de estudiar (ej. Lectura, Flashcards, Esquema, Banqueo).
            </p>
            <div className="space-y-2">
              {steps.map((st, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input value={st} onChange={(e) => updateStepLabel(idx, e.target.value)} className="input-field py-1.5 text-xs flex-1" />
                  <button onClick={() => removeChecklistStep(idx)} className="p-1.5 text-slate-400 hover:text-rose-500">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <form onSubmit={addChecklistStep} className="flex gap-2 pt-2 border-t border-purple-500/15">
              <input value={newStepInput} onChange={(e) => setNewStepInput(e.target.value)} placeholder="Nuevo paso (ej. Mapa mental)..." className="input-field py-2 text-xs flex-1" />
              <button type="submit" className="px-3.5 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold">Añadir</button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Nuevo Plan */}
      {newPlanOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={createPlan} className="card-surface max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base gradient-title">Crear nuevo plan adaptable</h3>
              <button type="button" onClick={() => setNewPlanOpen(false)} className="text-xs text-slate-400">✕</button>
            </div>
            <input value={planName} onChange={(e) => setPlanName(e.target.value)} placeholder="Nombre (ej. Preinternado 2027, Ciclo 10, ENAM...)" className="input-field" required />
            <select value={planStage} onChange={(e) => setPlanStage(e.target.value)} className="input-field">
              {STAGE_PRESETS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
            <input type="date" value={planDate} onChange={(e) => setPlanDate(e.target.value)} className="input-field" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white font-semibold text-sm">Crear plan</button>
          </form>
        </div>
      )}

      {/* Modal Carga Masiva */}
      {bulkOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="card-surface max-w-lg w-full p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base gradient-title">Carga masiva de temario (.csv / .txt)</h3>
              <button onClick={() => setBulkOpen(false)} className="text-xs text-slate-400">✕</button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Formato: <code className="text-purple-600 dark:text-lilac">Especialidad, Tema, alta/media/baja</code>
            </p>
            <input type="file" accept=".csv,.txt" onChange={handleCsvFile} className="text-xs" />
            <textarea rows={7} value={bulkText} onChange={(e) => setBulkText(e.target.value)} placeholder={'Cardiología, Hipertensión Arterial, alta\nPediatría, Deshidratación, alta'} className="input-field font-mono text-xs" />
            <button onClick={handleBulkImport} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-sky-500 text-white font-semibold text-sm">Importar temas</button>
          </div>
        </div>
      )}
    </div>
  );
}
