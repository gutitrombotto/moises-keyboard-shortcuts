import { describe, expect, it } from 'vitest';

import {
  buildPayload,
  collectUrl,
  isTelemetryEnabled,
  isTelemetryMessage,
  type TelemetryContext,
} from '@/lib/telemetry';

const context: TelemetryContext = {
  clientId: 'client-1',
  sessionId: 'session-1',
  version: '1.11.0',
  uiLanguage: 'pt-BR',
};

describe('isTelemetryEnabled', () => {
  it('is on when the user never chose', () => {
    expect(isTelemetryEnabled(undefined)).toBe(true);
  });

  it('stays on when the user turned it back on', () => {
    expect(isTelemetryEnabled(true)).toBe(true);
  });

  it('is off only after an explicit opt-out', () => {
    expect(isTelemetryEnabled(false)).toBe(false);
  });
});

describe('buildPayload', () => {
  it('sends the event with its params plus version, language and session', () => {
    const payload = JSON.parse(
      buildPayload({ name: 'shortcut_used', params: { action: 'mute', track: 'Vocals' } }, context),
    );
    expect(payload).toEqual({
      client_id: 'client-1',
      events: [
        {
          name: 'shortcut_used',
          params: {
            action: 'mute',
            track: 'Vocals',
            app_version: '1.11.0',
            ui_language: 'pt-BR',
            session_id: 'session-1',
            engagement_time_msec: 100,
          },
        },
      ],
    });
  });
});

describe('collectUrl', () => {
  it('targets the GA4 Measurement Protocol endpoint with id and secret', () => {
    const url = new URL(collectUrl('G-TEST', 'secret'));
    expect(url.origin + url.pathname).toBe('https://www.google-analytics.com/mp/collect');
    expect(url.searchParams.get('measurement_id')).toBe('G-TEST');
    expect(url.searchParams.get('api_secret')).toBe('secret');
  });
});

describe('isTelemetryMessage', () => {
  it('accepts a telemetry message', () => {
    expect(isTelemetryMessage({ type: 'telemetry', event: { name: 'popup_opened', params: {} } })).toBe(true);
  });

  it.each([null, 'telemetry', { type: 'other', event: { name: 'x' } }, { type: 'telemetry' }])(
    'ignores %j',
    (value) => {
      expect(isTelemetryMessage(value)).toBe(false);
    },
  );
});
