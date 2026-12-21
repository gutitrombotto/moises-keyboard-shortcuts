# SPECS — Moises Keyboard Shortcuts (Chrome Extension)

Technical specification. Source of truth for architecture, DOM detection, keyboard behavior, and functional scope.

## 1. Product Summary

Moises Keyboard Shortcuts is a B2C Chrome extension (Manifest V3) that adds keyboard shortcuts to [Moises.ai](https://studio.moises.ai)'s stem player: mute or solo any of the four standard stems (Vocals, Drums, Bass, Other) with a single keypress, so musicians practicing with an instrument in their hands never reach for the mouse.

**Value proposition:**

- **Zero friction**: no account, no setup. Install it, open a song, press a key — the toolbar popup is just a cheat-sheet (§7.1).
- **Privacy-first**: no personal data. The only network traffic is anonymous usage events to GA4 (§3.2), which the user can turn off from the popup.

**Supported platform (v1.5):** Chrome desktop. The extension runs only on `studio.moises.ai` and `studio1.moises.ai`.

**Repository:** public (MIT), `github.com/gutitrombotto/moises-keyboard-shortcuts`. Workflow: **PR-based with `main`** — CI (lint + typecheck + test + build) must pass before merge. Details in `CODESTYLE.md` §Git.

**Published:** Chrome Web Store item `oednmjhdohclojfahpjabgjmmegojbef`, account gutitrombotto@gmail.com. Store operations are specified in `.claude/skills/store-check/SKILL.md`; listing sources of truth live in `store-assets/`.

## 2. Tech Stack

| Layer               | Choice                       | Rationale                                                                                                                 |
| ------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Extension framework | **WXT**                      | Best-maintained MV3 framework: manifest generation, HMR, store packaging                                                  |
| Language            | **TypeScript (strict)**      | The DOM-detection contracts are the core of the product                                                                   |
| UI                  | **Popup (vanilla TS + CSS)** | A static cheat-sheet popup (§7); toasts and feedback link are in-page                                                     |
| Persistence         | **`storage` + localStorage** | `storage.local`: telemetry opt-out + random client id; `storage.session`: session id; localStorage: card and review flags |
| Testing             | **Vitest + happy-dom**       | DOM finders are tested against saved replicas of the real player DOM                                                      |

No React, Tailwind, or state library: a static cheat-sheet does not justify them. If interactive UI appears (e.g. a shortcut-configuration options page, see ROADMAP), it adopts Cartly's React stack.

### 2.1 Project structure

WXT conventions (`entrypoints/` is framework-mandated). This tree is normative — `CODESTYLE.md` enforces it.

```
moises-keyboard-shortcuts/
├── wxt.config.ts                    # manifest per §3.1
├── package.json / tsconfig.json / .prettierrc / eslint.config.js
├── .github/workflows/ci.yml         # lint + typecheck + test + build
├── .mcp.json                        # cws-browser MCP server for store operations
├── .claude/skills/store-check/      # CWS audit & publish protocol
├── public/
│   ├── icon/                        # 16/32/48/128 PNG
│   └── _locales/{en,es}/messages.json
├── src/
│   ├── entrypoints/
│   │   ├── background.ts            # registers the uninstall survey URL
│   │   ├── content.ts               # keydown orchestration; composes lib modules
│   │   └── popup/                   # §7 cheat-sheet popup (index.html + main.ts + style.css)
│   └── lib/
│       ├── config/index.ts          # SHORTCUTS, ACTION_CLASS_PATTERNS, TRACK_COLORS, timing
│       ├── keyboard/index.ts        # §5: shortcut resolution + input safety (pure)
│       ├── dom-finder/index.ts      # §4: track/button detection, toggle state, frame guard
│       ├── urls/index.ts            # player-origin matching for the popup status
│       ├── uninstall-survey/index.ts # survey URL per UI language, version prefilled
│       ├── retry/index.ts           # retryUntil helper
│       ├── debounce/index.ts        # per-key trigger gate
│       ├── toast/index.ts           # §7 in-page notifications
│       ├── feedback/index.ts        # §7 opt-in feedback link
│       └── logger/index.ts          # prefixed console wrapper
├── store-assets/                    # CWS listing sources of truth
└── tests/
    ├── dom/
    │   └── fixtures/                # player.html (studio1 frame), player-play.html (/play/ player), shell.html replicas
    ├── keyboard/
    ├── toast/
    ├── urls/
    ├── debounce/
    └── retry/
```

`docs/privacy.html` is not part of the extension: it is the privacy policy page the Chrome Web Store listing links to, served via GitHub Pages from `main:/docs`. Keep it in sync with `PRIVACY.md`.

## 3. Platform & Permissions Model

### 3.1 Manifest

- `content_scripts`: one script, `matches: ["https://studio.moises.ai/*", "https://studio1.moises.ai/*"]`, `run_at: document_idle`, `all_frames: true`.
- `host_permissions`: the same two origins — the extension's entire access surface.
- `default_locale: en`; `name`/`description` localized via `public/_locales` (en, es).
- `action`: opens the cheat-sheet popup (§7). No `permissions`. The popup's tab check rides on the host permissions (tab URLs are only readable where host access exists, which is exactly the "am I on the player" question).
- `permissions: ["storage"]`, for the telemetry opt-out and its random ids (§3.2). It triggers no install warning.
- `background`: a service worker that sends the telemetry events (§3.2) and registers `runtime.setUninstallURL` — after an uninstall Chrome opens a Google Form in the user's UI language (en/es/pt, English fallback) with only the extension version prefilled. The extension itself sends nothing.

### 3.2 Iframe architecture (why `all_frames`)

The page at `studio.moises.ai/player2/<id>` is only a **shell**: the actual stem player is served inside a **cross-origin iframe on `studio1.moises.ai`** (`/player2/<id>/?shellDisabled=true`). The track controls and the keyboard focus live inside that iframe, so a top-frame-only injection sees nothing. This is why the manifest matches both origins and sets `all_frames: true` — the script must run _inside_ the player frame. The shell page also embeds unrelated `bling-bling.moises.ai` ad/paywall iframes, which match no pattern and are never injected.

Since late 2026 Moises also serves a **second player at `studio.moises.ai/play/<id>`** (opt-in "Try the New Player", behind PostHog flags). It renders the mixer **in the shell document itself**, with no `studio1` iframe, CSS-module classes of the form `_mute_e3u0i_65` / `_solo_…` / `_active_…`, and `aria-pressed` on the toggles (verified live 2026-11-06). Both players are live at once, so detection accepts both class schemes (§4). The bare `/play` path is the library and holds no controls. The cheat-sheet card follows the controls with a 1 s watch rather than a one-shot probe, so it appears and leaves as the document gains or loses them.

### 3.3 Frame-inert guard

With `all_frames`, the script also loads in the shell frame. Before acting on any shortcut, the handler checks `hasTrackControls()` (a probe for any mute class in `ACTION_CLASS_PATTERNS`) and stays inert in frames without track controls — otherwise every keypress on the shell would emit a false "track not found" toast (§9). The absence of controls means two different things depending on the frame, so the handler tells them apart by URL (`isPlayerSurface`): in the **shell** (`studio.moises.ai`, except `/play/<id>`) it is expected and stays silent; on a **player** (`studio1.moises.ai`, or the shell at `/play/<id>`) it means the player is no longer recognized, and that is reported once per page load — but only after a probe long enough to outlive the player's mount, so a keypress in the first seconds never cries broken. Verified live on the 2026 player: the two hosts are same-site, so the iframe shares the shell's process and the hostname is the only available discriminator.

### 3.2 Telemetry

Anonymous usage events go to a GA4 property (account "Moises Keyboard Shortcuts", gutitrombotto@gmail.com) through the Measurement Protocol, sent only by the background service worker. The content script and popup hand events over with `runtime.sendMessage`.

| Event             | Params                                                                                   | When                                 |
| ----------------- | ---------------------------------------------------------------------------------------- | ------------------------------------ |
| `shortcut_used`   | `action`, `track` (canonical stem)                                                       | a toggle succeeded                   |
| `shortcut_failed` | `reason`: `track_not_found` / `container_not_found` / `button_not_found` / `no_controls` | a shortcut could not act             |
| `player_detected` | `player`: `iframe` / `play`                                                              | once per load, where controls appear |
| `popup_opened`    | —                                                                                        | the toolbar popup opened             |

Every event also carries `app_version`, `ui_language`, a per-browser-session `session_id` and a random `client_id` kept in `storage.local`. Never a song, URL or label read from the page. Opt-out: the popup switch writes `telemetryEnabled: false`; only an explicit `false` disables it. An empty `GA_API_SECRET` disables telemetry and hides the switch.

## 4. DOM Detection Engine

Moises renders SVG-icon buttons with CSS-module class names whose suffixes are hashed per build (`controls_buttonMute__HNRvx`). Nothing in the DOM is a stable id, so detection anchors on two invariants: **stable class-name prefixes** and **visible track labels**.

### 4.1 Track detection

A `TreeWalker` over text nodes finds the node whose trimmed `textContent` **exactly equals** the track name (`Vocals`, `Drums`, `Bass`, `Other`). Exact match keeps aria-labels ("Mute Vocals") and subtitles from matching. From that node, the finder climbs at most 15 ancestors to the nearest element containing **both** a mute and a solo button — that pairing identifies a track row. The climb bound stops a lookup from escaping to a shared ancestor (the whole track list) when a row is malformed.

The **Smart Metronome** row shares the control button classes but has its own label, so anchoring on the track name keeps it out of every lookup.

### 4.2 Button matching

Within the track container, buttons are matched by `className.includes(pattern)` with the stable prefixes from `ACTION_CLASS_PATTERNS`: `buttonMute` / `_mute_` for mute, `buttonSolo` / `_solo_` for solo (iframe player / `/play/` player). The match is a substring on purpose — the hashed suffix changes with Moises deploys, the prefix has not.

### 4.3 Retry

The player mounts tracks lazily. Each DOM lookup (text node → container → button) runs through `retryUntil(fn, 3, 100)`: up to 3 attempts, 100 ms apart, resolving `null` on exhaustion. Misses surface per the taxonomy in §9.

### 4.4 Debounce

A trigger for the same `track:action` pair within **300 ms** of the last accepted one is dropped. This prevents mute/unmute flicker from key auto-repeat and double taps. The window is measured from the last **accepted** trigger, so holding a key does not lock the gate shut forever.

## 5. Keyboard Model

Shortcut resolution is a pure lookup on `KeyboardEvent.key`: a Shift-ed letter arrives as its uppercase form, which is how mute/solo share a physical key without reading `shiftKey`.

| Key | Track  | Action | Key (Shift) | Action |
| --- | ------ | ------ | ----------- | ------ |
| `v` | Vocals | mute   | `V`         | solo   |
| `d` | Drums  | mute   | `D`         | solo   |
| `b` | Bass   | mute   | `B`         | solo   |
| `o` | Other  | mute   | `O`         | solo   |

**Input safety (BR-1):**

- Keypresses are ignored while focus is on `INPUT`, `TEXTAREA`, `SELECT`, or any `contentEditable` element.
- Keypresses with Ctrl/Cmd/Alt held pass through untouched, so `Ctrl+V` keeps pasting.
- `preventDefault()` is called only after a shortcut fully resolves (mapped key, player frame, debounce passed) — unmapped keys are never swallowed.

Adding a shortcut is a config-only change: a new entry in `SHORTCUTS` (`config/index.ts`) whose track name matches the label in the player UI.

## 6. Business Rules

- **BR-1 — Input safety**: per §5. Covered by unit tests.
- **BR-2 — Frame inertness**: in the **shell** frame the extension produces no toasts, no logs per keypress, and no `preventDefault`. Covered by fixture tests on the shell replica. Inertness is scoped to the shell on purpose: a player frame without recognizable controls reports once instead (§9), because silence there is indistinguishable from the extension not being installed.
- **BR-3 — Exact track match**: a track lookup matches only the exact visible label; the Smart Metronome row is never operated on. Covered by fixture tests.
- **BR-4 — Every failure is visible**: any lookup miss after retries produces an error toast naming the track and stage (§9), never a silent no-op — a musician mid-practice must know the keypress did nothing.
- **BR-5 — Zero network**: the extension performs no fetch/XHR/beacon of any kind. The feedback link (§7) only opens a URL in a new tab when clicked.

## 7. UI Surfaces

### 7.1 Popup (cheat-sheet)

Clicking the toolbar icon opens a 320 px static popup (vanilla TS, no framework):

- **Header**: logo, name, version (from the manifest).
- **Contextual status**: green "active on this player" when the focused tab's URL matches a player origin (`lib/urls`), gray "waiting" with an open-the-player link otherwise (cheat-sheet dimmed). The check needs no extra permissions (§3.1).
- **Cheat-sheet**: one row per track, rendered from the real `SHORTCUTS` — keycap (displayed uppercase), track color dot (`TRACK_COLORS`, gray fallback), and the `⇧+key` solo variant. Config-only track additions appear automatically.
- **Input-safety hint** and a footer with the feedback link (`FEEDBACK_URL`) plus the "Anonymous stats only" microcopy and the telemetry opt-out switch (§3.2).
- All popup copy is localized via `_locales` (§8).

### 7.2 In-page surfaces (player frame)

- **Toast** — fixed top-right, auto-dismissed after 1.5 s (0.3 s fade), one at a time (a new one replaces the current). Success toasts show a track-colored accent bar, the track name, and an action chip: filled red `MUTE` / filled green `SOLO` when the toggle turned the action **on**, dimmed struck-through when it turned it **off**, and amber with a trailing `?` when the resulting state is **unknown** — the click may have done nothing, so it must not read like a confirmed unmute. The state is predicted **before** clicking (`nextToggleState`), from the class the player puts on an engaged control (`ACTION_ACTIVE_CLASS_PATTERNS` — `controls_isMuted__*` for mute, `controls_active__*` for solo), with `aria-pressed` honored first if it is ever present. The live 2026 frame carries **no** `aria-pressed` on any button, so reading only that made every real toggle `unknown`; the amber `?` is therefore reserved for a player exposing neither marker. Error toasts show a red ✕ icon, red-tinted text and border (§9); they are **diagnostic**: they name the failure, list the track labels the player is actually rendering (`listDetectedTrackLabels`), and offer a report link into the feedback form. Because they carry something to click they accept pointer events and **do not auto-dismiss** — they stay until the ✕, which is the one deliberate exception to the timing above.
- **Cheat-sheet card** — the shortcuts where the user already is, instead of behind a toolbar-icon click. Mounts top-centre of the player frame once it has mounted (same probe as the feedback pill), collapsed: icon, title and one key to try (`Try V to mute Vocals`). "Show keys" expands it to the full table — the same rows as the popup, from the shared `collectTrackKeys` so the two cannot drift — plus the player's own keys (`PLAYER_NATIVE_SHORTCUTS`: Space = play/pause), which the extension lists but never intercepts. Its footer carries the two ways to reach us — a star row linking to the Web Store review page and the feedback form — so the extension keeps **one** floating surface instead of three and never covers the player's own controls. Once the shortcuts have proved useful (`REVIEW_PROMPT_AFTER` successful toggles) the collapsed line swaps the teaser for the rating ask in the space it already occupied; `refreshCheatSheet` flips it the moment the threshold is crossed. The stars are a **link, not an input**: all five render identically and none fills on hover or click, because the Web Store takes the rating on its own page and claiming to have captured one would be a lie. The ✕ **minimises rather than dismisses**: the card shrinks to a 34px round launcher carrying the same icon, and a click brings it back (`moises-kb-cheatsheet-minimized`). It keeps the card's horizontal centre — that is what ties the icon back to what it came from, and a corner reads as unrelated page chrome — but drops to `bottom: 88px`, the band above the transport. At the card's own height it would sit on the timeline ruler and swallow seek clicks there permanently, which the card does not because the card gets closed. Measured across nine viewports: that band is free on desktop windows from roughly 800px tall, and every other candidate offset lands on a real control somewhere (the tempo widget, the play button, Reset, the cycle range). On short windows and at phone widths it does overlap a control — accepted, since a keyboard-shortcut extension has nothing to offer a viewport with no keyboard. There is no way to remove it entirely, deliberately: the card is the only home of the shortcuts, the feedback form and the rating, so a dead end there would strand all three. Closing **while the rating is being asked** counts as a "no thanks" and is honoured for good; the card returns teaching. Using the shortcuts does not retire it. Sits below the player toolbar, not over it, and fades in after a forced reflow rather than a `requestAnimationFrame`, which never runs while the tab is in the background.
- **Console log** — every action and failure is logged with the `[Moises Keyboard]` prefix; this is the only diagnostic surface.

## 8. Localization

Manifest name/description, popup strings and in-page strings (toasts, feedback and review pills) all come from `public/_locales/{en,es,pt,pt_BR}/messages.json` (`default_locale: en`), resolved through the shared `msg()` helper. The extension name stays untranslated in every locale — the brand is what users search. Track and action names are **not** translated: they come from the player DOM (or match the MUTE/SOLO chips), so only the words around them are localized. Every key must exist in all four locales; WXT types the key union from `en`, so a key missing elsewhere type-checks but renders empty.

## 9. Error / Toast Taxonomy

Every failure path is a logged error plus a diagnostic toast; there are no typed exceptions because no failure crosses a module boundary — each miss resolves `null` and is surfaced at the orchestration layer (`content.ts`), which adds the same diagnostic payload to all three: the labels the player is really rendering, plus the report link.

| Failure                              | Detected by                                                                                           | Console (`[Moises Keyboard]`)                         | Error toast (✕, red)                                        |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ----------------------------------------------------------- |
| Track label absent after retries     | `findTrackTextNode` → null                                                                            | `Track "<track>" not found after retries`             | `<track> track not found`                                   |
| No ancestor with mute+solo buttons   | `findTrackContainer` → null                                                                           | `Could not find track container for "<track>"`        | `<track> container not found`                               |
| Button class pattern matches nothing | `findActionButton` → null                                                                             | `<action> button not found in "<track>" container`    | `<track> <action> button not found`                         |
| Player frame exposes no controls     | `hasTrackControls` → false after the mount probe, in `studio1.moises.ai` or the shell at `/play/<id>` | `Player frame exposes no recognizable track controls` | `shortcuts unavailable on this player` (once per page load) |

Success path: console `<track> <action> toggled` + action toast per §7.2 (track name + state chip).

A "track not found" toast on a real player frame is the product's breakage signal: it means Moises renamed a track label or rehashed beyond the class prefixes (§4), and `TRACK_LABELS`/`ACTION_CLASS_PATTERNS`/fixtures need updating. The toast prints the labels it did find precisely so that signal reaches us as a report instead of a silent uninstall — that list is the exact input needed to extend `TRACK_LABELS`.

## 10. Out of Scope (v1.5) / Deferred

- Configurable shortcuts (options page UI) — would introduce the React stack and `storage` permission.
- Dynamic track discovery (Piano, Guitar, multi-stem separations) beyond config-file edits.
- Other players (player v1, mobile web) and other browsers (Firefox, Edge).
- Localized in-page strings (toasts).
