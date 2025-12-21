// Clean i18n utility with server fallback
(function () {
    const DEFAULT_LANG = 'tr';
    const BASE = (location.protocol === 'file:' ? 'http://localhost:3001' : '');
    let currentLang = DEFAULT_LANG;
    let dict = {};

    async function getLang() {
        const l = localStorage.getItem('language');
        if (l) return l;
        try {
            const res = await fetch(BASE + '/api/settings/language');
            if (res.ok) {
                const row = await res.json();
                if (row && row.value) {
                    localStorage.setItem('language', row.value);
                    return row.value;
                }
            }
        } catch (e) { }
        return DEFAULT_LANG;
    }

    async function loadLocale(lang) {
        try {
            const url = `${BASE}/js/locales/${lang}.json`;
            const res = await fetch(url);
            if (!res.ok) throw new Error('Locale not found: ' + lang);
            dict = await res.json();
            currentLang = lang;
        } catch (e) {
            console.warn('i18n load failed:', e.message);
            dict = {}; currentLang = DEFAULT_LANG;
        }
    }

    function t(key) {
        return (dict && dict[key]) || key;
    }

    function apply() {
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            const val = t(key);
            if (el.hasAttribute('data-i18n-placeholder')) {
                el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
            }
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                // do not replace input value
            } else {
                el.textContent = val;
            }
        });
        // Also translate placeholders for inputs/textareas that only have data-i18n-placeholder
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const phKey = el.getAttribute('data-i18n-placeholder');
            if (phKey) {
                el.setAttribute('placeholder', t(phKey));
            }
        });
        document.querySelectorAll('option[data-i18n]').forEach(opt => {
            opt.textContent = t(opt.getAttribute('data-i18n'));
        });
    }

    async function init() {
        const lang = await getLang();
        await loadLocale(lang);
        apply();
    }

    window.I18N = { init, t, loadLocale, apply, getLang };
    document.addEventListener('DOMContentLoaded', init);
})();
