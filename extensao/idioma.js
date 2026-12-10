export function t(key, ...values) {
  return chrome.i18n.getMessage(key).replace(/\{(\d+)\}/g, (_, index) => String(values[index]));
}

export function localizePage() {
  document.documentElement.lang = t('language');
  for (const element of document.querySelectorAll('[data-i18n]')) {
    element.textContent = t(element.dataset.i18n);
  }
}
