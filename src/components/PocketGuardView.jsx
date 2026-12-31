import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { DEFAULT_POCKET_TABLES, POCKET_SCORES } from '../data/defaultData';
import { Plus, RotateCcw, Calculator, Table2, Trash2, Edit3, Check } from 'lucide-react';

export default function PocketGuardView() {
  const { state, updateState, showToast } = useApp();
  const customScores = state.customScores || [];
  const allScores = [...customScores, ...POCKET_SCORES];

  const specialties = Array.from(
    new Set([
      ...state.pocketTables.map((t) => t.specialty),
      ...allScores.map((s) => s.specialty)
    ])
  );
  const [activeSpec, setActiveSpec] = useState(specialties[0] || 'Medicina Interna');
  const [mode, setMode] = useState('tables'); // tables | scores

  const [checkedMap, setCheckedMap] = useState({});
  const [radioMap, setRadioMap] = useState({});

  const [editingTableId, setEditingTableId] = useState(null);

  // Modal Nueva Tabla
  const [newTableOpen, setNewTableOpen] = useState(false);
  const [ntTitle, setNtTitle] = useState('');
  const [ntSpec, setNtSpec] = useState(activeSpec);
  const [ntRowsText, setNtRowsText] = useState('');

  // Modal Nueva Escala
  const [newScoreOpen, setNewScoreOpen] = useState(false);
  const [nsName, setNsName] = useState('');
  const [nsSpec, setNsSpec] = useState(activeSpec);
  const [nsItemsText, setNsItemsText] = useState('');
  const [nsCutoff, setNsCutoff] = useState(3);
  const [nsLowText, setNsLowText] = useState('Bajo riesgo · Manejo conservador / vigilancia.');
  const [nsHighText, setNsHighText] = useState('Alto riesgo · Valorar hospitalización o manejo intensivo.');

  const visibleTables = state.pocketTables.filter((t) => t.specialty === activeSpec);
  const visibleScores = allScores.filter((s) => s.specialty === activeSpec);

  const restoreDefaults = () => {
    updateState((prev) => ({ ...prev, pocketTables: DEFAULT_POCKET_TABLES }));
    showToast('Tablas precargadas restauradas');
  };

  const addNewTable = (e) => {
    e.preventDefault();
    if (!ntTitle.trim()) return;
    const rows = ntRowsText
      .split(/\r?\n/)
      .map((l) => l.split('|').map((x) => x.trim()))
      .filter((r) => r[0]);
    const fresh = {
      id: 'pt_' + Date.now(),
      specialty: ntSpec.trim() || activeSpec,
      title: ntTitle.trim(),
      badge: 'Personalizada',
      rows: rows.length ? rows.map((r) => [r[0], r[1] || '']) : [['Concepto', 'Valor / Dosis']]
    };
    updateState((prev) => ({ ...prev, pocketTables: [fresh, ...prev.pocketTables] }));
    setActiveSpec(fresh.specialty);
    setMode('tables');
    setNtTitle('');
    setNtRowsText('');
    setNewTableOpen(false);
    showToast('Tabla agregada al Bolsillo de Guardia');
  };

  const addNewScore = (e) => {
    e.preventDefault();
    if (!nsName.trim()) return;
    const items = nsItemsText
      .split(/\r?\n/)
      .map((l) => l.split('|').map((x) => x.trim()))
      .filter((r) => r[0])
      .map((r) => ({ label: r[0], pts: Number(r[1]) || 1 }));
    if (!items.length) {
      showToast('Agrega al menos un criterio (Ej. Fiebre > 38°C | 1)', 'warn');
      return;
    }
    const fresh = {
      id: 'cscore_' + Date.now(),
      specialty: nsSpec.trim() || activeSpec,
      name: nsName.trim(),
      custom: true,
      items,
      cutoff: Number(nsCutoff) || 2,
      lowText: nsLowText.trim(),
      highText: nsHighText.trim()
    };
    updateState((prev) => ({ ...prev, customScores: [fresh, ...(prev.customScores || [])] }));
    setActiveSpec(fresh.specialty);
    setMode('scores');
    setNsName('');
    setNsItemsText('');
    setNewScoreOpen(false);
    showToast('Escala interactiva agregada');
  };

  const deleteCustomScore = (id) => {
    updateState((prev) => ({
      ...prev,
      customScores: (prev.customScores || []).filter((s) => s.id !== id)
    }));
  };

  const updateRowCell = (tableId, rowIdx, colIdx, val) => {
    updateState((prev) => ({
      ...prev,
      pocketTables: prev.pocketTables.map((tb) => {
        if (tb.id !== tableId) return tb;
        const nextRows = tb.rows.map((r, i) => (i === rowIdx ? (colIdx === 0 ? [val, r[1]] : [r[0], val]) : r));
        return { ...tb, rows: nextRows };
      })
    }));
  };

  const addRowToTable = (tableId) => {
    updateState((prev) => ({
      ...prev,
      pocketTables: prev.pocketTables.map((tb) =>
        tb.id === tableId ? { ...tb, rows: [...tb.rows, ['Nuevo ítem', 'Detalle / dosis']] } : tb
      )
    }));
  };

  const deleteTable = (tableId) => {
    updateState((prev) => ({
      ...prev,
      pocketTables: prev.pocketTables.filter((tb) => tb.id !== tableId)
    }));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold gradient-title">Bolsillo de Guardia (Offline)</h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Tablas editables y escalas interactivas precargadas por rotación (puedes crear nuevas de ambos tipos).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => { setNtSpec(activeSpec); setNewTableOpen(true); }}
            className="px-3 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Nueva tabla
          </button>
          <button
            onClick={() => { setNsSpec(activeSpec); setNewScoreOpen(true); }}
            className="px-3 py-2 rounded-xl bg-sky-600 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Nueva escala
          </button>
          <button
            onClick={restoreDefaults}
            className="px-3 py-2 rounded-xl border border-purple-300 dark:border-purple-400/30 text-xs font-semibold flex items-center gap-1.5 hover:bg-purple-500/10"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Restaurar base
          </button>
        </div>
      </div>

      {/* Specialty Pills + Mode Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {specialties.map((sp) => (
            <button
              key={sp}
              onClick={() => setActiveSpec(sp)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                activeSpec === sp
                  ? 'bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white'
                  : 'bg-white dark:bg-plum border border-purple-200 dark:border-purple-500/20 text-slate-700 dark:text-slate-300'
              }`}
            >
              {sp}
            </button>
          ))}
        </div>

        <div className="inline-flex p-1 rounded-xl bg-purple-100/80 dark:bg-plum border border-purple-200 dark:border-purple-500/20 text-xs font-semibold self-start">
          <button
            onClick={() => setMode('tables')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 ${mode === 'tables' ? 'bg-purple-600 text-white dark:bg-lilac dark:text-obsidian' : 'text-slate-600 dark:text-slate-400'}`}
          >
            <Table2 className="w-3.5 h-3.5" /> Tablas ({visibleTables.length})
          </button>
          <button
            onClick={() => setMode('scores')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 ${mode === 'scores' ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-obsidian' : 'text-slate-600 dark:text-slate-400'}`}
          >
            <Calculator className="w-3.5 h-3.5" /> Escalas ({visibleScores.length})
          </button>
        </div>
      </div>

      {/* Tablas Editables */}
      {mode === 'tables' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {visibleTables.map((tb) => {
            const isEditing = editingTableId === tb.id;
            return (
              <div key={tb.id} className="card-surface p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-400">
                      {tb.badge}
                    </span>
                    <h3 className="font-bold text-sm mt-1">{tb.title}</h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setEditingTableId(isEditing ? null : tb.id)}
                      className="p-1.5 rounded-lg bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-lilac"
                      title={isEditing ? 'Terminar edición' : 'Editar tabla'}
                    >
                      {isEditing ? <Check className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
                    </button>
                    <button onClick={() => deleteTable(tb.id)} className="p-1.5 text-slate-400 hover:text-rose-500">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="divide-y divide-purple-500/15 text-xs">
                  {tb.rows.map((r, idx) => (
                    <div key={idx} className="py-2 grid grid-cols-12 gap-2 items-center">
                      {isEditing ? (
                        <>
                          <input value={r[0]} onChange={(e) => updateRowCell(tb.id, idx, 0, e.target.value)} className="col-span-5 input-field py-1 px-2 text-xs" />
                          <input value={r[1]} onChange={(e) => updateRowCell(tb.id, idx, 1, e.target.value)} className="col-span-7 input-field py-1 px-2 text-xs" />
                        </>
                      ) : (
                        <>
                          <div className="col-span-5 font-semibold text-purple-700 dark:text-lilac">{r[0]}</div>
                          <div className="col-span-7 text-slate-700 dark:text-slate-300">{r[1]}</div>
                        </>
                      )}
                    </div>
                  ))}
                </div>

                {isEditing && (
                  <button onClick={() => addRowToTable(tb.id)} className="w-full py-1.5 rounded-lg border border-dashed border-lilac/50 text-xs text-purple-700 dark:text-lilac">
                    + Agregar fila
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Escalas Interactivas */}
      {mode === 'scores' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {visibleScores.map((sc) => {
            let total = 0;
            if (sc.mode === 'radio') {
              sc.groups.forEach((g, gi) => {
                const key = `${sc.id}_${gi}`;
                total += radioMap[key] !== undefined ? radioMap[key] : g.options[0].pts;
              });
            } else {
              sc.items.forEach((it, idx) => {
                if (checkedMap[`${sc.id}_${idx}`]) total += it.pts;
              });
            }
            const interpretation = sc.custom
              ? total >= sc.cutoff
                ? `${total} pts (≥ ${sc.cutoff}): ${sc.highText}`
                : `${total} pts (< ${sc.cutoff}): ${sc.lowText}`
              : sc.interpret(total);

            return (
              <div key={sc.id} className="card-surface p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-sm text-sky-700 dark:text-sky-400">{sc.name}</h3>
                  <div className="flex items-center gap-1.5">
                    <span className="px-2.5 py-1 rounded-xl bg-purple-100 text-purple-800 dark:bg-purple-600/25 dark:text-lilac font-extrabold text-sm">
                      {total} pts
                    </span>
                    {sc.custom && (
                      <button onClick={() => deleteCustomScore(sc.id)} className="p-1 text-slate-400 hover:text-rose-500">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {sc.mode === 'radio' ? (
                  <div className="space-y-2.5">
                    {sc.groups.map((g, gi) => {
                      const key = `${sc.id}_${gi}`;
                      const curr = radioMap[key] !== undefined ? radioMap[key] : g.options[0].pts;
                      return (
                        <div key={gi} className="space-y-1">
                          <div className="text-xs font-semibold text-purple-700 dark:text-purple-300">{g.title}</div>
                          <select
                            value={curr}
                            onChange={(e) => setRadioMap((m) => ({ ...m, [key]: Number(e.target.value) }))}
                            className="input-field py-1.5 text-xs"
                          >
                            {g.options.map((op, oi) => <option key={oi} value={op.pts}>{op.label}</option>)}
                          </select>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {sc.items.map((it, idx) => {
                      const k = `${sc.id}_${idx}`;
                      const active = !!checkedMap[k];
                      return (
                        <label
                          key={idx}
                          className={`flex items-center justify-between gap-2 p-2 rounded-xl border text-xs cursor-pointer transition ${
                            active
                              ? 'bg-purple-100 border-purple-400 text-purple-950 dark:bg-purple-500/20 dark:border-lilac/50 dark:text-white'
                              : 'bg-purple-50/40 dark:bg-obsidian/50 border-purple-200/70 dark:border-purple-500/15'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={active}
                              onChange={() => setCheckedMap((m) => ({ ...m, [k]: !m[k] }))}
                              className="accent-purple-600"
                            />
                            {it.label}
                          </span>
                          <span className="font-mono text-purple-700 dark:text-lilac shrink-0">{it.pts > 0 ? `+${it.pts}` : it.pts}</span>
                        </label>
                      );
                    })}
                  </div>
                )}

                <div className="p-2.5 rounded-xl bg-emerald-100/80 border border-emerald-300 text-xs text-emerald-900 dark:bg-emerald-500/10 dark:border-emerald-500/25 dark:text-emerald-300 font-medium">
                  {interpretation}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center pt-2">
        Referencia de apoyo académico. Contrasta siempre dosis y protocolos con las guías vigentes de tu hospital.
      </p>

      {/* Modal Nueva Tabla */}
      {newTableOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={addNewTable} className="card-surface max-w-md w-full p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base gradient-title">Nueva tabla de bolsillo</h3>
              <button type="button" onClick={() => setNewTableOpen(false)} className="text-xs text-slate-400">✕</button>
            </div>
            <input value={ntSpec} onChange={(e) => setNtSpec(e.target.value)} placeholder="Especialidad" className="input-field text-xs" required />
            <input value={ntTitle} onChange={(e) => setNtTitle(e.target.value)} placeholder="Título de la tabla" className="input-field text-xs" required />
            <textarea rows={5} value={ntRowsText} onChange={(e) => setNtRowsText(e.target.value)} placeholder={'Una fila por línea usando | para separar:\nFármaco A | 10 mg/kg/día c/8h\nFármaco B | 500 mg EV c/12h'} className="input-field font-mono text-xs" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-purple-600 text-white font-semibold text-sm">Guardar tabla</button>
          </form>
        </div>
      )}

      {/* Modal Nueva Escala Interactiva */}
      {newScoreOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={addNewScore} className="card-surface max-w-md w-full p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base gradient-title">Nueva escala interactiva</h3>
              <button type="button" onClick={() => setNewScoreOpen(false)} className="text-xs text-slate-400">✕</button>
            </div>
            <input value={nsSpec} onChange={(e) => setNsSpec(e.target.value)} placeholder="Especialidad (ej. Cardiología)" className="input-field text-xs" required />
            <input value={nsName} onChange={(e) => setNsName(e.target.value)} placeholder="Nombre de la escala (ej. CHA2DS2-VASc)" className="input-field text-xs" required />
            <textarea
              rows={5}
              value={nsItemsText}
              onChange={(e) => setNsItemsText(e.target.value)}
              placeholder={'Un criterio por línea usando | puntos:\nEdad ≥ 75 años | 2\nHipertensión arterial | 1\nDiabetes mellitus | 1'}
              className="input-field font-mono text-xs"
              required
            />
            <div className="grid grid-cols-3 gap-2 items-center">
              <label className="text-xs text-slate-500 dark:text-slate-400 col-span-2">Punto de corte alto riesgo (≥):</label>
              <input type="number" value={nsCutoff} onChange={(e) => setNsCutoff(e.target.value)} className="input-field py-1.5 text-xs text-center" />
            </div>
            <input value={nsLowText} onChange={(e) => setNsLowText(e.target.value)} placeholder="Interpretación bajo riesgo" className="input-field text-xs" />
            <input value={nsHighText} onChange={(e) => setNsHighText(e.target.value)} placeholder="Interpretación alto riesgo" className="input-field text-xs" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-sky-600 text-white font-semibold text-sm">Guardar escala</button>
          </form>
        </div>
      )}
    </div>
  );
}
