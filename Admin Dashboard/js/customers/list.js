// Customer List Management

async function refreshMusteriList() {
    const table = document.querySelector("#musteriler tbody");
    if (!table) return;
    try {
        const res = await fetch(`${API_BASE}/api/customers?withStats=true`);
        const rows = await res.json();
        table.innerHTML = "";

        if (rows.length === 0) {
            table.innerHTML = `<tr><td colspan="9">${I18N.t('Customers.Table.Empty')}</td></tr>`;
            return;
        }

        rows.forEach(r => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${r.id}</td>
                <td>${r.full_name ?? ""}</td>
                <td>${r.email ?? ""}</td>
                <td>${r.phone ?? ""}</td>
                <td>${r.address ?? ""}</td>
                <td><span style="background:#2962ff; padding:5px 10px; border-radius:3px; font-weight:600;">${r.total_orders || 0}</span></td>
                <td><span style="background:#4caf50; padding:5px 10px; border-radius:3px; font-weight:600;">${r.total_items || 0}</span></td>
                <td><span style="background:#ff6d00; padding:5px 10px; border-radius:3px; font-weight:600;">${(r.total_spent || 0).toLocaleString(localStorage.getItem('language') || 'tr')} ₺</span></td>
                <td>
                    <button onclick="viewCustomerOrders(${r.id}, '${r.full_name}')" style="padding:5px 10px; background:#2962ff; color:white; border:none; border-radius:3px; cursor:pointer; margin:2px;">${I18N.t('Customers.Actions.Orders')}</button>
                    <button onclick="musteriSil(${r.id})" style="padding:5px 10px; background:#f44336; color:white; border:none; border-radius:3px; cursor:pointer; margin:2px;">${I18N.t('Common.Delete')}</button>
                </td>
            `;
            table.appendChild(tr);
        });

        updateMusteriStats(rows);
    } catch (e) {
        console.warn(I18N.t('Customers.Errors.ListFailed') + ':', e);
        table.innerHTML = `<tr><td colspan="9">${I18N.t('Customers.Table.LoadError')}</td></tr>`;
    }
}

async function musteriEkle() {
    const adSoyad = document.getElementById("musteriAdSoyad");
    const email = document.getElementById("musteriEmail");
    const telefon = document.getElementById("musteriTelefon");
    const adres = document.getElementById("musteriAdres");
    if (!adSoyad) return;
    const payload = {
        full_name: adSoyad.value.trim(),
        email: email?.value.trim() || null,
        phone: telefon?.value.trim() || null,
        address: adres?.value.trim() || null
    };
    if (!payload.full_name) return;
    try {
        await fetch(`${API_BASE}/api/customers`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        if (adSoyad) adSoyad.value = "";
        if (email) email.value = "";
        if (telefon) telefon.value = "";
        if (adres) adres.value = "";
        await refreshMusteriList();
    } catch (e) {
        console.warn("Müşteri eklenemedi:", e);
    }
}

async function musteriSil(id) {
    try {
        await fetch(`${API_BASE}/api/customers/${id}`, { method: "DELETE" });
        await refreshMusteriList();
    } catch (e) {
        console.warn("Müşteri silinemedi:", e);
    }
}

document.addEventListener("DOMContentLoaded", refreshMusteriList);
