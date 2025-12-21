// Category List Management

let currentKategoriSearch = '';

async function refreshKategoriList(search = currentKategoriSearch) {
    const table = document.querySelector("#kategoriler tbody");
    if (!table) return; // table not present on this view

    currentKategoriSearch = search;

    try {
        const searchParam = search ? `&search=${encodeURIComponent(search)}` : '';
        const res = await fetch(`${API_BASE}/api/categories?withStats=true${searchParam}`);
        const rows = await res.json();
        table.innerHTML = "";

        if (rows.length === 0) {
            table.innerHTML = '<tr><td colspan="7">Henüz kategori eklenmemiş</td></tr>';
            return;
        }

        rows.forEach(r => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${r.id}</td>
                <td>${r.name}</td>
                <td>${r.description}</td>
                <td><span style="background:#2962ff; padding:5px 10px; border-radius:3px; font-weight:600;">${r.product_count || 0}</span></td>
                <td><span style="background:#4caf50; padding:5px 10px; border-radius:3px; font-weight:600;">${r.total_sales || 0}</span></td>
                <td><span style="background:#ff6d00; padding:5px 10px; border-radius:3px; font-weight:600;">${(r.total_revenue || 0).toLocaleString('tr-TR')} ₺</span></td>
                <td><button data-id="${r.id}" style="padding:5px 10px; background:#f44336; color:white; border:none; border-radius:3px; cursor:pointer;">${I18N.t('Common.Delete')}</button></td>
            `;
            const btn = tr.querySelector("button");
            btn.addEventListener("click", () => kategoriSil(r.id));
            table.appendChild(tr);
        });

        updateKategoriStats(rows);
    } catch (e) {
        console.warn("Kategori listesi yüklenemedi:", e);
        table.innerHTML = '<tr><td colspan="7">Yüklenirken hata oluştu</td></tr>';
    }
}

function kategoriAra() {
    const arama = document.getElementById("kategoriArama").value.trim();
    refreshKategoriList(arama);
}

// Initialize on DOMContentLoaded
document.addEventListener("DOMContentLoaded", function () {
    if (document.querySelector("#kategoriler tbody")) {
        refreshKategoriList();
        if (typeof loadCategorySalesPieChart === 'function') loadCategorySalesPieChart();
        if (typeof loadCategorySalesBarChart === 'function') loadCategorySalesBarChart();
    }
});
