(() => {
  'use strict';
  const has = tag => Object.prototype.hasOwnProperty.call(translations, tag);
  function match(value) {
    const [tag,...rest] = String(value || '').toLowerCase().replaceAll('_','-').split('-');
    if (tag === 'zh') {
      if (rest.includes('hans')) return 'zh-Hans';
      if (rest.some(v => ['hant','tw','hk','mo'].includes(v))) return 'zh-Hant';
      return 'zh-Hans';
    }
    if (tag === 'pt') return 'pt-BR';
    return has(tag) ? tag : null;
  }
  const initialURL = new URL(location.href);
  const page = document.body.dataset.page;
  const policy = page === 'privacy';
  const root = policy ? '../' : './';
  const index = initialURL.protocol === 'file:' ? 'index.html' : '';
  const picker = document.getElementById('lang');
  function render(tag) {
    const strings = translations[tag];
    document.documentElement.lang = tag;
    document.title = strings.brand + ' · ' + strings[page];
    document.querySelector('meta[name="description"]').content = strings[policy ? 'summary' : 'intro'];
    document.querySelectorAll('[data-text]').forEach(node => {
      node.textContent = strings[node.dataset.text];
    });
    const params = '?lang=' + tag;
    const links = {home:root+index+params, support:root+index+params+'#support', privacy:root+'privacy/'+index+params};
    document.querySelectorAll('[data-go]').forEach(node => { node.href = links[node.dataset.go]; });
    picker.value = tag;
  }
  const preferences = navigator.languages?.length ? navigator.languages : [navigator.language];
  render(match(initialURL.searchParams.get('lang')) || Array.from(preferences,match).find(Boolean) || 'en');
  document.getElementById('switch').hidden = false;
  picker.addEventListener('change', () => {
    if (!has(picker.value)) return;
    render(picker.value);
    if (initialURL.protocol === 'https:' || initialURL.protocol === 'http:') {
      const current = new URL(location.href);
      current.searchParams.set('lang',picker.value);
      history.replaceState(null, '', current.href);
    }
  });
})();
