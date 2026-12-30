import React, { useEffect, useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { SCHEDULE_COLORS } from '../data/defaultData';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  ExternalLink,
  CalendarClock,
  Star,
  SlidersHorizontal
} from 'lucide-react';

function playChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.7);
  } catch {}
}

export default function DashboardView() {
  const { authUser, isDemo, state, updateState, activePlan, setActiveTab, showToast } = useApp();

  // Pomodoro state
  const [pomoMinutes, setPomoMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const timerRef = useRef(null);

  // Schedule form
  const [newTime, setNewTime] = useState('16:00 - 17:30');
  const [newTitle, setNewTitle] = useState('');
  const [newCatId, setNewCatId] = useState(state.scheduleCategories[0]?.id || '');

  // Category manager modal
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [catName, setCatName] = useState('');
  const [catEmoji, setCatEmoji] = useState('⚡');
  const [catColor, setCatColor] = useState('lilac');

  useEffect(() => {
    if (!running) return;
    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(timerRef.current);
          setRunning(false);
          if (soundOn) playChime();
          showToast('¡Bloque Pomodoro completado!');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [running, soundOn]);

  const setPreset = (mins) => {
    setRunning(false);
    setPomoMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const daysLeft = activePlan?.targetDate
    ? Math.max(0, Math.ceil((new Date(activePlan.targetDate) - new Date()) / 86400000))
    : null;

  const todayStr = new Date().toISOString().slice(0, 10);
  const reviewsToday = (activePlan?.topics || []).filter(
    (t) => t.nextReview && t.nextReview <= todayStr
  );

  // Specialty mastery stats
  const specMap = {};
  (activePlan?.topics || []).forEach((t) => {
    if (!specMap[t.specialty]) specMap[t.specialty] = { total: 0, done: 0, stars: 0 };
    specMap[t.specialty].total += 1;
    if (t.rendimiento === 'verde' || t.dominio === 'estrella' || t.dominio === 'morado') {
      specMap[t.specialty].done += 1;
    }
    if (t.dominio === 'estrella') specMap[t.specialty].stars += 1;
  });
  const specList = Object.entries(specMap);

  const pendingShiftTasks = state.patients.flatMap((p) =>
    (p.tasks || []).filter((t) => !t.done).map((t) => ({ ...t, patient: p.initials, bed: p.bed }))
  );

  const addBlock = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const catId = newCatId || state.scheduleCategories[0]?.id || 'cat_teoria';
    updateState((prev) => ({
      ...prev,
      scheduleBlocks: [
        ...prev.scheduleBlocks,
        { id: 'b_' + Date.now(), time: newTime.trim() || 'Hoy', title: newTitle.trim(), categoryId: catId, done: false }
      ]
    }));
    setNewTitle('');
  };

  const toggleBlock = (id) => {
    updateState((prev) => ({
      ...prev,
      scheduleBlocks: prev.scheduleBlocks.map((b) => (b.id === id ? { ...b, done: !b.done } : b))
    }));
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
        { id, name: catName.trim(), emoji: catEmoji.trim() || '📌', color: catColor }
      ]
    }));
    setCatName('');
    setNewCatId(id);
    showToast('Área agregada al horario');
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

  const getColorObj = (colorId) => SCHEDULE_COLORS.find((c) => c.id === colorId) || SCHEDULE_COLORS[4];
  const displayName = isDemo ? 'Doctora (Demo)' : authUser?.displayName || 'Doctora';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold gradient-title">
            ¡Hola, {displayName}! 👋
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Plan activo: <strong className="text-purple-600 dark:text-lilac">{activePlan?.name}</strong>
            {daysLeft !== null && <> · Faltan <strong className="text-sky-400">{daysLeft} días</strong></>}
          </p>
        </div>

        {state.settings?.bankUrl && (
          <a
            href={state.settings.bankUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-500/20 to-purple-500/20 border border-sky-400/35 text-sky-600 dark:text-sky-300 text-xs font-bold hover:border-sky-400 transition"
          >
            🎯 Ir a {state.settings.bankName || 'Mi plataforma de banqueo'}
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Horario de hoy (2 cols) */}
        <div className="lg:col-span-2 card-surface p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-bold text-base flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-lilac" />
              <span className="text-purple-700 dark:text-lilac">Horario de hoy</span>
            </h2>
            <button
              onClick={() => setCatModalOpen(true)}
              className="text-xs px-3 py-1.5 rounded-lg bg-purple-500/15 text-purple-700 dark:text-lilac font-semibold hover:bg-purple-500/25 flex items-center gap-1.5"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" /> Editar áreas y emojis
            </button>
          </div>

          <div className="space-y-2">
            {state.scheduleBlocks.length === 0 && (
              <p className="text-xs text-slate-400 py-4 text-center">
                Aún no tienes bloques para hoy. Agrega el primero abajo.
              </p>
            )}
            {state.scheduleBlocks.map((b) => {
              const cat = state.scheduleCategories.find((c) => c.id === b.categoryId);
              const col = getColorObj(cat?.color);
              return (
                <div
                  key={b.id}
                  className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition ${
                    b.done
                      ? 'bg-emerald-500/5 border-emerald-500/20 opacity-70'
                      : 'bg-purple-50/50 dark:bg-obsidian/60 border-purple-200/50 dark:border-purple-500/15'
                  }`}
                >
                  <button onClick={() => toggleBlock(b.id)} className="flex items-center gap-3 text-left flex-1 min-w-0">
                    {b.done ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-400 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="text-[11px] font-mono text-slate-400">{b.time}</div>
                      <div className={`text-sm font-medium truncate ${b.done ? 'line-through text-slate-400' : ''}`}>
                        {b.title}
                      </div>
                    </div>
                  </button>
                  <div className="flex items-center gap-2 shrink-0">
                    {cat && (
                      <span className={`text-[11px] px-2.5 py-1 rounded-full border font-semibold ${col.pill}`}>
                        {cat.emoji} {cat.name}
                      </span>
                    )}
                    <button onClick={() => deleteBlock(b.id)} className="p-1 text-slate-400 hover:text-rose-400">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <form onSubmit={addBlock} className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 border-t border-purple-500/15">
            <input
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
              placeholder="15:00 - 16:30"
              className="input-field sm:col-span-3 text-xs"
            />
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Nuevo bloque de estudio o clínica..."
              className="input-field sm:col-span-5 text-xs"
            />
            <select
              value={newCatId || state.scheduleCategories[0]?.id || ''}
              onChange={(e) => setNewCatId(e.target.value)}
              className="input-field sm:col-span-3 text-xs"
            >
              {state.scheduleCategories.map((c) => (
                <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>
              ))}
            </select>
            <button
              type="submit"
              className="sm:col-span-1 rounded-xl bg-purple-600 hover:bg-purple-500 text-white flex items-center justify-center py-2"
              title="Agregar bloque"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Pomodoro Widget */}
        <div className="card-surface p-5 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-sky-400">⏱️ Temporizador Pomodoro</h2>
            <button
              onClick={() => setSoundOn(!soundOn)}
              className="p-1.5 rounded-lg hover:bg-purple-500/15 text-slate-400"
              title={soundOn ? 'Sonido activado' : 'Silenciado'}
            >
              {soundOn ? <Volume2 className="w-4 h-4 text-lilac" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>

          <div className="mx-auto w-40 h-40 rounded-full border-4 border-purple-500/30 bg-gradient-to-br from-purple-600/15 via-fuchsia-500/10 to-sky-500/15 flex flex-col items-center justify-center shadow-inner">
            <div className="text-4xl font-extrabold font-mono tracking-tight gradient-title">
              {mm}:{ss}
            </div>
            <span className="text-[11px] text-slate-400 mt-1">
              {running ? 'En foco...' : `Meta: ${pomoMinutes} min`}
            </span>
          </div>

          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => setRunning(!running)}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-md shadow-purple-500/25"
            >
              {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {running ? 'Pausar' : 'Iniciar'}
            </button>
            <button
              onClick={() => setPreset(pomoMinutes)}
              className="p-2 rounded-xl border border-purple-400/30 hover:bg-purple-500/10"
              title="Reiniciar"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            {[
              { label: '25 min', m: 25 },
              { label: '50 min', m: 50 },
              { label: 'Descanso 5', m: 5 }
            ].map((p) => (
              <button
                key={p.label}
                onClick={() => setPreset(p.m)}
                className={`py-1.5 rounded-lg font-medium border transition ${
                  pomoMinutes === p.m
                    ? 'bg-purple-500/20 border-lilac text-purple-600 dark:text-lilac'
                    : 'border-purple-500/15 text-slate-400 hover:border-lilac/40'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Second Row: Dominio por especialidad + Repasos & Pendientes de turno */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card-surface p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-fuchsia-400">⭐ Dominio por especialidad</h2>
            <button onClick={() => setActiveTab('planner')} className="text-xs text-lilac hover:underline">
              Ver temario completo →
            </button>
          </div>
          {specList.length === 0 ? (
            <p className="text-xs text-slate-400 py-3">Agrega temas en el Planificador para ver tus barras de progreso.</p>
          ) : (
            <div className="space-y-3">
              {specList.map(([spec, info]) => {
                const pct = Math.round((info.done / info.total) * 100);
                return (
                  <div key={spec} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold flex items-center gap-1.5">
                        {spec}
                        {info.stars > 0 && (
                          <span className="inline-flex items-center gap-0.5 text-[11px] text-amber-400">
                            <Star className="w-3 h-3 fill-amber-400" /> {info.stars}
                          </span>
                        )}
                      </span>
                      <span className="font-mono text-slate-400">{info.done}/{info.total} ({pct}%)</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-purple-100 dark:bg-obsidian overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-purple-500 via-fuchsia-400 to-sky-400 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="card-surface p-4 space-y-2.5">
            <h3 className="font-bold text-sm text-emerald-400">🔁 Repasos para hoy ({reviewsToday.length})</h3>
            {reviewsToday.length === 0 ? (
              <p className="text-xs text-slate-400">Sin repasos atrasados hoy.</p>
            ) : (
              <div className="space-y-1.5">
                {reviewsToday.slice(0, 4).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab('planner')}
                    className="w-full text-left p-2 rounded-xl bg-purple-50/70 dark:bg-obsidian/60 hover:border-lilac/40 border border-transparent text-xs flex items-center justify-between"
                  >
                    <span className="truncate font-medium">{t.title}</span>
                    <span className="text-[10px] text-lilac shrink-0 ml-2">{t.specialty}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="card-surface p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-rose-400">🏥 Pendientes de turno ({pendingShiftTasks.length})</h3>
              <button onClick={() => setActiveTab('mednote')} className="text-[11px] text-lilac hover:underline">Abrir MedNote</button>
            </div>
            {pendingShiftTasks.length === 0 ? (
              <p className="text-xs text-slate-400">Sin pendientes hospitalarios activos.</p>
            ) : (
              <div className="space-y-1.5">
                {pendingShiftTasks.slice(0, 4).map((tk) => (
                  <div key={tk.id} className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs">
                    <div className="font-semibold text-rose-300">{tk.patient} · {tk.bed}</div>
                    <div className="text-slate-600 dark:text-slate-300">{tk.text}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Editor de Áreas y Emojis del Horario */}
      {catModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="card-surface max-w-lg w-full p-5 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base gradient-title">Áreas y emojis del horario</h3>
              <button onClick={() => setCatModalOpen(false)} className="text-xs text-slate-400 hover:text-white">Cerrar ✕</button>
            </div>

            <div className="space-y-2">
              {state.scheduleCategories.map((c) => (
                <div key={c.id} className="flex items-center gap-2 p-2 rounded-xl bg-purple-50/70 dark:bg-obsidian/70">
                  <input
                    value={c.emoji}
                    onChange={(e) => updateCategoryField(c.id, 'emoji', e.target.value)}
                    className="w-12 text-center input-field py-1.5 px-1 text-base"
                    title="Emoji"
                  />
                  <input
                    value={c.name}
                    onChange={(e) => updateCategoryField(c.id, 'name', e.target.value)}
                    className="flex-1 input-field py-1.5 text-xs"
                  />
                  <select
                    value={c.color}
                    onChange={(e) => updateCategoryField(c.id, 'color', e.target.value)}
                    className="w-24 input-field py-1.5 text-xs"
                  >
                    {SCHEDULE_COLORS.map((col) => (
                      <option key={col.id} value={col.id}>{col.label}</option>
                    ))}
                  </select>
                  <button onClick={() => deleteCategory(c.id)} className="p-1.5 text-slate-400 hover:text-rose-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={addCategory} className="pt-3 border-t border-purple-500/20 flex items-center gap-2">
              <input
                value={catEmoji}
                onChange={(e) => setCatEmoji(e.target.value)}
                className="w-12 text-center input-field py-2 px-1"
                placeholder="⚡"
              />
              <input
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                className="flex-1 input-field py-2 text-xs"
                placeholder="Nueva área (ej. Gym, Guardia, Inglés...)"
              />
              <select
                value={catColor}
                onChange={(e) => setCatColor(e.target.value)}
                className="w-24 input-field py-2 text-xs"
              >
                {SCHEDULE_COLORS.map((col) => (
                  <option key={col.id} value={col.id}>{col.label}</option>
                ))}
              </select>
              <button type="submit" className="px-3 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold">
                Añadir
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
