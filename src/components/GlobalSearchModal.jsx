import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Search, X } from 'lucide-react';

export default function GlobalSearchModal() {
  const { searchOpen, setSearchOpen, state, activePlan, setActiveTab } = useApp();
  const [q, setQ] = useState('');

  if (!searchOpen) return null;

  const term = q.trim().toLowerCase();
  const results = [];

  if (term) {
    (activePlan?.topics || []).forEach((t) => {
      if (t.title.toLowerCase().includes(term) || t.specialty.toLowerCase().includes(term)) {
        results.push({ type: 'Planificador', title: t.title, sub: t.specialty, tab: 'planner' });
      }
    });
    state.quickNotes.forEach((n) => {
      if (n.front.toLowerCase().includes(term) || (n.back || '').toLowerCase().includes(term)) {
        results.push({ type: 'Nota rápida', title: n.front, sub: n.specialty, tab: 'notes' });
      }
    });
    state.pocketTables.forEach((tb) => {
      if (tb.title.toLowerCase().includes(term) || tb.specialty.toLowerCase().includes(term)) {
        results.push({ type: 'Bolsillo Guardia', title: tb.title, sub: tb.specialty, tab: 'pocket' });
      }
    });
    state.patients.forEach((p) => {
      if (p.initials.toLowerCase().includes(term) || p.bed.toLowerCase().includes(term)) {
        results.push({ type: 'MedNote', title: p.initials, sub: p.bed, tab: 'mednote' });
      }
    });
    state.summaries.forEach((s) => {
      if (s.title.toLowerCase().includes(term) || s.content.toLowerCase().includes(term)) {
        results.push({ type: 'Resumen', title: s.title, sub: s.specialty, tab: 'pdf' });
      }
    });
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-20 p-4">
      <div className="card-surface max-w-lg w-full p-4 space-y-3">
        <div className="flex items-center gap-2 border-b border-purple-500/20 pb-2.5">
          <Search className="w-4 h-4 text-lilac" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar en toda la app (temas, dosis, notas, pacientes)..."
            className="flex-1 bg-transparent text-sm focus:outline-none"
          />
          <button onClick={() => setSearchOpen(false)} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-72 overflow-y-auto space-y-1.5">
          {!term ? (
            <p className="text-xs text-slate-400 py-4 text-center">Escribe cualquier palabra clave para buscar en todos tus módulos.</p>
          ) : results.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">Sin resultados para "{q}".</p>
          ) : (
            results.slice(0, 12).map((r, i) => (
              <button
                key={i}
                onClick={() => { setActiveTab(r.tab); setSearchOpen(false); setQ(''); }}
                className="w-full text-left p-2.5 rounded-xl hover:bg-purple-500/15 flex items-center justify-between text-xs"
              >
                <div className="min-w-0">
                  <div className="font-semibold truncate">{r.title}</div>
                  <div className="text-[11px] text-slate-400">{r.sub}</div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-lilac shrink-0 ml-2">
                  {r.type}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
