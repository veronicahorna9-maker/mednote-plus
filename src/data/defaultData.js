export const SCHEDULE_COLORS = [
  { id: 'coral', label: 'Coral', pill: 'bg-rose-100 text-rose-700 border-rose-300 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/35', dot: 'bg-rose-400' },
  { id: 'mint', label: 'Menta', pill: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/35', dot: 'bg-emerald-400' },
  { id: 'cyan', label: 'Cian', pill: 'bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-500/35', dot: 'bg-sky-400' },
  { id: 'amber', label: 'Ámbar', pill: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/35', dot: 'bg-amber-400' },
  { id: 'lilac', label: 'Lila', pill: 'bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-500/25 dark:text-purple-300 dark:border-purple-400/40', dot: 'bg-purple-400' },
  { id: 'pink', label: 'Fucsia', pill: 'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-300 dark:bg-fuchsia-500/20 dark:text-fuchsia-300 dark:border-fuchsia-500/35', dot: 'bg-fuchsia-400' }
];

export const STAGE_PRESETS = [
  {
    id: 'preinternado',
    label: 'Preinternado / EsSalud',
    defaultPhases: ['Fase 1 · Bases', 'Fase 2 · Profundización', 'Fase 3 · Fijas', 'Fase 4 · Simulacros']
  },
  {
    id: 'pregrado',
    label: 'Cursos de Universidad (Pregrado)',
    defaultPhases: ['Unidad 1', 'Examen Parcial', 'Unidad 2', 'Examen Final']
  },
  {
    id: 'enam',
    label: 'ENAM (Internado)',
    defaultPhases: ['Vuelta 1 · Repaso', 'Vuelta 2 · Casos', 'Vuelta 3 · Simulacros']
  },
  {
    id: 'serums',
    label: 'SERUMS',
    defaultPhases: ['Guías MINSA', 'Primer Nivel', 'Simulacros']
  },
  {
    id: 'enarm',
    label: 'Residentado Médico (ENARM)',
    defaultPhases: ['Vuelta 1', 'Vuelta 2', 'Vuelta 3', 'Recta Final']
  },
  {
    id: 'custom',
    label: 'Plan Libre / Personalizado',
    defaultPhases: ['Etapa 1', 'Etapa 2']
  }
];

export const DEFAULT_HC_TEMPLATES = [
  {
    id: 'tpl_med_interna',
    name: 'Medicina Interna',
    emoji: '🩺',
    color: 'cyan',
    sections: [
      { id: 'motivo', label: 'Motivo de consulta / Tiempo de enfermedad', placeholder: 'Ej. Disnea progresiva de 5 días...' },
      { id: 'relato', label: 'Enfermedad actual (Relato cronológico)', placeholder: 'Inicio, curso, síntomas asociados, medicación previa...' },
      { id: 'antecedentes', label: 'Antecedentes patológicos y fármacos', placeholder: 'HTA, DM2, alergias, cirugías, RAM...' },
      { id: 'examen', label: 'Examen físico general y por aparatos', placeholder: 'PA, FC, FR, SatO2, T°, cardiopulmonar, abdomen...' },
      { id: 'problemas', label: 'Lista de problemas / Diagnósticos presuntivos', placeholder: '1. Insuficiencia cardíaca descompensada...' },
      { id: 'plan', label: 'Plan diagnóstico y terapéutico', placeholder: 'Exámenes auxiliares, hidratación, fármacos, interconsultas...' }
    ]
  },
  {
    id: 'tpl_pediatria',
    name: 'Pediatría',
    emoji: '🧸',
    color: 'coral',
    sections: [
      { id: 'filiacion', label: 'Edad, peso (kg), talla (cm) y percentil', placeholder: 'Ej. 3 años 4 meses · Peso: 14.5 kg...' },
      { id: 'motivo', label: 'Motivo de consulta y relato', placeholder: 'Fiebre de 3 días + tos exigente...' },
      { id: 'perinatales', label: 'Antecedentes perinatales, vacunas y alimentación', placeholder: 'Parto eutócico, PN 3200g, vacunas completas para la edad...' },
      { id: 'examen', label: 'Examen físico pediátrico y signos de alarma', placeholder: 'Estado general, hidratación, tirajes, auscultación...' },
      { id: 'diagnostico', label: 'Impresión diagnóstica', placeholder: '1. Neumonía adquirida en la comunidad...' },
      { id: 'plan', label: 'Plan terapéutico (dosis por kg/día)', placeholder: 'Amoxicilina 90 mg/kg/día VO c/8h...' }
    ]
  },
  {
    id: 'tpl_gineco',
    name: 'Gineco-Obstetricia',
    emoji: '🤰',
    color: 'pink',
    sections: [
      { id: 'formula', label: 'Fórmula obstétrica (G P A V) · FUR · EG · FPP', placeholder: 'Ej. G2P1001 · FUR: ... · EG: 34 sem 2 d...' },
      { id: 'motivo', label: 'Motivo de consulta y síntomas de alarma', placeholder: 'Cefalea, escotomas, pérdida de líquido, dinámica uterina...' },
      { id: 'cpn', label: 'Control prenatal y antecedentes gineco-obstétricos', placeholder: 'N° CPN, grupo/Rh, serologías, cesáreas previas...' },
      { id: 'examen', label: 'Examen obstétrico (AU, LCF, MF, TV / Bishop)', placeholder: 'AU 31 cm, LCF 144 lpm, presentación cefálica...' },
      { id: 'diagnostico', label: 'Diagnóstico obstétrico / ginecológico', placeholder: 'Gestante de 34 ss + Preeclampsia sin signos de severidad...' },
      { id: 'plan', label: 'Plan y monitoreo materno-fetal', placeholder: 'Perfil biofísico, laboratorio preeclampsia, maduración pulmonar...' }
    ]
  },
  {
    id: 'tpl_cirugia',
    name: 'Cirugía General',
    emoji: '🔪',
    color: 'amber',
    sections: [
      { id: 'motivo', label: 'Motivo de consulta y evolución del dolor', placeholder: 'Dolor abdominal migratorio a FID de 18 horas...' },
      { id: 'antecedentes', label: 'Antecedentes quirúrgicos, alergias y ayuno', placeholder: 'Última ingesta, cirugías previas, anticoagulantes...' },
      { id: 'examen', label: 'Examen abdominal y signos quirúrgicos', placeholder: 'RHA, Blumberg, McBurney, Murphy, resistencia muscular...' },
      { id: 'imagenes', label: 'Laboratorio e imágenes (Eco / TAC / Rx)', placeholder: 'Leucocitos, PCR, ecografía abdominal...' },
      { id: 'diagnostico', label: 'Diagnóstico pre/postoperatorio y riesgo', placeholder: 'Apendicitis aguda · ASA I...' },
      { id: 'plan', label: 'Indicaciones pre/postoperatorias y profilaxis', placeholder: 'NPO, NaCl 0.9%, cefazolina, analgesia, consentimiento...' }
    ]
  },
  {
    id: 'tpl_neuro',
    name: 'Neurología',
    emoji: '🧠',
    color: 'lilac',
    sections: [
      { id: 'motivo', label: 'Motivo de consulta y hora de inicio exacto', placeholder: 'Hemiparesia derecha de inicio súbito a las 08:15 am...' },
      { id: 'conciencia', label: 'Estado mental y Glasgow (O/V/M)', placeholder: 'Despierto, orientado, Glasgow 15/15, lenguaje...' },
      { id: 'pares', label: 'Pares craneales (I - XII)', placeholder: 'Pupilas isocóricas reactivas, MOE conservados, simetría facial...' },
      { id: 'motor', label: 'Motor (Daniels 0-5), reflejos, sensibilidad y cerebelo', placeholder: 'Fuerza MSD 3/5, Babinski derecho, signos meníngeos...' },
      { id: 'diagnostico', label: 'Diagnóstico sindrómico, topográfico y etiológico', placeholder: 'Síndrome piramidal · ACM izquierda · ACV isquémico...' },
      { id: 'plan', label: 'Neuroimagen y manejo agudo', placeholder: 'TAC cerebral sin contraste STAT, glucotest, NIHSS...' }
    ]
  },
  {
    id: 'tpl_neo',
    name: 'Neonatología',
    emoji: '👶',
    color: 'mint',
    sections: [
      { id: 'nacimiento', label: 'Datos de nacimiento (EG Capurro, PN, Apgar 1/5)', placeholder: 'RNAT 38 ss · PN 3150 g · Apgar 8/9...' },
      { id: 'maternos', label: 'Antecedentes maternos y factores de riesgo', placeholder: 'RPM >18h, ITU 3er trimestre, grupo sanguíneo materno...' },
      { id: 'examen', label: 'Examen neonatal (Silverman, ictericia, reflejos)', placeholder: 'FR 52, Silverman 0, Moro y succión presentes...' },
      { id: 'diagnostico', label: 'Diagnóstico neonatal', placeholder: 'RNAT AEG · Ictericia neonatal fisiológica...' },
      { id: 'plan', label: 'Plan (lactancia, fototerapia, vigilancia)', placeholder: 'LME a libre demanda, bilirrubinas totales y fraccionadas...' }
    ]
  }
];

export const DEFAULT_POCKET_TABLES = [
  {
    id: 'pt_mi_labs',
    specialty: 'Medicina Interna',
    title: 'Valores Normales de Laboratorio & AGA',
    badge: 'Laboratorio',
    rows: [
      ['Hemoglobina (H / M)', '13.5–17.5 / 12.0–15.5 g/dL'],
      ['Leucocitos / Plaquetas', '4,500–11,000 / 150,000–450,000 /µL'],
      ['Sodio (Na+) / Potasio (K+)', '135–145 mEq/L  |  3.5–5.0 mEq/L'],
      ['Calcio total / Magnesio', '8.5–10.5 mg/dL  |  1.7–2.2 mg/dL'],
      ['Creatinina / Urea', '0.6–1.2 mg/dL  |  15–45 mg/dL'],
      ['AGA normal (pH / pCO2 / HCO3)', 'pH 7.35–7.45 · pCO2 35–45 · HCO3 22–26'],
      ['Lactato arterial', '< 2.0 mmol/L']
    ]
  },
  {
    id: 'pt_mi_atb',
    specialty: 'Medicina Interna',
    title: 'Antibióticos Empíricos Frecuentes (Adulto)',
    badge: 'Terapéutica',
    rows: [
      ['NAC ambulatoria sin comorbilidad', 'Amoxicilina 1g VO c/8h o Azitromicina 500mg/d'],
      ['NAC hospitalizada (sala general)', 'Ceftriaxona 2g EV c/24h + Azitromicina 500mg'],
      ['ITU baja no complicada', 'Nitrofurantoína 100mg VO c/12h x 5d o Fosfomicina 3g DU'],
      ['Pielonefritis hospitalizada', 'Ceftriaxona 2g EV c/24h (ajustar con urocultivo)'],
      ['Celulitis no purulenta', 'Cefazolina 1–2g EV c/8h o Cefalexina 500mg VO c/6h'],
      ['Sepsis foco abdominal', 'Piperacilina/Tazobactam 4.5g EV c/6h o Ceftriaxona + Metronidazol']
    ]
  },
  {
    id: 'pt_ped_dosis',
    specialty: 'Pediatría / Neo',
    title: 'Dosis Pediátricas Esenciales (por kg)',
    badge: 'Dosis / kg',
    rows: [
      ['Paracetamol (fiebre/dolor)', '10–15 mg/kg/dosis VO c/6h (máx 60 mg/kg/día)'],
      ['Ibuprofeno (> 6 meses)', '5–10 mg/kg/dosis VO c/6–8h (máx 40 mg/kg/día)'],
      ['Amoxicilina (OMA / NAC)', '80–90 mg/kg/día VO dividido c/8–12h'],
      ['Ceftriaxona (infección severa)', '50–75 mg/kg/día EV (meningitis: 100 mg/kg/día)'],
      ['Dexametasona (Crup)', '0.15–0.6 mg/kg dosis única VO/IM/EV'],
      ['Salbutamol inhalador (crisis)', '2–4 puffs c/20 min x 3 veces (con aerocámara)'],
      ['Holliday-Segar (mantenimiento)', '100 mL/kg (0-10kg) + 50 mL/kg (10-20kg) + 20 mL/kg (>20kg)']
    ]
  },
  {
    id: 'pt_ped_sv',
    specialty: 'Pediatría / Neo',
    title: 'Signos Vitales Pediátricos & Vacunas MINSA',
    badge: 'Referencia',
    rows: [
      ['RN (FC / FR)', 'FC 120–160 lpm · FR 40–60 rpm'],
      ['Lactante (1–12 m)', 'FC 100–150 lpm · FR 30–50 rpm'],
      ['Preescolar (1–5 a)', 'FC 80–120 lpm · FR 22–34 rpm'],
      ['Escolar (6–12 a)', 'FC 70–110 lpm · FR 18–25 rpm'],
      ['RN vacunas', 'BCG + HVB (primeras 24h)'],
      ['2 y 4 meses', 'Pentavalente + IPV + Rotavirus + Neumococo'],
      ['12 meses', 'SPR (1ra) + Neumococo (3ra) + Varicela + Influenza']
    ]
  },
  {
    id: 'pt_gine_obs',
    specialty: 'Gineco-Obstetricia',
    title: 'Protocolos Obstétricos de Guardia',
    badge: 'Obstetricia',
    rows: [
      ['Regla de Naegele (FPP)', 'FUR + 7 días − 3 meses + 1 año'],
      ['Preeclampsia (criterio PA)', 'PA ≥ 140/90 tras 20 ss (severa: ≥ 160/110)'],
      ['Sulfato de Mg (Zuspan)', 'Carga: 4g EV en 20 min · Mant: 1–2g/h EV'],
      ['Antídoto intoxicación MgSO4', 'Gluconato de calcio 10%: 1g (10 mL) EV lento'],
      ['Maduración pulmonar (24–34 ss)', 'Betametasona 12mg IM c/24h x 2 o Dexametasona 6mg IM c/12h x 4'],
      ['Hemorragia postparto (1ra línea)', 'Oxitocina 10–40 UI EV + masaje uterino + Ác. tranexámico 1g EV']
    ]
  },
  {
    id: 'pt_cir_trauma',
    specialty: 'Cirugía / Trauma',
    title: 'Shock Hipovolémico, Quemados y Fracturas',
    badge: 'Quirúrgico',
    rows: [
      ['Shock Clase I (<15%)', 'FC <100 · PA normal · Cristaloides'],
      ['Shock Clase II (15–30%)', 'FC 100–120 · Presión pulso ↓ · Cristaloides'],
      ['Shock Clase III (30–40%)', 'FC 120–140 · PA ↓ · Cristaloides + Sangre'],
      ['Shock Clase IV (>40%)', 'FC >140 · PA ↓↓ · Protocolo transfusión masiva'],
      ['Fórmula de Parkland (quemados)', '4 mL × kg × %SCQ (50% primeras 8h, 50% sig. 16h)'],
      ['Gustilo-Anderson I / II / III', 'I: <1cm limpia · II: 1–10cm · III: >10cm / alta energía / vascular']
    ]
  },
  {
    id: 'pt_neuro',
    specialty: 'Neurología',
    title: 'Fuerza Muscular (Daniels) & ACV Agudo',
    badge: 'Neurología',
    rows: [
      ['Daniels 0 / 1', '0: Sin contracción · 1: Contracción visible sin movimiento'],
      ['Daniels 2 / 3', '2: Mueve sin gravedad · 3: Vence gravedad sin resistencia'],
      ['Daniels 4 / 5', '4: Vence resistencia parcial · 5: Fuerza normal'],
      ['Ventana trombólisis IV (Alteplase)', '≤ 4.5 horas desde último momento visto bien (sin hemorragia en TAC)'],
      ['Meta PA pre-trombólisis', '< 185/110 mmHg (mantener < 180/105 post-trombólisis)'],
      ['Tríada de Cushing (HTE)', 'Hipertensión + Bradicardia + Respiración irregular']
    ]
  }
];

export const POCKET_SCORES = [
  {
    id: 'score_curb65',
    specialty: 'Medicina Interna',
    name: 'CURB-65 (Neumonía NAC)',
    items: [
      { label: 'Confusión de nueva aparición', pts: 1 },
      { label: 'Urea > 42 mg/dL (BUN > 19)', pts: 1 },
      { label: 'Frecuencia respiratoria ≥ 30 rpm', pts: 1 },
      { label: 'PA sistólica < 90 o diastólica ≤ 60 mmHg', pts: 1 },
      { label: 'Edad ≥ 65 años', pts: 1 }
    ],
    interpret: (s) =>
      s <= 1 ? '0–1 pts: Bajo riesgo · Manejo ambulatorio.' :
      s === 2 ? '2 pts: Riesgo moderado · Considerar hospitalización.' :
      '3–5 pts: Alto riesgo · Hospitalizar / valorar UCI.'
  },
  {
    id: 'score_qsofa',
    specialty: 'Medicina Interna',
    name: 'qSOFA (Tamizaje de Sepsis)',
    items: [
      { label: 'Alteración del estado mental (Glasgow < 15)', pts: 1 },
      { label: 'Frecuencia respiratoria ≥ 22 rpm', pts: 1 },
      { label: 'PA sistólica ≤ 100 mmHg', pts: 1 }
    ],
    interpret: (s) =>
      s >= 2 ? '≥ 2 pts: Alto riesgo de mal pronóstico por sepsis · Evaluar SOFA y protocolo sepsis.' :
      '0–1 pts: Riesgo bajo por qSOFA (no descarta sepsis si hay alta sospecha clínica).'
  },
  {
    id: 'score_bisap',
    specialty: 'Medicina Interna',
    name: 'BISAP (Pancreatitis Aguda)',
    items: [
      { label: 'BUN > 25 mg/dL (Urea > 53)', pts: 1 },
      { label: 'Alteración del estado mental (Glasgow < 15)', pts: 1 },
      { label: 'SIRS ≥ 2 criterios', pts: 1 },
      { label: 'Edad > 60 años', pts: 1 },
      { label: 'Derrame pleural en imagen', pts: 1 }
    ],
    interpret: (s) =>
      s >= 3 ? '≥ 3 pts: Alto riesgo de pancreatitis grave y mortalidad aumentada.' :
      '0–2 pts: Menor riesgo de mortalidad inicial (< 2%).'
  },
  {
    id: 'score_alvarado',
    specialty: 'Cirugía / Trauma',
    name: 'Escala de Alvarado (Apendicitis)',
    items: [
      { label: 'Dolor migratorio a FID', pts: 1 },
      { label: 'Anorexia', pts: 1 },
      { label: 'Náuseas o vómitos', pts: 1 },
      { label: 'Dolor a la palpación en FID', pts: 2 },
      { label: 'Signo de rebote (Blumberg +)', pts: 1 },
      { label: 'Fiebre > 37.3 °C', pts: 1 },
      { label: 'Leucocitosis > 10,000 /µL', pts: 2 },
      { label: 'Desviación a la izquierda (> 75% neutrófilos)', pts: 1 }
    ],
    interpret: (s) =>
      s <= 4 ? '0–4 pts: Apendicitis poco probable.' :
      s <= 6 ? '5–6 pts: Compatible / Probable · Solicitar imagen (Eco/TAC) y observar.' :
      '7–10 pts: Alta probabilidad · Evaluación quirúrgica inmediata.'
  },
  {
    id: 'score_wells',
    specialty: 'Medicina Interna',
    name: 'Wells TVP (Trombosis Venosa Profunda)',
    items: [
      { label: 'Cáncer activo', pts: 1 },
      { label: 'Parálisis, paresia o inmovilización reciente de MMII', pts: 1 },
      { label: 'Encamamiento > 3 días o cirugía mayor < 12 sem', pts: 1 },
      { label: 'Dolor localizado a lo largo del sistema venoso profundo', pts: 1 },
      { label: 'Edema de toda la pierna', pts: 1 },
      { label: 'Pantorrilla > 3 cm respecto a la contralateral', pts: 1 },
      { label: 'Edema con fóvea en pierna sintomática', pts: 1 },
      { label: 'Venas superficiales colaterales', pts: 1 },
      { label: 'TVP previa documentada', pts: 1 },
      { label: 'Diagnóstico alternativo tan probable como TVP (-2)', pts: -2 }
    ],
    interpret: (s) =>
      s <= 0 ? '≤ 0 pts: Probabilidad baja · Dímero-D.' :
      s <= 2 ? '1–2 pts: Probabilidad moderada · Dímero-D / Eco Doppler.' :
      '≥ 3 pts: Probabilidad alta · Eco Doppler venoso inmediato.'
  },
  {
    id: 'score_glasgow',
    specialty: 'Neurología',
    name: 'Escala de Coma de Glasgow (GCS)',
    mode: 'radio',
    groups: [
      {
        title: 'Respuesta Ocular (O)',
        options: [
          { label: 'Espontánea (4)', pts: 4 },
          { label: 'A la orden verbal (3)', pts: 3 },
          { label: 'Al estímulo doloroso (2)', pts: 2 },
          { label: 'Ninguna (1)', pts: 1 }
        ]
      },
      {
        title: 'Respuesta Verbal (V)',
        options: [
          { label: 'Orientado (5)', pts: 5 },
          { label: 'Confuso (4)', pts: 4 },
          { label: 'Palabras inapropiadas (3)', pts: 3 },
          { label: 'Sonidos incomprensibles (2)', pts: 2 },
          { label: 'Ninguna (1)', pts: 1 }
        ]
      },
      {
        title: 'Respuesta Motora (M)',
        options: [
          { label: 'Obedece órdenes (6)', pts: 6 },
          { label: 'Localiza el dolor (5)', pts: 5 },
          { label: 'Retira al dolor (4)', pts: 4 },
          { label: 'Flexión anormal / decorticación (3)', pts: 3 },
          { label: 'Extensión anormal / descerebración (2)', pts: 2 },
          { label: 'Ninguna (1)', pts: 1 }
        ]
      }
    ],
    interpret: (s) =>
      s >= 13 ? `${s}/15 pts: TEC / compromiso leve.` :
      s >= 9 ? `${s}/15 pts: Compromiso moderado · Vigilancia estricta.` :
      `${s}/15 pts: Coma / grave (≤ 8) · Valorar protección de vía aérea (IOT).`
  },
  {
    id: 'score_apgar',
    specialty: 'Pediatría / Neo',
    name: 'Test de Apgar (Recién Nacido)',
    mode: 'radio',
    groups: [
      { title: 'Apariencia (Color)', options: [{ label: 'Rosado completo (2)', pts: 2 }, { label: 'Acrocianosis (1)', pts: 1 }, { label: 'Cianosis central / pálido (0)', pts: 0 }] },
      { title: 'Pulso (FC)', options: [{ label: '> 100 lpm (2)', pts: 2 }, { label: '< 100 lpm (1)', pts: 1 }, { label: 'Ausente (0)', pts: 0 }] },
      { title: 'Gesto (Irritabilidad)', options: [{ label: 'Llanto vigoroso / tos (2)', pts: 2 }, { label: 'Mueca (1)', pts: 1 }, { label: 'Sin respuesta (0)', pts: 0 }] },
      { title: 'Actividad (Tono)', options: [{ label: 'Movimiento activo (2)', pts: 2 }, { label: 'Cierta flexión (1)', pts: 1 }, { label: 'Flácido (0)', pts: 0 }] },
      { title: 'Respiración', options: [{ label: 'Llanto fuerte / regular (2)', pts: 2 }, { label: 'Lenta / irregular (1)', pts: 1 }, { label: 'Ausente (0)', pts: 0 }] }
    ],
    interpret: (s) =>
      s >= 7 ? `${s}/10 pts: Recién nacido vigoroso (normal).` :
      s >= 4 ? `${s}/10 pts: Depresión moderada · Estimulación / O2 según clínica.` :
      `${s}/10 pts: Depresión severa · Reanimación neonatal inmediata.`
  },
  {
    id: 'score_bishop',
    specialty: 'Gineco-Obstetricia',
    name: 'Índice de Bishop (Madurez Cervical)',
    mode: 'radio',
    groups: [
      { title: 'Dilatación (cm)', options: [{ label: '≥ 5 cm (3)', pts: 3 }, { label: '3–4 cm (2)', pts: 2 }, { label: '1–2 cm (1)', pts: 1 }, { label: 'Cerrado (0)', pts: 0 }] },
      { title: 'Borramiento (%)', options: [{ label: '≥ 80% (3)', pts: 3 }, { label: '60–70% (2)', pts: 2 }, { label: '40–50% (1)', pts: 1 }, { label: '0–30% (0)', pts: 0 }] },
      { title: 'Estación (De Lee)', options: [{ label: '+1 / +2 (3)', pts: 3 }, { label: '-1 / 0 (2)', pts: 2 }, { label: '-2 (1)', pts: 1 }, { label: '-3 (0)', pts: 0 }] },
      { title: 'Consistencia', options: [{ label: 'Blando (2)', pts: 2 }, { label: 'Intermedio (1)', pts: 1 }, { label: 'Firme (0)', pts: 0 }] },
      { title: 'Posición', options: [{ label: 'Anterior (2)', pts: 2 }, { label: 'Central (1)', pts: 1 }, { label: 'Posterior (0)', pts: 0 }] }
    ],
    interpret: (s) =>
      s >= 8 ? `${s} pts: Cuello favorable · Alta probabilidad de inducción exitosa con oxitocina.` :
      s >= 6 ? `${s} pts: Intermedio · Valorar maduración o inducción.` :
      `${s} pts: Cuello desfavorable (≤ 5) · Requiere maduración cervical previa.`
  }
];

export const DAYS_OF_WEEK = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export const DEFAULT_CHECKLIST_STEPS = [
  'Video + Diapos',
  'Resumen verificado',
  'Banqueo',
  'Cierre de errores'
];

export function createDemoState() {
  const today = new Date().toISOString().slice(0, 10);
  const nextMonth = new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10);
  return {
    settings: {
      bankName: 'BanqueApp',
      bankUrl: 'https://banqueapp.qxmedic-aulavirtual.com',
      medNotePin: ''
    },
    weeklyGoalHours: 15,
    heavyWeekMode: false,
    heavyWeekFactor: 0.6,
    pomodoroLogs: [
      { id: 'pl1', date: today, specialty: 'Cardiología', activity: 'Insuficiencia Cardíaca (Video x2)', minutes: 40 },
      { id: 'pl2', date: today, specialty: 'Pediatría', activity: 'Neumonía y Bronquiolitis', minutes: 50 }
    ],
    scheduleCategories: [
      { id: 'cat_hosp', name: 'Hospital / Clases', emoji: '🏥', color: 'coral', countsAsStudy: false },
      { id: 'cat_teoria', name: 'Estudio Teoría', emoji: '📚', color: 'cyan', countsAsStudy: true },
      { id: 'cat_banqueo', name: 'Banqueo / Errores', emoji: '🎯', color: 'mint', countsAsStudy: true },
      { id: 'cat_repaso', name: 'Repaso', emoji: '🧠', color: 'lilac', countsAsStudy: true },
      { id: 'cat_idioma', name: 'Idiomas', emoji: '🗣️', color: 'amber', countsAsStudy: false },
      { id: 'cat_deporte', name: 'Deporte / Libre', emoji: '🏃', color: 'pink', countsAsStudy: false }
    ],
    scheduleBlocks: [
      { id: 'b1', day: 'Lunes', time: '08:00 - 13:00', hours: 5, title: 'Rotación Hospital / Clases', categoryId: 'cat_hosp', done: true },
      { id: 'b2', day: 'Lunes', time: '16:00 - 18:00', hours: 2, title: 'Cardiología: Video + Resumen', categoryId: 'cat_teoria', done: false },
      { id: 'b3', day: 'Martes', time: '08:00 - 13:00', hours: 5, title: 'Rotación Hospital / Clases', categoryId: 'cat_hosp', done: false },
      { id: 'b4', day: 'Martes', time: '18:00 - 20:00', hours: 2, title: 'Banqueo + Cierre de errores', categoryId: 'cat_banqueo', done: false },
      { id: 'b5', day: 'Miércoles', time: '08:00 - 13:00', hours: 5, title: 'Rotación Hospital / Clases', categoryId: 'cat_hosp', done: false },
      { id: 'b6', day: 'Miércoles', time: '16:00 - 18:00', hours: 2, title: 'Pediatría: Teoría + Resumen', categoryId: 'cat_teoria', done: false },
      { id: 'b7', day: 'Miércoles', time: '19:00 - 20:00', hours: 1, title: 'Actividad física / Deporte', categoryId: 'cat_deporte', done: false },
      { id: 'b8', day: 'Jueves', time: '18:00 - 20:00', hours: 2, title: 'Repasos espaciados', categoryId: 'cat_repaso', done: false },
      { id: 'b9', day: 'Viernes', time: '16:00 - 18:00', hours: 2, title: 'Estudio + Banqueo semanal', categoryId: 'cat_banqueo', done: false },
      { id: 'b10', day: 'Sábado', time: '09:00 - 12:00', hours: 3, title: 'Simulacro / Bloque largo', categoryId: 'cat_teoria', done: false },
      { id: 'b11', day: 'Domingo', time: '10:00 - 12:00', hours: 2, title: 'Revisión de errores y notas', categoryId: 'cat_repaso', done: false }
    ],
    activePlanId: 'plan_demo_1',
    plans: [
      {
        id: 'plan_demo_1',
        name: 'Preinternado / EsSalud (Ejemplo)',
        goalTitle: 'Examen EsSalud / Meta Principal',
        stage: 'preinternado',
        targetDate: nextMonth,
        phases: [
          { name: 'Fase 0 · Diagnóstico', desc: 'Ruta personal y organización de materiales' },
          { name: 'Fase I · Codificación', desc: 'Video + Diapos, Resumen verificado, Banqueo y Cierre' },
          { name: 'Fase II · Consolidación', desc: 'Segunda vuelta ágil: Esquemas y banqueo de errores' },
          { name: 'Fase III · Recta Final', desc: 'Mapas conceptuales, maratón y temas en Nivel 1' }
        ],
        activePhaseIndex: 1,
        checklistSteps: [...DEFAULT_CHECKLIST_STEPS],
        driveLinks: {},
        simulacros: [
          { id: 'sim1', date: today, title: 'Simulacro Diagnóstico (Ejemplo)', score: 62, notes: 'Reforzar Neonatología y Endocrinología' }
        ],
        topics: [
          {
            id: 't1', specialty: 'Cardiología', title: 'Insuficiencia Cardíaca (IC)', phaseIndex: 1,
            rentabilidad: 'alta', dominio: 'nivel2', vueltas: 1,
            checklist: [true, true, true, false], nextReview: today
          },
          {
            id: 't2', specialty: 'Cardiología', title: 'Síndrome Coronario Agudo (SICA)', phaseIndex: 1,
            rentabilidad: 'alta', dominio: 'nivel1', vueltas: 1,
            checklist: [true, true, true, true], nextReview: today
          },
          {
            id: 't3', specialty: 'Pediatría', title: 'Leche y Lactancia Materna', phaseIndex: 1,
            rentabilidad: 'alta', dominio: 'estrella', vueltas: 2,
            checklist: [true, true, true, true], nextReview: ''
          },
          {
            id: 't4', specialty: 'Pediatría', title: 'Neumonía y Bronquiolitis', phaseIndex: 1,
            rentabilidad: 'alta', dominio: 'ninguno', vueltas: 0,
            checklist: [false, false, false, false], nextReview: today
          },
          {
            id: 't5', specialty: 'Gineco-Obstetricia', title: 'Trastornos Hipertensivos del Embarazo', phaseIndex: 1,
            rentabilidad: 'media', dominio: 'nivel1', vueltas: 1,
            checklist: [true, true, false, false], nextReview: ''
          }
        ]
      }
    ],
    quickNotes: [
      {
        id: 'qn1',
        specialty: 'Cardiología',
        front: 'Fármacos que disminuyen la mortalidad en IC con FEVI reducida',
        back: 'IECA/ARNI + Betabloqueadores (carvedilol, bisoprolol, metoprolol succinato) + Espironolactona + iSGLT2.',
        status: 'repasar',
        createdAt: today
      },
      {
        id: 'qn2',
        specialty: 'Pediatría',
        front: 'Plan C de hidratación en deshidratación grave (niño > 1 año)',
        back: '100 mL/kg de Lactato de Ringer o NaCl 0.9%: 30 mL/kg en 30 min, luego 70 mL/kg en 2 horas y media.',
        status: 'dominada',
        createdAt: today
      }
    ],
    summaries: [
      {
        id: 'sum1',
        specialty: 'Cardiología',
        title: 'Insuficiencia Cardíaca · Resumen rápido',
        content: '# Criterios de Framingham\n- **Mayores:** DPN, ingurgitación yugular, estertores, cardiomegalia, EAP, galope S3.\n- **Menores:** Edema maleolar, tos nocturna, disnea de esfuerzo, hepatomegalia.\n\n## Tratamiento base\n1. IECA / ARA-II / ARNI\n2. Betabloqueantes\n3. Antagonista de mineralocorticoides\n4. iSGLT2',
        updatedAt: today
      }
    ],
    hcTemplates: DEFAULT_HC_TEMPLATES,
    patients: [
      {
        id: 'pat_demo_1',
        initials: 'J. M. P.',
        age: '58',
        sex: 'M',
        weight: '72',
        height: '168',
        bed: 'Cama 402',
        specialty: 'Medicina Interna',
        status: 'Hospitalizado',
        admissionDate: today,
        vitals: { paSys: '148', paDia: '92', fc: '96', fr: '22', temp: '36.7', satO2: '94', fio2: '21%' },
        hc: {
          motivo: 'Disnea a medianos esfuerzos y edema de miembros inferiores.',
          tiempoEnfermedad: '6 días · Inicio insidioso · Curso progresivo',
          relato: 'Paciente varón con antecedente de HTA en tratamiento irregular que refiere ortopnea (2 almohadas), disnea paroxística nocturna y edema progresivo en tobillos.',
          funcionesBiologicas: 'Apetito: disminuido · Sed: conservada · Sueño: interrumpido por ortopnea · Orina: disminuida en volumen · Deposiciones: normales',
          antecedentes: 'HTA diagnosticada hace 8 años (losartán 50 mg irregular). Niega DM2. No cirugías previas.',
          ram: 'Niega RAM',
          planTrabajo: 'Hemograma, perfil renal, electrolitos, pro-BNP, EKG de 12 derivaciones, Rx de tórax, ecocardiograma.',
          terapeutica: '1. Dieta hiposódica + restricción hídrica 1.2 L/día\n2. Control de FV + Balance Hídrico estricto\n3. Furosemida 40 mg EV c/12h\n4. Enalapril 10 mg VO c/12h'
        },
        exam: {
          general: 'AREG, despierto, orientado (LOTEP), leve taquipnea en decúbito.',
          torax: 'Crépitos bibasales en 1/3 inferior de ambos campos pulmonares.',
          cardio: 'Ruidos cardíacos rítmicos, taquicárdicos, ingurgitación yugular (+).',
          osteo: 'Edema bilateral de miembros inferiores ++/+++ con fóvea hasta rodillas.'
        },
        problems: [
          { id: 'pr1', text: 'Síndrome edematoso y disnea progresiva', resolved: false },
          { id: 'pr2', text: 'Hipertensión arterial no controlada', resolved: false }
        ],
        diagnoses: [
          { id: 'dx1', type: 'Principal / Etiológico', text: 'Insuficiencia cardíaca congestiva descompensada NYHA III' },
          { id: 'dx2', type: 'Comorbilidad', text: 'Hipertensión arterial esencial' }
        ],
        labs: [
          { id: 'lab1', date: today, title: 'Bioquímica y Electrolitos', text: 'Hb 12.8 g/dL · Cr 1.1 mg/dL · Na+ 136 mEq/L · K+ 3.8 mEq/L · pro-BNP 2,450 pg/mL ⚠️' }
        ],
        soaps: [
          {
            id: 'soap1',
            date: today + ' · 08:00',
            s: 'Refiere mejoría parcial de la disnea tras primeras dosis de diurético.',
            o: 'PA 132/82, FC 84, SatO2 96% AA. Menos crépitos bibasales.',
            a: 'IC descompensada con respuesta favorable a descongestión.',
            p: 'Continuar furosemida EV, vigilar K+ y creatinina, balance negativo objetivo.'
          }
        ],
        bh: { vo: 600, ev: 500, otrosIn: 0, diuresis: 1700, horas: 24, otrosOut: 0, piManual: '' },
        tasks: [
          { id: 'tk1', text: 'Revisar electrolitos y creatinina de control', done: false },
          { id: 'tk2', text: 'Confirmar fecha de ecocardiograma', done: true }
        ],
        epicrisis: {
          dxIngreso: 'Insuficiencia cardíaca descompensada',
          dxEgreso: '',
          resumenEvolucion: '',
          procedimientos: '',
          condicionAlta: 'Mejorado',
          indicacionesAlta: '',
          signosAlarma: 'Disnea en reposo, aumento rápido de peso o edema progresivo: acudir a Emergencia.',
          control: ''
        },
        aiAnalysis: ''
      }
    ],
    pocketTables: DEFAULT_POCKET_TABLES,
    customScores: []
  };
}

export function createEmptyUserState() {
  const demo = createDemoState();
  const planId = 'plan_' + Date.now();
  return {
    ...demo,
    onboardingCompleted: false,
    pomodoroLogs: [],
    scheduleBlocks: [],
    plans: [
      {
        ...demo.plans[0],
        id: planId,
        name: 'Mi Plan Principal',
        goalTitle: 'Mi Meta Principal',
        topics: [],
        simulacros: [],
        driveLinks: {}
      }
    ],
    activePlanId: planId,
    quickNotes: [],
    summaries: [],
    patients: [],
    customScores: []
  };
}
