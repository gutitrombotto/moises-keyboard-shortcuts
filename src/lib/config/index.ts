export type TrackAction = 'mute' | 'solo';

export interface Shortcut {
  track: string;
  action: TrackAction;
}

// The resulting state of a toggle click; 'unknown' when the player's button
// exposes no aria-pressed to read.
export type ToggleState = 'on' | 'off' | 'unknown';

// Keys are KeyboardEvent.key values: a Shift-ed letter arrives as its uppercase
// form, which is how "v = mute, Shift+V = solo" works without reading e.shiftKey.
export const SHORTCUTS: Readonly<Record<string, Shortcut>> = {
  v: { track: 'Vocals', action: 'mute' },
  d: { track: 'Drums', action: 'mute' },
  b: { track: 'Bass', action: 'mute' },
  o: { track: 'Other', action: 'mute' },
  V: { track: 'Vocals', action: 'solo' },
  D: { track: 'Drums', action: 'solo' },
  B: { track: 'Bass', action: 'solo' },
  O: { track: 'Other', action: 'solo' },
};

// Moises buttons carry hashed class suffixes, so matching is by stable
// substring, never by full class name. Two players are live at once: the
// studio1 iframe player (controls_buttonMute__HNRvx) and the /play/:trackId
// player rendered in the shell itself, whose CSS modules emit
// _mute_e3u0i_65. The underscores delimit the CSS-module local name, so
// '_mute_' cannot match a longer name such as '_muted_'.
export const ACTION_CLASS_PATTERNS: Readonly<Record<TrackAction, readonly string[]>> = {
  mute: ['buttonMute', '_mute_'],
  solo: ['buttonSolo', '_solo_'],
};

// How the player marks a control as currently engaged, read only when the
// button has no aria-pressed. The iframe player carries no aria-pressed at all
// (2026-09-07): muting adds controls_isMuted__*, soloing controls_active__*.
// The /play/ player sets aria-pressed (2026-11-06) and also adds _active_*.
// Same class-prefix contract as ACTION_CLASS_PATTERNS: a rehash breaks both.
export const ACTION_ACTIVE_CLASS_PATTERNS: Readonly<Record<TrackAction, readonly string[]>> = {
  mute: ['isMuted', '_active_'],
  solo: ['controls_active', '_active_'],
};

// The player localizes the visible track label to the user's Moises UI language,
// and the row exposes no language-independent stem id (no data-*, no per-stem
// icon or aria-label — verified live on the 2026 DOM). So detection matches the
// label text against this table, case-insensitively. Each key is the canonical
// (English) stem used everywhere else (SHORTCUTS, TRACK_COLORS, the popup); the
// list is every label that stem is known to render as. Verified on the live
// player for en and pt (pt-BR/pt-PT); es carries both common spellings pending a
// live check. Add a language by extending each stem's list.
export const TRACK_LABELS: Readonly<Record<string, readonly string[]>> = {
  Vocals: ['Vocals', 'Vocais', 'Voz', 'Voces'],
  Drums: ['Drums', 'Bateria', 'Batería'],
  Bass: ['Bass', 'Baixo', 'Bajo'],
  Other: ['Other', 'Outro', 'Outros', 'Otro', 'Otros'],
};

// Track accent colors, shared by the popup cheat-sheet and the toasts. Tracks
// added to SHORTCUTS without an entry here fall back to the neutral gray.
export const TRACK_COLORS: Readonly<Record<string, string>> = {
  Vocals: '#3ee6a0',
  Drums: '#5ea0ff',
  Bass: '#c084fc',
  Other: '#fbbf24',
};

export const DEFAULT_TRACK_COLOR = '#9ca3af';

export const RETRY_ATTEMPTS = 3;
export const RETRY_DELAY_MS = 100;
export const DEBOUNCE_MS = 300;

// The player mounts well after document_idle, so anything waiting for it to
// exist waits far longer than a shortcut lookup does. Shared by the feedback
// pill and by the "no controls here" check, which must not cry broken at a
// player that is merely still loading.
export const PROBE_ATTEMPTS = 10;
export const PROBE_DELAY_MS = 500;

// Opt-in feedback link shown once (dismissible) in the player. '' disables it.
export const FEEDBACK_URL: string = 'https://forms.gle/rcxd1vMkeJ7VDuE97';

// Chrome Web Store review page for this item. '' disables the review prompt.
export const REVIEW_URL: string =
  'https://chromewebstore.google.com/detail/oednmjhdohclojfahpjabgjmmegojbef/reviews';

// Successful toggles before the one-time review prompt is earned. Low enough to
// catch the intent window, high enough that the user has felt the value first.
// Five produced zero ratings over 2.5 months of v1.7.0–v1.8.0.
export const REVIEW_PROMPT_AFTER = 3;

// Google Forms opened by Chrome after an uninstall, one per listing language.
// versionEntry is the form field prefilled with the extension version; it is
// the form's own field id, so it changes only if the question is recreated.
export interface UninstallSurvey {
  url: string;
  versionEntry: string;
}

export const UNINSTALL_SURVEYS: Readonly<Record<'en' | 'es' | 'pt', UninstallSurvey>> = {
  en: {
    url: 'https://docs.google.com/forms/d/e/1FAIpQLSehlJBdGLfcSjZ7r_OpLRH6_swyGJ7T6QO5Acu7G14Enm7vSQ/viewform',
    versionEntry: 'entry.606881381',
  },
  es: {
    url: 'https://docs.google.com/forms/d/e/1FAIpQLSc0SIdP8bzpZPgxhMoA5ZdVj9MjFclbUVF5suKUy809D8VOyw/viewform',
    versionEntry: 'entry.346392919',
  },
  pt: {
    url: 'https://docs.google.com/forms/d/e/1FAIpQLSe_zHru9dDKpdc575hBNix_zcNqGfNwZbLUSUEDQ0ECmesMWQ/viewform',
    versionEntry: 'entry.953542076',
  },
};

// GA4 Measurement Protocol target for anonymous usage events. An empty secret
// disables telemetry entirely: nothing is sent and the popup hides the switch.
// The secret ships inside the extension; GA4 treats it as a spam guard, not a
// credential.
export const GA_MEASUREMENT_ID = 'G-ZNJ2LECP1C';
export const GA_API_SECRET: string = '5KuIC2K3Q-SOBA8GQ815cA';
