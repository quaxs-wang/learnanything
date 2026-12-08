// Browser locale boot with live switching support. Defaults to zh-CN per ga.json.
(() => {
  const tables = new Map();
  const requested = new URLSearchParams(location.search).get('lang');
  let currentLang = requested === 'en' ? 'en' : 'zh-CN';

  const baseUrl = document.currentScript.src;

  async function fetchLocale(lang) {
    if (tables.has(lang)) return tables.get(lang);
    const response = await fetch(new URL(`i18n/${lang}.json`, baseUrl));
    if (!response.ok) throw new Error(`Cannot load locale ${lang}: HTTP ${response.status}`);
    const data = await response.json();
    tables.set(lang, data);
    return data;
  }

  function makeTranslator(lang, table) {
    function t(key, vars = {}) {
      if (!Object.hasOwn(table, key)) throw new Error(`Missing ${lang} translation: ${key}`);
      return table[key].replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? `{${name}}`));
    }
    t.lang = lang;
    for (const element of document.querySelectorAll('[data-i18n]')) {
      element.textContent = t(element.dataset.i18n);
    }
    for (const element of document.querySelectorAll('[data-i18n-label]')) {
      element.setAttribute('aria-label', t(element.dataset.i18nLabel));
    }
    document.documentElement.lang = lang;
    return t;
  }

  window.GALoadLocale = async function (nextLang) {
    currentLang = nextLang === 'en' ? 'en' : 'zh-CN';
    const table = await fetchLocale(currentLang);
    return makeTranslator(currentLang, table);
  };

  window.GAI18n = window.GALoadLocale(currentLang);
})();
