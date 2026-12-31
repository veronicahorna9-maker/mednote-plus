import React from 'react';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  CalendarCheck2,
  CalendarDays,
  TrendingUp,
  BookOpen,
  StickyNote,
  Stethoscope,
  BriefcaseMedical,
  Settings,
  Search,
  Moon,
  Sun,
  LogOut,
  Plus,
  Cloud,
  CloudOff,
  Sparkles
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Inicio', icon: LayoutDashboard, group: 'Estudio' },
  { id: 'planner', label: 'Temario', icon: CalendarCheck2, group: 'Estudio' },
  { id: 'schedule', label: 'Horario Semanal', icon: CalendarDays, group: 'Estudio' },
  { id: 'simulacros', label: 'Simulacros', icon: TrendingUp, group: 'Estudio' },
  { id: 'pdf', label: 'Biblioteca PDF', icon: BookOpen, group: 'Estudio' },
  { id: 'notes', label: 'Notas rápidas', icon: StickyNote, group: 'Estudio' },
  { id: 'mednote', label: 'Clínica MedNote', icon: Stethoscope, group: 'Hospital' },
  { id: 'pocket', label: 'Bolsillo Guardia', icon: BriefcaseMedical, group: 'Hospital' },
  { id: 'settings', label: 'Ajustes', icon: Settings, group: 'Sistema' }
];

