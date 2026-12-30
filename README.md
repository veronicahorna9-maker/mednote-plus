# MedNote+ (Fase 1 · PWA)

Plataforma médica modular con diseño **morado/lila oscuro + acentos coloridos** y Modo Claro, que integra:
- **Inicio (Dashboard):** Horario editable con áreas/emojis ilimitados, Pomodoro con sonido, Repasos de hoy y acceso configurable a tu plataforma de banqueo (ej. BanqueApp).
- **Planificador adaptable:** Múltiples planes y etapas (Pregrado, Preinternado/EsSalud, ENAM, SERUMS, ENARM, Personalizado), **Fases editables**, tu sistema de **Rendimiento** (rojo/amarillo/verde) y **Dominio** (morado/estrella), carga masiva `.txt`/`.csv` y simulacros.
- **Notas rápidas:** Botón flotante `+ Nota rápida` con dictado por voz y exportador **CSV para BanqueApp** (Columna A = Frente, Columna B = Reverso).
- **Clínica MedNote:** Historias clínicas y SOAP, editor/duplicador de plantillas de HC, dictado por voz, balance hídrico, pendientes de turno por paciente, Modo Guardia con PIN de 4 dígitos, exportación a Word/PDF e integración BYO Gemini API.
- **Bolsillo de Guardia (100% offline):** Escalas interactivas (CURB-65, qSOFA, Wells, Glasgow, Apgar, Alvarado, Bishop, BISAP) y tablas rápidas editables precargadas por especialidad.

---

## Cómo probar primero en local (0 créditos de deploy)

1. Instala [Node.js LTS](https://nodejs.org/) si aún no lo tienes.
2. Descomprime esta carpeta, ábrela en VS Code (o terminal) y ejecuta:
   ```bash
   npm install
   npm run dev
   ```
3. Abre la URL local que aparece en consola (usualmente `http://localhost:5173`).

---

## Cómo subir a GitHub y publicar en Vercel (1 solo deploy gratis)

1. Crea un repositorio privado o público en [GitHub](https://github.com/new) llamado `mednote-plus`.
2. Sube los archivos de esta carpeta a tu repositorio (desde VS Code o GitHub Desktop).
3. Entra a [Vercel](https://vercel.com) con tu cuenta de GitHub → **Add New Project** → importa `mednote-plus` → **Deploy**.
4. **Paso clave para "Continuar con Google":** Copia el dominio que te dio Vercel (ej. `mednote-plus.vercel.app`) y agrégalo en **Firebase Console → Authentication → Settings → Dominios autorizados**.
5. Abre tu enlace en el celular (Chrome en Android o Safari en iOS) y pulsa **Instalar aplicación / Agregar a pantalla de inicio**.
