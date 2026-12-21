import type { TrackAction } from '@/lib/config';

export type FailureReason = 'track_not_found' | 'container_not_found' | 'button_not_found' | 'no_controls';
export type PlayerKind = 'iframe' | 'play';

// The closed set of events the extension can report. Params are closed sets
// too: canonical stem names, actions, reasons. Never a song, URL or label read
// from the page.
export type TelemetryEvent =
  | { name: 'shortcut_used'; params: { action: TrackAction; track: string } }
  | { name: 'shortcut_failed'; params: { reason: FailureReason } }
  | { name: 'player_detected'; params: { player: PlayerKind } }
  | { name: 'popup_opened'; params: Record<string, never> };

export interface TelemetryMessage {
  type: 'telemetry';
  event: TelemetryEvent;
}

export interface TelemetryContext {
  clientId: string;
  sessionId: string;
  version: string;
  uiLanguage: string;
}

export const TELEMETRY_ENABLED_KEY = 'telemetryEnabled';
export const TELEMETRY_CLIENT_ID_KEY = 'telemetryClientId';
export const TELEMETRY_SESSION_ID_KEY = 'telemetrySessionId';

export function isTelemetryMessage(value: unknown): value is TelemetryMessage {
  return (
    typeof value === 'object' &&
    value != null &&
    (value as { type?: unknown }).type === 'telemetry' &&
    typeof (value as { event?: { name?: unknown } }).event?.name === 'string'
  );
}

// Opt-out: telemetry is on until the user turns it off, so only an explicit
// false disables it.
export function isTelemetryEnabled(stored: unknown): boolean {
  return stored !== false;
}

export function collectUrl(measurementId: string, apiSecret: string): string {
  const url = new URL('https://www.google-analytics.com/mp/collect');
  url.searchParams.set('measurement_id', measurementId);
  url.searchParams.set('api_secret', apiSecret);
  return url.toString();
}

// GA4 only counts a user as active, and only shows the event in Realtime,
// when it carries a session id and a non-zero engagement time.
export function buildPayload(event: TelemetryEvent, context: TelemetryContext): string {
  return JSON.stringify({
    client_id: context.clientId,
    events: [
      {
        name: event.name,
        params: {
          ...event.params,
          app_version: context.version,
          ui_language: context.uiLanguage,
          session_id: context.sessionId,
          engagement_time_msec: 100,
        },
      },
    ],
  });
}
