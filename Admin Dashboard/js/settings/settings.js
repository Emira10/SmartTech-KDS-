(function () {
    // If page opened directly via file://, fall back to localhost server base
    const BASE = (location.protocol === 'file:' ? 'http://localhost:3001' : '');
    const SETTINGS_API = BASE + '/api/settings';
    const COMPANY_API = BASE + '/api/company';

    function qs(id) { return document.getElementById(id); }
    function setStatus(el, msg, ok) {
        if (!el) return;
        el.textContent = msg;
        el.style.color = ok ? 'var(--success-color, green)' : 'var(--danger-color, #c00)';
        if (msg) {
            setTimeout(() => { el.textContent = ''; }, 4000);
        }
    }

    async function fetchAllSettings() {
        // Still used for language (settings table) – company now separate
        try {
            const res = await fetch(SETTINGS_API);
            if (!res.ok) throw new Error('Ayarlar alınamadı');
            const data = await res.json();
            const map = {};
            data.forEach(r => map[r.key] = r.value);
            return map;
        } catch (e) {
            console.error(e);
            return {};
        }
    }

    async function saveSetting(key, value) {
        const res = await fetch(SETTINGS_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ key, value })
        });
        if (!res.ok) throw new Error('Kaydetme hatası: ' + key);
        return res.json();
    }

    async function initLanguage(settings) {
        const select = qs('languageSelect');
        const statusEl = qs('languageStatus');
        if (!select) return;
        const stored = settings.language || localStorage.getItem('language');
        if (stored) { select.value = stored; }
        qs('saveLanguageBtn').addEventListener('click', async () => {
            const val = select.value;
            try {
                await saveSetting('language', val);
                localStorage.setItem('language', val);
                setStatus(statusEl, 'Dil kaydedildi.', true);
                // Refresh page to apply new language across all partials
                setTimeout(() => { location.reload(); }, 300);
            } catch (e) {
                setStatus(statusEl, e.message, false);
            }
        });
    }

    async function initCompany() {
        const form = qs('companyForm');
        if (!form) return;
        const statusEl = qs('companyStatus');
        const map = {
            companyName: 'name',
            companyAddress: 'address',
            companyTax: 'tax_number',
            companyPhone: 'phone',
            companyWebsite: 'website'
        };
        // Fetch existing company data
        try {
            const res = await fetch(COMPANY_API);
            if (res.ok) {
                const data = await res.json();
                Object.entries(map).forEach(([domId, key]) => {
                    if (data[key]) qs(domId).value = data[key];
                });
            }
        } catch (e) {
            console.warn('Company fetch failed:', e.message);
        }
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const payload = {};
            Object.entries(map).forEach(([domId, key]) => {
                payload[key] = qs(domId).value.trim();
            });
            try {
                const res = await fetch(COMPANY_API, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                if (!res.ok) throw new Error('Şirket güncelleme hatası');
                await res.json();
                setStatus(statusEl, 'Şirket bilgileri kaydedildi.', true);
            } catch (err) {
                setStatus(statusEl, 'Hata: ' + err.message, false);
            }
        });
    }

    function triggerDownload(filename, content) {
        const blob = new Blob([content], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
            URL.revokeObjectURL(url);
            a.remove();
        }, 1000);
    }

    async function initBackup() {
        const btn = qs('backupBtn');
        const statusEl = qs('backupStatus');
        if (!btn) return;
        btn.addEventListener('click', async () => {
            btn.disabled = true;
            setStatus(statusEl, 'Yedek oluşturuluyor...', true);
            try {
                const res = await fetch(SETTINGS_API + '/backup');
                if (!res.ok) throw new Error('Yedek alınamadı');
                const data = await res.json();
                const ts = new Date().toISOString().replace(/[:.]/g, '-');
                triggerDownload('backup-' + ts + '.json', JSON.stringify(data, null, 2));
                setStatus(statusEl, 'Yedek indirildi.', true);
            } catch (e) {
                setStatus(statusEl, e.message, false);
            } finally {
                btn.disabled = false;
            }
        });
    }

    async function init() {
        const settings = await fetchAllSettings();
        initLanguage(settings);
        initCompany();
        initBackup();
    }

    document.addEventListener('DOMContentLoaded', init);
})();
