import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { STAGE_PRESETS } from '../data/defaultData';
import {
  Plus,
  Upload,
  Star,
  Sparkles,
  Trash2,
  Video,
  FileText,
  ExternalLink,
  FolderPlus,
  Award
} from 'lucide-react';

const REND_STYLES = {
  rojo: { label: 'Rojo', cls: 'bg-rose-500/20 text-rose-400 border-rose-500/40' },
  amarillo: { label: 'Amarillo', cls: 'bg-amber-500/20 text-amber-400 border-amber-500/40' },
  verde: { label: 'Verde', cls: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' }
};

const DOM_STYLES = {
  ninguno: { label: 'Sin dominio', cls: 'bg-slate-500/15 text-slate-400 border-slate-500/25' },
  morado: { label: 'Morado', cls: 'bg-purple-500/25 text-purple-300 border-purple-400/50' },
  estrella: { label: 'Estrella ⭐', cls: 'bg-gradient-to-r from-purple-500/30 to-amber-400/30 text-amber-300 border-amber-400/50' }
};

const PRIO_STYLES = {
  alta: 'bg-rose-500/15 text-rose-400',
  media: 'bg-amber-500/15 text-amber-400',
  baja: 'bg-emerald-500/15 text-emerald-400'
};

export default function PlannerView() {
  const { state, updateState, activePlan, showToast } = useApp();
  const [selectedPhase, setSelectedPhase] = useState('all');
  const [filterSpec, setFilterSpec] = useState('all');

  // New topic form
  const [spec, setSpec] = useState('');
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('alta');

  // Modals
  const [newPlanOpen, setNewPlanOpen] = useState(false);
  const [planName, setPlanName] = useState('');
  const [planStage, setPlanStage] = useState('preinternado');
  const [planDate, setPlanDate] = useState('');

  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');

  const [phaseInput, setPhaseInput] = useState('');

  const updateActivePlan = (fn) => {
    updateState((prev) => ({
      ...prev,
      plans: prev.plans.map((p) => (p.id === activePlan.id ? fn(p) : p))
    }));
  };

  const addTopic = (e) => {
    e.preventDefault();
    if (!title.trim() || !spec.trim()) return;
    const phaseIndex = selectedPhase === 'all' ? 0 : Number(selectedPhase);
    updateActivePlan((p) => ({
      ...p,
      topics: [
        ...p.topics,
        {
          id: 't_' + Date.now(),
          specialty: spec.trim(),
          title: title.trim(),
          phaseIndex,
          priority,
          rendimiento: 'rojo',
          dominio: 'ninguno',
          videoDone: false,
          fijasDone: false,
          driveUrl: '',
          nextReview: new Date().toISOString().slice(0, 10)
        }
      ]
    }));
    setTitle('');
    showToast('Tema agregado al plan');
  };

  const cycleRendimiento = (topicId) => {
    const order = ['rojo', 'amarillo', 'verde'];
    updateActivePlan((p) => ({
      ...p,
      topics: p.topics.map((t) => {
        if (t.id !== topicId) return t;
        const next = order[(order.indexOf(t.rendimiento) + 1) % order.length];
        const days = next === 'rojo' ? 3 : next === 'amarillo' ? 7 : 21;
        const nextReview = new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
        return { ...t, rendimiento: next, nextReview };
      })
    }));
  };

  const cycleDominio = (topicId) => {
    const order = ['ninguno', 'morado', 'estrella'];
    updateActivePlan((p) => ({
      ...p,
      topics: p.topics.map((t) => {
        if (t.id !== topicId) return t;
        const next = order[(order.indexOf(t.dominio) + 1) % order.length];
        return { ...t, dominio: next };
      })
    }));
  };

  const toggleTopicBool = (topicId, field) => {
    updateActivePlan((p) => ({
      ...p,
      topics: p.topics.map((t) => (t.id === topicId ? { ...t, [field]: !t[field] } : t))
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
      stage: planStage,
      targetDate: planDate || '',
      phases: [...preset.defaultPhases],
      activePhaseIndex: 0,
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
    setSelectedPhase('all');
    showToast('Nuevo plan creado');
  };

  const addPhase = () => {
    if (!phaseInput.trim()) return;
    updateActivePlan((p) => ({ ...p, phases: [...p.phases, phaseInput.trim()] }));
    setPhaseInput('');
  };

  const handleBulkImport = () => {
    const lines = bulkText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return;
    const phaseIndex = selectedPhase === 'all' ? 0 : Number(selectedPhase);
    const parsed = [];
    lines.forEach((line, idx) => {
      const parts = line.split(/[;,|\t]/).map((s) => s.trim());
      if (parts.length >= 2) {
        const [sp, tm, pr] = parts;
        if (sp.toLowerCase() === 'especialidad' && tm.toLowerCase() === 'tema') return;
        const cleanPr = ['alta', 'media', 'baja'].includes((pr || '').toLowerCase())
          ? pr.toLowerCase()
          : 'alta';
        parsed.push({
          id: `t_${Date.now()}_${idx}`,
          specialty: sp,
          title: tm,
          phaseIndex,
          priority: cleanPr,
          rendimiento: 'rojo',
          dominio: 'ninguno',
          videoDone: false,
          fijasDone: false,
          driveUrl: '',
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

  const specialties = Array.from(new Set((activePlan?.topics || []).map((t) => t.specialty)));
  const visibleTopics = (activePlan?.topics || []).filter((t) => {
    const okPhase = selectedPhase === 'all' || t.phaseIndex === Number(selectedPhase);
    const okSpec = filterSpec === 'all' || t.specialty === filterSpec;
    return okPhase && okSpec;
  });

  return (
    <div className="space-y-6">
      {/* Top Plan Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold gradient-title">Planificador Adaptable</h1>
          <p className="text-xs text-slate-400">
            Fases editables · Rendimiento (Rojo/Amarillo/Verde) · Dominio (Morado / Estrella ⭐)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={activePlan?.id || ''}
            onChange={(e) => updateState((prev) => ({ ...prev, activePlanId: e.target.value }))}
            className="input-field w-auto py-2 text-xs font-semibold"
          >
            {state.plans.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <button
            onClick={() => setNewPlanOpen(true)}
            className="px-3 py-2 rounded-xl bg-purple-600/20 border border-lilac/40 text-purple-600 dark:text-lilac text-xs font-semibold flex items-center gap-1.5 hover:bg-purple-600/30"
          >
            <FolderPlus className="w-3.5 h-3.5" /> Nuevo plan
          </button>
          <button
            onClick={() => setBulkOpen(true)}
            className="px-3 py-2 rounded-xl bg-sky-500/20 border border-sky-400/40 text-sky-600 dark:text-sky-300 text-xs font-semibold flex items-center gap-1.5 hover:bg-sky-500/30"
          >
            <Upload className="w-3.5 h-3.5" /> Carga masiva (.csv)
          </button>
        </div>
      </div>

      {/* Fases Tabs */}
      <div className="card-surface p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSelectedPhase('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              selectedPhase === 'all'
                ? 'bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white'
                : 'bg-purple-100/70 dark:bg-obsidian text-slate-500 dark:text-slate-300'
            }`}
          >
            Todas las fases ({activePlan?.topics.length || 0})
          </button>
          {(activePlan?.phases || []).map((ph, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedPhase(String(idx))}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                selectedPhase === String(idx)
                  ? 'bg-gradient-to-r from-purple-600 to-sky-500 text-white'
                  : 'bg-purple-100/70 dark:bg-obsidian text-slate-500 dark:text-slate-300'
              }`}
            >
              {ph}
            </button>
          ))}
          <div className="flex items-center gap-1 ml-auto">
            <input
              value={phaseInput}
              onChange={(e) => setPhaseInput(e.target.value)}
              placeholder="+ Agregar fase..."
              className="input-field py-1 px-2.5 text-xs w-36"
            />
            <button onClick={addPhase} className="px-2.5 py-1.5 rounded-xl bg-purple-600 text-white text-xs font-semibold">
              +
            </button>
          </div>
        </div>

        {/* Add Topic Form */}
        <form onSubmit={addTopic} className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 border-t border-purple-500/15">
          <input
            value={spec}
            onChange={(e) => setSpec(e.target.value)}
            placeholder="Especialidad o Curso (ej. Cardiología)"
            className="input-field sm:col-span-4 text-xs"
            required
          />
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Nombre del tema..."
            className="input-field sm:col-span-5 text-xs"
            required
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="input-field sm:col-span-2 text-xs"
          >
            <option value="alta">🔴 Alta</option>
            <option value="media">🟡 Media</option>
            <option value="baja">🟢 Baja</option>
          </select>
          <button
            type="submit"
            className="sm:col-span-1 rounded-xl bg-purple-600 hover:bg-purple-500 text-white flex items-center justify-center py-2"
          >
            <Plus className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Specialty Filter Pills */}
      {specialties.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setFilterSpec('all')}
            className={`px-3 py-1 rounded-full text-xs font-semibold ${filterSpec === 'all' ? 'bg-lilac text-obsidian' : 'bg-plum/40 text-slate-400 border border-purple-500/20'}`}
          >
            Todas ({activePlan.topics.length})
          </button>
          {specialties.map((sp) => (
            <button
              key={sp}
              onClick={() => setFilterSpec(sp)}
              className={`px-3 py-1 rounded-full text-xs font-semibold ${filterSpec === sp ? 'bg-lilac text-obsidian' : 'bg-plum/40 text-slate-400 border border-purple-500/20'}`}
            >
              {sp}
            </button>
          ))}
        </div>
      )}

      {/* Topics List */}
      <div className="space-y-2.5">
        {visibleTopics.length === 0 ? (
          <div className="card-surface p-8 text-center text-sm text-slate-400">
            No hay temas en esta vista. Agrega uno arriba o usa <strong>Carga masiva (.csv)</strong> para subir tu temario en 1 clic.
          </div>
        ) : (
          visibleTopics.map((t) => {
            const rend = REND_STYLES[t.rendimiento] || REND_STYLES.rojo;
            const dom = DOM_STYLES[t.dominio] || DOM_STYLES.ninguno;
            return (
              <div
                key={t.id}
                className="card-surface p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:border-lilac/40 transition"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold text-sky-400">{t.specialty}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase ${PRIO_STYLES[t.priority] || PRIO_STYLES.alta}`}>
                      {t.priority}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {activePlan.phases[t.phaseIndex] || 'Fase 1'}
                    </span>
                  </div>
                  <div className="font-semibold text-sm flex items-center gap-1.5">
                    {t.dominio === 'estrella' && <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />}
                    {t.dominio === 'morado' && <Sparkles className="w-4 h-4 text-lilac shrink-0" />}
                    {t.title}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    onClick={() => toggleTopicBool(t.id, 'videoDone')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 border ${
                      t.videoDone ? 'bg-sky-500/20 border-sky-400/40 text-sky-300' : 'border-purple-500/20 text-slate-400'
                    }`}
                    title="Clase / Video visto"
                  >
                    <Video className="w-3 h-3" /> Video
                  </button>
                  <button
                    onClick={() => toggleTopicBool(t.id, 'fijasDone')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 border ${
                      t.fijasDone ? 'bg-fuchsia-500/20 border-fuchsia-400/40 text-fuchsia-300' : 'border-purple-500/20 text-slate-400'
                    }`}
                    title="Fijas / Resumen listo"
                  >
                    <FileText className="w-3 h-3" /> Fijas
                  </button>
                  <button
                    onClick={() => cycleRendimiento(t.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${rend.cls}`}
                    title="Clic para cambiar Rendimiento (Rojo → Amarillo → Verde)"
                  >
                    Rend: {rend.label}
                  </button>
                  <button
                    onClick={() => cycleDominio(t.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${dom.cls}`}
                    title="Clic para cambiar Dominio (Sin dominio → Morado → Estrella)"
                  >
                    {dom.label}
                  </button>
                  <button onClick={() => deleteTopic(t.id)} className="p-1.5 text-slate-400 hover:text-rose-400">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Nuevo Plan Adaptable */}
      {newPlanOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={createPlan} className="card-surface max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base gradient-title">Crear nuevo plan adaptable</h3>
              <button type="button" onClick={() => setNewPlanOpen(false)} className="text-xs text-slate-400">✕</button>
            </div>
            <div className="space-y-3">
              <input
                value={planName}
                onChange={(e) => setPlanName(e.target.value)}
                placeholder="Nombre (ej. Preinternado 2027, Ciclo 10, ENAM...)"
                className="input-field"
                required
              />
              <select value={planStage} onChange={(e) => setPlanStage(e.target.value)} className="input-field">
                {STAGE_PRESETS.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Fecha objetivo (para cuenta regresiva)</label>
                <input type="date" value={planDate} onChange={(e) => setPlanDate(e.target.value)} className="input-field" />
              </div>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white font-semibold text-sm">
              Crear plan
            </button>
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
            <p className="text-xs text-slate-400">
              Pega líneas con el formato <code className="text-lilac">Especialidad, Tema, prioridad</code> (alta, media o baja), o sube tu archivo <code>.csv</code>:
            </p>
            <input type="file" accept=".csv,.txt" onChange={handleCsvFile} className="text-xs text-slate-300" />
            <textarea
              rows={7}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={'Cardiología, Hipertensión Arterial, alta\nPediatría, Deshidratación y diarrea, alta\nDermatología, Psoriasis, baja'}
              className="input-field font-mono text-xs"
            />
            <button
              onClick={handleBulkImport}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-sky-500 text-white font-semibold text-sm"
            >
              Importar temas al plan actual
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
