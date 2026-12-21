import {
  DEBOUNCE_MS,
  FEEDBACK_URL,
  PROBE_ATTEMPTS,
  PROBE_DELAY_MS,
  RETRY_ATTEMPTS,
  RETRY_DELAY_MS,
  type TrackAction,
} from '@/lib/config';
import { refreshCheatSheet, surfaceCheatSheet } from '@/lib/cheatsheet';
import { createTriggerDebouncer } from '@/lib/debounce';
import {
  findActionButton,
  findTrackContainer,
  findTrackTextNode,
  hasTrackControls,
  listDetectedTrackLabels,
  nextToggleState,
} from '@/lib/dom-finder';
import { msg } from '@/lib/i18n';
import { resolveShortcut, shouldIgnoreKeypress } from '@/lib/keyboard';
import { log, logError } from '@/lib/logger';
import { retryUntil } from '@/lib/retry';
import { isPlayerSurface } from '@/lib/urls';
import { recordUse } from '@/lib/review';
import { track } from '@/lib/telemetry/client';
import { showActionToast, showDiagnosticToast } from '@/lib/toast';

// Every failure path reports the same way: what broke, plus the labels this
// player is really rendering, plus a route to say so. The labels are read at
// failure time, not at load, so they describe the DOM the miss happened on.
function reportFailure(message: string): void {
  showDiagnosticToast(message, listDetectedTrackLabels(document), FEEDBACK_URL);
}

// One report per page load: even if the frame check is ever wrong, the damage
// is a single toast, never one per keypress.
let controlsProbeStarted = false;

// The player mounts late, so a keypress in the first seconds finds no controls
// on a perfectly healthy page. Only a probe that outlives the mount can tell
// "still loading" from "we no longer recognize this player".
async function reportControlsUnavailable(): Promise<void> {
  if (controlsProbeStarted) {
    return;
  }
  controlsProbeStarted = true;

  const found = await retryUntil(
    () => (hasTrackControls(document) ? true : null),
    PROBE_ATTEMPTS,
    PROBE_DELAY_MS,
  );
  if (found != null) {
    return;
  }

  logError('Player frame exposes no recognizable track controls');
  track({ name: 'shortcut_failed', params: { reason: 'no_controls' } });
  reportFailure(msg('errNoControls'));
}

// Reported once per page load, and only where a player is expected, so the
// count reads as "player sessions" and tells the two players apart.
async function reportPlayerDetected(): Promise<void> {
  if (!isPlayerSurface(location.hostname, location.pathname)) {
    return;
  }
  const found = await retryUntil(
    () => (hasTrackControls(document) ? true : null),
    PROBE_ATTEMPTS,
    PROBE_DELAY_MS,
  );
  if (found != null) {
    track({
      name: 'player_detected',
      params: { player: location.hostname === 'studio1.moises.ai' ? 'iframe' : 'play' },
    });
  }
}

async function toggleTrackAction(trackName: string, action: TrackAction): Promise<void> {
  const textNode = await retryUntil(
    () => findTrackTextNode(document, trackName),
    RETRY_ATTEMPTS,
    RETRY_DELAY_MS,
  );
  if (textNode == null) {
    logError(`Track "${trackName}" not found after retries`);
    track({ name: 'shortcut_failed', params: { reason: 'track_not_found' } });
    reportFailure(`${trackName}: ${msg('errTrackNotFound')}`);
    return;
  }

  const container = await retryUntil(() => findTrackContainer(textNode), RETRY_ATTEMPTS, RETRY_DELAY_MS);
  if (container == null) {
    logError(`Could not find track container for "${trackName}"`);
    track({ name: 'shortcut_failed', params: { reason: 'container_not_found' } });
    reportFailure(`${trackName}: ${msg('errContainerNotFound')}`);
    return;
  }

  const button = await retryUntil(() => findActionButton(container, action), RETRY_ATTEMPTS, RETRY_DELAY_MS);
  if (button == null) {
    logError(`${action} button not found in "${trackName}" container`);
    track({ name: 'shortcut_failed', params: { reason: 'button_not_found' } });
    reportFailure(`${trackName} ${action}: ${msg('errButtonNotFound')}`);
    return;
  }

  const state = nextToggleState(button, action);
  button.click();
  log(`${trackName} ${action} toggled`);
  showActionToast(trackName, action, state);
  track({ name: 'shortcut_used', params: { action, track: trackName } });
  // A successful toggle is the only signal that the extension delivered value,
  // so it is what (eventually) earns the review ask. The card renders it, so it
  // has to be told the count moved.
  recordUse();
  refreshCheatSheet();
}

export default defineContentScript({
  matches: ['https://studio.moises.ai/*', 'https://studio1.moises.ai/*'],
  runAt: 'document_idle',
  allFrames: true,
  main() {
    const debouncer = createTriggerDebouncer(DEBOUNCE_MS);

    document.addEventListener('keydown', (event) => {
      if (shouldIgnoreKeypress(document.activeElement)) {
        return;
      }

      const shortcut = resolveShortcut(event);
      if (shortcut == null) {
        return;
      }

      // With all_frames the script also loads in frames and pages with no
      // track controls, which must stay inert. Where a player is expected the
      // same absence is a breakage, and staying quiet there is what made a
      // broken build indistinguishable from an uninstalled one.
      if (!hasTrackControls(document)) {
        if (isPlayerSurface(location.hostname, location.pathname)) {
          void reportControlsUnavailable();
        }
        return;
      }

      if (!debouncer.shouldTrigger(`${shortcut.track}:${shortcut.action}`, Date.now())) {
        return;
      }

      event.preventDefault();
      log(`Shortcut "${event.key}" -> ${shortcut.track} ${shortcut.action}`);
      void toggleTrackAction(shortcut.track, shortcut.action);
    });

    log('Extension loaded, shortcuts active');

    surfaceCheatSheet();
    void reportPlayerDetected();
  },
});
