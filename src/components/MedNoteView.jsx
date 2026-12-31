import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Plus,
  Mic,
  Copy,
  Download,
  Sparkles,
  Lock,
  Trash2,
  CheckSquare,
  Square,
  FilePlus2
} from 'lucide-react';

export default function MedNoteView() {
  const { state, updateState, geminiApiKey, showToast } = useApp();
  const [selectedId, setSelectedId] = useState(state.patients[0]?.id || null);
  const [subTab, setSubTab] = useState('hc'); // hc | soap | bh | tasks
  const [pinInput, setPinInput] = useState('');
  const [unlocked, setUnlocked] = useState(!state.settings?.medNotePin);

  // New patient modal
  const [newPatOpen, setNewPatOpen] = useState(false);
  const [initials, setInitials] = useState('');
  const [age, setAge] = useState('');
  const [bed, setBed] = useState('');
  const [tplId, setTplId] = useState(state.hcTemplates[0]?.id || 'tpl_med_interna');

  // New HC template modal
  const [tplModalOpen, setTplModalOpen] = useState(false);
  const [tplName, setTplName] = useState('');
  const [tplEmoji, setTplEmoji] = useState('🩺');
  const [tplBaseId, setTplBaseId] = useState(state.hcTemplates[0]?.id || 'tpl_med_interna');
  const [tplExtraField, setTplExtraField] = useState('');

  // Shift task input
  const [taskText, setTaskText] = useState('');

  // Gemini AI analysis state
  const [aiResult, setAiResult] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // PIN lock screen if configured
  if (state.settings?.medNotePin && !unlocked) {
    const checkPin = (e) => {
      e.preventDefault();
      if (pinInput === state.settings.medNotePin) {
        setUnlocked(true);
        setPinInput('');
      } else {
        showToast('PIN incorrecto', 'warn');
      }
    };
    return (
      <div className="max-w-sm mx-auto mt-12 card-surface p-6 text-center space-y-4">
        <Lock className="w-8 h-8 text-lilac mx-auto" />
        <h2 className="font-bold text-lg gradient-title">Modo Guardia Protegido</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">Ingresa tu PIN de 4 dígitos para ver tus notas clínicas.</p>
        <form onSubmit={checkPin} className="space-y-3">
          <input
            type="password"
            maxLength={4}
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="••••"
            className="input-field text-center text-xl tracking-[0.6em]"
          />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-purple-600 text-white font-semibold text-sm">
            Desbloquear MedNote
          </button>
        </form>
      </div>
    );
  }

  const patient = state.patients.find((p) => p.id === selectedId) || state.patients[0] || null;
  const template = state.hcTemplates.find((t) => t.id === patient?.templateId) || state.hcTemplates[0];

  const updatePatient = (fn) => {
    if (!patient) return;
    updateState((prev) => ({
      ...prev,
      patients: prev.patients.map((p) => (p.id === patient.id ? fn(p) : p))
    }));
  };

  const createPatient = (e) => {
    e.preventDefault();
    if (!initials.trim()) return;
    const id = 'pat_' + Date.now();
    const fresh = {
      id,
      initials: initials.trim().toUpperCase(),
      age: age.trim() || '—',
      bed: bed.trim() || 'Rotación',
      templateId: tplId,
      createdAt: new Date().toISOString().slice(0, 10),
      fields: {},
      soap: { s: '', o: '', a: '', p: '' },
      bh: { ingresos: 0, egresos: 0 },
      tasks: []
    };
    updateState((prev) => ({ ...prev, patients: [fresh, ...prev.patients] }));
    setSelectedId(id);
    setInitials('');
    setAge('');
    setBed('');
    setNewPatOpen(false);
    showToast('Paciente agregado (solo iniciales por privacidad)');
  };

  const deletePatient = (id) => {
    updateState((prev) => ({ ...prev, patients: prev.patients.filter((p) => p.id !== id) }));
    if (selectedId === id) setSelectedId(null);
  };

  const createTemplate = (e) => {
    e.preventDefault();
    if (!tplName.trim()) return;
    const base = state.hcTemplates.find((t) => t.id === tplBaseId) || state.hcTemplates[0];
    const sections = [...base.sections];
    if (tplExtraField.trim()) {
      sections.push({
        id: 'sec_' + Date.now(),
        label: tplExtraField.trim(),
        placeholder: 'Escribe los hallazgos específicos de esta rotación...'
      });
    }
    const newTpl = {
      id: 'tpl_' + Date.now(),
      name: tplName.trim(),
      emoji: tplEmoji.trim() || '🩺',
      color: 'lilac',
      sections
    };
    updateState((prev) => ({ ...prev, hcTemplates: [...prev.hcTemplates, newTpl] }));
    setTplId(newTpl.id);
    setTplName('');
    setTplExtraField('');
    setTplModalOpen(false);
    showToast('Nueva plantilla de HC creada y guardada');
  };

  const dictateToField = (fieldId, isSoap = false) => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      showToast('Dictado por voz no disponible en este navegador', 'warn');
      return;
    }
    const rec = new SR();
    rec.lang = 'es-PE';
    rec.onresult = (e) => {
      const txt = e.results[0]?.[0]?.transcript || '';
      if (!txt) return;
      updatePatient((p) =>
        isSoap
          ? { ...p, soap: { ...p.soap, [fieldId]: ((p.soap[fieldId] || '') + ' ' + txt).trim() } }
          : { ...p, fields: { ...p.fields, [fieldId]: ((p.fields[fieldId] || '') + ' ' + txt).trim() } }
      );
    };
    rec.start();
  };

  const buildSummaryText = () => {
    if (!patient) return '';
    const hcLines = (template?.sections || [])
      .map((s) => `${s.label}:\n${patient.fields?.[s.id] || '—'}`)
      .join('\n\n');
    const bhNet = Number(patient.bh?.ingresos || 0) - Number(patient.bh?.egresos || 0);
    return `MEDNOTE+ · HISTORIA CLÍNICA (${template?.name})\nPaciente: ${patient.initials} | Edad: ${patient.age} | Ubicación: ${patient.bed} | Fecha: ${patient.createdAt}\n\n${hcLines}\n\n--- EVOLUCIÓN SOAP ---\nS: ${patient.soap?.s || '—'}\nO: ${patient.soap?.o || '—'}\nA: ${patient.soap?.a || '—'}\nP: ${patient.soap?.p || '—'}\n\nBalance Hídrico: Ingresos ${patient.bh?.ingresos || 0} mL - Egresos ${patient.bh?.egresos || 0} mL = ${bhNet >= 0 ? '+' : ''}${bhNet} mL`;
  };

  const exportWordDoc = () => {
    const content = buildSummaryText().replace(/\n/g, '<br/>');
    const html = `<html><head><meta charset="utf-8"/></head><body style="font-family:Arial;font-size:11pt;">${content}</body></html>`;
    const blob = new Blob([html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MedNote_${patient.initials.replace(/\s+/g, '')}.doc`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Historia clínica exportada en Word (.doc)');
  };

  const copyPromptGeminiPro = () => {
    const prompt = `Actúa como médico internista/especialista docente. Revisa esta historia clínica anonimizada, sugiere diagnósticos diferenciales priorizados, exámenes auxiliares clave y posibles omisiones en el plan:\n\n${buildSummaryText()}`;
    navigator.clipboard.writeText(prompt);
    showToast('Prompt copiado para pegar en Gemini Pro');
  };

  const runGeminiAnalysis = async () => {
    if (!geminiApiKey) {
      showToast('Configura tu API Key de Gemini en Ajustes primero', 'warn');
      return;
    }
    setAiLoading(true);
    setAiResult('');
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiApiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `Eres un tutor clínico médico. Da un análisis breve y estructurado (diferenciales, alertas y sugerencias de plan) de este caso anonimizado:\n\n${buildSummaryText()}` }] }]
          })
        }
      );
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No se recibió respuesta de Gemini.';
      setAiResult(text);
    } catch {
      setAiResult('Error al conectar con la API de Gemini. Revisa tu clave en Ajustes.');
    }
    setAiLoading(false);
  };

  const addTask = (e) => {
    e.preventDefault();
    if (!taskText.trim()) return;
    updatePatient((p) => ({
      ...p,
      tasks: [...(p.tasks || []), { id: 'ptk_' + Date.now(), text: taskText.trim(), done: false }]
    }));
    setTaskText('');
  };

  const bhNet = Number(patient?.bh?.ingresos || 0) - Number(patient?.bh?.egresos || 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold gradient-title">Clínica MedNote</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Historias clínicas, evoluciones SOAP, pendientes de turno y plantillas editables por rotación.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setTplModalOpen(true)}
            className="px-3 py-2 rounded-xl bg-sky-500/15 border border-sky-400/35 text-sky-500 dark:text-sky-300 text-xs font-semibold flex items-center gap-1.5"
          >
            <FilePlus2 className="w-3.5 h-3.5" /> + Plantilla HC
          </button>
          <button
            onClick={() => setNewPatOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Nuevo paciente
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Lista de pacientes */}
        <div className="lg:col-span-4 space-y-2.5">
          {state.patients.length === 0 ? (
            <div className="card-surface p-6 text-center text-xs text-slate-500 dark:text-slate-400">
              Sin pacientes activos. Crea uno con iniciales y cama.
            </div>
          ) : (
            state.patients.map((p) => {
              const tpl = state.hcTemplates.find((t) => t.id === p.templateId);
              const pending = (p.tasks || []).filter((t) => !t.done).length;
              const active = patient?.id === p.id;
              return (
                <div
                  key={p.id}
                  onClick={() => { setSelectedId(p.id); setAiResult(''); }}
                  className={`card-surface p-3.5 cursor-pointer transition ${
                    active ? 'border-lilac ring-1 ring-lilac/50' : 'hover:border-lilac/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm">{tpl?.emoji || '🩺'} {p.initials} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">({p.age})</span></span>
                    <button
                      onClick={(e) => { e.stopPropagation(); deletePatient(p.id); }}
                      className="text-slate-500 dark:text-slate-400 hover:text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{p.bed}</div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/15 text-lilac font-semibold">
                      {tpl?.name || 'General'}
                    </span>
                    {pending > 0 && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-700 dark:text-rose-300 font-semibold">
                        {pending} pendiente{pending > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Editor Clínico */}
        <div className="lg:col-span-8">
          {!patient ? (
            <div className="card-surface p-10 text-center text-sm text-slate-500 dark:text-slate-400">
              Selecciona o crea un paciente para abrir su Historia Clínica y SOAP.
            </div>
          ) : (
            <div className="card-surface p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-purple-500/15">
                <div>
                  <h2 className="font-bold text-lg">{patient.initials} · {patient.bed}</h2>
                  <p className="text-xs text-lilac">{template?.emoji} Plantilla: {template?.name}</p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button onClick={exportWordDoc} className="px-2.5 py-1.5 rounded-lg bg-purple-500/15 text-xs font-semibold text-purple-600 dark:text-lilac flex items-center gap-1">
                    <Download className="w-3.5 h-3.5" /> Word
                  </button>
                  <button onClick={copyPromptGeminiPro} className="px-2.5 py-1.5 rounded-lg bg-sky-500/15 text-xs font-semibold text-sky-500 dark:text-sky-300 flex items-center gap-1">
                    <Copy className="w-3.5 h-3.5" /> Prompt Gemini Pro
                  </button>
                  <button onClick={runGeminiAnalysis} disabled={aiLoading} className="px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white text-xs font-semibold flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> {aiLoading ? 'Analizando...' : 'Analizar IA'}
                  </button>
                </div>
              </div>

              {/* Subtabs */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'hc', label: 'Historia Clínica' },
                  { id: 'soap', label: 'Evolución SOAP' },
                  { id: 'bh', label: 'Balance Hídrico' },
                  { id: 'tasks', label: `Pendientes (${(patient.tasks || []).filter((t) => !t.done).length})` }
                ].map((tb) => (
                  <button
                    key={tb.id}
                    onClick={() => setSubTab(tb.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                      subTab === tb.id ? 'bg-lilac text-obsidian' : 'bg-purple-100/70 dark:bg-obsidian text-slate-500 dark:text-slate-300'
                    }`}
                  >
                    {tb.label}
                  </button>
                ))}
              </div>

              {subTab === 'hc' && (
                <div className="space-y-3">
                  {(template?.sections || []).map((sec) => (
                    <div key={sec.id} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-purple-700 dark:text-lilac">{sec.label}</label>
                        <button onClick={() => dictateToField(sec.id, false)} className="text-[11px] text-sky-700 dark:text-sky-400 flex items-center gap-1">
                          <Mic className="w-3 h-3" /> Dictar
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={patient.fields?.[sec.id] || ''}
                        onChange={(e) =>
                          updatePatient((p) => ({ ...p, fields: { ...p.fields, [sec.id]: e.target.value } }))
                        }
                        placeholder={sec.placeholder}
                        className="input-field text-xs"
                      />
                    </div>
                  ))}
                </div>
              )}

              {subTab === 'soap' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { id: 's', label: 'S · Subjetivo (síntomas del paciente)' },
                    { id: 'o', label: 'O · Objetivo (signos vitales, examen, labs)' },
                    { id: 'a', label: 'A · Apreciación / Diagnóstico' },
                    { id: 'p', label: 'P · Plan diagnóstico y terapéutico' }
                  ].map((item) => (
                    <div key={item.id} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-fuchsia-700 dark:text-fuchsia-400">{item.label}</label>
                        <button onClick={() => dictateToField(item.id, true)} className="text-[11px] text-sky-700 dark:text-sky-400 flex items-center gap-1">
                          <Mic className="w-3 h-3" /> Dictar
                        </button>
                      </div>
                      <textarea
                        rows={4}
                        value={patient.soap?.[item.id] || ''}
                        onChange={(e) =>
                          updatePatient((p) => ({ ...p, soap: { ...p.soap, [item.id]: e.target.value } }))
                        }
                        className="input-field text-xs"
                      />
                    </div>
                  ))}
                </div>
              )}

              {subTab === 'bh' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                  <div>
                    <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Ingresos totales (mL)</label>
                    <input
                      type="number"
                      value={patient.bh?.ingresos || 0}
                      onChange={(e) => updatePatient((p) => ({ ...p, bh: { ...p.bh, ingresos: Number(e.target.value) } }))}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Egresos totales (mL)</label>
                    <input
                      type="number"
                      value={patient.bh?.egresos || 0}
                      onChange={(e) => updatePatient((p) => ({ ...p, bh: { ...p.bh, egresos: Number(e.target.value) } }))}
                      className="input-field"
                    />
                  </div>
                  <div className={`p-3 rounded-xl border text-center font-bold ${bhNet >= 0 ? 'bg-sky-500/15 border-sky-400/40 text-sky-700 dark:text-sky-400' : 'bg-emerald-500/15 border-emerald-400/40 text-emerald-400'}`}>
                    <div className="text-[11px] font-normal">Balance Neto</div>
                    <div className="text-xl">{bhNet >= 0 ? '+' : ''}{bhNet} mL</div>
                  </div>
                </div>
              )}

              {subTab === 'tasks' && (
                <div className="space-y-3">
                  <form onSubmit={addTask} className="flex gap-2">
                    <input
                      value={taskText}
                      onChange={(e) => setTaskText(e.target.value)}
                      placeholder="Ej. Pedir IC Cardiología, revisar hemocultivo 4pm..."
                      className="input-field text-xs flex-1"
                    />
                    <button type="submit" className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold">
                      Añadir
                    </button>
                  </form>
                  <div className="space-y-2">
                    {(patient.tasks || []).map((tk) => (
                      <div key={tk.id} className="flex items-center justify-between p-2.5 rounded-xl bg-purple-50/70 dark:bg-obsidian/60">
                        <button
                          onClick={() =>
                            updatePatient((p) => ({
                              ...p,
                              tasks: p.tasks.map((x) => (x.id === tk.id ? { ...x, done: !x.done } : x))
                            }))
                          }
                          className="flex items-center gap-2 text-xs text-left"
                        >
                          {tk.done ? <CheckSquare className="w-4 h-4 text-emerald-400" /> : <Square className="w-4 h-4 text-slate-500 dark:text-slate-400" />}
                          <span className={tk.done ? 'line-through text-slate-500 dark:text-slate-400' : ''}>{tk.text}</span>
                        </button>
                        <button
                          onClick={() => updatePatient((p) => ({ ...p, tasks: p.tasks.filter((x) => x.id !== tk.id) }))}
                          className="text-slate-500 dark:text-slate-400 hover:text-rose-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {aiResult && (
                <div className="p-4 rounded-xl bg-purple-500/10 border border-lilac/35 text-xs whitespace-pre-wrap leading-relaxed">
                  <div className="font-bold text-lilac mb-1.5">✨ Análisis orientativo (Gemini Flash)</div>
                  {aiResult}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modal Nuevo Paciente */}
      {newPatOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={createPatient} className="card-surface max-w-md w-full p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base gradient-title">Nuevo paciente (Modo Guardia)</h3>
              <button type="button" onClick={() => setNewPatOpen(false)} className="text-xs text-slate-500 dark:text-slate-400">✕</button>
            </div>
            <p className="text-[11px] text-amber-800 dark:text-amber-400 bg-amber-500/10 border border-amber-400/25 rounded-lg p-2">
              Por privacidad clínica, registra solo iniciales y cama (sin nombre completo ni DNI).
            </p>
            <input value={initials} onChange={(e) => setInitials(e.target.value)} placeholder="Iniciales (ej. M. R. T.)" className="input-field" required />
            <div className="grid grid-cols-2 gap-2">
              <input value={age} onChange={(e) => setAge(e.target.value)} placeholder="Edad (ej. 42a)" className="input-field" />
              <input value={bed} onChange={(e) => setBed(e.target.value)} placeholder="Cama / Servicio" className="input-field" />
            </div>
            <select value={tplId} onChange={(e) => setTplId(e.target.value)} className="input-field">
              {state.hcTemplates.map((t) => (
                <option key={t.id} value={t.id}>{t.emoji} {t.name}</option>
              ))}
            </select>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-purple-600 text-white font-semibold text-sm">
              Crear historia clínica
            </button>
          </form>
        </div>
      )}

      {/* Modal Constructor de Plantilla HC */}
      {tplModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={createTemplate} className="card-surface max-w-md w-full p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base gradient-title">Crear plantilla de HC para nueva rotación</h3>
              <button type="button" onClick={() => setTplModalOpen(false)} className="text-xs text-slate-500 dark:text-slate-400">✕</button>
            </div>
            <div className="flex gap-2">
              <input value={tplEmoji} onChange={(e) => setTplEmoji(e.target.value)} className="w-14 text-center input-field" />
              <input value={tplName} onChange={(e) => setTplName(e.target.value)} placeholder="Nombre (ej. Psiquiatría, Traumatología)" className="flex-1 input-field" required />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Clonar secciones base de:</label>
              <select value={tplBaseId} onChange={(e) => setTplBaseId(e.target.value)} className="input-field">
                {state.hcTemplates.map((t) => (
                  <option key={t.id} value={t.id}>{t.emoji} {t.name}</option>
                ))}
              </select>
            </div>
            <input
              value={tplExtraField}
              onChange={(e) => setTplExtraField(e.target.value)}
              placeholder="Sección adicional específica (ej. Examen mental / osteoarticular)"
              className="input-field text-xs"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-sky-500 text-white font-semibold text-sm">
              Guardar plantilla
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
