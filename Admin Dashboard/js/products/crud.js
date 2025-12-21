// Product CRUD Operations

async function addUrun() {
    const nameEl = document.getElementById("urunName");
    const categoryEl = document.getElementById("urunCategory");
    const priceEl = document.getElementById("urunPrice");
    const costEl = document.getElementById("urunCost");
    const stockEl = document.getElementById("urunStock");
    const statusEl = document.getElementById("urunStatus");
    const descEl = document.getElementById("urunDescription");

    if (!nameEl || !priceEl) return;

    const payload = {
        name: nameEl.value.trim(),
        category_id: categoryEl?.value ? parseInt(categoryEl.value) : null,
        price: parseFloat(priceEl.value),
        cost: costEl?.value ? parseFloat(costEl.value) : 0,
        stock: stockEl?.value ? parseInt(stockEl.value) : 0,
        is_active: statusEl?.value ? parseInt(statusEl.value) : 1,
        description: descEl?.value.trim() || null
    };

    if (!payload.name || isNaN(payload.price)) {
        alert("Ürün adı ve fiyat gereklidir!");
        return;
    }

    try {
        await fetch(`${API_BASE}/api/products`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        if (nameEl) nameEl.value = "";
        if (categoryEl) categoryEl.value = "";
        if (priceEl) priceEl.value = "";
        if (costEl) costEl.value = "";
        if (stockEl) stockEl.value = "";
        if (statusEl) statusEl.value = "1";
        if (descEl) descEl.value = "";
        await refreshUrunlerList();
    } catch (e) {
        console.warn("Ürün eklenemedi:", e);
        alert("Ürün eklenirken hata oluştu!");
    }
}

async function updateUrun(id) {
    const nameEl = document.getElementById(`urunName_${id}`);
    const categoryEl = document.getElementById(`urunCategory_${id}`);
    const priceEl = document.getElementById(`urunPrice_${id}`);
    const costEl = document.getElementById(`urunCost_${id}`);
    const stockEl = document.getElementById(`urunStock_${id}`);
    const statusEl = document.getElementById(`urunStatus_${id}`);
    const descEl = document.getElementById(`urunDesc_${id}`);

    if (!nameEl || !priceEl) return;

    const payload = {
        name: nameEl.value.trim(),
        category_id: categoryEl?.value ? parseInt(categoryEl.value) : null,
        price: parseFloat(priceEl.value),
        cost: costEl?.value ? parseFloat(costEl.value) : 0,
        stock: stockEl?.value ? parseInt(stockEl.value) : 0,
        is_active: statusEl?.value ? parseInt(statusEl.value) : 1,
        description: descEl?.value.trim() || null
    };

    if (!payload.name || isNaN(payload.price)) {
        alert("Ürün adı ve fiyat gereklidir!");
        return;
    }

    try {
        await fetch(`${API_BASE}/api/products/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        await refreshUrunlerList();
        alert("Ürün güncellendi!");
    } catch (e) {
        console.warn("Ürün güncellenemedi:", e);
        alert("Ürün güncellenirken hata oluştu!");
    }
}

async function deleteUrun(id) {
    const confirmed = await showConfirmDialog("Bu ürünü silmek istediğinizden emin misiniz?");
    if (!confirmed) return;
    try {
        await fetch(`${API_BASE}/api/products/${id}`, { method: "DELETE" });
        await refreshUrunlerList();
    } catch (e) {
        console.warn("Ürün silinemedi:", e);
        alert("Ürün silinirken hata oluştu!");
    }
}
