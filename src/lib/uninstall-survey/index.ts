import { UNINSTALL_SURVEYS } from '@/lib/config';

// Picks the survey in the user's Chrome UI language (falling back to English)
// and prefills only the extension version: never anything about the user.
export function uninstallSurveyUrl(uiLanguage: string, version: string): string {
  const language = uiLanguage.toLowerCase().split('-')[0];
  const survey = language === 'es' || language === 'pt' ? UNINSTALL_SURVEYS[language] : UNINSTALL_SURVEYS.en;
  const url = new URL(survey.url);
  url.searchParams.set('usp', 'pp_url');
  url.searchParams.set(survey.versionEntry, version);
  return url.toString();
}
