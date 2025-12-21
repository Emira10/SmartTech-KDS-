// Customer Orders Modal

async function viewCustomerOrders(customerId, customerName) {
    const modal = document.getElementById("customerOrdersModal");
    const modalTitle = document.getElementById("modalCustomerName");
    const ordersList = document.getElementById("ordersList");

    if (!modal || !modalTitle || !ordersList) return;

    modalTitle.textContent = `${customerName} - ${I18N.t('Customers.Orders.History')}`;
    ordersList.innerHTML = `<p style="color:#9e9ea4; text-align:center;">${I18N.t('Customers.Orders.Loading')}</p>`;
    modal.style.display = 'block';

    try {
        const res = await fetch(`${API_BASE}/api/customers/${customerId}/orders`);
        const orders = await res.json();

        if (orders.length === 0) {
            ordersList.innerHTML = `<p style="color:#9e9ea4; text-align:center;">${I18N.t('Customers.Orders.Empty')}</p>`;
            return;
        }

        const ordersHtml = `
            <table border="1" cellpadding="10" cellspacing="0" style="width:100%; background:#0f1620; color:white; border-collapse: collapse; text-align:center;">
                <thead style="background:#2962ff;">
                    <tr>
                        <th>${I18N.t('Customers.Orders.Table.OrderID')}</th>
                        <th>${I18N.t('Customers.Orders.Table.ProductName')}</th>
                        <th>${I18N.t('Customers.Orders.Table.Quantity')}</th>
                        <th>${I18N.t('Customers.Orders.Table.TotalPrice')}</th>
                        <th>${I18N.t('Customers.Orders.Table.Date')}</th>
                    </tr>
                </thead>
                <tbody>
                    ${orders.map(order => `
                        <tr>
                            <td>${order.id}</td>
                            <td>${order.product_name}</td>
                            <td><span style="background:#4caf50; padding:5px 10px; border-radius:3px; font-weight:600;">${order.quantity}</span></td>
                            <td><span style="background:#ff6d00; padding:5px 10px; border-radius:3px; font-weight:600;">${order.total_price.toLocaleString(localStorage.getItem('language') || 'tr')} ₺</span></td>
                            <td>${new Date(order.sale_date).toLocaleDateString(localStorage.getItem('language') || 'tr', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            <div style="margin-top:20px; padding:15px; background:#1d2634; border-radius:5px; border:2px solid #2962ff;">
                <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:15px;">
                    <div>
                        <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">${I18N.t('Customers.Orders.Stats.TotalOrders')}</div>
                        <div style="color:#2962ff; font-size:20px; font-weight:700;">${orders.length}</div>
                    </div>
                    <div>
                        <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">${I18N.t('Customers.Orders.Stats.TotalItems')}</div>
                        <div style="color:#4caf50; font-size:20px; font-weight:700;">${orders.reduce((sum, o) => sum + o.quantity, 0)}</div>
                    </div>
                    <div>
                        <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">${I18N.t('Customers.Orders.Stats.TotalSpend')}</div>
                        <div style="color:#ff6d00; font-size:20px; font-weight:700;">${orders.reduce((sum, o) => sum + o.total_price, 0).toLocaleString(localStorage.getItem('language') || 'tr')} ₺</div>
                    </div>
                </div>
            </div>
        `;

        ordersList.innerHTML = ordersHtml;
    } catch (e) {
        console.warn(I18N.t('Customers.Errors.OrdersFailed') + ':', e);
        ordersList.innerHTML = `<p style="color:#f44336; text-align:center;">${I18N.t('Customers.Orders.LoadError')}</p>`;
    }
}

function closeOrdersModal() {
    const modal = document.getElementById("customerOrdersModal");
    if (modal) modal.style.display = 'none';
}
