import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  Plus,
  Mic,
  Copy,
  Download,
  Sparkles,
  Lock,
  Trash2,
  CheckSquare,
  Square,
  FilePlus2,
  Camera,
  Printer,
  Activity,
  ClipboardList,
  Droplets,
  FileCheck2,
  FlaskConical,
  Stethoscope,
  Search
} from 'lucide-react';

const PHYSICAL_EXAM_SYSTEMS = [
  { key: 'general', label: 'Aspecto general / Piel y faneras', normal: 'AREG, AREN, AREH, LOTEP, ventilando espontáneamente. Piel tibia, elástica, llenado capilar < 2 seg, sin ictericia ni cianosis.' },
  { key: 'cabezaCuello', label: 'Cabeza, ojos, ORL y cuello', normal: 'Normocéfalo, escleras anictéricas, mucosas orales húmedas. Cuello cilíndrico, móvil, sin ingurgitación yugular ni adenopatías.' },
  { key: 'torax', label: 'Tórax y pulmones', normal: 'Tórax simétrico, amplexación conservada, murmullo vesicular pasa bien en ambos campos pulmonares, sin ruidos agregados.' },
  { key: 'cardio', label: 'Cardiovascular', normal: 'Ruidos cardíacos rítmicos, normofonéticos, no soplos, no galope. Pulsos periféricos presentes y simétricos.' },
  { key: 'abdomen', label: 'Abdomen', normal: 'Blando, depresible, no doloroso a la palpación superficial ni profunda, RHA (+), no visceromegalias, signos peritoneales negativos.' },
  { key: 'genito', label: 'Genitourinario', normal: 'PPL (-), PRU (-), diuresis conservada.' },
  { key: 'neuro', label: 'Neurológico', normal: 'Glasgow 15/15, orientado en tiempo, espacio y persona. Pares craneales conservados, fuerza 5/5 en 4 extremidades, no signos meníngeos ni focalización.' },
  { key: 'osteo', label: 'Extremidades / Osteomuscular', normal: 'Extremidades simétricas, sin edemas, sin signos de TVP, movilidad articular conservada.' }
];

const SPECIALTY_EXTRA_SECTIONS = {
  'Pediatría': 'Antecedentes perinatales (EG, APGAR, peso al nacer), lactancia, vacunas PAI y desarrollo psicomotor',
  'Gineco-Obstetricia': 'Antecedentes Gineco-Obstétricos (G_P____, FUR, FPP, EG, CPN, PAP, MAC, complicaciones previas)',
  'Cirugía General': 'Antecedentes quirúrgicos previos, anestesia, ayuno (horas), riesgo quirúrgico / ASA',
  'Neurología': 'Lateralidad, inicio súbito vs progresivo, última hora visto bien (ventana trombólisis), NIHSS / focalización'
};

function createEmptyPatient(templateName, initialName, bed, age, sex, weight) {
  return {
    id: 'pat_' + Date.now(),
    initials: initialName || 'N. N.',
    bed: bed || 'Cama --',
    age: age || '',
    sex: sex || 'F',
    weight: weight || '',
    height: '',
    specialty: templateName || 'Medicina Interna',
    status: 'Hospitalizado',
    admissionDate: new Date().toISOString().slice(0, 10),
    vitals: { paSys: '', paDia: '', fc: '', fr: '', temp: '', satO2: '', fio2: '21%' },
    hc: {
      motivo: '',
      tiempoEnfermedad: '',
      relato: '',
      funcionesBiologicas: 'Apetito: conservado · Sed: normal · Sueño: conservado · Orina: normal · Deposiciones: normales',
      antecedentes: '',
      ram: 'Niega RAM',
      extraSpecialty: '',
      planTrabajo: '',
      terapeutica: ''
    },
    exam: {},
    problems: [],
    diagnoses: [],
    labs: [],
    soaps: [],
    bh: { vo: 0, ev: 0, otrosIn: 0, diuresis: 0, horas: 24, otrosOut: 0, piManual: '' },
    tasks: [],
    epicrisis: {
      dxIngreso: '',
      dxEgreso: '',
      resumenEvolucion: '',
      procedimientos: '',
      condicionAlta: 'Mejorado',
      indicacionesAlta: '',
      signosAlarma: 'Fiebre > 38°C, disnea, dolor intenso, intolerancia oral o deterioro del estado general: acudir a Emergencia.',
      control: ''
    },
    aiAnalysis: ''
  };
}

