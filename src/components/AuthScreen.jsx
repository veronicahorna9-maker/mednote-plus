import React, { useState } from 'react';
import {
  auth,
  googleProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile
} from '../firebase';
import { useApp } from '../context/AppContext';
import { Mail, Lock, User, Sparkles, Moon, Sun, CheckCircle2, RefreshCw, LogOut } from 'lucide-react';

export default function AuthScreen() {
  const { authUser, setAuthUser, enterDemoMode, logout, darkMode, setDarkMode, showToast } = useApp();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Pantalla de bloqueo hasta que confirme su correo real
  if (authUser && !authUser.emailVerified) {
    const handleCheckVerified = async () => {
      setBusy(true);
      await authUser.reload();
      if (auth.currentUser?.emailVerified) {
        setAuthUser({ ...auth.currentUser });
        window.location.reload();
      } else {
        showToast('Aún no aparece verificado. Revisa tu bandeja o spam.', 'warn');
      }
      setBusy(false);
    };

    const handleResend = async () => {
      setBusy(true);
      try {
        await sendEmailVerification(authUser);
        showToast('Enlace de verificación reenviado a ' + authUser.email);
      } catch {
        showToast('Espera un minuto antes de reenviar otro enlace.', 'warn');
      }
      setBusy(false);
    };

    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-lavenderBg dark:bg-obsidian">
        <div className="card-surface max-w-md w-full p-7 text-center space-y-5">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-purple-500/20 flex items-center justify-center text-lilac">
            <Mail className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold gradient-title">Confirma tu correo real</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Enviamos un enlace de confirmación a <strong className="text-lilac">{authUser.email}</strong>.
            Ábrelo para activar tu cuenta privada de MedNote+.
          </p>
          <div className="space-y-2.5 pt-2">
            <button
              onClick={handleCheckVerified}
              disabled={busy}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-95"
            >
              <CheckCircle2 className="w-4 h-4" /> Ya verifiqué mi correo, entrar
            </button>
            <button
              onClick={handleResend}
              disabled={busy}
              className="w-full py-2.5 rounded-xl border border-purple-400/30 text-sm font-medium flex items-center justify-center gap-2 hover:bg-purple-500/10"
            >
              <RefreshCw className="w-4 h-4" /> Reenviar enlace
            </button>
            <button
              onClick={logout}
              className="w-full py-2 text-xs text-slate-400 hover:text-rose-400 flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" /> Usar otro correo
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleGoogle = async () => {
    setError('');
    setBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setError('No se pudo iniciar sesión con Google. Verifica que el dominio esté autorizado en Firebase.');
    }
    setBusy(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (name.trim()) await updateProfile(cred.user, { displayName: name.trim() });
        await sendEmailVerification(cred.user);
        showToast('Cuenta creada · Revisa tu correo para verificarla');
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (err) {
      const code = err?.code || '';
      if (code.includes('email-already-in-use')) setError('Ese correo ya está registrado. Inicia sesión.');
      else if (code.includes('weak-password')) setError('La contraseña debe tener al menos 6 caracteres.');
      else if (code.includes('invalid-credential') || code.includes('wrong-password')) setError('Correo o contraseña incorrectos.');
      else setError('Revisa tus datos e intenta nuevamente.');
    }
    setBusy(false);
  };

  const handleReset = async () => {
    if (!email.trim()) {
      setError('Escribe tu correo arriba primero para enviarte el enlace de recuperación.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      showToast('Correo de recuperación enviado a ' + email.trim());
    } catch {
      setError('No se pudo enviar el correo de recuperación.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-lavenderBg dark:bg-obsidian relative overflow-hidden">
      <div className="pointer-events-none absolute -top-32 -left-24 w-96 h-96 rounded-full bg-purple-600/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-24 w-96 h-96 rounded-full bg-sky-500/15 blur-3xl" />

      <button
        onClick={() => setDarkMode(!darkMode)}
        className="fixed top-4 right-4 p-2.5 rounded-xl card-surface hover:border-lilac/60"
        title="Cambiar tema"
      >
        {darkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-purple-600" />}
      </button>

      <div className="card-surface max-w-md w-full p-7 relative z-10 space-y-5">
        <div className="flex items-center justify-center gap-3">
          <img src="/icon.svg" alt="MedNote+" className="w-11 h-11 rounded-2xl shadow-lg shadow-purple-500/30" />
          <div>
            <h1 className="text-2xl font-extrabold gradient-title tracking-tight">MedNote+</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Estudio Médico & Clínica en un solo lugar</p>
          </div>
        </div>

        <button
          onClick={handleGoogle}
          disabled={busy}
          className="w-full py-2.5 px-4 rounded-xl bg-white text-slate-800 border border-slate-200 font-semibold text-sm flex items-center justify-center gap-2.5 hover:bg-slate-50 transition shadow-sm"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          </svg>
          Continuar con Google (verificado)
        </button>

        <div className="flex items-center gap-3 text-xs text-slate-400">
          <div className="flex-1 h-px bg-purple-500/20" />
          o con tu correo electrónico
          <div className="flex-1 h-px bg-purple-500/20" />
        </div>

        <div className="grid grid-cols-2 p-1 rounded-xl bg-purple-100/70 dark:bg-obsidian/80 text-xs font-semibold">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            className={`py-2 rounded-lg transition ${mode === 'login' ? 'bg-white dark:bg-plumLight text-purple-700 dark:text-lilac shadow-sm' : 'text-slate-500'}`}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(''); }}
            className={`py-2 rounded-lg transition ${mode === 'register' ? 'bg-white dark:bg-plumLight text-purple-700 dark:text-lilac shadow-sm' : 'text-slate-500'}`}
          >
            Crear cuenta
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Tu nombre (ej. Dra. Verónica)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="input-field pl-10"
              />
            </div>
          )}
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="email"
              placeholder="tu-correo@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="input-field pl-10"
            />
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="password"
              placeholder="Contraseña (mín. 6 caracteres)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="input-field pl-10"
            />
          </div>

          {error && <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-fuchsia-500 to-sky-500 text-white font-semibold text-sm hover:opacity-95 transition shadow-lg shadow-purple-500/25"
          >
            {busy ? 'Procesando...' : mode === 'register' ? 'Crear cuenta y verificar correo' : 'Entrar a MedNote+'}
          </button>

          {mode === 'login' && (
            <button type="button" onClick={handleReset} className="w-full text-center text-xs text-lilac hover:underline">
              ¿Olvidaste tu contraseña?
            </button>
          )}
        </form>

        <div className="pt-2 border-t border-purple-500/15">
          <button
            type="button"
            onClick={enterDemoMode}
            className="w-full py-2.5 rounded-xl border border-purple-400/35 text-sm font-semibold text-purple-700 dark:text-lilac hover:bg-purple-500/10 transition flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-sky-400" />
            Probar en Modo Demo / Invitado
          </button>
          <p className="text-[11px] text-center text-slate-400 mt-1.5">
            Explora la app con datos de ejemplo sin registrarte.
          </p>
        </div>
      </div>
    </div>
  );
}
