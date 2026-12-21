# Chrome Web Store — Permission justifications & privacy practices

Drafts for the "Privacy practices" tab of the CWS developer dashboard. All text in English, as required by the dashboard.

## Single purpose statement

Moises Keyboard Shortcuts adds keyboard shortcuts to the Moises.ai stem player (studio.moises.ai): pressing a key mutes or solos the matching track by clicking the player's own buttons.

## Permission justifications

The extension declares one API permission, `storage`, plus two host permissions backing one content script.

### Permission `storage`

Stores the user's choice to turn off anonymous usage statistics and a random, anonymous identifier used to count distinct installs in those statistics. Nothing personal is stored.

### Host permission `https://studio.moises.ai/*`

The Moises stem player is reached at this origin, and the content script must run here to add keyboard shortcuts to it. Moises serves two players: the newer one (`studio.moises.ai/play/...`) renders the track list with the mute/solo buttons directly on this origin; the classic one uses this page as a shell that embeds the player in an iframe (see below).

### Host permission `https://studio1.moises.ai/*`

The classic stem player — the track list with the mute/solo buttons the extension clicks — is served **inside a cross-origin iframe on this second Moises-owned origin** (`studio1.moises.ai/player2/...`). A content script limited to the first origin never sees its track controls, so the extension needs both. This is the entire reason there are two host permissions; both belong to Moises.ai.

The content script listens for keyboard events and clicks mute/solo buttons in the page. It reads nothing beyond the track labels and button classes it needs to find those buttons.

### Dashboard field "Justificación de Permiso de host" (combined, as pasted)

The extension needs host access to exactly two Moises-owned origins, because Moises currently serves two stem players. The newer player (studio.moises.ai/play/...) renders the track list with the mute/solo buttons directly on studio.moises.ai. The classic player uses studio.moises.ai only as a shell and serves the track list inside a cross-origin iframe on studio1.moises.ai, so a script limited to the first origin never sees its controls. The content script therefore runs on both origins. It listens for keyboard events and clicks the player's own mute/solo buttons. It reads nothing beyond the track labels it needs to find those buttons, and injects only on these two origins.

## Privacy practices — draft answers

### What user data is handled?

**Anonymous user activity only.** The background service worker sends GA4 Measurement Protocol events: which shortcut was used (action + canonical stem name), why one failed, which Moises player was detected, and that the popup was opened, plus version, Chrome UI language, a random client id and a session id. It never sends songs, URLs, page content or anything that identifies the user. A switch in the popup turns it off.

### Dashboard checklist answers

Data types — check **"User activity"** only (the shortcut events are keystroke-driven interactions). Leave every other category unchecked: no PII, health, financial, authentication, personal communications, location, web history or website content.

Certifications — all three can be signed: no data sold or transferred to third parties (Google Analytics acts as a service provider), no use unrelated to the single purpose, no creditworthiness or lending use.

**Privacy policy URL:** `https://gutitrombotto.github.io/moises-keyboard-shortcuts/privacy.html` — served via GitHub Pages from `main:/docs/privacy.html`, kept in sync with `PRIVACY.md`.

### Remote code

**No.** The extension executes no remotely hosted code. Its only network traffic is the outgoing telemetry POST to `www.google-analytics.com`; nothing is fetched or executed.
