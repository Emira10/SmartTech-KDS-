// Customer Statistics

function updateMusteriStats(customers) {
    const statsDiv = document.getElementById("musteriStats");
    if (!statsDiv) return;

    const totalCustomers = customers.length;
    const totalOrders = customers.reduce((sum, c) => sum + (c.total_orders || 0), 0);
    const totalItems = customers.reduce((sum, c) => sum + (c.total_items || 0), 0);
    const totalRevenue = customers.reduce((sum, c) => sum + (c.total_spent || 0), 0);

    let lang = 'tr';
    try { lang = localStorage.getItem('language') || 'tr'; } catch (e) { }
    statsDiv.innerHTML = `
        <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:15px; margin-bottom:20px;">
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #2962ff;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">${I18N.t('Customers.Stats.TotalCustomers')}</div>
                <div style="color:#2962ff; font-size:24px; font-weight:700;">${totalCustomers}</div>
            </div>
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #4caf50;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">${I18N.t('Customers.Stats.TotalOrders')}</div>
                <div style="color:#4caf50; font-size:24px; font-weight:700;">${totalOrders}</div>
            </div>
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #ff9800;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">${I18N.t('Customers.Stats.TotalItems')}</div>
                <div style="color:#ff9800; font-size:24px; font-weight:700;">${totalItems}</div>
            </div>
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #ff6d00;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">${I18N.t('Customers.Stats.TotalRevenue')}</div>
                <div style="color:#ff6d00; font-size:24px; font-weight:700;">${totalRevenue.toLocaleString(lang)} ₺</div>
            </div>
        </div>
    `;
}
