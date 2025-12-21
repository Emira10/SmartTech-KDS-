// Inventory Statistics

function updateInventoryStats(inventory) {
    const statsDiv = document.getElementById("envanterStats");
    if (!statsDiv) return;

    const totalProducts = inventory.length;
    const totalStock = inventory.reduce((sum, item) => sum + item.stock, 0);
    const criticalStock = inventory.filter(item => item.stockStatus === 'Kritik' || item.stockStatus === 'Tükendi').length;
    const lowStock = inventory.filter(item => item.stockStatus === 'Düşük').length;
    const totalInventoryValue = inventory.reduce((sum, item) => sum + (item.stock * item.price), 0);
    const needsReorder = inventory.filter(item => item.suggestedOrderMin > 0).length;

    let lang = 'tr';
    try { lang = localStorage.getItem('language') || 'tr'; } catch (e) { }
    statsDiv.innerHTML = `
        <div style="display:grid; grid-template-columns: repeat(6, 1fr); gap:15px; margin-bottom:20px;">
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #2962ff;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">${I18N.t('Inventory.Stats.TotalProducts')}</div>
                <div style="color:#2962ff; font-size:24px; font-weight:700;">${totalProducts}</div>
            </div>
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #4caf50;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">${I18N.t('Inventory.Stats.TotalStock')}</div>
                <div style="color:#4caf50; font-size:24px; font-weight:700;">${totalStock.toLocaleString(lang)}</div>
            </div>
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #f44336;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">${I18N.t('Inventory.Stats.CriticalStatus')}</div>
                <div style="color:#f44336; font-size:24px; font-weight:700;">${criticalStock}</div>
            </div>
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #ff9800;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">${I18N.t('Inventory.Stats.LowStock')}</div>
                <div style="color:#ff9800; font-size:24px; font-weight:700;">${lowStock}</div>
            </div>
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #ff6d00;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">${I18N.t('Inventory.Stats.InventoryValue')}</div>
                <div style="color:#ff6d00; font-size:18px; font-weight:700;">${totalInventoryValue.toLocaleString(lang)} ₺</div>
            </div>
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #9c27b0;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">${I18N.t('Inventory.Stats.NeedsReorder')}</div>
                <div style="color:#9c27b0; font-size:24px; font-weight:700;">${needsReorder}</div>
            </div>
        </div>
    `;
}
