// Product List Management with Pagination & Sorting

let categoriesForDropdown = [];
let currentProductPage = 1;
let currentSortBy = 'id';
let currentSortOrder = 'asc';

async function loadCategoriesForDropdown() {
    try {
        const res = await fetch(`${API_BASE}/api/categories`);
        categoriesForDropdown = await res.json();
        const sel = document.getElementById("urunCategory");
        if (sel) {
            sel.innerHTML = '<option value="">Kategori Seçin</option>';
            categoriesForDropdown.forEach(cat => {
                sel.innerHTML += `<option value="${cat.id}">${cat.name}</option>`;
            });
        }
    } catch (e) {
        console.warn("Kategoriler yüklenemedi:", e);
    }
}

async function refreshUrunlerList(page = currentProductPage, sortBy = currentSortBy, sortOrder = currentSortOrder) {
    const tbody = document.getElementById("urunlerTableBody");
    if (!tbody) return;

    currentProductPage = page;
    currentSortBy = sortBy;
    currentSortOrder = sortOrder;

    try {
        const [productsRes, categoriesRes] = await Promise.all([
            fetch(`${API_BASE}/api/products?page=${page}&limit=20&sortBy=${sortBy}&sortOrder=${sortOrder}`),
            fetch(`${API_BASE}/api/categories`)
        ]);
        const productsData = await productsRes.json();
        const categories = await categoriesRes.json();

        // Load product statistics
        if (typeof loadProductStats === 'function') loadProductStats();

        const products = productsData.data || [];
        const pagination = productsData.pagination || {};

        const categoryMap = {};
        categories.forEach(cat => categoryMap[cat.id] = cat.name);

        // Update sort indicators
        document.querySelectorAll('th span[id^="sort-"]').forEach(span => span.textContent = '');
        const sortSpan = document.getElementById(`sort-${sortBy}`);
        if (sortSpan) {
            sortSpan.textContent = sortOrder === 'asc' ? ' ▲' : ' ▼';
        }

        if (products.length === 0) {
            tbody.innerHTML = '<tr><td colspan="9">Henüz ürün eklenmemiş</td></tr>';
            renderPagination(pagination);
            return;
        }

        tbody.innerHTML = products.map(p => {
            const categoryOptions = categories.map(cat =>
                `<option value="${cat.id}" ${cat.id === p.category_id ? 'selected' : ''}>${cat.name}</option>`
            ).join('');
            const isLowStock = p.stock <= 10;
            const rowBorder = isLowStock ? 'border-left: 3px solid #ff9800;' : '';
            return `
            <tr style="${p.is_active ? '' : 'opacity:0.6;'}${rowBorder}">
                <td>${p.id}</td>
                <td><input type="text" id="urunName_${p.id}" value="${p.name}" style="background:#0f1620; color:white; border:1px solid #2962ff; padding:5px; width:100%;"></td>
                <td>
                    <select id="urunCategory_${p.id}" style="background:#0f1620; color:white; border:1px solid #2962ff; padding:5px; width:100%;">
                        <option value="">-</option>
                        ${categoryOptions}
                    </select>
                </td>
                <td><input type="number" id="urunPrice_${p.id}" value="${p.price}" step="0.01" style="background:#0f1620; color:white; border:1px solid #2962ff; padding:5px; width:80px;"> ₺</td>
                <td><input type="number" id="urunCost_${p.id}" value="${p.cost || 0}" step="0.01" style="background:#0f1620; color:white; border:1px solid #2962ff; padding:5px; width:80px;"> ₺</td>
                <td><input type="number" id="urunStock_${p.id}" value="${p.stock}" style="background:#0f1620; color:${isLowStock ? '#ff9800' : 'white'}; border:1px solid ${isLowStock ? '#ff9800' : '#2962ff'}; padding:5px; width:60px;"></td>
                <td>
                    <select id="urunStatus_${p.id}" style="background:#0f1620; color:white; border:1px solid #2962ff; padding:5px; width:100%;">
                        <option value="1" ${p.is_active ? 'selected' : ''}>${I18N.t('Common.Active')}</option>
                        <option value="0" ${!p.is_active ? 'selected' : ''}>${I18N.t('Common.Inactive')}</option>
                    </select>
                </td>
                <td><input type="text" id="urunDesc_${p.id}" value="${p.description || ''}" style="background:#0f1620; color:white; border:1px solid #2962ff; padding:5px; width:100%;"></td>
                <td>
                    <button type="button" onclick="updateUrun(${p.id})" style="padding:5px 10px; background:#4caf50; color:white; border:none; border-radius:3px; cursor:pointer; margin:2px;">${I18N.t('Common.Update')}</button>
                    <button type="button" onclick="deleteUrun(${p.id})" style="padding:5px 10px; background:#f44336; color:white; border:none; border-radius:3px; cursor:pointer; margin:2px;">${I18N.t('Common.Delete')}</button>
                </td>
            </tr>
            `;
        }).join('');

        renderPagination(pagination);
    } catch (e) {
        tbody.innerHTML = '<tr><td colspan="9">Yüklenirken hata oluştu</td></tr>';
        console.warn("Ürünler yüklenemedi:", e);
    }
}

function renderPagination(pagination) {
    const container = document.getElementById("paginationControls");
    if (!container || !pagination) return;

    const { page, totalPages, total } = pagination;

    if (totalPages <= 1) {
        container.innerHTML = `<p style="color:#9e9ea4;">Toplam ${total} ürün</p>`;
        return;
    }

    let html = `<p style="color:#9e9ea4; margin-right:15px;">Toplam ${total} ürün - Sayfa ${page} / ${totalPages}</p>`;

    // Previous button
    html += `<button onclick="refreshUrunlerList(${page - 1})" 
             ${page === 1 ? 'disabled' : ''} 
             style="padding:8px 12px; background:${page === 1 ? '#555' : '#2962ff'}; color:white; border:none; border-radius:3px; cursor:${page === 1 ? 'not-allowed' : 'pointer'};">◀ Önceki</button>`;

    // Page numbers
    const maxVisible = 5;
    let startPage = Math.max(1, page - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);

    if (endPage - startPage < maxVisible - 1) {
        startPage = Math.max(1, endPage - maxVisible + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
        html += `<button onclick="refreshUrunlerList(${i})" 
                 style="padding:8px 12px; background:${i === page ? '#ff6d00' : '#2962ff'}; color:white; border:none; border-radius:3px; cursor:pointer; font-weight:${i === page ? '700' : '400'};">${i}</button>`;
    }

    // Next button
    html += `<button onclick="refreshUrunlerList(${page + 1})" 
             ${page === totalPages ? 'disabled' : ''} 
             style="padding:8px 12px; background:${page === totalPages ? '#555' : '#2962ff'}; color:white; border:none; border-radius:3px; cursor:${page === totalPages ? 'not-allowed' : 'pointer'};">Sonraki ▶</button>`;

    container.innerHTML = html;
}

function sortProducts(column) {
    if (currentSortBy === column) {
        currentSortOrder = currentSortOrder === 'asc' ? 'desc' : 'asc';
    } else {
        currentSortBy = column;
        currentSortOrder = 'asc';
    }
    refreshUrunlerList(1, currentSortBy, currentSortOrder);
}

// Initialize on DOMContentLoaded
document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("urunlerTableBody")) {
        loadCategoriesForDropdown();
        refreshUrunlerList();
        if (typeof loadProductSalesChart === 'function') loadProductSalesChart();
        if (typeof loadCategorySalesChart === 'function') loadCategorySalesChart();
    }
});
