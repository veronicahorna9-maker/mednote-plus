import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { DAYS_OF_WEEK, SCHEDULE_COLORS } from '../data/defaultData';
import { Plus, Trash2, SlidersHorizontal, RefreshCw, ShieldAlert } from 'lucide-react';

export default function ScheduleView() {
  const { state, updateState, activePlan, showToast } = useApp();

  // Add block modal/form
  const [day, setDay] = useState('Lunes');
  const [time, setTime] = useState('16:00 - 18:00');
  const [hours, setHours] = useState(2);
  const [title, setTitle] = useState('');
  const [catId, setCatId] = useState(state.scheduleCategories[1]?.id || state.scheduleCategories[0]?.id || '');

  // Category manager modal
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [catName, setCatName] = useState('');
  const [catEmoji, setCatEmoji] = useState('⚡');
  const [catColor, setCatColor] = useState('lilac');
  const [catStudy, setCatStudy] = useState(true);

  const getColorObj = (colorId) => SCHEDULE_COLORS.find((c) => c.id === colorId) || SCHEDULE_COLORS[4];

  const totalWeeklyStudyHours = state.scheduleBlocks.reduce((acc, b) => {
    const cat = state.scheduleCategories.find((c) => c.id === b.categoryId);
    return cat?.countsAsStudy ? acc + Number(b.hours || 1) : acc;
  }, 0);

  const todayStr = new Date().toISOString().slice(0, 10);
  const overdueTopics = (activePlan?.topics || []).filter(
    (t) => t.nextReview && t.nextReview < todayStr
  );

  const reprogramNoGuilt = () => {
    if (overdueTopics.length === 0) {
      showToast('¡Vas al día! No tienes repasos atrasados.');
      return;
    }
    updateState((prev) => ({
      ...prev,
      plans: prev.plans.map((p) => {
        if (p.id !== activePlan.id) return p;
        let offset = 0;
        return {
          ...p,
          topics: p.topics.map((t) => {
            if (t.nextReview && t.nextReview < todayStr) {
              const newDate = new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);
              offset = (offset + 1) % 4;
              return { ...t, nextReview: newDate };
            }
            return t;
          })
        };
      })
    }));
    showToast(`${overdueTopics.length} tema(s) atrasado(s) redistribuidos en los próximos días sin culpa.`);
  };

  const addBlock = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    updateState((prev) => ({
      ...prev,
      scheduleBlocks: [
        ...prev.scheduleBlocks,
        {
          id: 'b_' + Date.now(),
          day,
          time: time.trim() || 'Hoy',
          hours: Number(hours) || 1,
          title: title.trim(),
          categoryId: catId || state.scheduleCategories[0]?.id,
          done: false
        }
      ]
    }));
    setTitle('');
    showToast(`Bloque agregado a ${day}`);
  };

  const deleteBlock = (id) => {
    updateState((prev) => ({
      ...prev,
      scheduleBlocks: prev.scheduleBlocks.filter((b) => b.id !== id)
    }));
  };

  const addCategory = (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    const id = 'cat_' + Date.now();
    updateState((prev) => ({
      ...prev,
      scheduleCategories: [
        ...prev.scheduleCategories,
        { id, name: catName.trim(), emoji: catEmoji.trim() || '📌', color: catColor, countsAsStudy: catStudy }
      ]
    }));
    setCatName('');
    setCatId(id);
    showToast('Área agregada');
  };

  const updateCategoryField = (id, field, val) => {
    updateState((prev) => ({
      ...prev,
      scheduleCategories: prev.scheduleCategories.map((c) => (c.id === id ? { ...c, [field]: val } : c))
    }));
  };

  const deleteCategory = (id) => {
    updateState((prev) => ({
      ...prev,
      scheduleCategories: prev.scheduleCategories.filter((c) => c.id !== id)
    }));
  };

  const toggleHeavyWeek = () => {
    const next = !state.heavyWeekMode;
    updateState((prev) => ({ ...prev, heavyWeekMode: next }));
    showToast(next ? 'Modo Semana Pesada activado (carga reducida al 60%)' : 'Modo Normal activado');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold gradient-title">Horario Semanal (Lun–Dom)</h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Tus bloques de estudio suman <strong className="text-purple-700 dark:text-lilac">{totalWeeklyStudyHours}h/semana</strong>
            {state.heavyWeekMode && <span className="text-rose-500 font-semibold"> · Modo Semana Pesada activo</span>}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={toggleHeavyWeek}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border ${
              state.heavyWeekMode
                ? 'bg-rose-100 border-rose-400 text-rose-800 dark:bg-rose-500/25 dark:text-rose-200'
                : 'bg-white dark:bg-plum border-purple-200 dark:border-purple-500/25'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" /> {state.heavyWeekMode ? 'Semana Pesada: ON' : 'Semana Pesada / Parciales'}
          </button>
          <button
            onClick={reprogramNoGuilt}
            className="px-3 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white text-xs font-bold flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Reprogramación sin culpa ({overdueTopics.length})
          </button>
          <button
            onClick={() => setCatModalOpen(true)}
            className="px-3 py-2 rounded-xl bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-lilac text-xs font-bold flex items-center gap-1.5"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> Áreas y emojis
          </button>
        </div>
      </div>

      {/* Add Block Bar */}
      <form onSubmit={addBlock} className="card-surface p-4 grid grid-cols-1 sm:grid-cols-12 gap-2">
        <select value={day} onChange={(e) => setDay(e.target.value)} className="input-field sm:col-span-2 text-xs">
          {DAYS_OF_WEEK.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <input value={time} onChange={(e) => setTime(e.target.value)} placeholder="16:00 - 18:00" className="input-field sm:col-span-2 text-xs" />
        <input type="number" step="0.5" min="0.5" max="12" value={hours} onChange={(e) => setHours(e.target.value)} title="Horas" className="input-field sm:col-span-1 text-xs text-center" />
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Actividad o materia..." className="input-field sm:col-span-4 text-xs" required />
        <select value={catId} onChange={(e) => setCatId(e.target.value)} className="input-field sm:col-span-2 text-xs">
          {state.scheduleCategories.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
        </select>
        <button type="submit" className="sm:col-span-1 rounded-xl bg-purple-600 hover:bg-purple-500 text-white flex items-center justify-center py-2">
          <Plus className="w-4 h-4" />
        </button>
      </form>

      {/* Legend */}
      <div className="flex flex-wrap gap-2">
        {state.scheduleCategories.map((c) => {
          const col = getColorObj(c.color);
          return (
            <span key={c.id} className={`text-[11px] px-2.5 py-1 rounded-full border font-semibold ${col.pill}`}>
              {c.emoji} {c.name} {c.countsAsStudy ? '· Estudio' : ''}
            </span>
          );
        })}
      </div>

      {/* 7-Day Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-7 gap-3">
        {DAYS_OF_WEEK.map((d) => {
          const dayBlocks = state.scheduleBlocks.filter((b) => (b.day || 'Lunes') === d);
          const dayStudy = dayBlocks.reduce((acc, b) => {
            const cat = state.scheduleCategories.find((c) => c.id === b.categoryId);
            return cat?.countsAsStudy ? acc + Number(b.hours || 1) : acc;
          }, 0);
          return (
            <div key={d} className="card-surface p-3 space-y-2.5 flex flex-col">
              <div className="flex items-center justify-between pb-2 border-b border-purple-500/15">
                <span className="font-bold text-xs">{d}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 font-bold">
                  {dayStudy}h
                </span>
              </div>
              <div className="space-y-2 flex-1">
                {dayBlocks.length === 0 ? (
                  <p className="text-[11px] text-slate-400 text-center py-4">Libre</p>
                ) : (
                  dayBlocks.map((b) => {
                    const cat = state.scheduleCategories.find((c) => c.id === b.categoryId);
                    const col = getColorObj(cat?.color);
                    return (
                      <div key={b.id} className={`p-2.5 rounded-xl border text-xs relative group ${col.pill}`}>
                        <button
                          onClick={() => deleteBlock(b.id)}
                          className="absolute top-1.5 right-1.5 opacity-60 hover:opacity-100"
                          title="Eliminar"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                        <div className="text-[10px] font-mono opacity-80 pr-4">{b.time}</div>
                        <div className="font-bold leading-snug mt-0.5">{cat?.emoji} {b.title}</div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Áreas y Emojis */}
      {catModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="card-surface max-w-lg w-full p-5 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base gradient-title">Áreas y emojis del horario (ilimitadas)</h3>
              <button onClick={() => setCatModalOpen(false)} className="text-xs text-slate-400">Cerrar ✕</button>
            </div>
            <div className="space-y-2">
              {state.scheduleCategories.map((c) => (
                <div key={c.id} className="flex items-center gap-2 p-2 rounded-xl bg-purple-50/70 dark:bg-obsidian/70">
                  <input value={c.emoji} onChange={(e) => updateCategoryField(c.id, 'emoji', e.target.value)} className="w-11 text-center input-field py-1 px-1" />
                  <input value={c.name} onChange={(e) => updateCategoryField(c.id, 'name', e.target.value)} className="flex-1 input-field py-1 text-xs" />
                  <select value={c.color} onChange={(e) => updateCategoryField(c.id, 'color', e.target.value)} className="w-24 input-field py-1 text-xs">
                    {SCHEDULE_COLORS.map((col) => <option key={col.id} value={col.id}>{col.label}</option>)}
                  </select>
                  <label className="text-[10px] flex items-center gap-1 whitespace-nowrap">
                    <input type="checkbox" checked={!!c.countsAsStudy} onChange={(e) => updateCategoryField(c.id, 'countsAsStudy', e.target.checked)} />
                    Estudio
                  </label>
                  <button onClick={() => deleteCategory(c.id)} className="p-1 text-slate-400 hover:text-rose-500">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <form onSubmit={addCategory} className="pt-3 border-t border-purple-500/20 flex flex-wrap items-center gap-2">
              <input value={catEmoji} onChange={(e) => setCatEmoji(e.target.value)} className="w-11 text-center input-field py-2 px-1" />
              <input value={catName} onChange={(e) => setCatName(e.target.value)} className="flex-1 input-field py-2 text-xs" placeholder="Nueva área (ej. Guardia, Tesis, Gym...)" />
              <select value={catColor} onChange={(e) => setCatColor(e.target.value)} className="w-24 input-field py-2 text-xs">
                {SCHEDULE_COLORS.map((col) => <option key={col.id} value={col.id}>{col.label}</option>)}
              </select>
              <label className="text-[11px] flex items-center gap-1">
                <input type="checkbox" checked={catStudy} onChange={(e) => setCatStudy(e.target.checked)} /> Estudio
              </label>
              <button type="submit" className="px-3 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold">Añadir</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
