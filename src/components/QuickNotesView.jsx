import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Download, Trash2, Plus } from 'lucide-react';

export default function QuickNotesView() {
  const { state, updateState, setQuickNoteOpen, showToast } = useApp();
  const [filter, setFilter] = useState('all');

  const specs = Array.from(new Set(state.quickNotes.map((n) => n.specialty)));
  const visible = state.quickNotes.filter((n) => filter === 'all' || n.specialty === filter);

  const exportCsvBanqueApp = () => {
    if (!visible.length) return;
    const esc = (s) => '"' + String(s || '').replace(/"/g, '""') + '"';
    const rows = [['Frente', 'Reverso'], ...visible.map((n) => [n.front, n.back || n.specialty])];
    const csv = '\uFEFF' + rows.map((r) => r.map(esc).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mednote_flashcards_${filter === 'all' ? 'todas' : filter.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('CSV exportado (Columna A = Frente, Columna B = Reverso)');
  };

  const removeNote = (id) => {
    updateState((prev) => ({
      ...prev,
      quickNotes: prev.quickNotes.filter((n) => n.id !== id)
    }));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold gradient-title">Notas rápidas</h1>
          <p className="text-xs text-slate-400">
            Captura apuntes al vuelo y expórtalos como CSV directo para tus decks de BanqueApp o Anki.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={exportCsvBanqueApp}
            className="px-3.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-500 dark:text-emerald-300 text-xs font-semibold flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Exportar CSV (BanqueApp)
          </button>
          <button
            onClick={() => setQuickNoteOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Nueva nota
          </button>
        </div>
      </div>

      {specs.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded-full text-xs font-semibold ${filter === 'all' ? 'bg-lilac text-obsidian' : 'bg-plum/40 text-slate-400 border border-purple-500/20'}`}
          >
            Todas ({state.quickNotes.length})
          </button>
          {specs.map((sp) => (
            <button
              key={sp}
              onClick={() => setFilter(sp)}
              className={`px-3 py-1 rounded-full text-xs font-semibold ${filter === sp ? 'bg-lilac text-obsidian' : 'bg-plum/40 text-slate-400 border border-purple-500/20'}`}
            >
              {sp}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visible.length === 0 ? (
          <div className="md:col-span-2 card-surface p-8 text-center text-sm text-slate-400">
            Aún no hay notas rápidas. Usa el botón flotante <strong>+ Nota rápida</strong> en cualquier momento.
          </div>
        ) : (
          visible.map((n) => (
            <div key={n.id} className="card-surface p-4 space-y-2 relative">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-600 dark:text-lilac">
                  {n.specialty}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-400">{n.createdAt}</span>
                  <button onClick={() => removeNote(n.id)} className="text-slate-400 hover:text-rose-400">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="font-semibold text-sm">{n.front}</div>
              {n.back && <p className="text-xs text-slate-500 dark:text-slate-300 leading-relaxed">{n.back}</p>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
