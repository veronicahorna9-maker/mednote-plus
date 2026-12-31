import React, { useEffect, useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { SCHEDULE_COLORS, DAYS_OF_WEEK } from '../data/defaultData';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  CheckCircle2,
  ExternalLink,
  Zap,
  ShieldAlert,
  Edit3,
  Check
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

  // Edit goal modal inline
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalTitleInput, setGoalTitleInput] = useState(activePlan?.goalTitle || 'Mi Meta Principal');
  const [goalDateInput, setGoalDateInput] = useState(activePlan?.targetDate || '');
  const [goalHoursInput, setGoalHoursInput] = useState(state.weeklyGoalHours || 15);

  // Pomodoro Reto Cerrado
  const [pomoMinutes, setPomoMinutes] = useState(40);
  const [secondsLeft, setSecondsLeft] = useState(40 * 60);
  const [running, setRunning] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [pomoSpec, setPomoSpec] = useState('Cardiología');
  const [pomoActivity, setPomoActivity] = useState('');
  const timerRef = useRef(null);

  useEffect(() => {
    if (!running) return;
    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(timerRef.current);
          setRunning(false);
          if (soundOn) playChime();
          showToast('¡Reto terminado! Pulsa "Confirmar y registrar" para sumarlo a tu semana.');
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

  const confirmPomoBlock = () => {
    const elapsedMins = Math.max(1, Math.round((pomoMinutes * 60 - secondsLeft) / 60) || pomoMinutes);
    const entry = {
      id: 'pl_' + Date.now(),
      date: new Date().toISOString().slice(0, 10),
      specialty: pomoSpec,
      activity: pomoActivity.trim() || `Bloque ${pomoMinutes} min`,
      minutes: elapsedMins
    };
    updateState((prev) => ({
      ...prev,
      pomodoroLogs: [entry, ...(prev.pomodoroLogs || [])].slice(0, 30)
    }));
    setRunning(false);
    setSecondsLeft(pomoMinutes * 60);
    setPomoActivity('');
    showToast(`+${elapsedMins} min registrados en tu meta semanal`);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const daysLeft = activePlan?.targetDate
    ? Math.max(0, Math.ceil((new Date(activePlan.targetDate) - new Date()) / 86400000))
    : null;

  // Weekly hours logged in last 7 days
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
  const minsThisWeek = (state.pomodoroLogs || [])
    .filter((l) => l.date >= weekAgo)
    .reduce((acc, l) => acc + Number(l.minutes || 0), 0);
  const hoursThisWeek = +(minsThisWeek / 60).toFixed(1);
  const baseGoal = Number(state.weeklyGoalHours || 15);
  const effectiveGoal = state.heavyWeekMode ? Math.max(2, Math.round(baseGoal * 0.6)) : baseGoal;
  const weekPct = Math.min(100, Math.round((hoursThisWeek / effectiveGoal) * 100));

  const topics = activePlan?.topics || [];
  const masteredCount = topics.filter((t) => t.dominio === 'estrella').length;
  const pendingTopics = topics.filter((t) => t.dominio === 'ninguno' || t.dominio === 'nivel1').length;

  // Today's weekday in Spanish
  const jsDay = new Date().getDay(); // 0=Dom, 1=Lun
  const todayName = DAYS_OF_WEEK[jsDay === 0 ? 6 : jsDay - 1];
  const todayBlocks = (state.scheduleBlocks || []).filter((b) => (b.day || todayName) === todayName);
  const studyHoursToday = todayBlocks.reduce((acc, b) => {
    const cat = state.scheduleCategories.find((c) => c.id === b.categoryId);
    return cat?.countsAsStudy ? acc + Number(b.hours || 1) : acc;
  }, 0);

  const getColorObj = (colorId) => SCHEDULE_COLORS.find((c) => c.id === colorId) || SCHEDULE_COLORS[4];

  const saveGoalEdits = (e) => {
    e.preventDefault();
    updateState((prev) => ({
      ...prev,
      weeklyGoalHours: Number(goalHoursInput) || 15,
      plans: prev.plans.map((p) =>
        p.id === activePlan.id
          ? { ...p, goalTitle: goalTitleInput.trim() || p.name, targetDate: goalDateInput }
          : p
      )
    }));
    setEditingGoal(false);
    showToast('Meta y horas semanales actualizadas');
  };

  const toggleHeavyWeek = () => {
    const next = !state.heavyWeekMode;
    updateState((prev) => ({ ...prev, heavyWeekMode: next }));
    showToast(
      next
        ? 'Modo Semana Pesada / Parciales activado: meta ajustada al 60% para proteger tu ritmo.'
        : 'Modo Normal restaurado.'
    );
  };

  const selectPhase = (idx) => {
    updateState((prev) => ({
      ...prev,
      plans: prev.plans.map((p) => (p.id === activePlan.id ? { ...p, activePhaseIndex: idx } : p))
    }));
  };

  const displayName = isDemo ? 'Doctora (Demo)' : authUser?.displayName || 'Doctora';

  const todayIso = new Date().toISOString().slice(0, 10);
  const overdueTopics = (activePlan?.topics || []).filter(
    (t) => t.nextReview && t.nextReview <= todayIso && t.dominio !== 'estrella'
  );
  const rescheduleOverdue = () => {
    const plus2 = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
    updateState((prev) => ({
      ...prev,
      plans: prev.plans.map((p) =>
        p.id === activePlan.id
          ? {
              ...p,
              topics: (p.topics || []).map((t) =>
                t.nextReview && t.nextReview <= todayIso && t.dominio !== 'estrella'
                  ? { ...t, nextReview: plus2 }
                  : t
              )
            }
          : p
      )
    }));
    showToast(`${overdueTopics.length} repaso(s) reprogramados sin culpa (+2 días)`);
  };

  return (
    <div className="space-y-6">
      {overdueTopics.length > 0 && (
        <div className="p-3.5 rounded-2xl bg-amber-100/90 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-400/35 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-semibold text-amber-900 dark:text-amber-200">
            ⏰ Tienes <strong>{overdueTopics.length} repaso{overdueTopics.length > 1 ? 's' : ''}</strong> pendiente{overdueTopics.length > 1 ? 's' : ''} para hoy o atrasado{overdueTopics.length > 1 ? 's' : ''}.
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setActiveTab('planner')} className="px-3 py-1.5 rounded-xl bg-white dark:bg-plum text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-400/35 text-xs font-bold">
              Ver temas
            </button>
            <button onClick={rescheduleOverdue} className="px-3 py-1.5 rounded-xl bg-amber-600 text-white text-xs font-bold">
              Reprogramar sin culpa (+2d)
            </button>
          </div>
        </div>
      )}
      {/* Header + Quick Action Buttons */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold gradient-title">
            ¡Hola, {displayName}! 👋
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {activePlan?.name} · Hoy es <strong>{todayName}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => { setPreset(15); setRunning(true); showToast('⚡ Micro-Estudio de 15 min iniciado'); }}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-purple-500/25"
          >
            <Zap className="w-3.5 h-3.5" /> Micro-Estudio (15m)
          </button>
          <button
            onClick={toggleHeavyWeek}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition ${
              state.heavyWeekMode
                ? 'bg-rose-100 border-rose-400 text-rose-800 dark:bg-rose-500/25 dark:border-rose-400 dark:text-rose-200'
                : 'bg-white dark:bg-plum border-purple-200 dark:border-purple-500/25 text-slate-700 dark:text-slate-200'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            {state.heavyWeekMode ? 'Modo Parciales / Pesada: ON' : 'Modo Parciales / Pesada'}
          </button>
          {state.settings?.bankUrl && (
            <a
              href={state.settings.bankUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl bg-sky-100 border border-sky-300 text-sky-800 dark:bg-sky-500/20 dark:border-sky-400/35 dark:text-sky-300 text-xs font-bold flex items-center gap-1.5"
            >
              🎯 {state.settings.bankName || 'Banqueo'} <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* 4 KPI Cards (como tu Planificador original) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Cuenta regresiva con título editable */}
        <div className="rounded-2xl p-4 bg-gradient-to-br from-purple-900 via-plum to-obsidian text-white border border-purple-400/30 shadow-md relative">
          <button
            onClick={() => {
              setGoalTitleInput(activePlan?.goalTitle || activePlan?.name || '');
              setGoalDateInput(activePlan?.targetDate || '');
              setGoalHoursInput(state.weeklyGoalHours || 15);
              setEditingGoal(true);
            }}
            className="absolute top-3 right-3 p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-purple-200"
            title="Editar título, fecha y meta semanal"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
          <div className="text-xs text-purple-200 font-medium pr-7 truncate">
            {activePlan?.goalTitle || 'Cuenta regresiva'}
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-sky-300">{daysLeft !== null ? daysLeft : '—'}</span>
            <span className="text-xs text-purple-200">días</span>
          </div>
          <div className="text-[11px] text-purple-300/80 mt-1">
            Meta: {activePlan?.targetDate || 'Sin fecha'}
          </div>
        </div>

        {/* Meta semanal de horas */}
        <div className="card-surface p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-600 dark:text-slate-300">
              Meta semanal {state.heavyWeekMode ? '(Reducida)' : ''}
            </span>
            <span className="font-bold text-emerald-700 dark:text-emerald-400">{weekPct}%</span>
          </div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-2xl font-extrabold">{hoursThisWeek}h</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">/ {effectiveGoal}h</span>
          </div>
          <div className="h-2 rounded-full bg-purple-100 dark:bg-obsidian overflow-hidden mt-2">
            <div className="h-full rounded-full bg-gradient-to-r from-purple-600 to-sky-400" style={{ width: `${weekPct}%` }} />
          </div>
        </div>

        {/* Temas dominados */}
        <div className="card-surface p-4 flex flex-col justify-between">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">Temas dominados (⭐)</div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-amber-600 dark:text-amber-400">{masteredCount}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">/ {topics.length} registrados</span>
          </div>
          <button onClick={() => setActiveTab('planner')} className="text-xs text-purple-700 dark:text-lilac font-semibold text-left mt-1 hover:underline">
            Ir al Temario →
          </button>
        </div>

        {/* Temas por reforzar */}
        <div className="card-surface p-4 flex flex-col justify-between">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">Por reforzar (Nivel 1 / 0)</div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-fuchsia-700 dark:text-fuchsia-400">{pendingTopics}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">temas</span>
          </div>
          <button onClick={() => setActiveTab('schedule')} className="text-xs text-sky-700 dark:text-sky-400 font-semibold text-left mt-1 hover:underline">
            Ver horario semanal →
          </button>
        </div>
      </div>

      {/* Ruta por Fases de Estudio */}
      <div className="card-surface p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-base">Ruta por Fases de Estudio</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Haz clic en una fase para activarla en tu plan actual.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(activePlan?.phases || []).map((ph, idx) => {
            const name = typeof ph === 'string' ? ph : ph.name;
            const desc = typeof ph === 'string' ? 'Etapa personalizable' : ph.desc;
            const active = (activePlan?.activePhaseIndex ?? 0) === idx;
            return (
              <button
                key={idx}
                onClick={() => selectPhase(idx)}
                className={`text-left p-3.5 rounded-2xl border transition ${
                  active
                    ? 'bg-gradient-to-br from-purple-700 to-plum text-white border-lilac shadow-md'
                    : 'bg-purple-50/60 dark:bg-obsidian/60 border-purple-200 dark:border-purple-500/20 hover:border-lilac/50'
                }`}
              >
                <div className={`font-bold text-xs ${active ? 'text-sky-300' : 'text-purple-700 dark:text-lilac'}`}>{name}</div>
                <p className={`text-[11px] mt-1 leading-snug ${active ? 'text-purple-100' : 'text-slate-600 dark:text-slate-400'}`}>
                  {desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tu horario de hoy + Pomodoro Reto Cerrado */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card-surface p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-bold text-base">📅 Tu horario de hoy ({todayName})</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Estudio programado hoy: <strong>{studyHoursToday}h</strong> · Personaliza bloques y emojis en la vista semanal.
              </p>
            </div>
            <button
              onClick={() => setActiveTab('schedule')}
              className="px-3 py-1.5 rounded-xl bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-lilac text-xs font-semibold hover:opacity-90 shrink-0"
            >
              Ver semana (Lun–Dom) →
            </button>
          </div>

          {todayBlocks.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-purple-300 dark:border-purple-500/25 rounded-xl">
              No hay bloques cargados para {todayName}. Agrega tu horario semanal en <strong>Horario Semanal</strong>.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {todayBlocks.map((b) => {
                const cat = state.scheduleCategories.find((c) => c.id === b.categoryId);
                const col = getColorObj(cat?.color);
                return (
                  <div key={b.id} className={`p-3.5 rounded-2xl border ${col.pill}`}>
                    <div className="text-[11px] font-mono opacity-80">{b.time} ({b.hours || 1}h)</div>
                    <div className="font-bold text-sm mt-0.5">{cat?.emoji} {b.title}</div>
                    <div className="text-[11px] opacity-80 mt-1">{cat?.name}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pomodoro de Reto Cerrado */}
        <div className="lg:col-span-5 card-surface p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-sky-700 dark:text-sky-400">⏱️ Pomodoro de Reto Cerrado</h2>
            <button onClick={() => setSoundOn(!soundOn)} className="p-1.5 rounded-lg hover:bg-purple-500/15">
              {soundOn ? <Volume2 className="w-4 h-4 text-purple-600 dark:text-lilac" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {[
              { label: '40m Video x2', m: 40 },
              { label: '25m Clásico', m: 25 },
              { label: '50m Profundo', m: 50 },
              { label: '15m Micro', m: 15 }
            ].map((p) => (
              <button
                key={p.label}
                onClick={() => setPreset(p.m)}
                className={`px-2.5 py-1 rounded-lg font-semibold border ${
                  pomoMinutes === p.m
                    ? 'bg-purple-600 text-white border-purple-600'
                    : 'border-purple-200 dark:border-purple-500/25 text-slate-600 dark:text-slate-300'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input value={pomoSpec} onChange={(e) => setPomoSpec(e.target.value)} placeholder="Especialidad" className="input-field py-1.5 text-xs" />
            <input value={pomoActivity} onChange={(e) => setPomoActivity(e.target.value)} placeholder="Ej. Video SICA x2" className="input-field py-1.5 text-xs" />
          </div>

          <div className="text-center py-2">
            <div className="text-4xl font-extrabold font-mono gradient-title">{mm}:{ss}</div>
          </div>

          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => setRunning(!running)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white font-semibold text-xs flex items-center gap-1.5"
            >
              {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {running ? 'Pausar' : 'Iniciar Reto'}
            </button>
            <button
              onClick={confirmPomoBlock}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1.5"
              title="Suma este bloque a tu Meta Semanal"
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> Registrar
            </button>
            <button onClick={() => setPreset(pomoMinutes)} className="p-2 rounded-xl border border-purple-300 dark:border-purple-500/30">
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {(state.pomodoroLogs || []).length > 0 && (
            <div className="pt-2 border-t border-purple-500/15 space-y-1">
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Últimos bloques confirmados</div>
              {state.pomodoroLogs.slice(0, 3).map((l) => (
                <div key={l.id} className="flex items-center justify-between text-xs py-1">
                  <span className="truncate"><strong>{l.specialty}</strong> · {l.activity}</span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 font-bold shrink-0 ml-2">
                    +{l.minutes}m
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal Editar Meta y Horas */}
      {editingGoal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={saveGoalEdits} className="card-surface max-w-md w-full p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base gradient-title">Configurar meta y horas semanales</h3>
              <button type="button" onClick={() => setEditingGoal(false)} className="text-xs text-slate-400">✕</button>
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Título de tu meta (ej. Examen EsSalud, Parciales, ENAM)</label>
              <input value={goalTitleInput} onChange={(e) => setGoalTitleInput(e.target.value)} className="input-field text-xs" required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Fecha objetivo</label>
                <input type="date" value={goalDateInput} onChange={(e) => setGoalDateInput(e.target.value)} className="input-field text-xs" />
              </div>
              <div>
                <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Meta semanal (horas)</label>
                <input type="number" min={1} max={80} value={goalHoursInput} onChange={(e) => setGoalHoursInput(e.target.value)} className="input-field text-xs" />
              </div>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white font-semibold text-sm flex items-center justify-center gap-1.5">
              <Check className="w-4 h-4" /> Guardar cambios
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
