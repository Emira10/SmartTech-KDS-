// Inventory List Management

let currentInventorySearch = '';

async function loadInventory(search = currentInventorySearch) {
    const tbody = document.getElementById("envanterTableBody");
    if (!tbody) return;

    currentInventorySearch = search;

    try {
        const searchParam = search ? `?search=${encodeURIComponent(search)}` : '';
        const res = await fetch(`${API_BASE}/api/dashboard/inventory${searchParam}`);
        const inventory = await res.json();

        if (inventory.length === 0) {
            tbody.innerHTML = `<tr><td colspan="8">${I18N.t('Inventory.Table.Empty')}</td></tr>`;
            if (typeof updateInventoryStats === 'function') updateInventoryStats([]);
            if (typeof displayPurchaseOrderSuggestions === 'function') displayPurchaseOrderSuggestions([]);
            return;
        }

        tbody.innerHTML = inventory.map(item => {
            const orderSuggestion = item.suggestedOrderMin > 0
                ? `${item.suggestedOrderMin}-${item.suggestedOrderMax} ${I18N.t('Inventory.Table.Unit')}`
                : I18N.t('Inventory.Table.NoNeed');

            const rowBorder = item.stockStatus === 'Kritik' || item.stockStatus === 'Tükendi'
                ? 'border-left: 4px solid #f44336;'
                : item.stockStatus === 'Düşük'
                    ? 'border-left: 4px solid #ff9800;'
                    : '';

            return `
                <tr style="${rowBorder}">
                    <td>${item.id}</td>
                    <td style="text-align:left; padding-left:15px;">${item.name}</td>
                    <td>${item.category_name || '-'}</td>
                    <td><span style="font-weight:700; font-size:18px; color:${item.stockColor};">${item.stock}</span></td>
                    <td>${item.monthlySalesRate.toFixed(1)}</td>
                    <td>
                        <span style="background:${item.stockColor}; color:white; padding:5px 12px; border-radius:15px; font-weight:600; font-size:12px;">
                            ${I18N.t('Inventory.Status.' + item.stockStatus)}
                        </span>
                    </td>
                    <td>-</td>
                    <td style="color:${item.suggestedOrderMin > 0 ? '#2962ff' : '#9e9ea4'}; font-weight:600;">
                        ${orderSuggestion}
                    </td>
                </tr>
            `;
        }).join('');

        if (typeof updateInventoryStats === 'function') updateInventoryStats(inventory);
        if (typeof displayPurchaseOrderSuggestions === 'function') displayPurchaseOrderSuggestions(inventory);
        if (typeof displayStockAlerts === 'function') displayStockAlerts(inventory);
    } catch (e) {
        tbody.innerHTML = `<tr><td colspan="8">${I18N.t('Inventory.Table.LoadError')}</td></tr>`;
        console.warn(I18N.t('Inventory.Errors.LoadFailed') + ':', e);
    }
}

function envanterAra() {
    const arama = document.getElementById("envanterArama").value.trim();
    loadInventory(arama);
}

// Initialize on DOMContentLoaded
document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("envanterTableBody")) {
        loadInventory();
    }
});
