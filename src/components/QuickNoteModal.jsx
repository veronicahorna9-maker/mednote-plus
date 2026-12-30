import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Mic, MicOff, X } from 'lucide-react';

export default function QuickNoteModal() {
  const { quickNoteOpen, setQuickNoteOpen, updateState, showToast } = useApp();
  const [specialty, setSpecialty] = useState('General');
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [listening, setListening] = useState(false);

  if (!quickNoteOpen) return null;

  const startVoice = (setter) => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      showToast('Tu navegador no soporta dictado por voz', 'warn');
      return;
    }
    const rec = new SR();
    rec.lang = 'es-PE';
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onresult = (e) => {
      const text = e.results[0]?.[0]?.transcript || '';
      if (text) setter((prev) => (prev ? prev + ' ' + text : text));
    };
    rec.start();
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!front.trim()) return;
    updateState((prev) => ({
      ...prev,
      quickNotes: [
        {
          id: 'qn_' + Date.now(),
          specialty: specialty.trim() || 'General',
          front: front.trim(),
          back: back.trim(),
          createdAt: new Date().toISOString().slice(0, 10)
        },
        ...prev.quickNotes
      ]
    }));
    setFront('');
    setBack('');
    setQuickNoteOpen(false);
    showToast('Nota rápida guardada');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <form onSubmit={handleSave} className="card-surface max-w-md w-full p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base gradient-title">⚡ Nueva Nota rápida</h3>
          <button type="button" onClick={() => setQuickNoteOpen(false)} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <input
          value={specialty}
          onChange={(e) => setSpecialty(e.target.value)}
          placeholder="Especialidad o curso (ej. Cardiología, Pediatría)"
          className="input-field text-xs"
        />

        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Concepto / Pregunta (Frente)</span>
            <button type="button" onClick={() => startVoice(setFront)} className="text-lilac flex items-center gap-1">
              {listening ? <MicOff className="w-3.5 h-3.5 text-rose-400" /> : <Mic className="w-3.5 h-3.5" />} Dictar
            </button>
          </div>
          <textarea
            rows={2}
            value={front}
            onChange={(e) => setFront(e.target.value)}
            placeholder="Ej. Causa más frecuente de pancreatitis aguda..."
            className="input-field text-xs"
            required
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Dato clave / Respuesta (Reverso · opcional)</span>
            <button type="button" onClick={() => startVoice(setBack)} className="text-lilac flex items-center gap-1">
              <Mic className="w-3.5 h-3.5" /> Dictar
            </button>
          </div>
          <textarea
            rows={3}
            value={back}
            onChange={(e) => setBack(e.target.value)}
            placeholder="Ej. Litiasis biliar (40-50%), seguida de alcohol..."
            className="input-field text-xs"
          />
        </div>

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-fuchsia-500 to-sky-500 text-white font-semibold text-sm"
        >
          Guardar nota rápida
        </button>
      </form>
    </div>
  );
}
