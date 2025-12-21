// Inventory Stock Alerts

function displayStockAlerts(inventory) {
    const alertsDiv = document.getElementById("stokUyarilari");
    if (!alertsDiv) return;

    const criticalItems = inventory.filter(item =>
        item.stockStatus === 'Kritik' || item.stockStatus === 'Tükendi'
    ).slice(0, 5);

    if (criticalItems.length === 0) {
        alertsDiv.innerHTML = `
            <div style="background:#1d2634; padding:15px; border-radius:5px; border-left:4px solid #4caf50;">
                <h3 style="color:#4caf50; margin:0 0 5px 0;">${I18N.t('Inventory.Alerts.GoodStatus')}</h3>
                <p style="color:#9e9ea4; margin:0;">${I18N.t('Inventory.Alerts.NoCritical')}</p>
            </div>
        `;
        return;
    }

    alertsDiv.innerHTML = `
        <div style="background:#1d2634; padding:15px; border-radius:5px; border-left:4px solid #f44336;">
            <h3 style="color:#f44336; margin:0 0 10px 0;">${I18N.t('Inventory.Alerts.CriticalTitle')}</h3>
            ${criticalItems.map(item => `
                <div style="background:#0f1620; padding:10px; margin-bottom:8px; border-radius:3px;">
                    <span style="color:white; font-weight:600;">${item.name}</span>
                    <span style="color:#9e9ea4; margin-left:15px;">${I18N.t('Inventory.Alerts.Stock')}: <span style="color:#f44336; font-weight:700;">${item.stock}</span></span>
                </div>
            `).join('')}
        </div>
    `;
}
