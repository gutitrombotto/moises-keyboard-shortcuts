import { uninstallSurveyUrl } from '@/lib/uninstall-survey';

export default defineBackground(() => {
  const url = uninstallSurveyUrl(browser.i18n.getUILanguage(), browser.runtime.getManifest().version);
  void browser.runtime.setUninstallURL(url);
});
