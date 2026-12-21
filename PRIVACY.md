# Privacy Policy — Moises Keyboard Shortcuts

**Effective date: December 21, 2026**

_La versión en español está debajo. / Spanish version below._

## English

Moises Keyboard Shortcuts collects **no personal data**. It sends anonymous usage statistics, and you can turn them off.

### What the extension does

The extension runs a script only on `studio.moises.ai` and `studio1.moises.ai` (the Moises stem player). When you press a shortcut key, it finds the matching mute or solo button in the page and clicks it — exactly what you would do with the mouse. All processing happens locally in your browser tab.

### Data collection

**No personal data.** No cookies, no accounts, no ads. To learn what to improve, the extension sends **anonymous usage statistics** to Google Analytics: which shortcut you used (for example "mute Vocals"), why one failed, which Moises player was detected and that the popup was opened, together with the extension version, your browser's language, a random identifier created on install and a session identifier. It never sends your songs, the pages you visit, or anything that identifies you.

You can turn this off at any time with the **"Anonymous usage stats"** switch in the extension's popup. Once off, nothing is sent.

### Network requests

The only requests the extension makes are the anonymous statistics above, sent to Google Analytics (`www.google-analytics.com`), and only while the switch is on.

One thing produces network activity you could reasonably attribute to us, so we say it out loud: the player shows a small, dismissible **"Shortcuts feedback" link** that opens a Google Form in a new tab — only if you click it. Nothing is sent until you click, and the form itself is a standard Google Form governed by Google's privacy policy. Dismissing the link stores a single flag in your browser's `localStorage` so it stays hidden; that flag never leaves your device.

If you uninstall the extension, Chrome opens a short, optional survey (a Google Form) asking why. Its address carries only the extension's version number, so we can tell which release you were on; it says nothing about you. Answering is up to you.

### Permissions

The extension requests host access to `studio.moises.ai` and `studio1.moises.ai` solely to inject the shortcut script into the player (the player itself lives in an iframe on the second domain — that is the only reason there are two). It cannot read or act on any other website. It also uses Chrome's `storage` permission to remember your statistics choice and the random identifier.

### Uninstalling

Removing the extension deletes everything it stored on your device, per Chrome's standard behavior.

### Contact

Questions or concerns: open an issue on the [GitHub repository](https://github.com/gutitrombotto/moises-keyboard-shortcuts) or use the in-player feedback link.

Changes to this policy will be published on this page with an updated effective date.

---

## Español

Moises Keyboard Shortcuts **no recolecta datos personales**. Envía estadísticas anónimas de uso, y podés apagarlas.

### Qué hace la extensión

La extensión ejecuta un script únicamente en `studio.moises.ai` y `studio1.moises.ai` (el stem player de Moises). Cuando apretás una tecla de atajo, encuentra el botón de mute o solo correspondiente en la página y lo clickea — exactamente lo que harías con el mouse. Todo el procesamiento ocurre localmente en tu pestaña del navegador.

### Recolección de datos

**Ningún dato personal.** Sin cookies, sin cuentas, sin publicidad. Para saber qué mejorar, la extensión envía **estadísticas anónimas de uso** a Google Analytics: qué atajo usaste (por ejemplo "mute Vocals"), por qué falló uno, qué player de Moises detectó y que se abrió el popup, junto con la versión de la extensión, el idioma de tu navegador, un identificador aleatorio creado al instalarla y un identificador de sesión. Nunca envía tus canciones, las páginas que visitás ni nada que te identifique.

Podés apagarlas cuando quieras con el interruptor **"Estadísticas anónimas de uso"** del popup de la extensión. Apagado, no se envía nada.

### Solicitudes de red

Las únicas solicitudes que hace la extensión son las estadísticas anónimas de arriba, enviadas a Google Analytics (`www.google-analytics.com`), y solo mientras el interruptor esté encendido.

Hay una cosa que genera actividad de red que razonablemente podrías atribuirnos, así que preferimos decirla: el player muestra un link chico y descartable de **"Shortcuts feedback"** que abre un formulario de Google en una pestaña nueva — solo si lo clickeás. No se envía nada hasta que hacés clic, y el formulario es un Google Form estándar regido por la política de privacidad de Google. Descartar el link guarda un único flag en el `localStorage` de tu navegador para que no vuelva a aparecer; ese flag nunca sale de tu dispositivo.

Si desinstalás la extensión, Chrome abre una encuesta corta y opcional (un Google Form) que pregunta por qué. Su dirección lleva solo el número de versión de la extensión, para saber qué versión tenías; no dice nada sobre vos. Responderla es decisión tuya.

### Permisos

La extensión pide acceso a `studio.moises.ai` y `studio1.moises.ai` únicamente para inyectar el script de atajos en el player (el player vive en un iframe del segundo dominio — esa es la única razón de que sean dos). No puede leer ni operar sobre ningún otro sitio. También usa el permiso `storage` de Chrome para recordar tu elección sobre las estadísticas y el identificador aleatorio.

### Desinstalación

Eliminar la extensión borra todo lo que guardó en tu dispositivo, según el comportamiento estándar de Chrome.

### Contacto

Preguntas o consultas: abrí un issue en el [repositorio de GitHub](https://github.com/gutitrombotto/moises-keyboard-shortcuts) o usá el link de feedback del player.

Los cambios a esta política se publicarán en esta página con la fecha de vigencia actualizada.
