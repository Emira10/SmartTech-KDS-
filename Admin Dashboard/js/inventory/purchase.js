// Inventory Purchase Order Suggestions

function displayPurchaseOrderSuggestions(inventory) {
    const suggestionsDiv = document.getElementById("satinAlmaOnerileri");
    if (!suggestionsDiv) return;

    const suggestions = inventory
        .filter(item => item.suggestedOrderMin > 0)
        .sort((a, b) => b.suggestedOrderCost - a.suggestedOrderCost)
        .slice(0, 10);

    if (suggestions.length === 0) {
        suggestionsDiv.innerHTML = `
            <div style="background:#1d2634; padding:15px; border-radius:5px; text-align:center; color:#9e9ea4;">
                ${I18N.t('Inventory.Purchase.None')}
            </div>
        `;
        return;
    }

    const totalOrderCost = suggestions.reduce((sum, item) => sum + item.suggestedOrderCost, 0);

    suggestionsDiv.innerHTML = `
        <div style="background:#1d2634; padding:15px; border-radius:5px; margin-bottom:15px; border:2px solid #2962ff;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <div>
                    <span style="color:#9e9ea4; font-size:14px;">${I18N.t('Inventory.Purchase.TotalCostTitle')}</span>
                    <div style="color:#2962ff; font-size:28px; font-weight:700; margin-top:5px;">
                        ${totalOrderCost.toLocaleString(localStorage.getItem('language') || 'tr')} ₺
                    </div>
                </div>
                <div style="color:#9e9ea4; font-size:14px;">
                    ${suggestions.length} ${I18N.t('Inventory.Purchase.ItemsSuggestion')}
                </div>
            </div>
        </div>
        
        <table border="1" cellpadding="10" cellspacing="0"
            style="width:100%; background:#1d2634; color:white; border-collapse: collapse; text-align:center;">
            <thead style="background:#2962ff;">
                <tr>
                    <th>${I18N.t('Inventory.Purchase.Table.Product')}</th>
                    <th>${I18N.t('Inventory.Purchase.Table.CurrentStock')}</th>
                    <th>${I18N.t('Inventory.Purchase.Table.MonthlySales')}</th>
                    <th>${I18N.t('Inventory.Purchase.Table.RecommendedOrder')}</th>
                    <th>${I18N.t('Inventory.Purchase.Table.UnitCost')}</th>
                    <th>${I18N.t('Inventory.Purchase.Table.EstimatedAmount')}</th>
                    <th>${I18N.t('Inventory.Purchase.Table.Priority')}</th>
                </tr>
            </thead>
            <tbody>
                ${suggestions.map((item, index) => {
        const avgOrder = Math.ceil((item.suggestedOrderMin + item.suggestedOrderMax) / 2);
        const priority = item.monthsOfStock < 2 ? I18N.t('Inventory.Purchase.Priority.Urgent') : item.monthsOfStock < 4 ? I18N.t('Inventory.Purchase.Priority.High') : I18N.t('Inventory.Purchase.Priority.Normal');
        const priorityColor = priority === 'Acil' ? '#f44336' : priority === 'Yüksek' ? '#ff9800' : '#4caf50';

        return `
                        <tr style="border-bottom:1px solid #2a3f5f;">
                            <td style="text-align:left; padding-left:15px; font-weight:600;">${item.name}</td>
                            <td>${item.stock}</td>
                            <td>${item.monthlySalesRate.toFixed(1)}</td>
                            <td style="color:#2962ff; font-weight:700;">
                                ${item.suggestedOrderMin}-${item.suggestedOrderMax} ${I18N.t('Inventory.Unit.Items')}
                                <div style="color:#9e9ea4; font-size:12px; font-weight:400;">(${I18N.t('Inventory.Purchase.Table.Average')}: ${avgOrder})</div>
                            </td>
                            <td>${(item.cost || item.price * 0.6).toLocaleString(localStorage.getItem('language') || 'tr')} ₺</td>
                            <td style="color:#ff6d00; font-weight:700;">
                                ${item.suggestedOrderCost.toLocaleString(localStorage.getItem('language') || 'tr')} ₺
                            </td>
                            <td>
                                <span style="background:${priorityColor}; color:white; padding:4px 10px; border-radius:12px; font-size:12px; font-weight:600;">
                                    ${priority}
                                </span>
                            </td>
                        </tr>
                    `;
    }).join('')}
            </tbody>
        </table>
    `;
}
