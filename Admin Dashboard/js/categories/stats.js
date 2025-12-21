// Category Statistics

function updateKategoriStats(categories) {
    const statsDiv = document.getElementById("kategoriStats");
    if (!statsDiv) return;

    const totalCategories = categories.length;
    const totalProducts = categories.reduce((sum, cat) => sum + (cat.product_count || 0), 0);
    const totalSales = categories.reduce((sum, cat) => sum + (cat.total_sales || 0), 0);
    const totalRevenue = categories.reduce((sum, cat) => sum + (cat.total_revenue || 0), 0);

    let lang = 'tr';
    try { lang = localStorage.getItem('language') || 'tr'; } catch (e) { }
    statsDiv.innerHTML = `
        <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:15px; margin-bottom:20px;">
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #2962ff;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">${I18N.t('Categories.Stats.TotalCategories')}</div>
                <div style="color:#2962ff; font-size:24px; font-weight:700;">${totalCategories}</div>
            </div>
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #4caf50;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">${I18N.t('Categories.Stats.TotalProducts')}</div>
                <div style="color:#4caf50; font-size:24px; font-weight:700;">${totalProducts}</div>
            </div>
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #ff9800;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">${I18N.t('Categories.Stats.TotalSales')}</div>
                <div style="color:#ff9800; font-size:24px; font-weight:700;">${totalSales}</div>
            </div>
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #ff6d00;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">${I18N.t('Categories.Stats.TotalRevenue')}</div>
                <div style="color:#ff6d00; font-size:24px; font-weight:700;">${totalRevenue.toLocaleString(lang)} ₺</div>
            </div>
        </div>
    `;
}
