// Category CRUD Operations

async function kategoriEkle() {
    const adInput = document.getElementById("kategoriAdi");
    const aciklamaInput = document.getElementById("kategoriAciklama");
    if (!adInput || !aciklamaInput) return;
    const ad = adInput.value.trim();
    const aciklama = aciklamaInput.value.trim();
    if (!ad || !aciklama) return;
    try {
        await fetch(`${API_BASE}/api/categories`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: ad, description: aciklama })
        });
        adInput.value = "";
        aciklamaInput.value = "";
        await refreshKategoriList();
    } catch (e) {
        console.warn("Kategori eklenemedi:", e);
    }
}

async function kategoriSil(idOrBtn) {
    // Backward compatibility: if a button element is passed
    if (typeof idOrBtn !== "number" && idOrBtn?.closest) {
        idOrBtn.closest("tr")?.remove();
        if (typeof guncelleKategoriStats === "function") {
            guncelleKategoriStats();
        }
        return;
    }
    const id = idOrBtn;
    try {
        await fetch(`${API_BASE}/api/categories/${id}`, { method: "DELETE" });
        await refreshKategoriList();
    } catch (e) {
        console.warn(I18N.t('Categories.Errors.DeleteFailed') + ':', e);
    }
}
