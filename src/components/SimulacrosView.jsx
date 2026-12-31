import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { TrendingUp, Plus, Trash2, Target, Award, BarChart3 } from 'lucide-react';

export default function SimulacrosView() {
  const { state, updateState, activePlan, showToast } = useApp();
  const simulacros = activePlan?.simulacros || [];
  const goalPct = state.settings?.simulacroGoalPct || 80;

  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [correct, setCorrect] = useState('');
  const [total, setTotal] = useState('100');
  const [notes, setNotes] = useState('');
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(goalPct);

  const sorted = useMemo(
    () => [...simulacros].sort((a, b) => (a.date || '').localeCompare(b.date || '')),
    [simulacros]
  );

  const stats = useMemo(() => {
    if (!sorted.length) return { avg: 0, best: 0, latest: 0 };
    const pcts = sorted.map((s) => Number(s.pct ?? s.score ?? 0));
    const avg = Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length);
    const best = Math.max(...pcts);
    const latest = pcts[pcts.length - 1];
    return { avg, best, latest };
  }, [sorted]);

  const addSimulacro = (e) => {
    e.preventDefault();
    const c = Number(correct);
    const t = Math.max(1, Number(total) || 100);
    if (!title.trim() || isNaN(c) || c < 0) return;
    const pct = Math.min(100, Math.round((c / t) * 100));
    const item = {
      id: 'sim_' + Date.now(),
      title: title.trim(),
      date,
      correct: c,
      total: t,
      pct,
      notes: notes.trim()
    };
    updateState((prev) => ({
      ...prev,
      plans: prev.plans.map((p) =>
        p.id === activePlan.id
          ? { ...p, simulacros: [...(p.simulacros || []), item] }
          : p
      )
    }));
    setTitle('');
    setCorrect('');
    setNotes('');
    showToast(`Simulacro registrado (${pct}%)`);
  };

  const deleteSimulacro = (id) => {
    updateState((prev) => ({
      ...prev,
      plans: prev.plans.map((p) =>
        p.id === activePlan.id
          ? { ...p, simulacros: (p.simulacros || []).filter((s) => s.id !== id) }
          : p
      )
    }));
    showToast('Simulacro eliminado');
  };

  const saveGoal = () => {
    const val = Math.min(100, Math.max(10, Number(goalDraft) || 80));
    updateState((prev) => ({
      ...prev,
      settings: { ...prev.settings, simulacroGoalPct: val }
    }));
    setEditingGoal(false);
    showToast(`Meta de simulacro actualizada a ${val}%`);
  };

  // SVG Chart geometry
  const W = 640;
  const H = 220;
  const padL = 38;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;

  const points = sorted.map((s, idx) => {
    const x = sorted.length === 1 ? padL + chartW / 2 : padL + (idx / (sorted.length - 1)) * chartW;
    const y = padT + chartH - (Math.min(100, Math.max(0, s.pct ?? s.score ?? 0)) / 100) * chartH;
    return { ...s, x, y };
  });

  const goalY = padT + chartH - (goalPct / 100) * chartH;
  const polyPoints = points.map((p) => `${p.x},${p.y}`).join(' ');

  const pctBadge = (pct) => {
    if (pct >= goalPct) return 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-400/40';
    if (pct >= 60) return 'bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300 border-sky-300 dark:border-sky-400/40';
    return 'bg-rose-100 dark:bg-rose-500/20 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-400/40';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold gradient-title">Simulacros y Evolución</h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Registra tus simulacros, parciales o exámenes diagnósticos y sigue tu curva hacia la meta.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {editingGoal ? (
            <div className="flex items-center gap-1.5 card-surface px-3 py-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Meta %:</span>
              <input
                type="number"
                min={10}
                max={100}
                value={goalDraft}
                onChange={(e) => setGoalDraft(e.target.value)}
                className="w-16 rounded-lg bg-purple-50 dark:bg-obsidian border border-purple-300 dark:border-purple-500/30 px-2 py-1 text-xs font-bold text-slate-900 dark:text-slate-100"
              />
              <button onClick={saveGoal} className="px-2.5 py-1 rounded-lg bg-purple-600 text-white text-xs font-bold">
                OK
              </button>
            </div>
          ) : (
            <button
              onClick={() => { setGoalDraft(goalPct); setEditingGoal(true); }}
              className="px-3.5 py-2 rounded-xl bg-purple-100 dark:bg-purple-500/20 border border-purple-300 dark:border-purple-400/40 text-purple-800 dark:text-lilac text-xs font-bold flex items-center gap-1.5"
            >
              <Target className="w-3.5 h-3.5" /> Meta: {goalPct}% (Editar)
            </button>
          )}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="card-surface p-4">
          <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
            <BarChart3 className="w-3.5 h-3.5 text-purple-600 dark:text-lilac" /> Total rendidos
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-1">{sorted.length}</div>
        </div>
        <div className="card-surface p-4">
          <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" /> Último simulacro
          </div>
          <div className="text-2xl font-extrabold text-sky-700 dark:text-sky-400 mt-1">{stats.latest}%</div>
        </div>
        <div className="card-surface p-4">
          <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Promedio general</div>
          <div className="text-2xl font-extrabold text-purple-700 dark:text-lilac mt-1">{stats.avg}%</div>
        </div>
        <div className="card-surface p-4">
          <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Mejor puntaje
          </div>
          <div className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">{stats.best}%</div>
        </div>
      </div>

      {/* Gráfica de evolución */}
      <div className="card-surface p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">Curva de rendimiento (%)</h2>
          <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
            --- Línea punteada: Meta ({goalPct}%)
          </span>
        </div>

        {sorted.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-purple-300 dark:border-purple-500/25 rounded-xl">
            Registra tu primer simulacro abajo para ver tu curva de progreso hacia el {goalPct}%.
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[460px] h-56">
              {[0, 25, 50, 75, 100].map((v) => {
                const y = padT + chartH - (v / 100) * chartH;
                return (
                  <g key={v}>
                    <line x1={padL} x2={W - padR} y1={y} y2={y} stroke="currentColor" strokeOpacity="0.12" />
                    <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10" fill="currentColor" opacity="0.55">
                      {v}%
                    </text>
                  </g>
                );
              })}

              {/* Meta line */}
              <line
                x1={padL}
                x2={W - padR}
                y1={goalY}
                y2={goalY}
                stroke="#10B981"
                strokeWidth="1.5"
                strokeDasharray="5 5"
              />

              {/* Trend polyline */}
              {points.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#A855F7"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polyPoints}
                />
              )}

              {/* Data dots */}
              {points.map((p) => (
                <g key={p.id}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="5.5"
                    fill={(p.pct ?? p.score ?? 0) >= goalPct ? '#10B981' : (p.pct ?? p.score ?? 0) >= 60 ? '#38BDF8' : '#F43F5E'}
                    stroke="#fff"
                    strokeWidth="2"
                  />
                  <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="currentColor">
                    {p.pct ?? p.score ?? 0}%
                  </text>
                  <text x={p.x} y={H - 10} textAnchor="middle" fontSize="9.5" fill="currentColor" opacity="0.65">
                    {p.date?.slice(5)}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        )}
      </div>

      {/* Formulario de nuevo simulacro */}
      <form onSubmit={addSimulacro} className="card-surface p-5 space-y-3">
        <h2 className="text-sm font-bold text-purple-700 dark:text-lilac flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Registrar nuevo simulacro / parcial
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Nombre (ej. Simulacro 1 QxMedic)"
            className="input-field lg:col-span-2 text-xs"
            required
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="input-field text-xs"
            required
          />
          <input
            type="number"
            min={0}
            value={correct}
            onChange={(e) => setCorrect(e.target.value)}
            placeholder="Aciertos (ej. 68)"
            className="input-field text-xs"
            required
          />
          <input
            type="number"
            min={1}
            value={total}
            onChange={(e) => setTotal(e.target.value)}
            placeholder="Total preg. (ej. 100)"
            className="input-field text-xs"
            required
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Errores repetidos o temas a reforzar tras este simulacro (opcional)..."
            className="input-field flex-1 min-w-[220px] text-xs"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white text-xs font-bold"
          >
            Guardar simulacro
          </button>
        </div>
      </form>

      {/* Historial */}
      {sorted.length > 0 && (
        <div className="space-y-2.5">
          {[...sorted].reverse().map((s) => (
            <div key={s.id} className="card-surface p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-900 dark:text-slate-100">{s.title}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${pctBadge(s.pct ?? s.score ?? 0)}`}>
                    {s.pct ?? s.score ?? 0}%{s.total ? ` (${s.correct}/${s.total})` : ''}
                  </span>
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400">
                  Fecha: {s.date} {s.notes ? `· Notas: ${s.notes}` : ''}
                </div>
              </div>
              <button
                onClick={() => deleteSimulacro(s.id)}
                className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10"
                title="Eliminar"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
