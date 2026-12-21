# Moises Keyboard Shortcuts — extensión

Extensión de Chrome (MV3, WXT + TypeScript) publicada en el Chrome Web Store como **Stem Player Shortcuts for Moises**
(ítem `oednmjhdohclojfahpjabgjmmegojbef`). Agrega atajos de teclado para mutear/solear pistas en el stem player de
Moises.ai, una encuesta al desinstalar y telemetría anónima a GA4.

Este repo es el subrepo `extension` del workspace `moises-shortcuts`: el store, las cuentas, GA4 y las métricas están en
el `CLAUDE.md` de la raíz (`..`) y en `../.claude/project.yaml`. Para auditar o publicar en el store, usá
`content:store-check`.

## Referencias del repo

- `SPECS.md` — especificación del producto (arquitectura de iframe, detección DOM, modelo de teclado, toasts,
  telemetría §3.2); `ROADMAP.md` — estado y plan por fases.
- `store-assets/` — fuentes de verdad de la ficha del store (listings, capturas, `permissions-justifications.md`,
  `SUBMISSION_CHECKLIST.md`).
- Convenciones de código en `CODESTYLE.md`. Lint: `pnpm lint`; tests: `pnpm test`; build/paquete del store: `pnpm zip`
  (deja el ZIP en `.output/`). Requiere Node 22 (`.nvmrc`).
- `docs/privacy.html` es la privacy policy que linkea el listing del store, servida por GitHub Pages desde
  `main:/docs` — mantenerla en sync con `PRIVACY.md`, nunca borrarla.