export default function MedNoteView() {
  const { state, updateState, geminiApiKey, showToast } = useApp();
  const patients = state.patients || [];
  const hcTemplates = state.hcTemplates || [
    { id: 'tpl_mi', name: 'Medicina Interna', fields: [] },
    { id: 'tpl_ped', name: 'Pediatría', fields: [] },
    { id: 'tpl_go', name: 'Gineco-Obstetricia', fields: [] },
    { id: 'tpl_cir', name: 'Cirugía General', fields: [] },
    { id: 'tpl_neu', name: 'Neurología', fields: [] }
  ];

  const [selectedId, setSelectedId] = useState(patients[0]?.id || null);
  const [subTab, setSubTab] = useState('hc'); // hc | dx | labs | soap | tasks | epicrisis
  const [searchPat, setSearchPat] = useState('');
  const [specFilter, setSpecFilter] = useState('Todas');

  // Privacy PIN lock
  const pinConfigured = state.settings?.medNotePin || '';
  const [unlocked, setUnlocked] = useState(!pinConfigured);
  const [pinAttempt, setPinAttempt] = useState('');

  // New patient modal
  const [showNewPat, setShowNewPat] = useState(false);
  const [newPat, setNewPat] = useState({ initials: '', bed: '', age: '', sex: 'F', weight: '', specialty: 'Medicina Interna' });

  // New custom HC template modal
  const [showNewTpl, setShowNewTpl] = useState(false);
  const [tplName, setTplName] = useState('');
  const [tplFieldsText, setTplFieldsText] = useState('Motivo de consulta\nRelato cronológico\nAntecedentes\nExamen dirigido');

  // Forms inside tabs
  const [probText, setProbText] = useState('');
  const [dxText, setDxText] = useState('');
  const [dxType, setDxType] = useState('Principal / Etiológico');
  const [labTitle, setLabTitle] = useState('Hemograma / Bioquímica');
  const [labText, setLabText] = useState('');
  const [soapForm, setSoapForm] = useState({ s: '', o: '', a: '', p: '' });
  const [taskText, setTaskText] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [labAiLoading, setLabAiLoading] = useState(false);

  const activePat = patients.find((p) => p.id === selectedId) || patients[0] || null;

  const filteredPatients = useMemo(() => {
    return patients.filter((p) => {
      const okSpec = specFilter === 'Todas' || p.specialty === specFilter;
      const q = searchPat.trim().toLowerCase();
      const okQ = !q || (p.initials || '').toLowerCase().includes(q) || (p.bed || '').toLowerCase().includes(q) || (p.specialty || '').toLowerCase().includes(q);
      return okSpec && okQ;
    });
  }, [patients, specFilter, searchPat]);

  const patchPatient = (mutator) => {
    if (!activePat) return;
    updateState((prev) => ({
      ...prev,
      patients: (prev.patients || []).map((p) => (p.id === activePat.id ? mutator(p) : p))
    }));
  };

  // Voice dictation helper
  const startDictation = (onResult) => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      showToast('Dictado por voz disponible en Chrome / Edge', 'warn');
      return;
    }
    const rec = new SR();
    rec.lang = 'es-PE';
    rec.interimResults = false;
    rec.onresult = (e) => {
      const txt = e.results[0][0].transcript;
      onResult(txt);
      showToast('Texto dictado añadido');
    };
    rec.onerror = () => showToast('No se pudo escuchar el micrófono', 'warn');
    rec.start();
    showToast('Escuchando... habla ahora');
  };

  const handleAddPatient = (e) => {
    e.preventDefault();
    if (!newPat.initials.trim()) return;
    const created = createEmptyPatient(
      newPat.specialty,
      newPat.initials.trim(),
      newPat.bed.trim(),
      newPat.age.trim(),
      newPat.sex,
      newPat.weight.trim()
    );
    updateState((prev) => ({ ...prev, patients: [created, ...(prev.patients || [])] }));
    setSelectedId(created.id);
    setShowNewPat(false);
    setNewPat({ initials: '', bed: '', age: '', sex: 'F', weight: '', specialty: 'Medicina Interna' });
    showToast('Paciente agregado a tu pizarra');
  };

  const handleDeletePatient = (id) => {
    updateState((prev) => ({
      ...prev,
      patients: (prev.patients || []).filter((p) => p.id !== id)
    }));
    if (selectedId === id) setSelectedId(null);
    showToast('Paciente eliminado');
  };

  const handleAddTemplate = (e) => {
    e.preventDefault();
    if (!tplName.trim()) return;
    const fields = tplFieldsText.split('\n').map((l) => l.trim()).filter(Boolean);
    const tpl = { id: 'tpl_' + Date.now(), name: tplName.trim(), fields };
    updateState((prev) => ({ ...prev, hcTemplates: [...(prev.hcTemplates || []), tpl] }));
    setTplName('');
    setShowNewTpl(false);
    showToast(`Plantilla "${tpl.name}" creada`);
  };

  // Auto PAM & IMC
  const vitals = activePat?.vitals || {};
  const pam = vitals.paSys && vitals.paDia
    ? Math.round((Number(vitals.paSys) + 2 * Number(vitals.paDia)) / 3)
    : null;
  const imc = activePat?.weight && activePat?.height
    ? (Number(activePat.weight) / Math.pow(Number(activePat.height) / 100, 2)).toFixed(1)
    : null;

  // Auto Balance Hídrico & Diuresis horaria
  const bh = activePat?.bh || { vo: 0, ev: 0, otrosIn: 0, diuresis: 0, horas: 24, otrosOut: 0, piManual: '' };
  const weightNum = Number(activePat?.weight) || 0;
  const horasNum = Math.max(1, Number(bh.horas) || 24);
  const piAuto = weightNum ? Math.round(0.5 * weightNum * horasNum) : 0;
  const piUsed = bh.piManual !== '' && bh.piManual !== undefined ? Number(bh.piManual) || 0 : piAuto;
  const totalIngresos = (Number(bh.vo) || 0) + (Number(bh.ev) || 0) + (Number(bh.otrosIn) || 0);
  const totalEgresos = (Number(bh.diuresis) || 0) + piUsed + (Number(bh.otrosOut) || 0);
  const balanceTotal = totalIngresos - totalEgresos;
  const diuresisHoraria = weightNum && Number(bh.diuresis)
    ? (Number(bh.diuresis) / (weightNum * horasNum)).toFixed(2)
    : null;

  // Build clinical text for AI / Gemini Pro / Word / Print
  const buildFullClinicalSummary = (pat) => {
    if (!pat) return '';
    const v = pat.vitals || {};
    const h = pat.hc || {};
    const ex = pat.exam || {};
    const examLines = PHYSICAL_EXAM_SYSTEMS.map((s) => `- ${s.label}: ${ex[s.key] || 'No registrado'}`).join('\n');
    const probLines = (pat.problems || []).map((p) => `- [${p.resolved ? 'Resuelto' : 'Activo'}] ${p.text}`).join('\n') || 'Ninguno';
    const dxLines = (pat.diagnoses || []).map((d) => `- (${d.type}) ${d.text}`).join('\n') || 'Ninguno';
    const labLines = (pat.labs || []).map((l) => `- [${l.date}] ${l.title}: ${l.text}`).join('\n') || 'Ninguno';
    const soapLines = (pat.soaps || []).map((s) => `[${s.date}] S: ${s.s} | O: ${s.o} | A: ${s.a} | P: ${s.p}`).join('\n') || 'Ninguna';
    return `HISTORIA CLÍNICA - ${pat.specialty}
Paciente: ${pat.initials} | Edad: ${pat.age || '--'} | Sexo: ${pat.sex || '--'} | Peso: ${pat.weight || '--'} kg | Cama: ${pat.bed} | Ingreso: ${pat.admissionDate || '--'}

SIGNOS VITALES:
PA: ${v.paSys || '--'}/${v.paDia || '--'} mmHg (PAM: ${pam ?? '--'}) | FC: ${v.fc || '--'} lpm | FR: ${v.fr || '--'} rpm | T°: ${v.temp || '--'} °C | SatO2: ${v.satO2 || '--'}% (FiO2 ${v.fio2 || '21%'})

ANAMNESIS:
- Motivo de consulta: ${h.motivo || pat.motivo || ''}
- Tiempo de enfermedad: ${h.tiempoEnfermedad || ''}
- Relato cronológico: ${h.relato || pat.relato || ''}
- Funciones biológicas: ${h.funcionesBiologicas || ''}
- Antecedentes: ${h.antecedentes || pat.antecedentes || ''}
- RAM / Alergias: ${h.ram || ''}
${h.extraSpecialty ? `- Datos de especialidad: ${h.extraSpecialty}\n` : ''}
EXAMEN FÍSICO:
${examLines}

LISTA DE PROBLEMAS:
${probLines}

DIAGNÓSTICOS:
${dxLines}

PLAN DE TRABAJO:
${h.planTrabajo || ''}

TERAPÉUTICA / INDICACIONES:
${h.terapeutica || ''}

LABORATORIOS E IMÁGENES:
${labLines}

EVOLUCIONES SOAP:
${soapLines}

BALANCE HÍDRICO (${horasNum}h):
Ingresos: ${totalIngresos} mL | Egresos: ${totalEgresos} mL | Balance: ${balanceTotal >= 0 ? '+' : ''}${balanceTotal} mL | Diuresis: ${diuresisHoraria ? `${diuresisHoraria} mL/kg/h` : '--'}

EPICRISIS / ALTA:
- Dx Ingreso: ${pat.epicrisis?.dxIngreso || ''}
- Dx Egreso: ${pat.epicrisis?.dxEgreso || ''}
- Condición: ${pat.epicrisis?.condicionAlta || ''}
- Resumen: ${pat.epicrisis?.resumenEvolucion || ''}
- Indicaciones al alta: ${pat.epicrisis?.indicacionesAlta || ''}`;
  };

  const copyPromptGeminiPro = () => {
    if (!activePat) return;
    const prompt = `Actúa como médico especialista en ${activePat.specialty}. Analiza este caso clínico anonimizado y entrégame:\n1. Lista de problemas priorizada y diagnósticos diferenciales razonados.\n2. Banderas rojas o criterios de gravedad a vigilar.\n3. Plan diagnóstico (exámenes clave) y manejo terapéutico basado en guías actuales.\n4. Preguntas tipo pase de visita que podría hacer el asistente.\n\n${buildFullClinicalSummary(activePat)}`;
    navigator.clipboard.writeText(prompt);
    showToast('Prompt completo copiado para pegar en Gemini Pro');
  };

  const runGeminiAnalysis = async () => {
    if (!activePat) return;
    if (!geminiApiKey) {
      showToast('Configura tu API Key gratuita de Gemini en Ajustes (o usa "Prompt Gemini Pro")', 'warn');
      return;
    }
    setAiLoading(true);
    try {
      const model = state.settings?.geminiModel || 'gemini-2.5-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiApiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Eres un tutor médico especialista en ${activePat.specialty}. Revisa el caso anonimizado y responde de forma concisa y estructurada en español: (1) Síntesis y diagnósticos diferenciales, (2) Banderas rojas, (3) Plan diagnóstico y terapéutico sugerido, (4) Perlas para pase de visita.\n\n${buildFullClinicalSummary(activePat)}`
            }]
          }]
        })
      });
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error(data?.error?.message || 'Sin respuesta de Gemini');
      patchPatient((p) => ({ ...p, aiAnalysis: text }));
      showToast('Análisis clínico IA generado');
    } catch (err) {
      showToast(`Error IA: ${err.message}`, 'warn');
    } finally {
      setAiLoading(false);
    }
  };

  // Multimodal Lab Photo Reader using user's Gemini API Key
  const handleLabPhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !activePat) return;
    if (!geminiApiKey) {
      showToast('Agrega tu API Key gratuita de Gemini en Ajustes para leer fotos de laboratorios', 'warn');
      e.target.value = '';
      return;
    }
    setLabAiLoading(true);
    try {
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const model = state.settings?.geminiModel || 'gemini-2.5-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiApiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: 'Transcribe los resultados de laboratorio de esta imagen de forma clara y compacta (sin datos personales del paciente). Destaca con ⚠️ los valores alterados y añade una línea final con la interpretación clínica rápida.' },
              { inline_data: { mime_type: file.type || 'image/jpeg', data: base64 } }
            ]
          }]
        })
      });
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error(data?.error?.message || 'No se pudo leer la imagen');
      const item = {
        id: 'lab_' + Date.now(),
        date: new Date().toLocaleDateString('es-PE'),
        title: `Foto IA (${file.name.slice(0, 22)})`,
        text
      };
      patchPatient((p) => ({ ...p, labs: [item, ...(p.labs || [])] }));
      showToast('Laboratorio leído desde foto y guardado');
    } catch (err) {
      showToast(`Error leyendo foto: ${err.message}`, 'warn');
    } finally {
      setLabAiLoading(false);
      e.target.value = '';
    }
  };

  const exportWord = () => {
    if (!activePat) return;
    const html = `<html><head><meta charset="utf-8"><style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt;line-height:1.45;color:#111}h1{color:#4C1D95;font-size:16pt}pre{white-space:pre-wrap;font-family:Calibri,Arial,sans-serif}</style></head><body><h1>MedNote+ · Historia Clínica (${activePat.specialty})</h1><pre>${buildFullClinicalSummary(activePat).replace(/</g, '&lt;')}</pre></body></html>`;
    const blob = new Blob([html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `HC_${(activePat.initials || 'paciente').replace(/\s+/g, '_')}.doc`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Historia clínica exportada en Word (.doc)');
  };

  const printPdf = () => {
    if (!activePat) return;
    const win = window.open('', '_blank', 'width=850,height=900');
    if (!win) {
      showToast('Permite ventanas emergentes para imprimir/guardar PDF', 'warn');
      return;
    }
    win.document.write(`<html><head><title>HC ${activePat.initials}</title><style>body{font-family:Inter,Arial,sans-serif;padding:28px;color:#111;font-size:12px;line-height:1.5}h1{color:#5B21B6;font-size:18px;border-bottom:2px solid #5B21B6;padding-bottom:6px}pre{white-space:pre-wrap;font-family:inherit}</style></head><body><h1>MedNote+ · Historia Clínica (${activePat.specialty})</h1><pre>${buildFullClinicalSummary(activePat).replace(/</g, '&lt;')}</pre></body></html>`);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 250);
  };

  // PIN Lock Gate
  if (pinConfigured && !unlocked) {
    return (
      <div className="max-w-sm mx-auto card-surface p-6 text-center space-y-4 mt-10">
        <Lock className="w-8 h-8 mx-auto text-purple-600 dark:text-lilac" />
        <h2 className="font-bold text-base text-slate-900 dark:text-slate-100">Clínica MedNote protegida</h2>
        <p className="text-xs text-slate-600 dark:text-slate-400">Ingresa tu PIN de 4 dígitos para ver tus historias clínicas.</p>
        <input
          type="password"
          maxLength={4}
          value={pinAttempt}
          onChange={(e) => setPinAttempt(e.target.value.replace(/\D/g, ''))}
          placeholder="••••"
          className="input-field text-center text-lg tracking-widest"
        />
        <button
          onClick={() => {
            if (pinAttempt === pinConfigured) setUnlocked(true);
            else showToast('PIN incorrecto', 'warn');
          }}
          className="w-full py-2.5 rounded-xl bg-purple-600 text-white text-xs font-bold"
        >
          Desbloquear
        </button>
      </div>
    );
  }

  const extraSpecPrompt = activePat ? SPECIALTY_EXTRA_SECTIONS[activePat.specialty] : null;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold gradient-title">Clínica MedNote</h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Historias clínicas completas por especialidad, examen físico guiado, problemas/Dx, lector IA de labs, SOAP/BH y epicrisis.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowNewTpl(true)}
            className="px-3.5 py-2 rounded-xl border border-sky-400/50 bg-sky-100/70 dark:bg-sky-500/15 text-sky-800 dark:text-sky-300 text-xs font-bold flex items-center gap-1.5"
          >
            <FilePlus2 className="w-3.5 h-3.5" /> + Plantilla HC
          </button>
          <button
            onClick={() => setShowNewPat(true)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white text-xs font-bold flex items-center gap-1.5 shadow"
          >
            <Plus className="w-3.5 h-3.5" /> Nuevo paciente
          </button>
        </div>
      </div>

      {/* Main layout: Pizarra (left) + Clinical Workspace (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Pizarra de pacientes */}
        <div className="lg:col-span-4 xl:col-span-3 space-y-3">
          <div className="card-surface p-3 space-y-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={searchPat}
                onChange={(e) => setSearchPat(e.target.value)}
                placeholder="Buscar inicial o cama..."
                className="input-field pl-8 py-1.5 text-xs"
              />
            </div>
            <select
              value={specFilter}
              onChange={(e) => setSpecFilter(e.target.value)}
              className="input-field py-1.5 text-xs"
            >
              <option value="Todas">Todas las especialidades ({patients.length})</option>
              {hcTemplates.map((t) => (
                <option key={t.id} value={t.name}>{t.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2 max-h-[68vh] overflow-y-auto pr-1">
            {filteredPatients.length === 0 ? (
              <div className="card-surface p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                Sin pacientes registrados. Haz clic en <strong>+ Nuevo paciente</strong> para iniciar tu pizarra.
              </div>
            ) : (
              filteredPatients.map((p) => {
                const pendingCount = (p.tasks || []).filter((t) => !t.done).length;
                const active = activePat?.id === p.id;
                return (
                  <div
                    key={p.id}
                    onClick={() => setSelectedId(p.id)}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                      active
                        ? 'bg-purple-100/90 dark:bg-purple-600/20 border-purple-500 shadow-sm'
                        : 'card-surface hover:border-purple-400'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                          <Stethoscope className="w-3.5 h-3.5 text-purple-600 dark:text-lilac" />
                          {p.initials} {p.age ? <span className="text-xs font-normal text-slate-500">({p.age}a · {p.sex || '-'})</span> : null}
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                          {p.bed} · {p.specialty}
                        </div>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeletePatient(p.id); }}
                        className="p-1 text-slate-400 hover:text-rose-500"
                        title="Eliminar paciente"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between mt-2.5 gap-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-200/70 dark:bg-purple-500/25 text-purple-900 dark:text-purple-200">
                        {p.status || 'Hospitalizado'}
                      </span>
                      {pendingCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300">
                          {pendingCount} pendiente{pendingCount > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Ficha clínica completa */}
        <div className="lg:col-span-8 xl:col-span-9">
          {!activePat ? (
            <div className="card-surface p-10 text-center space-y-2">
              <Stethoscope className="w-10 h-10 mx-auto text-purple-500 dark:text-lilac opacity-80" />
              <div className="font-bold text-sm text-slate-800 dark:text-slate-200">Selecciona o crea un paciente</div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Usa iniciales para mantener la confidencialidad clínica.
              </p>
            </div>
          ) : (
            <div className="card-surface p-5 space-y-5">
              {/* Top patient bar + actions */}
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-purple-200/70 dark:border-purple-500/20">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
                    {activePat.initials} · {activePat.bed} · {activePat.specialty}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                    <span>Edad: {activePat.age || '--'}</span>
                    <span>· Sexo: {activePat.sex || '--'}</span>
                    <span>· Peso: {activePat.weight || '--'} kg</span>
                    <span>· Ingreso: {activePat.admissionDate || '--'}</span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button onClick={exportWord} className="px-3 py-1.5 rounded-xl bg-purple-100 dark:bg-purple-500/20 text-purple-800 dark:text-purple-200 text-xs font-bold flex items-center gap-1">
                    <Download className="w-3.5 h-3.5" /> Word
                  </button>
                  <button onClick={printPdf} className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-700/50 text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center gap-1">
                    <Printer className="w-3.5 h-3.5" /> PDF
                  </button>
                  <button onClick={copyPromptGeminiPro} className="px-3 py-1.5 rounded-xl bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300 text-xs font-bold flex items-center gap-1">
                    <Copy className="w-3.5 h-3.5" /> Prompt Gemini Pro
                  </button>
                  <button
                    onClick={runGeminiAnalysis}
                    disabled={aiLoading}
                    className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white text-xs font-bold flex items-center gap-1 disabled:opacity-60"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> {aiLoading ? 'Analizando...' : 'Analizar IA'}
                  </button>
                </div>
              </div>

              {/* 6 Subtabs */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'hc', label: 'Historia Clínica', icon: ClipboardList },
                  { id: 'dx', label: `Problemas y Dx (${(activePat.diagnoses || []).length})`, icon: Activity },
                  { id: 'labs', label: `Labs / Fotos IA (${(activePat.labs || []).length})`, icon: FlaskConical },
                  { id: 'soap', label: 'SOAP y Balance Hídrico', icon: Droplets },
                  { id: 'tasks', label: `Pendientes (${(activePat.tasks || []).filter((t) => !t.done).length})`, icon: CheckSquare },
                  { id: 'epicrisis', label: 'Alta / Epicrisis', icon: FileCheck2 }
                ].map((t) => {
                  const Icon = t.icon;
                  const on = subTab === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setSubTab(t.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                        on
                          ? 'bg-purple-600 text-white shadow'
                          : 'bg-purple-50 dark:bg-obsidian/70 text-slate-700 dark:text-slate-300 border border-purple-200 dark:border-purple-500/20 hover:border-purple-400'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" /> {t.label}
                    </button>
                  );
                })}
              </div>

              {/* TAB 1: HISTORIA CLÍNICA COMPLETA */}
              {subTab === 'hc' && (
                <div className="space-y-5">
                  {/* Filiación rápida */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 p-3.5 rounded-xl bg-purple-50/70 dark:bg-obsidian/60 border border-purple-200/80 dark:border-purple-500/20">
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400">Edad</label>
                      <input value={activePat.age || ''} onChange={(e) => patchPatient((p) => ({ ...p, age: e.target.value }))} placeholder="Ej. 58" className="input-field py-1 text-xs mt-0.5" />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400">Sexo</label>
                      <select value={activePat.sex || 'F'} onChange={(e) => patchPatient((p) => ({ ...p, sex: e.target.value }))} className="input-field py-1 text-xs mt-0.5">
                        <option value="F">Femenino</option>
                        <option value="M">Masculino</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400">Peso (kg)</label>
                      <input value={activePat.weight || ''} onChange={(e) => patchPatient((p) => ({ ...p, weight: e.target.value }))} placeholder="Ej. 68" className="input-field py-1 text-xs mt-0.5" />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400">Talla (cm)</label>
                      <input value={activePat.height || ''} onChange={(e) => patchPatient((p) => ({ ...p, height: e.target.value }))} placeholder="Ej. 165" className="input-field py-1 text-xs mt-0.5" />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400">Estado / IMC</label>
                      <div className="text-xs font-bold text-purple-700 dark:text-lilac mt-2">
                        {imc ? `IMC ${imc}` : activePat.status || 'Hospitalizado'}
                      </div>
                    </div>
                  </div>

                  {/* Signos Vitales */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                        Signos Vitales
                      </h3>
                      {pam !== null && (
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${pam < 65 ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'}`}>
                          PAM: {pam} mmHg
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-7 gap-2">
                      {[
                        ['paSys', 'PAS'],
                        ['paDia', 'PAD'],
                        ['fc', 'FC (lpm)'],
                        ['fr', 'FR (rpm)'],
                        ['temp', 'T° (°C)'],
                        ['satO2', 'SatO2 (%)'],
                        ['fio2', 'FiO2']
                      ].map(([k, lbl]) => (
                        <div key={k}>
                          <label className="text-[10px] font-semibold text-slate-600 dark:text-slate-400">{lbl}</label>
                          <input
                            value={vitals[k] || ''}
                            onChange={(e) =>
                              patchPatient((p) => ({
                                ...p,
                                vitals: { ...(p.vitals || {}), [k]: e.target.value }
                              }))
                            }
                            className="input-field py-1.5 text-xs mt-0.5"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Anamnesis */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-purple-700 dark:text-lilac">
                      Anamnesis y Antecedentes
                    </h3>
                    {[
                      ['motivo', 'Motivo de consulta', 2, 'Ej. Disnea progresiva y edema de miembros inferiores'],
                      ['tiempoEnfermedad', 'Tiempo de enfermedad, forma de inicio y curso', 1, 'Ej. 6 días · Inicio insidioso · Curso progresivo'],
                      ['relato', 'Enfermedad actual (Relato cronológico)', 4, 'Describe la evolución cronológica de los síntomas...'],
                      ['funcionesBiologicas', 'Funciones biológicas (Apetito, Sed, Sueño, Orina, Deposiciones, Peso)', 2, ''],
                      ['antecedentes', 'Antecedentes patológicos, quirúrgicos, familiares y fármacos habituales', 3, 'HTA, DM2, hospitalizaciones previas, medicación habitual...'],
                      ['ram', 'Alergias / RAM', 1, 'Niega RAM']
                    ].map(([field, label, rows, ph]) => (
                      <div key={field}>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs font-bold text-slate-800 dark:text-slate-200">{label}</label>
                          <button
                            type="button"
                            onClick={() =>
                              startDictation((txt) =>
                                patchPatient((p) => ({
                                  ...p,
                                  hc: {
                                    ...(p.hc || {}),
                                    [field]: ((p.hc?.[field] || '') + ' ' + txt).trim()
                                  }
                                }))
                              )
                            }
                            className="text-[11px] font-semibold text-sky-700 dark:text-sky-400 flex items-center gap-1 hover:underline"
                          >
                            <Mic className="w-3 h-3" /> Dictar
                          </button>
                        </div>
                        <textarea
                          rows={rows}
                          value={activePat.hc?.[field] ?? activePat[field] ?? ''}
                          onChange={(e) =>
                            patchPatient((p) => ({
                              ...p,
                              hc: { ...(p.hc || {}), [field]: e.target.value }
                            }))
                          }
                          placeholder={ph}
                          className="input-field text-xs"
                        />
                      </div>
                    ))}

                    {extraSpecPrompt && (
                      <div>
                        <label className="text-xs font-bold text-fuchsia-700 dark:text-fuchsia-400 block mb-1">
                          Sección específica · {activePat.specialty} ({extraSpecPrompt})
                        </label>
                        <textarea
                          rows={2}
                          value={activePat.hc?.extraSpecialty || ''}
                          onChange={(e) =>
                            patchPatient((p) => ({
                              ...p,
                              hc: { ...(p.hc || {}), extraSpecialty: e.target.value }
                            }))
                          }
                          className="input-field text-xs"
                        />
                      </div>
                    )}
                  </div>

                  {/* Guía de Examen Físico por aparatos */}
                  <div className="space-y-3 pt-3 border-t border-purple-200/70 dark:border-purple-500/20">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                        Guía de Examen Físico por Aparatos
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          const allNorm = {};
                          PHYSICAL_EXAM_SYSTEMS.forEach((s) => {
                            allNorm[s.key] = activePat.exam?.[s.key] || s.normal;
                          });
                          patchPatient((p) => ({ ...p, exam: allNorm }));
                          showToast('Campos vacíos completados con examen normal');
                        }}
                        className="px-3 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-[11px] font-bold"
                      >
                        ✓ Llenar vacíos como normal
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {PHYSICAL_EXAM_SYSTEMS.map((sys) => (
                        <div key={sys.key} className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <label className="text-[11px] font-bold text-slate-800 dark:text-slate-200">{sys.label}</label>
                            <button
                              type="button"
                              onClick={() =>
                                patchPatient((p) => ({
                                  ...p,
                                  exam: { ...(p.exam || {}), [sys.key]: sys.normal }
                                }))
                              }
                              className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
                            >
                              Normal
                            </button>
                          </div>
                          <textarea
                            rows={2}
                            value={activePat.exam?.[sys.key] || ''}
                            onChange={(e) =>
                              patchPatient((p) => ({
                                ...p,
                                exam: { ...(p.exam || {}), [sys.key]: e.target.value }
                              }))
                            }
                            placeholder={sys.normal}
                            className="input-field text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: PROBLEMAS, DIAGNÓSTICOS Y PLAN */}
              {subTab === 'dx' && (
                <div className="space-y-5">
                  {/* Lista de Problemas */}
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-purple-700 dark:text-lilac">
                      Lista de Problemas
                    </h3>
                    <div className="flex gap-2">
                      <input
                        value={probText}
                        onChange={(e) => setProbText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && probText.trim()) {
                            e.preventDefault();
                            patchPatient((p) => ({
                              ...p,
                              problems: [...(p.problems || []), { id: 'pr_' + Date.now(), text: probText.trim(), resolved: false }]
                            }));
                            setProbText('');
                          }
                        }}
                        placeholder="Ej. Síndrome edematoso, Hipokalemia leve..."
                        className="input-field flex-1 text-xs"
                      />
                      <button
                        onClick={() => {
                          if (!probText.trim()) return;
                          patchPatient((p) => ({
                            ...p,
                            problems: [...(p.problems || []), { id: 'pr_' + Date.now(), text: probText.trim(), resolved: false }]
                          }));
                          setProbText('');
                        }}
                        className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold"
                      >
                        + Agregar
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {(activePat.problems || []).map((pr, idx) => (
                        <div key={pr.id} className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-purple-50/70 dark:bg-obsidian/70 border border-purple-200 dark:border-purple-500/20 text-xs">
                          <button
                            onClick={() =>
                              patchPatient((p) => ({
                                ...p,
                                problems: (p.problems || []).map((x) => (x.id === pr.id ? { ...x, resolved: !x.resolved } : x))
                              }))
                            }
                            className="flex items-center gap-2 text-left flex-1"
                          >
                            {pr.resolved ? <CheckSquare className="w-4 h-4 text-emerald-500" /> : <Square className="w-4 h-4 text-purple-500" />}
                            <span className={pr.resolved ? 'line-through opacity-60' : 'font-semibold text-slate-900 dark:text-slate-100'}>
                              {idx + 1}. {pr.text}
                            </span>
                          </button>
                          <button
                            onClick={() =>
                              patchPatient((p) => ({ ...p, problems: (p.problems || []).filter((x) => x.id !== pr.id) }))
                            }
                            className="text-slate-400 hover:text-rose-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Diagnósticos */}
                  <div className="space-y-2.5 pt-3 border-t border-purple-200/70 dark:border-purple-500/20">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                      Impresión Diagnóstica y Diferenciales
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      <select value={dxType} onChange={(e) => setDxType(e.target.value)} className="input-field w-44 text-xs">
                        <option>Principal / Etiológico</option>
                        <option>Sindrómico</option>
                        <option>Diferencial</option>
                        <option>Comorbilidad</option>
                      </select>
                      <input
                        value={dxText}
                        onChange={(e) => setDxText(e.target.value)}
                        placeholder="Ej. Insuficiencia Cardíaca descompensada NYHA III..."
                        className="input-field flex-1 min-w-[200px] text-xs"
                      />
                      <button
                        onClick={() => {
                          if (!dxText.trim()) return;
                          patchPatient((p) => ({
                            ...p,
                            diagnoses: [...(p.diagnoses || []), { id: 'dx_' + Date.now(), type: dxType, text: dxText.trim() }]
                          }));
                          setDxText('');
                        }}
                        className="px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold"
                      >
                        + Añadir Dx
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {(activePat.diagnoses || []).map((d) => (
                        <div key={d.id} className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-sky-50/70 dark:bg-obsidian/70 border border-sky-200 dark:border-sky-500/25 text-xs">
                          <div>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-200/80 dark:bg-sky-500/25 text-sky-900 dark:text-sky-200 mr-2">
                              {d.type}
                            </span>
                            <span className="font-semibold text-slate-900 dark:text-slate-100">{d.text}</span>
                          </div>
                          <button
                            onClick={() =>
                              patchPatient((p) => ({ ...p, diagnoses: (p.diagnoses || []).filter((x) => x.id !== d.id) }))
                            }
                            className="text-slate-400 hover:text-rose-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Plan de trabajo & Terapéutica */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-purple-200/70 dark:border-purple-500/20">
                    <div>
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block mb-1">
                        Plan de Trabajo (Exámenes auxiliares / Interconsultas)
                      </label>
                      <textarea
                        rows={4}
                        value={activePat.hc?.planTrabajo || ''}
                        onChange={(e) => patchPatient((p) => ({ ...p, hc: { ...(p.hc || {}), planTrabajo: e.target.value } }))}
                        placeholder="Hemograma, urea/creatinina, electrolitos, EKG, Rx tórax..."
                        className="input-field text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block mb-1">
                        Terapéutica / Indicaciones Médicas
                      </label>
                      <textarea
                        rows={4}
                        value={activePat.hc?.terapeutica || ''}
                        onChange={(e) => patchPatient((p) => ({ ...p, hc: { ...(p.hc || {}), terapeutica: e.target.value } }))}
                        placeholder="1. Dieta hiposódica&#10;2. Control de funciones vitales y BH&#10;3. Furosemida 20 mg EV c/12h..."
                        className="input-field text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: LABORATORIOS + LECTOR DE FOTOS IA */}
              {subTab === 'labs' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-purple-50/80 dark:bg-obsidian/70 border border-purple-200 dark:border-purple-500/25">
                    <div>
                      <div className="text-xs font-bold text-purple-800 dark:text-lilac flex items-center gap-1.5">
                        <Camera className="w-4 h-4" /> Lector de fotos de laboratorios (IA multimodal)
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400">
                        Sube o toma foto a un hemograma, AGA o bioquímica; Gemini transcribe los valores alterados directo aquí.
                      </p>
                    </div>
                    <label className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-sky-600 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5" /> {labAiLoading ? 'Leyendo foto...' : 'Leer foto de Lab'}
                      <input type="file" accept="image/*" capture="environment" onChange={handleLabPhotoUpload} className="hidden" disabled={labAiLoading} />
                    </label>
                  </div>

                  {/* Manual lab entry */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-2">
                      <input value={labTitle} onChange={(e) => setLabTitle(e.target.value)} placeholder="Tipo (ej. AGA, Hemograma, Perfil hepático)" className="input-field sm:w-56 text-xs" />
                      <input value={labText} onChange={(e) => setLabText(e.target.value)} placeholder="Resultados clave (ej. Hb 10.2, Leu 14,500, Cr 1.6, K+ 3.2)..." className="input-field flex-1 min-w-[200px] text-xs" />
                      <button
                        onClick={() => {
                          if (!labText.trim()) return;
                          patchPatient((p) => ({
                            ...p,
                            labs: [{ id: 'lab_' + Date.now(), date: new Date().toLocaleDateString('es-PE'), title: labTitle.trim() || 'Laboratorio', text: labText.trim() }, ...(p.labs || [])]
                          }));
                          setLabText('');
                          showToast('Resultado registrado');
                        }}
                        className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold"
                      >
                        Guardar
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {(activePat.labs || []).map((l) => (
                      <div key={l.id} className="p-3.5 rounded-xl bg-purple-50/50 dark:bg-obsidian/60 border border-purple-200 dark:border-purple-500/20 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-purple-800 dark:text-lilac">{l.title} · {l.date}</span>
                          <button onClick={() => patchPatient((p) => ({ ...p, labs: (p.labs || []).filter((x) => x.id !== l.id) }))} className="text-slate-400 hover:text-rose-500">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <pre className="text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap font-sans">{l.text}</pre>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: EVOLUCIÓN SOAP + BALANCE HÍDRICO */}
              {subTab === 'soap' && (
                <div className="space-y-5">
                  {/* Balance Hídrico */}
                  <div className="p-4 rounded-2xl bg-sky-50/70 dark:bg-obsidian/70 border border-sky-200 dark:border-sky-500/25 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-sky-800 dark:text-sky-400 flex items-center gap-1.5">
                        <Droplets className="w-4 h-4" /> Balance Hídrico y Diuresis Horaria
                      </h3>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-extrabold ${balanceTotal >= 0 ? 'bg-sky-200 text-sky-900 dark:bg-sky-500/25 dark:text-sky-200' : 'bg-amber-200 text-amber-900 dark:bg-amber-500/25 dark:text-amber-200'}`}>
                          Balance: {balanceTotal >= 0 ? '+' : ''}{balanceTotal} mL
                        </span>
                        {diuresisHoraria && (
                          <span className={`px-2.5 py-1 rounded-full text-xs font-extrabold ${Number(diuresisHoraria) < 0.5 ? 'bg-rose-200 text-rose-900 dark:bg-rose-500/30 dark:text-rose-200' : 'bg-emerald-200 text-emerald-900 dark:bg-emerald-500/25 dark:text-emerald-200'}`}>
                            Diuresis: {diuresisHoraria} mL/kg/h {Number(diuresisHoraria) < 0.5 ? '⚠️ Oliguria' : '✓'}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                      {[
                        ['vo', 'Ing. VO (mL)'],
                        ['ev', 'Ing. EV (mL)'],
                        ['otrosIn', 'Otros Ing.'],
                        ['diuresis', 'Diuresis (mL)'],
                        ['horas', 'Horas (ej. 24)'],
                        ['piManual', `PI (auto ${piAuto})`],
                        ['otrosOut', 'Otros Egr.']
                      ].map(([k, lbl]) => (
                        <div key={k}>
                          <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400">{lbl}</label>
                          <input
                            type="number"
                            value={bh[k] ?? ''}
                            onChange={(e) =>
                              patchPatient((p) => ({
                                ...p,
                                bh: { ...(p.bh || bh), [k]: e.target.value }
                              }))
                            }
                            className="input-field py-1.5 text-xs mt-0.5"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Nuevo SOAP */}
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-purple-700 dark:text-lilac">
                      Nueva Evolución SOAP
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {[
                        ['s', 'S · Subjetivo (síntomas, noche del paciente)'],
                        ['o', 'O · Objetivo (FV, examen dirigido, labs del día)'],
                        ['a', 'A · Apreciación (evolución clínica)'],
                        ['p', 'P · Plan (cambios de indicaciones, controles)']
                      ].map(([k, lbl]) => (
                        <div key={k}>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-[11px] font-bold text-slate-800 dark:text-slate-200">{lbl}</label>
                            <button
                              type="button"
                              onClick={() => startDictation((txt) => setSoapForm((f) => ({ ...f, [k]: (f[k] + ' ' + txt).trim() })))}
                              className="text-[10px] font-semibold text-sky-700 dark:text-sky-400 flex items-center gap-0.5"
                            >
                              <Mic className="w-3 h-3" /> Dictar
                            </button>
                          </div>
                          <textarea
                            rows={2}
                            value={soapForm[k]}
                            onChange={(e) => setSoapForm((f) => ({ ...f, [k]: e.target.value }))}
                            className="input-field text-xs"
                          />
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={() => {
                        if (!soapForm.s && !soapForm.o && !soapForm.a && !soapForm.p) return;
                        const entry = {
                          id: 'soap_' + Date.now(),
                          date: new Date().toLocaleString('es-PE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }),
                          ...soapForm
                        };
                        patchPatient((p) => ({ ...p, soaps: [entry, ...(p.soaps || [])] }));
                        setSoapForm({ s: '', o: '', a: '', p: '' });
                        showToast('Evolución SOAP guardada');
                      }}
                      className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold"
                    >
                      Guardar evolución SOAP
                    </button>
                  </div>

                  {/* Historial SOAP */}
                  <div className="space-y-2">
                    {(activePat.soaps || []).map((s) => (
                      <div key={s.id} className="p-3.5 rounded-xl bg-purple-50/50 dark:bg-obsidian/60 border border-purple-200 dark:border-purple-500/20 text-xs space-y-1">
                        <div className="flex justify-between font-bold text-purple-800 dark:text-lilac">
                          <span>Evolución · {s.date}</span>
                          <button onClick={() => patchPatient((p) => ({ ...p, soaps: (p.soaps || []).filter((x) => x.id !== s.id) }))} className="text-slate-400 hover:text-rose-500">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        {s.s && <div><strong>S:</strong> {s.s}</div>}
                        {s.o && <div><strong>O:</strong> {s.o}</div>}
                        {s.a && <div><strong>A:</strong> {s.a}</div>}
                        {s.p && <div><strong>P:</strong> {s.p}</div>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: PENDIENTES DE TURNO */}
              {subTab === 'tasks' && (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      value={taskText}
                      onChange={(e) => setTaskText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && taskText.trim()) {
                          e.preventDefault();
                          patchPatient((p) => ({ ...p, tasks: [...(p.tasks || []), { id: 't_' + Date.now(), text: taskText.trim(), done: false }] }));
                          setTaskText('');
                        }
                      }}
                      placeholder="Ej. Reclamar resultado de hemocultivo, interconsulta Cardiología..."
                      className="input-field flex-1 text-xs"
                    />
                    <button
                      onClick={() => {
                        if (!taskText.trim()) return;
                        patchPatient((p) => ({ ...p, tasks: [...(p.tasks || []), { id: 't_' + Date.now(), text: taskText.trim(), done: false }] }));
                        setTaskText('');
                      }}
                      className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold"
                    >
                      + Pendiente
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {(activePat.tasks || []).map((t) => (
                      <div key={t.id} className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-purple-50/70 dark:bg-obsidian/70 border border-purple-200 dark:border-purple-500/20 text-xs">
                        <button
                          onClick={() =>
                            patchPatient((p) => ({
                              ...p,
                              tasks: (p.tasks || []).map((x) => (x.id === t.id ? { ...x, done: !x.done } : x))
                            }))
                          }
                          className="flex items-center gap-2 text-left flex-1"
                        >
                          {t.done ? <CheckSquare className="w-4 h-4 text-emerald-500" /> : <Square className="w-4 h-4 text-purple-500" />}
                          <span className={t.done ? 'line-through opacity-60' : 'font-semibold text-slate-900 dark:text-slate-100'}>{t.text}</span>
                        </button>
                        <button onClick={() => patchPatient((p) => ({ ...p, tasks: (p.tasks || []).filter((x) => x.id !== t.id) }))} className="text-slate-400 hover:text-rose-500">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 6: ALTA / EPICRISIS */}
              {subTab === 'epicrisis' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block mb-1">Diagnóstico de ingreso</label>
                      <input
                        value={activePat.epicrisis?.dxIngreso || ''}
                        onChange={(e) => patchPatient((p) => ({ ...p, epicrisis: { ...(p.epicrisis || {}), dxIngreso: e.target.value } }))}
                        className="input-field text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block mb-1">Diagnóstico definitivo de egreso</label>
                      <input
                        value={activePat.epicrisis?.dxEgreso || ''}
                        onChange={(e) => patchPatient((p) => ({ ...p, epicrisis: { ...(p.epicrisis || {}), dxEgreso: e.target.value } }))}
                        className="input-field text-xs"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block mb-1">Condición al alta</label>
                      <select
                        value={activePat.epicrisis?.condicionAlta || 'Mejorado'}
                        onChange={(e) => patchPatient((p) => ({ ...p, epicrisis: { ...(p.epicrisis || {}), condicionAlta: e.target.value } }))}
                        className="input-field text-xs"
                      >
                        <option>Mejorado</option>
                        <option>Curado</option>
                        <option>Alta voluntaria</option>
                        <option>Referido</option>
                        <option>Estacionario</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block mb-1">Cita de control por consultorio</label>
                      <input
                        value={activePat.epicrisis?.control || ''}
                        onChange={(e) => patchPatient((p) => ({ ...p, epicrisis: { ...(p.epicrisis || {}), control: e.target.value } }))}
                        placeholder="Ej. Control por Cardiología en 7 días con resultados"
                        className="input-field text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block mb-1">Resumen de hospitalización y procedimientos</label>
                    <textarea
                      rows={3}
                      value={activePat.epicrisis?.resumenEvolucion || ''}
                      onChange={(e) => patchPatient((p) => ({ ...p, epicrisis: { ...(p.epicrisis || {}), resumenEvolucion: e.target.value } }))}
                      className="input-field text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block mb-1">Tratamiento e indicaciones al alta</label>
                    <textarea
                      rows={3}
                      value={activePat.epicrisis?.indicacionesAlta || ''}
                      onChange={(e) => patchPatient((p) => ({ ...p, epicrisis: { ...(p.epicrisis || {}), indicacionesAlta: e.target.value } }))}
                      className="input-field text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-rose-700 dark:text-rose-400 block mb-1">Signos de alarma</label>
                    <textarea
                      rows={2}
                      value={activePat.epicrisis?.signosAlarma || ''}
                      onChange={(e) => patchPatient((p) => ({ ...p, epicrisis: { ...(p.epicrisis || {}), signosAlarma: e.target.value } }))}
                      className="input-field text-xs"
                    />
                  </div>
                </div>
              )}

              {/* Respuesta del análisis IA si existe */}
              {activePat.aiAnalysis && (
                <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-300 dark:border-purple-500/35 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-purple-800 dark:text-lilac flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" /> Análisis Clínico IA (Orientativo)
                    </span>
                    <button
                      onClick={() => patchPatient((p) => ({ ...p, aiAnalysis: '' }))}
                      className="text-[11px] text-slate-500 hover:text-rose-500"
                    >
                      Ocultar
                    </button>
                  </div>
                  <pre className="text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap font-sans leading-relaxed">
                    {activePat.aiAnalysis}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modal: Nuevo paciente */}
      {showNewPat && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleAddPatient} className="card-surface w-full max-w-md p-5 space-y-3">
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">Nuevo paciente (anonimizado)</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <input value={newPat.initials} onChange={(e) => setNewPat({ ...newPat, initials: e.target.value })} placeholder="Iniciales (ej. M. R. P.)" className="input-field text-xs" required />
              <input value={newPat.bed} onChange={(e) => setNewPat({ ...newPat, bed: e.target.value })} placeholder="Cama / Servicio (ej. Cama 304)" className="input-field text-xs" />
              <input value={newPat.age} onChange={(e) => setNewPat({ ...newPat, age: e.target.value })} placeholder="Edad (ej. 45)" className="input-field text-xs" />
              <select value={newPat.sex} onChange={(e) => setNewPat({ ...newPat, sex: e.target.value })} className="input-field text-xs">
                <option value="F">Femenino</option>
                <option value="M">Masculino</option>
              </select>
              <input value={newPat.weight} onChange={(e) => setNewPat({ ...newPat, weight: e.target.value })} placeholder="Peso en kg (para BH)" className="input-field text-xs" />
              <select value={newPat.specialty} onChange={(e) => setNewPat({ ...newPat, specialty: e.target.value })} className="input-field text-xs">
                {hcTemplates.map((t) => <option key={t.id} value={t.name}>{t.name}</option>)}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowNewPat(false)} className="px-3.5 py-2 rounded-xl border border-purple-300 dark:border-purple-500/30 text-xs font-semibold">Cancelar</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold">Crear paciente</button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Nueva plantilla HC */}
      {showNewTpl && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleAddTemplate} className="card-surface w-full max-w-md p-5 space-y-3">
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">Crear plantilla de Historia Clínica</h3>
            <input value={tplName} onChange={(e) => setTplName(e.target.value)} placeholder="Nombre de rotación (ej. Neonatología, UCI, Emergencia)" className="input-field text-xs" required />
            <textarea rows={4} value={tplFieldsText} onChange={(e) => setTplFieldsText(e.target.value)} className="input-field text-xs" placeholder="Un campo por línea..." />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowNewTpl(false)} className="px-3.5 py-2 rounded-xl border border-purple-300 dark:border-purple-500/30 text-xs font-semibold">Cancelar</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold">Guardar plantilla</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
