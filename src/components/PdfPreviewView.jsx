import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BookOpen, Plus, Trash2, Sparkles } from 'lucide-react';

export default function PdfPreviewView() {
  const { state, updateState, showToast } = useApp();
  const [selectedId, setSelectedId] = useState(state.summaries[0]?.id || null);
  const [newSpec, setNewSpec] = useState('');
  const [newTitle, setNewTitle] = useState('');

  const summary = state.summaries.find((s) => s.id === selectedId) || state.summaries[0] || null;

  const addSummary = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const id = 'sum_' + Date.now();
    const fresh = {
      id,
      specialty: newSpec.trim() || 'General',
      title: newTitle.trim(),
      content: `# ${newTitle.trim()}\n\n- Punto clave 1\n- Punto clave 2\n`,
      updatedAt: new Date().toISOString().slice(0, 10)
    };
    updateState((prev) => ({ ...prev, summaries: [fresh, ...prev.summaries] }));
    setSelectedId(id);
    setNewTitle('');
    showToast('Resumen creado');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold gradient-title">Biblioteca & Resúmenes</h1>
          <p className="text-xs text-slate-400">
            Resúmenes ligeros en Markdown activos hoy · Lector PDF por coordenadas y dibujo libre llegan en la Fase 2.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500/15 border border-sky-400/35 text-sky-400 text-xs font-semibold self-start">
          <Sparkles className="w-3.5 h-3.5" /> Lector PDF dividido: Fase 2
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 space-y-3">
          <form onSubmit={addSummary} className="card-surface p-3.5 space-y-2">
            <input value={newSpec} onChange={(e) => setNewSpec(e.target.value)} placeholder="Subcarpeta / Especialidad" className="input-field text-xs" />
            <div className="flex gap-2">
              <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Nuevo resumen..." className="input-field text-xs flex-1" required />
              <button type="submit" className="px-3 rounded-xl bg-purple-600 text-white"><Plus className="w-4 h-4" /></button>
            </div>
          </form>

          <div className="space-y-2">
            {state.summaries.map((s) => (
              <div
                key={s.id}
                onClick={() => setSelectedId(s.id)}
                className={`card-surface p-3 cursor-pointer flex items-center justify-between ${
                  summary?.id === s.id ? 'border-lilac ring-1 ring-lilac/40' : ''
                }`}
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-sky-400">{s.specialty}</div>
                  <div className="text-sm font-semibold truncate">{s.title}</div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    updateState((prev) => ({ ...prev, summaries: prev.summaries.filter((x) => x.id !== s.id) }));
                  }}
                  className="text-slate-400 hover:text-rose-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-8">
          {!summary ? (
            <div className="card-surface p-10 text-center text-sm text-slate-400">
              <BookOpen className="w-8 h-8 mx-auto mb-2 text-lilac" />
              Crea tu primer resumen por especialidad a la izquierda.
            </div>
          ) : (
            <div className="card-surface p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold text-sky-400">{summary.specialty}</span>
                  <h2 className="font-bold text-base">{summary.title}</h2>
                </div>
                <span className="text-[11px] text-slate-400">Markdown ligero (Firestore)</span>
              </div>
              <textarea
                rows={15}
                value={summary.content}
                onChange={(e) =>
                  updateState((prev) => ({
                    ...prev,
                    summaries: prev.summaries.map((x) =>
                      x.id === summary.id ? { ...x, content: e.target.value, updatedAt: new Date().toISOString().slice(0, 10) } : x
                    )
                  }))
                }
                className="input-field font-mono text-xs leading-relaxed"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
