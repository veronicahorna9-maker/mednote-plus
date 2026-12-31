import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Download, Trash2, Plus } from 'lucide-react';

export default function QuickNotesView() {
  const { state, updateState, setQuickNoteOpen, showToast } = useApp();
  const [filter, setFilter] = useState('all');
  const [viewMode, setViewMode] = useState('list'); // list | cards
  const [flipped, setFlipped] = useState({});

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

  const toggleStatus = (id) => {
    updateState((prev) => ({
      ...prev,
      quickNotes: prev.quickNotes.map((n) =>
        n.id === id ? { ...n, status: n.status === 'dominada' ? 'repasar' : 'dominada' } : n
      )
    }));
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
          <h1 className="text-2xl font-extrabold gradient-title">Notas rápidas y Fijas</h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Anota datos clave o errores en 1–2 líneas, repásalos en modo Tarjetas o expórtalos en CSV para BanqueApp.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-0.5 rounded-xl bg-purple-100 dark:bg-plum border border-purple-200 dark:border-purple-500/20 text-xs font-semibold">
            <button onClick={() => setViewMode('list')} className={`px-3 py-1.5 rounded-lg ${viewMode === 'list' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}>Lista</button>
            <button onClick={() => setViewMode('cards')} className={`px-3 py-1.5 rounded-lg ${viewMode === 'cards' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}>Tarjetas</button>
          </div>
          <button onClick={exportCsvBanqueApp} className="px-3 py-2 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-800 dark:bg-emerald-500/20 dark:border-emerald-400/40 dark:text-emerald-300 text-xs font-semibold flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5" /> CSV BanqueApp
          </button>
          <button onClick={() => setQuickNoteOpen(true)} className="px-3 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" /> Nueva nota
          </button>
        </div>
      </div>

      {specs.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          <button onClick={() => setFilter('all')} className={`px-3 py-1 rounded-full text-xs font-semibold ${filter === 'all' ? 'bg-purple-600 text-white dark:bg-lilac dark:text-obsidian' : 'bg-white text-slate-700 border border-purple-200 dark:bg-plum/60 dark:text-slate-300 dark:border-purple-500/25'}`}>
            Todas ({state.quickNotes.length})
          </button>
          {specs.map((sp) => (
            <button key={sp} onClick={() => setFilter(sp)} className={`px-3 py-1 rounded-full text-xs font-semibold ${filter === sp ? 'bg-purple-600 text-white dark:bg-lilac dark:text-obsidian' : 'bg-white text-slate-700 border border-purple-200 dark:bg-plum/60 dark:text-slate-300 dark:border-purple-500/25'}`}>
              {sp}
            </button>
          ))}
        </div>
      )}

      <div className={viewMode === 'cards' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-3'}>
        {visible.length === 0 ? (
          <div className="card-surface p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Aún no hay notas rápidas. Usa el botón flotante <strong>+ Nota rápida</strong> en cualquier momento.
          </div>
        ) : (
          visible.map((n) => {
            const isDom = n.status === 'dominada';
            const isFlipped = !!flipped[n.id];
            return (
              <div
                key={n.id}
                onClick={() => viewMode === 'cards' && setFlipped((f) => ({ ...f, [n.id]: !f[n.id] }))}
                className={`card-surface p-4 space-y-2 ${viewMode === 'cards' ? 'cursor-pointer hover:border-lilac/60' : ''}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-lilac">
                      {n.specialty}
                    </span>
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleStatus(n.id); }}
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                        isDom
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/40'
                          : 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40'
                      }`}
                    >
                      {isDom ? '✓ Dominada' : '⏳ Por repasar'}
                    </button>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); removeNote(n.id); }} className="text-slate-400 hover:text-rose-500">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="font-bold text-sm">{n.front}</div>
                {viewMode === 'cards' ? (
                  isFlipped ? (
                    <div className="p-3 rounded-xl bg-purple-50 dark:bg-obsidian/70 text-xs text-slate-700 dark:text-slate-200">{n.back || 'Sin reverso'}</div>
                  ) : (
                    <p className="text-[11px] text-purple-600 dark:text-lilac italic">Toca la tarjeta para ver la respuesta...</p>
                  )
                ) : (
                  n.back && <div className="p-2.5 rounded-xl bg-purple-50/70 dark:bg-obsidian/60 text-xs text-slate-700 dark:text-slate-300">{n.back}</div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