export default function Layout({ children }) {
  const {
    authUser,
    isDemo,
    logout,
    state,
    activePlan,
    activeTab,
    setActiveTab,
    darkMode,
    setDarkMode,
    setSearchOpen,
    setQuickNoteOpen,
    syncStatus,
    toast
  } = useApp();

  const userName = isDemo
    ? 'Modo Demo'
    : authUser?.displayName || authUser?.email?.split('@')[0] || 'Usuario';

  const daysLeft = activePlan?.targetDate
    ? Math.max(0, Math.ceil((new Date(activePlan.targetDate) - new Date()) / 86400000))
    : null;

  const currentPhaseObj = activePlan?.phases?.[activePlan?.activePhaseIndex ?? 0];
  const currentPhaseName = typeof currentPhaseObj === 'string' ? currentPhaseObj : currentPhaseObj?.name || 'Fase I';

  return (
    <div className="min-h-screen flex bg-lavenderBg dark:bg-obsidian text-slate-900 dark:text-slate-100">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:flex-col w-64 border-r border-purple-200/70 dark:border-purple-500/20 bg-white/95 dark:bg-plum/95 backdrop-blur-xl fixed inset-y-0 left-0 z-30">
        <div className="p-5 flex items-center gap-3 border-b border-purple-200/50 dark:border-purple-500/15">
          <img src="/icon.svg" alt="MedNote+" className="w-9 h-9 rounded-xl shadow-md shadow-purple-500/30" />
          <div>
            <div className="font-extrabold text-lg gradient-title leading-tight">MedNote+</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Estudio & Clínica</div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-4 overflow-y-auto">
          {['Estudio', 'Hospital', 'Sistema'].map((group) => (
            <div key={group} className="space-y-1">
              <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-purple-300/50">
                {group}
              </div>
              {NAV_ITEMS.filter((i) => i.group === group).map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition ${
                      active
                        ? 'bg-gradient-to-r from-purple-600/90 to-fuchsia-500/85 text-white shadow-md shadow-purple-500/25'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-purple-100/70 dark:hover:bg-plumLight'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </span>
                    {item.id === 'notes' && state.quickNotes.length > 0 && (
                      <span className={`text-[11px] px-1.5 py-0.5 rounded-full font-semibold ${active ? 'bg-white/25 text-white' : 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-lilac'}`}>
                        {state.quickNotes.length}
                      </span>
                    )}
                    {item.badge && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-semibold ${active ? 'bg-white/20 text-white' : 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400'}`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Mini Goal Footer (como tu app original) */}
        <div className="px-4 py-2.5 mx-3 mb-2 rounded-xl bg-purple-100/70 dark:bg-obsidian/80 border border-purple-200 dark:border-purple-500/20 text-[11px] space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400">Fase actual</span>
            <span className="font-bold text-purple-700 dark:text-lilac truncate max-w-[115px]">{currentPhaseName.split('·')[0]}</span>
          </div>
          {daysLeft !== null && (
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400 truncate max-w-[125px]">{activePlan?.goalTitle || 'Meta'}</span>
              <span className="font-extrabold text-sky-700 dark:text-sky-400">{daysLeft} días</span>
            </div>
          )}
        </div>

        <div className="p-3.5 border-t border-purple-200/50 dark:border-purple-500/15 space-y-2">
          <div className="flex items-center justify-between px-2 text-xs">
            <span className="truncate font-semibold text-slate-700 dark:text-slate-200">{userName}</span>
            {isDemo ? (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 font-semibold">Demo</span>
            ) : syncStatus === 'offline' ? (
              <CloudOff className="w-3.5 h-3.5 text-amber-500" title="Offline (guardado local)" />
            ) : (
              <Cloud className="w-3.5 h-3.5 text-emerald-500" title="Sincronizado en Firebase" />
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="flex-1 py-2 rounded-xl text-xs font-semibold bg-purple-100/80 dark:bg-obsidian/70 hover:bg-purple-200/80 dark:hover:bg-plumLight flex items-center justify-center gap-1.5"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-300" /> : <Moon className="w-3.5 h-3.5 text-purple-700" />}
              {darkMode ? 'Claro' : 'Oscuro'}
            </button>
            <button
              onClick={logout}
              className="px-3 py-2 rounded-xl text-xs font-medium text-rose-500 hover:bg-rose-500/10 flex items-center gap-1"
              title="Salir"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen pb-24 lg:pb-8">
        <header className="sticky top-0 z-20 backdrop-blur-xl bg-lavenderBg/85 dark:bg-obsidian/85 border-b border-purple-200/60 dark:border-purple-500/15 px-4 lg:px-7 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 lg:hidden">
            <img src="/icon.svg" alt="MedNote+" className="w-7 h-7 rounded-lg" />
            <span className="font-extrabold gradient-title text-base">MedNote+</span>
          </div>

          <button
            onClick={() => setSearchOpen(true)}
            className="flex-1 max-w-md flex items-center justify-between px-3.5 py-2 rounded-xl bg-white dark:bg-plum border border-purple-200/80 dark:border-purple-500/20 text-xs text-slate-500 dark:text-slate-400 hover:border-lilac/60 transition"
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-purple-600 dark:text-lilac" />
              Buscar temas, notas, tablas o pacientes...
            </span>
            <kbd className="hidden sm:inline px-1.5 py-0.5 rounded bg-purple-100 dark:bg-obsidian text-[10px] font-mono text-purple-700 dark:text-lilac">
              Ctrl K
            </kbd>
          </button>

          <div className="flex items-center gap-2">
            {isDemo && (
              <button
                onClick={logout}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100 border border-amber-300 text-amber-800 dark:bg-amber-500/15 dark:border-amber-400/30 dark:text-amber-300 text-xs font-semibold hover:opacity-90"
              >
                <Sparkles className="w-3.5 h-3.5" /> Crear cuenta real
              </button>
            )}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="lg:hidden p-2 rounded-xl bg-white dark:bg-plum border border-purple-200/60 dark:border-purple-500/20"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-purple-700" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-7 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Floating + Nota rápida */}
      <button
        onClick={() => setQuickNoteOpen(true)}
        className="fixed bottom-20 lg:bottom-7 right-4 lg:right-7 z-30 px-4 py-3 rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-500 to-sky-500 text-white font-semibold text-sm shadow-xl shadow-purple-600/35 hover:scale-105 active:scale-95 transition flex items-center gap-2"
      >
        <Plus className="w-4 h-4" /> Nota rápida
      </button>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-plum/95 backdrop-blur-xl border-t border-purple-200/70 dark:border-purple-500/20 px-1 py-1.5 grid grid-cols-6 gap-0.5">
        {NAV_ITEMS.filter((i) => !['pdf', 'settings', 'simulacros'].includes(i.id)).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-medium ${
                active ? 'text-purple-700 dark:text-lilac bg-purple-500/15' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="truncate max-w-full px-0.5">{item.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </nav>

      {toast && (
        <div className="fixed top-16 right-4 z-50 px-4 py-2.5 rounded-xl bg-plum border border-lilac/40 text-white text-xs font-medium shadow-xl">
          {toast.msg}
        </div>
      )}
    </div>
  );
}
