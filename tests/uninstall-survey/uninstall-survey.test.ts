import { describe, expect, it } from 'vitest';

import { UNINSTALL_SURVEYS } from '@/lib/config';
import { uninstallSurveyUrl } from '@/lib/uninstall-survey';

describe('uninstallSurveyUrl', () => {
  it.each([
    ['pt-BR', 'pt'],
    ['pt-PT', 'pt'],
    ['pt', 'pt'],
    ['es-419', 'es'],
    ['es', 'es'],
    ['en-US', 'en'],
  ] as const)('opens the %s survey in %s', (uiLanguage, survey) => {
    expect(uninstallSurveyUrl(uiLanguage, '1.10.0')).toContain(UNINSTALL_SURVEYS[survey].url);
  });

  it('falls back to the English survey for a language without one', () => {
    expect(uninstallSurveyUrl('fr-FR', '1.10.0')).toContain(UNINSTALL_SURVEYS.en.url);
  });

  it('prefills the extension version in the survey version field', () => {
    const url = new URL(uninstallSurveyUrl('pt-BR', '1.10.0'));
    expect(url.searchParams.get('usp')).toBe('pp_url');
    expect(url.searchParams.get(UNINSTALL_SURVEYS.pt.versionEntry)).toBe('1.10.0');
  });

  it('sends nothing but the version', () => {
    const url = new URL(uninstallSurveyUrl('es-419', '1.10.0'));
    expect([...url.searchParams.keys()]).toEqual(['usp', UNINSTALL_SURVEYS.es.versionEntry]);
  });
});
