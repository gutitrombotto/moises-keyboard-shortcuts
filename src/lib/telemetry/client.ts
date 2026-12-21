import { browser } from 'wxt/browser';

import type { TelemetryEvent, TelemetryMessage } from '@/lib/telemetry';

// Content script and popup hand events to the background, the only context
// that sends anything. A missing receiver (extension reloading) is not an
// error worth surfacing.
export function track(event: TelemetryEvent): void {
  const message: TelemetryMessage = { type: 'telemetry', event };
  browser.runtime.sendMessage(message).catch(() => undefined);
}
