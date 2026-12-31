import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import {
  auth,
  db,
  doc,
  getDoc,
  setDoc,
  onAuthStateChanged,
  signOut
} from '../firebase';
import { createDemoState, createEmptyUserState } from '../data/defaultData';

const AppContext = createContext(null);
const DEMO_STORAGE_KEY = 'mednote_plus_demo_state_v1';
const THEME_KEY = 'mednote_plus_theme_v1';
const GEMINI_KEY_STORAGE = 'mednote_plus_gemini_api_key';

export function AppProvider({ children }) {
  const [authUser, setAuthUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);
  const [state, setState] = useState(() => createEmptyUserState());
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved ? saved === 'dark' : true;
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickNoteOpen, setQuickNoteOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [syncStatus, setSyncStatus] = useState('saved');
  const [geminiApiKey, setGeminiApiKey] = useState(() => localStorage.getItem(GEMINI_KEY_STORAGE) || '');
  const saveTimerRef = useRef(null);
  const skipNextSaveRef = useRef(true);

  const showToast = (msg, tone = 'info') => {
    setToast({ msg, tone, id: Date.now() });
    setTimeout(() => setToast((curr) => (curr && curr.msg === msg ? null : curr)), 3200);
  };

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (user && user.emailVerified) {
        setIsDemo(false);
        try {
          const ref = doc(db, 'users', user.uid);
          const snap = await getDoc(ref);
          skipNextSaveRef.current = true;
          if (snap.exists() && snap.data().payload) {
            const parsed = JSON.parse(snap.data().payload);
            const merged = { ...createEmptyUserState(), ...parsed };
            // Si una cuenta antigua nunca completó el asistente, mostrarlo
            if (parsed.onboardingCompleted === undefined) {
              merged.onboardingCompleted = false;
            }
            setState(merged);
          } else {
            const fresh = createEmptyUserState();
            setState(fresh);
            await setDoc(ref, { payload: JSON.stringify(fresh), updatedAt: new Date().toISOString() });
          }
          setSyncStatus('saved');
        } catch (err) {
          console.error('Error cargando Firestore:', err);
          skipNextSaveRef.current = true;
          setState(createEmptyUserState());
          setSyncStatus('offline');
          showToast('Modo offline activo · Se sincronizará al volver la señal', 'warn');
        }
      }
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }
    if (isDemo) {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
      setSyncStatus('local');
      return;
    }
    if (!authUser || !authUser.emailVerified) return;

    setSyncStatus('saving');
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      try {
        await setDoc(doc(db, 'users', authUser.uid), {
          payload: JSON.stringify(state),
          updatedAt: new Date().toISOString()
        });
        setSyncStatus('saved');
      } catch (err) {
        console.error('Error guardando Firestore:', err);
        setSyncStatus('offline');
      }
    }, 650);
  }, [state, isDemo, authUser]);

  const enterDemoMode = () => {
    skipNextSaveRef.current = true;
    const saved = localStorage.getItem(DEMO_STORAGE_KEY);
    if (saved) {
      try {
        setState({ ...createDemoState(), ...JSON.parse(saved), onboardingCompleted: true });
      } catch {
        setState(createDemoState());
      }
    } else {
      setState(createDemoState());
    }
    setIsDemo(true);
    setOnboardingOpen(false);
    setActiveTab('dashboard');
    showToast('Modo Demo activo · Los cambios se guardan solo en este navegador');
  };

  const resetDemoData = () => {
    const fresh = createDemoState();
    setState(fresh);
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(fresh));
    showToast('Datos de ejemplo restaurados');
  };

  const resetUserAccount = () => {
    const fresh = createEmptyUserState();
    setState(fresh);
    setOnboardingOpen(true);
    setActiveTab('dashboard');
    showToast('Cuenta restablecida en blanco · Configura tu nuevo perfil');
  };

  const completeOnboarding = ({
    stageId,
    defaultPhases,
    planName,
    goalTitle,
    targetDate,
    weeklyGoalHours,
    checklistSteps,
    bankName,
    bankUrl,
    resetToBlank
  }) => {
    setState((prev) => {
      const base = resetToBlank ? createEmptyUserState() : prev;
      const normalizedPhases = (defaultPhases || []).map((name) =>
        typeof name === 'string'
          ? { name, desc: 'Etapa editable de tu plan' }
          : { name: name.name || 'Fase', desc: name.desc || '' }
      );
      const targetPlanId = base.activePlanId || base.plans[0]?.id || 'plan_' + Date.now();
      const updatedPlans = (base.plans || []).map((pl) =>
        pl.id === targetPlanId
          ? {
              ...pl,
              name: planName,
              stage: stageId,
              goalTitle,
              targetDate,
              phases: normalizedPhases.length ? normalizedPhases : pl.phases,
              activePhaseIndex: 0,
              checklistSteps: Array.isArray(checklistSteps) && checklistSteps.length ? checklistSteps : pl.checklistSteps
            }
          : pl
      );
      return {
        ...base,
        onboardingCompleted: true,
        profileStage: stageId,
        weeklyGoalHours: Number(weeklyGoalHours) || 15,
        plans: updatedPlans,
        settings: {
          ...base.settings,
          bankName,
          bankUrl
        }
      };
    });
    setOnboardingOpen(false);
    showToast('¡Perfil y meta guardados! Tu MedNote+ está listo');
  };

  const logout = async () => {
    if (isDemo) {
      setIsDemo(false);
      return;
    }
    await signOut(auth);
    setAuthUser(null);
    setOnboardingOpen(false);
    setActiveTab('dashboard');
  };

  const saveGeminiKey = (key) => {
    const clean = key.trim();
    setGeminiApiKey(clean);
    if (clean) localStorage.setItem(GEMINI_KEY_STORAGE, clean);
    else localStorage.removeItem(GEMINI_KEY_STORAGE);
    showToast(clean ? 'API Key de Gemini guardada localmente' : 'API Key eliminada');
  };

  const updateState = (updater) => {
    setState((prev) => (typeof updater === 'function' ? updater(prev) : updater));
  };

  const activePlan =
    state.plans.find((p) => p.id === state.activePlanId) || state.plans[0];

  return (
    <AppContext.Provider
      value={{
        authUser,
        setAuthUser,
        authLoading,
        isDemo,
        enterDemoMode,
        resetDemoData,
        resetUserAccount,
        onboardingOpen,
        setOnboardingOpen,
        completeOnboarding,
        logout,
        state,
        updateState,
        activePlan,
        darkMode,
        setDarkMode,
        activeTab,
        setActiveTab,
        searchOpen,
        setSearchOpen,
        quickNoteOpen,
        setQuickNoteOpen,
        toast,
        showToast,
        syncStatus,
        geminiApiKey,
        saveGeminiKey
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
