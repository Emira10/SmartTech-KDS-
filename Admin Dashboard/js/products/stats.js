// Product Statistics

async function loadProductStats() {
    const statsDiv = document.getElementById("urunStats");
    if (!statsDiv) return;

    try {
        const res = await fetch(`${API_BASE}/api/products/stats/summary`);
        const stats = await res.json();
        const t = (window.I18N && typeof window.I18N.t === 'function') ? window.I18N.t : (k) => k;
        const lang = localStorage.getItem('language') || 'tr';
        const locale = lang === 'en' ? 'en-US' : 'tr-TR';

        statsDiv.innerHTML = `
            <div style="display:grid; grid-template-columns: repeat(6, 1fr); gap:15px; margin-bottom:20px;">
                <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #2962ff;">
                    <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">${t('Products.Stats.TotalProducts')}</div>
                    <div style="color:#2962ff; font-size:24px; font-weight:700;">${stats.totalProducts || 0}</div>
                </div>
                <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #4caf50;">
                    <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">${t('Products.Stats.ActiveProducts')}</div>
                    <div style="color:#4caf50; font-size:24px; font-weight:700;">${stats.activeProducts || 0}</div>
                </div>
                <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #ff9800;">
                    <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">${t('Products.Stats.LowStock')}</div>
                    <div style="color:#ff9800; font-size:24px; font-weight:700;">${stats.lowStockProducts || 0}</div>
                </div>
                <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #9c27b0;">
                    <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">${t('Products.Stats.TotalStock')}</div>
                    <div style="color:#9c27b0; font-size:24px; font-weight:700;">${(stats.totalStock || 0).toLocaleString(locale)}</div>
                </div>
                <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #ff6d00;">
                    <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">${t('Products.Stats.InventoryValue')}</div>
                    <div style="color:#ff6d00; font-size:20px; font-weight:700;">${(stats.totalInventoryValue || 0).toLocaleString(locale)} ₺</div>
                </div>
                <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #00bcd4;">
                    <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">${t('Products.Stats.AveragePrice')}</div>
                    <div style="color:#00bcd4; font-size:20px; font-weight:700;">${(stats.averagePrice || 0).toLocaleString(locale)} ₺</div>
                </div>
            </div>
        `;
    } catch (e) {
        console.warn("Ürün istatistikleri yüklenemedi:", e);
    }
}

// Dashboard Stats
async function loadDashboardStats() {
    try {
        const res = await fetch(`${API_BASE}/api/dashboard/stats`);
        const stats = await res.json();

        // Update card values
        const productsCard = document.querySelector('.card.blue h1');
        const categoriesCard = document.querySelector('.card.orange h1');
        const customersCard = document.querySelector('.card.green h1');
        const alertsCard = document.querySelector('.card.red h1');

        if (productsCard) productsCard.textContent = stats.products || 0;
        if (categoriesCard) categoriesCard.textContent = stats.categories || 0;
        if (customersCard) customersCard.textContent = stats.customers || 0;
        if (alertsCard) alertsCard.textContent = stats.alerts || 0;
    } catch (e) {
        console.warn("Dashboard stats yüklenemedi:", e);
    }
}

document.addEventListener("DOMContentLoaded", loadDashboardStats);
