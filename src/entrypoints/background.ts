import { GA_API_SECRET, GA_MEASUREMENT_ID } from '@/lib/config';
import {
  buildPayload,
  collectUrl,
  isTelemetryEnabled,
  isTelemetryMessage,
  TELEMETRY_CLIENT_ID_KEY,
  TELEMETRY_ENABLED_KEY,
  TELEMETRY_SESSION_ID_KEY,
  type TelemetryEvent,
} from '@/lib/telemetry';
import { uninstallSurveyUrl } from '@/lib/uninstall-survey';

async function storedId(area: 'local' | 'session', key: string): Promise<string> {
  const storage = browser.storage[area];
  const stored = (await storage.get(key))[key];
  if (typeof stored === 'string') {
    return stored;
  }
  const id = crypto.randomUUID();
  await storage.set({ [key]: id });
  return id;
}

async function send(event: TelemetryEvent): Promise<void> {
  if (GA_API_SECRET === '') {
    return;
  }
  const enabled = (await browser.storage.local.get(TELEMETRY_ENABLED_KEY))[TELEMETRY_ENABLED_KEY];
  if (!isTelemetryEnabled(enabled)) {
    return;
  }
  const body = buildPayload(event, {
    clientId: await storedId('local', TELEMETRY_CLIENT_ID_KEY),
    sessionId: await storedId('session', TELEMETRY_SESSION_ID_KEY),
    version: browser.runtime.getManifest().version,
    uiLanguage: browser.i18n.getUILanguage(),
  });
  await fetch(collectUrl(GA_MEASUREMENT_ID, GA_API_SECRET), { method: 'POST', body, mode: 'no-cors' });
}

export default defineBackground(() => {
  const url = uninstallSurveyUrl(browser.i18n.getUILanguage(), browser.runtime.getManifest().version);
  void browser.runtime.setUninstallURL(url);

  browser.runtime.onMessage.addListener((message: unknown) => {
    if (isTelemetryMessage(message)) {
      send(message.event).catch(() => undefined);
    }
  });
});
