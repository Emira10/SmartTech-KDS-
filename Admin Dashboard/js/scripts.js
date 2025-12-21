// SIDEBAR TOGGLE + Component include
var sidebarOpen = false;
var sidebar = null;

function getSidebar() {
    if (!sidebar) sidebar = document.getElementById("sidebar");
    return sidebar;
}

function includeComponents(callback) {
    const nodes = document.querySelectorAll('[data-include]');
    if (nodes.length === 0) { if (callback) callback(); return; }
    let pending = nodes.length;
    const fallback = () => (
        '<aside id="sidebar">\n' +
        '  <div class="sidebar-title">\n' +
        '    <div class="sidebar-brand"><span class="material-icons-outlined">shopping_cart</span> STOR</div>\n' +
        '    <span class="material-icons-outlined" onclick="closeSidebar()">close</span>\n' +
        '  </div>\n' +
        '  <ul class="sidebar-list">\n' +
        '    <li class="sidebar-list-item"><a href="index.html" style="display:flex;align-items:center;gap:8px;color:inherit;text-decoration:none;"><span class="material-icons-outlined">dashboard</span> Panel</a></li>\n' +
        '    <li class="sidebar-list-item"><a href="urunler.html" style="display:flex;align-items:center;gap:8px;color:inherit;text-decoration:none;"><span class="material-icons-outlined">inventory_2</span> Ürünler</a></li>\n' +
        '    <li class="sidebar-list-item"><a href="kategoriler.html" style="display:flex;align-items:center;gap:8px;color:inherit;text-decoration:none;"><span class="material-icons-outlined">category</span> Kategoriler</a></li>\n' +
        '    <li class="sidebar-list-item"><a href="musteriler.html" style="display:flex;align-items:center;gap:8px;color:inherit;text-decoration:none;"><span class="material-icons-outlined">groups</span> Müşteriler</a></li>\n' +
        '    <li class="sidebar-list-item"><a href="envanter.html" style="display:flex;align-items:center;gap:8px;color:inherit;text-decoration:none;"><span class="material-icons-outlined">fact_check</span> Envanter</a></li>\n' +
        '    <li class="sidebar-list-item"><a href="raporlar.html" style="display:flex;align-items:center;gap:8px;color:inherit;text-decoration:none;"><span class="material-icons-outlined">poll</span> Raporlar</a></li>\n' +
        '    <li class="sidebar-list-item"><a href="ayarlar.html" style="display:flex;align-items:center;gap:8px;color:inherit;text-decoration:none;"><span class="material-icons-outlined">settings</span> Ayarlar</a></li>\n' +
        '  </ul>\n' +
        '</aside>'
    );
    nodes.forEach(node => {
        const file = node.getAttribute('data-include');
        fetch(file).then(r => {
            if (!r.ok) throw new Error('not ok');
            return r.text();
        }).then(html => {
            node.outerHTML = html;
        }).catch(() => {
            node.outerHTML = fallback();
        }).finally(() => {
            pending--; if (pending === 0 && callback) callback();
        });
    });
}

function highlightActiveSidebar() {
    const path = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    const items = document.querySelectorAll('#sidebar .sidebar-list-item');
    items.forEach(li => li.classList.remove('active'));
    document.querySelectorAll('#sidebar .sidebar-list a').forEach(a => {
        const href = (a.getAttribute('href') || '').toLowerCase();
        if (href === path) {
            const li = a.closest('.sidebar-list-item');
            if (li) li.classList.add('active');
        }
    });
    // Close sidebar on link click (mobile)
    document.querySelectorAll('#sidebar a').forEach(a => {
        a.addEventListener('click', () => { try { closeSidebar(); } catch (_) { } });
    });
    // Make whole row clickable: clicking on LI navigates to its anchor
    document.querySelectorAll('#sidebar .sidebar-list-item').forEach(li => {
        li.addEventListener('click', (e) => {
            const a = li.querySelector('a');
            if (!a) return;
            // Avoid double navigation if the actual link was clicked
            if (e.target && (e.target === a || a.contains(e.target))) return;
            const href = a.getAttribute('href');
            if (href) window.location.href = href;
        });
    });
}

function openSidebar() {
    const sb = getSidebar();
    if (sb && !sidebarOpen) {
        sb.classList.add("sidebar-responsive");
        sidebarOpen = true;
    }
}

function closeSidebar() {
    const sb = getSidebar();
    if (sb && sidebarOpen) {
        sb.classList.remove("sidebar-responsive");
        sidebarOpen = false;
    }
}
// --------CHARTS-------

// API Base URL
const API_BASE = "http://localhost:3001";

// 1. Aylık Satış Grafiği (Line Chart) - Will be populated with real data
var monthlySalesChart = null;
var monthlySalesOptions = {
    series: [{
        name: 'Satış',
        data: []
    }],
    chart: {
        height: 350,
        type: 'line',
        background: '#1d2634',
        toolbar: { show: false }
    },
    stroke: {
        curve: 'smooth',
        width: 3
    },
    colors: ['#2962ff'],
    dataLabels: { enabled: false },
    xaxis: {
        categories: [],
        labels: { style: { colors: '#ffffff' } }
    },
    yaxis: {
        labels: {
            style: { colors: '#ffffff' },
            formatter: function (val) { return val.toLocaleString('tr-TR') + ' ₺'; }
        }
    },
    grid: { borderColor: '#444' },
    tooltip: {
        theme: 'dark',
        y: { formatter: function (val) { return val.toLocaleString('tr-TR') + ' ₺'; } }
    }
};

async function loadMonthlySales() {
    try {
        const res = await fetch(`${API_BASE}/api/monthly-sales`);
        const data = await res.json();

        if (data.length > 0) {
            const monthNames = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
            const categories = data.map(item => {
                const [year, month] = item.month.split('-');
                return monthNames[parseInt(month) - 1] + ' ' + year.substring(2);
            });
            const salesData = data.map(item => item.total_sales);

            monthlySalesChart.updateOptions({
                xaxis: { categories: categories }
            });
            monthlySalesChart.updateSeries([{
                name: 'Satış',
                data: salesData
            }]);
        }
    } catch (e) {
        console.warn("Aylık satış verileri yüklenemedi:", e);
    }
}

(function () {
    var el = document.querySelector("#monthly-sales-chart");
    if (el && window.ApexCharts) {
        monthlySalesChart = new ApexCharts(el, monthlySalesOptions);
        monthlySalesChart.render();
        loadMonthlySales();
    }
})();

// 2. En Çok Satan 5 Ürün (Bar Chart) - Will be populated with real data
var topProductsChart = null;
var topProductsOptions = {
    series: [{
        name: 'Satış Adedi',
        data: [1200, 980, 850, 720, 650]
    }],
    chart: {
        type: 'bar',
        height: 350,
        background: '#1d2634',
        toolbar: { show: false }
    },
    plotOptions: {
        bar: {
            borderRadius: 4,
            horizontal: true,
            distributed: true
        }
    },
    colors: ['#2962ff', '#ff6d00', '#4caf50', '#f44336', '#9c27b0'],
    dataLabels: {
        enabled: true,
        style: { colors: ['#ffffff'] }
    },
    xaxis: {
        categories: ['Laptop', 'iPhone 14', 'Kulaklık', 'Tablet', 'Akıllı Saat'],
        labels: { style: { colors: '#ffffff' } }
    },
    yaxis: {
        labels: { style: { colors: '#ffffff' } }
    },
    grid: { borderColor: '#444' },
    tooltip: { theme: 'dark' },
    legend: { show: false }
};

async function loadTopProducts() {
    try {
        const res = await fetch(`${API_BASE}/api/top-products?limit=5`);
        const data = await res.json();

        if (data.length > 0) {
            topProductsOptions.series[0].data = data.map(p => p.total_quantity);
            topProductsOptions.xaxis.categories = data.map(p => p.name);
        }

        const el = document.querySelector("#top-products-chart");
        if (el && window.ApexCharts) {
            if (topProductsChart) {
                topProductsChart.updateOptions(topProductsOptions);
            } else {
                topProductsChart = new ApexCharts(el, topProductsOptions);
                topProductsChart.render();
            }
        }
    } catch (e) {
        console.warn("Top products yüklenemedi:", e);
        // Fallback to default chart
        const el = document.querySelector("#top-products-chart");
        if (el && window.ApexCharts && !topProductsChart) {
            topProductsChart = new ApexCharts(el, topProductsOptions);
            topProductsChart.render();
        }
    }
}

(function () {
    var el = document.querySelector("#top-products-chart");
    if (el) {
        loadTopProducts();
    }
})();

// 3. Düşük Stok (Donut Chart) - Will be populated with real data
var lowStockChart = null;
var lowStockOptions = {
    series: [],
    chart: {
        type: 'donut',
        height: 350,
        background: '#1d2634'
    },
    labels: [],
    colors: ['#f44336', '#ff6d00', '#ffc107', '#ff9800', '#ff5722', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5', '#2196f3'],
    dataLabels: {
        enabled: true,
        style: { colors: ['#ffffff'] }
    },
    legend: {
        position: 'bottom',
        labels: { colors: '#ffffff' }
    },
    tooltip: { theme: 'dark' },
    plotOptions: {
        pie: {
            donut: {
                labels: {
                    show: true,
                    total: {
                        show: true,
                        label: 'Toplam',
                        color: '#ffffff',
                        formatter: function (w) {
                            return w.globals.seriesTotals.reduce((a, b) => a + b, 0) + ' Ürün';
                        }
                    }
                }
            }
        }
    }
};

async function loadLowStockProducts() {
    try {
        const res = await fetch(`${API_BASE}/api/low-stock-products?limit=10`);
        const data = await res.json();

        if (data.length > 0) {
            const labels = data.map(p => p.name);
            const series = data.map(p => p.stock);

            lowStockChart.updateOptions({
                labels: labels
            });
            lowStockChart.updateSeries(series);
        }
    } catch (e) {
        console.warn("Düşük stok verileri yüklenemedi:", e);
    }
}

(function () {
    var el = document.querySelector("#low-stock-chart");
    if (el && window.ApexCharts) {
        lowStockChart = new ApexCharts(el, lowStockOptions);
        lowStockChart.render();
        loadLowStockProducts();
    }
})();

// 4. Yıllık Karşılaştırma (Column Chart) - Will be populated with real data
var yearlyComparisonChart = null;
var yearlyComparisonOptions = {
    series: [],
    chart: {
        type: 'bar',
        height: 350,
        background: '#1d2634',
        toolbar: { show: false }
    },
    plotOptions: {
        bar: {
            horizontal: false,
            columnWidth: '55%',
            borderRadius: 5
        }
    },
    colors: ['#9e9ea4', '#2962ff', '#4caf50', '#ff9800'],
    dataLabels: { enabled: false },
    stroke: {
        show: true,
        width: 2,
        colors: ['transparent']
    },
    xaxis: {
        categories: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'],
        labels: { style: { colors: '#ffffff' } }
    },
    yaxis: {
        labels: {
            style: { colors: '#ffffff' },
            formatter: function (val) { return (val / 1000).toFixed(0) + 'K ₺'; }
        }
    },
    grid: { borderColor: '#444' },
    tooltip: {
        theme: 'dark',
        y: { formatter: function (val) { return val.toLocaleString('tr-TR') + ' ₺'; } }
    },
    legend: {
        position: 'top',
        labels: { colors: '#ffffff' }
    }
};

async function loadYearlyComparison() {
    try {
        const res = await fetch(`${API_BASE}/api/yearly-comparison`);
        const data = await res.json();

        const series = Object.keys(data).map(year => ({
            name: year,
            data: data[year]
        }));

        if (series.length > 0) {
            yearlyComparisonChart.updateSeries(series);
        }
    } catch (e) {
        console.warn("Yıllık karşılaştırma verileri yüklenemedi:", e);
    }
}

(function () {
    var el = document.querySelector("#yearly-comparison-chart");
    if (el && window.ApexCharts) {
        yearlyComparisonChart = new ApexCharts(el, yearlyComparisonOptions);
        yearlyComparisonChart.render();
        loadYearlyComparison();
    }
})();

//Kategori Yönetimi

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
                <td><button data-id="${r.id}" style="padding:5px 10px; background:#f44336; color:white; border:none; border-radius:3px; cursor:pointer;">Sil</button></td>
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

function updateKategoriStats(categories) {
    const statsDiv = document.getElementById("kategoriStats");
    if (!statsDiv) return;

    const totalCategories = categories.length;
    const totalProducts = categories.reduce((sum, cat) => sum + (cat.product_count || 0), 0);
    const totalSales = categories.reduce((sum, cat) => sum + (cat.total_sales || 0), 0);
    const totalRevenue = categories.reduce((sum, cat) => sum + (cat.total_revenue || 0), 0);

    statsDiv.innerHTML = `
        <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:15px; margin-bottom:20px;">
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #2962ff;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">Toplam Kategori</div>
                <div style="color:#2962ff; font-size:24px; font-weight:700;">${totalCategories}</div>
            </div>
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #4caf50;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">Toplam Ürün</div>
                <div style="color:#4caf50; font-size:24px; font-weight:700;">${totalProducts}</div>
            </div>
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #ff9800;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">Toplam Satış</div>
                <div style="color:#ff9800; font-size:24px; font-weight:700;">${totalSales}</div>
            </div>
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #ff6d00;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">Toplam Gelir</div>
                <div style="color:#ff6d00; font-size:24px; font-weight:700;">${totalRevenue.toLocaleString('tr-TR')} ₺</div>
            </div>
        </div>
    `;
}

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
        console.warn("Kategori silinemedi:", e);
    }
}

function kategoriAra() {
    const arama = document.getElementById("kategoriArama").value.trim();
    refreshKategoriList(arama);
}

// Category Charts
async function loadCategorySalesPieChart() {
    const chartElement = document.querySelector("#categorySalesPieChart");
    if (!chartElement) return;

    try {
        const res = await fetch(`${API_BASE}/api/categories?withStats=true`);
        const data = await res.json();

        // Filter categories with sales
        const categoriesWithSales = data.filter(item => item.total_sales > 0);

        if (categoriesWithSales.length === 0) {
            chartElement.innerHTML = '<p style="color:#9e9ea4; text-align:center; padding:50px 0;">Henüz satış verisi bulunmuyor</p>';
            return;
        }

        const categoryNames = categoriesWithSales.map(item => item.name);
        const salesQuantities = categoriesWithSales.map(item => item.total_sales);

        const options = {
            series: salesQuantities,
            chart: {
                type: 'pie',
                height: 350,
                toolbar: {
                    show: false
                },
                background: 'transparent'
            },
            labels: categoryNames,
            colors: ['#2962ff', '#0bb4ff', '#50e991', '#e4d354', '#e4554b', '#b377ff', '#ff6d00'],
            legend: {
                position: 'bottom',
                labels: {
                    colors: '#9e9ea4'
                }
            },
            dataLabels: {
                enabled: true,
                style: {
                    fontSize: '14px',
                    fontWeight: 'bold'
                },
                dropShadow: {
                    enabled: false
                }
            },
            tooltip: {
                theme: 'dark',
                y: {
                    formatter: function (val) {
                        return val + ' adet satış';
                    }
                }
            }
        };

        const chart = new ApexCharts(chartElement, options);
        chart.render();
    } catch (err) {
        console.error('Error loading category sales pie chart:', err);
    }
}

async function loadCategorySalesBarChart() {
    const chartElement = document.querySelector("#categorySalesBarChart");
    if (!chartElement) return;

    try {
        const res = await fetch(`${API_BASE}/api/categories?withStats=true`);
        const data = await res.json();

        // Filter and sort categories by sales
        const categoriesWithSales = data
            .filter(item => item.total_sales > 0)
            .sort((a, b) => b.total_sales - a.total_sales);

        if (categoriesWithSales.length === 0) {
            chartElement.innerHTML = '<p style="color:#9e9ea4; text-align:center; padding:50px 0;">Henüz satış verisi bulunmuyor</p>';
            return;
        }

        const categoryNames = categoriesWithSales.map(item => item.name);
        const salesQuantities = categoriesWithSales.map(item => item.total_sales);
        const revenues = categoriesWithSales.map(item => item.total_revenue);

        const options = {
            series: [{
                name: 'Satış Adedi',
                data: salesQuantities
            }, {
                name: 'Gelir (₺)',
                data: revenues
            }],
            chart: {
                type: 'bar',
                height: 350,
                toolbar: {
                    show: false
                },
                background: 'transparent'
            },
            plotOptions: {
                bar: {
                    borderRadius: 4,
                    horizontal: false,
                    columnWidth: '60%',
                    dataLabels: {
                        position: 'top'
                    }
                }
            },
            dataLabels: {
                enabled: false
            },
            xaxis: {
                categories: categoryNames,
                labels: {
                    style: {
                        colors: '#9e9ea4',
                        fontSize: '12px'
                    }
                }
            },
            yaxis: [{
                title: {
                    text: 'Satış Adedi',
                    style: {
                        color: '#9e9ea4'
                    }
                },
                labels: {
                    style: {
                        colors: '#9e9ea4'
                    },
                    formatter: function (val) {
                        return Math.round(val);
                    }
                }
            }, {
                opposite: true,
                title: {
                    text: 'Gelir (₺)',
                    style: {
                        color: '#9e9ea4'
                    }
                },
                labels: {
                    style: {
                        colors: '#9e9ea4'
                    },
                    formatter: function (val) {
                        return val.toLocaleString('tr-TR');
                    }
                }
            }],
            colors: ['#2962ff', '#50e991'],
            grid: {
                borderColor: '#2a3f5f',
                strokeDashArray: 4
            },
            legend: {
                position: 'top',
                labels: {
                    colors: '#9e9ea4'
                }
            },
            tooltip: {
                theme: 'dark',
                y: [{
                    formatter: function (val) {
                        return val + ' adet';
                    }
                }, {
                    formatter: function (val) {
                        return val.toLocaleString('tr-TR') + ' ₺';
                    }
                }]
            }
        };

        const chart = new ApexCharts(chartElement, options);
        chart.render();
    } catch (err) {
        console.error('Error loading category sales bar chart:', err);
    }
}






function toggleDropdown(id) {
    hideAll();
    document.getElementById(id).classList.add("show");
}

function hideAll() {
    document.querySelectorAll(".dropdown").forEach(el => {
        el.classList.remove("show");
    });
}

document.addEventListener("click", function (e) {
    if (!e.target.closest(".header") && !e.target.closest(".dropdown")) {
        hideAll();
    }
});

// Load categories on pages where the table exists
document.addEventListener("DOMContentLoaded", function () {
    includeComponents(function () {
        sidebar = document.getElementById("sidebar");
        highlightActiveSidebar();
    });
    refreshKategoriList();
    loadCategorySalesPieChart();
    loadCategorySalesBarChart();
});

// ------------------ Müşteriler ------------------
async function refreshMusteriList() {
    const table = document.querySelector("#musteriler tbody");
    if (!table) return;
    try {
        const res = await fetch(`${API_BASE}/api/customers?withStats=true`);
        const rows = await res.json();
        table.innerHTML = "";

        if (rows.length === 0) {
            table.innerHTML = '<tr><td colspan="9">Henüz müşteri eklenmemiş</td></tr>';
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
                <td><span style="background:#ff6d00; padding:5px 10px; border-radius:3px; font-weight:600;">${(r.total_spent || 0).toLocaleString('tr-TR')} ₺</span></td>
                <td>
                    <button onclick="viewCustomerOrders(${r.id}, '${r.full_name}')" style="padding:5px 10px; background:#2962ff; color:white; border:none; border-radius:3px; cursor:pointer; margin:2px;">Siparişler</button>
                    <button onclick="musteriSil(${r.id})" style="padding:5px 10px; background:#f44336; color:white; border:none; border-radius:3px; cursor:pointer; margin:2px;">Sil</button>
                </td>
            `;
            table.appendChild(tr);
        });

        updateMusteriStats(rows);
    } catch (e) {
        console.warn("Müşteri listesi yüklenemedi:", e);
        table.innerHTML = '<tr><td colspan="9">Yüklenirken hata oluştu</td></tr>';
    }
}

function updateMusteriStats(customers) {
    const statsDiv = document.getElementById("musteriStats");
    if (!statsDiv) return;

    const totalCustomers = customers.length;
    const totalOrders = customers.reduce((sum, c) => sum + (c.total_orders || 0), 0);
    const totalItems = customers.reduce((sum, c) => sum + (c.total_items || 0), 0);
    const totalRevenue = customers.reduce((sum, c) => sum + (c.total_spent || 0), 0);

    statsDiv.innerHTML = `
        <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:15px; margin-bottom:20px;">
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #2962ff;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">Toplam Müşteri</div>
                <div style="color:#2962ff; font-size:24px; font-weight:700;">${totalCustomers}</div>
            </div>
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #4caf50;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">Toplam Sipariş</div>
                <div style="color:#4caf50; font-size:24px; font-weight:700;">${totalOrders}</div>
            </div>
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #ff9800;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">Toplam Ürün Satışı</div>
                <div style="color:#ff9800; font-size:24px; font-weight:700;">${totalItems}</div>
            </div>
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #ff6d00;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">Toplam Gelir</div>
                <div style="color:#ff6d00; font-size:24px; font-weight:700;">${totalRevenue.toLocaleString('tr-TR')} ₺</div>
            </div>
        </div>
    `;
}

async function viewCustomerOrders(customerId, customerName) {
    const modal = document.getElementById("customerOrdersModal");
    const modalTitle = document.getElementById("modalCustomerName");
    const ordersList = document.getElementById("ordersList");

    if (!modal || !modalTitle || !ordersList) return;

    modalTitle.textContent = `${customerName} - Sipariş Geçmişi`;
    ordersList.innerHTML = '<p style="color:#9e9ea4; text-align:center;">Yükleniyor...</p>';
    modal.style.display = 'block';

    try {
        const res = await fetch(`${API_BASE}/api/customers/${customerId}/orders`);
        const orders = await res.json();

        if (orders.length === 0) {
            ordersList.innerHTML = '<p style="color:#9e9ea4; text-align:center;">Bu müşterinin henüz siparişi yok.</p>';
            return;
        }

        const ordersHtml = `
            <table border="1" cellpadding="10" cellspacing="0" style="width:100%; background:#0f1620; color:white; border-collapse: collapse; text-align:center;">
                <thead style="background:#2962ff;">
                    <tr>
                        <th>Sipariş ID</th>
                        <th>Ürün Adı</th>
                        <th>Adet</th>
                        <th>Toplam Fiyat</th>
                        <th>Tarih</th>
                    </tr>
                </thead>
                <tbody>
                    ${orders.map(order => `
                        <tr>
                            <td>${order.id}</td>
                            <td>${order.product_name}</td>
                            <td><span style="background:#4caf50; padding:5px 10px; border-radius:3px; font-weight:600;">${order.quantity}</span></td>
                            <td><span style="background:#ff6d00; padding:5px 10px; border-radius:3px; font-weight:600;">${order.total_price.toLocaleString('tr-TR')} ₺</span></td>
                            <td>${new Date(order.sale_date).toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            <div style="margin-top:20px; padding:15px; background:#1d2634; border-radius:5px; border:2px solid #2962ff;">
                <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:15px;">
                    <div>
                        <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">Toplam Sipariş</div>
                        <div style="color:#2962ff; font-size:20px; font-weight:700;">${orders.length}</div>
                    </div>
                    <div>
                        <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">Toplam Ürün</div>
                        <div style="color:#4caf50; font-size:20px; font-weight:700;">${orders.reduce((sum, o) => sum + o.quantity, 0)}</div>
                    </div>
                    <div>
                        <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">Toplam Harcama</div>
                        <div style="color:#ff6d00; font-size:20px; font-weight:700;">${orders.reduce((sum, o) => sum + o.total_price, 0).toLocaleString('tr-TR')} ₺</div>
                    </div>
                </div>
            </div>
        `;

        ordersList.innerHTML = ordersHtml;
    } catch (e) {
        console.warn("Siparişler yüklenemedi:", e);
        ordersList.innerHTML = '<p style="color:#f44336; text-align:center;">Siparişler yüklenirken hata oluştu.</p>';
    }
}

function closeOrdersModal() {
    const modal = document.getElementById("customerOrdersModal");
    if (modal) modal.style.display = 'none';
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

// ------------------ Dashboard Stats ------------------
async function loadDashboardStats() {
    try {
        const res = await fetch(`${API_BASE}/api/stats`);
        const stats = await res.json();

        // Update card values
        const productsCard = document.querySelector('.card.blue h1');
        const categoriesCard = document.querySelector('.card.orange h1');
        const customersCard = document.querySelector('.card.green h1');
        const alertsCard = document.querySelector('.card.red h1');

        if (productsCard) productsCard.textContent = stats.products || 0;
        if (categoriesCard) categoriesCard.textContent = stats.categories || 0;
        if (customersCard) customersCard.textContent = stats.customers || 0;
        if (alertsCard) alertsCard.textContent = stats.alerts || 0;
    } catch (e) {
        console.warn("Dashboard stats yüklenemedi:", e);
    }
}

document.addEventListener("DOMContentLoaded", loadDashboardStats);

// ------------------ Products (Ürünler) ------------------
let categoriesForDropdown = [];

// Custom confirmation dialog
function showConfirmDialog(message) {
    return new Promise((resolve) => {
        const modal = document.getElementById('confirmModal');
        const messageEl = document.getElementById('confirmMessage');
        const yesBtn = document.getElementById('confirmYes');
        const noBtn = document.getElementById('confirmNo');

        if (!modal || !messageEl || !yesBtn || !noBtn) {
            resolve(confirm(message)); // Fallback to browser confirm
            return;
        }

        messageEl.textContent = message;
        modal.style.display = 'flex';

        const handleYes = () => {
            modal.style.display = 'none';
            cleanup();
            resolve(true);
        };

        const handleNo = () => {
            modal.style.display = 'none';
            cleanup();
            resolve(false);
        };

        const cleanup = () => {
            yesBtn.removeEventListener('click', handleYes);
            noBtn.removeEventListener('click', handleNo);
        };

        yesBtn.addEventListener('click', handleYes);
        noBtn.addEventListener('click', handleNo);
    });
}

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

// Products pagination and sorting state
let currentProductPage = 1;
let currentSortBy = 'id';
let currentSortOrder = 'asc';

async function loadProductStats() {
    const statsDiv = document.getElementById("urunStats");
    if (!statsDiv) return;

    try {
        const res = await fetch(`${API_BASE}/api/products/stats/summary`);
        const stats = await res.json();

        statsDiv.innerHTML = `
            <div style="display:grid; grid-template-columns: repeat(6, 1fr); gap:15px; margin-bottom:20px;">
                <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #2962ff;">
                    <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">Toplam Ürün</div>
                    <div style="color:#2962ff; font-size:24px; font-weight:700;">${stats.totalProducts || 0}</div>
                </div>
                <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #4caf50;">
                    <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">Aktif Ürün</div>
                    <div style="color:#4caf50; font-size:24px; font-weight:700;">${stats.activeProducts || 0}</div>
                </div>
                <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #ff9800;">
                    <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">Düşük Stok</div>
                    <div style="color:#ff9800; font-size:24px; font-weight:700;">${stats.lowStockProducts || 0}</div>
                </div>
                <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #9c27b0;">
                    <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">Toplam Stok</div>
                    <div style="color:#9c27b0; font-size:24px; font-weight:700;">${(stats.totalStock || 0).toLocaleString('tr-TR')}</div>
                </div>
                <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #ff6d00;">
                    <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">Envanter Değeri</div>
                    <div style="color:#ff6d00; font-size:20px; font-weight:700;">${(stats.totalInventoryValue || 0).toLocaleString('tr-TR')} ₺</div>
                </div>
                <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #00bcd4;">
                    <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">Ort. Fiyat</div>
                    <div style="color:#00bcd4; font-size:20px; font-weight:700;">${(stats.averagePrice || 0).toLocaleString('tr-TR')} ₺</div>
                </div>
            </div>
        `;
    } catch (e) {
        console.warn("Ürün istatistikleri yüklenemedi:", e);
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
        loadProductStats();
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
                        <option value="1" ${p.is_active ? 'selected' : ''}>Aktif</option>
                        <option value="0" ${!p.is_active ? 'selected' : ''}>Pasif</option>
                    </select>
                </td>
                <td><input type="text" id="urunDesc_${p.id}" value="${p.description || ''}" style="background:#0f1620; color:white; border:1px solid #2962ff; padding:5px; width:100%;"></td>
                <td>
                    <button type="button" onclick="updateUrun(${p.id})" style="padding:5px 10px; background:#4caf50; color:white; border:none; border-radius:3px; cursor:pointer; margin:2px;">Güncelle</button>
                    <button type="button" onclick="deleteUrun(${p.id})" style="padding:5px 10px; background:#f44336; color:white; border:none; border-radius:3px; cursor:pointer; margin:2px;">Sil</button>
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

document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("urunlerTableBody")) {
        loadCategoriesForDropdown();
        refreshUrunlerList();
        loadProductSalesChart();
        loadCategorySalesChart();
    }

    if (document.getElementById("envanterTableBody")) {
        loadInventory();
    }
});

// Inventory Management
let currentInventorySearch = '';

async function loadInventory(search = currentInventorySearch) {
    const tbody = document.getElementById("envanterTableBody");
    if (!tbody) return;

    currentInventorySearch = search;

    try {
        const searchParam = search ? `?search=${encodeURIComponent(search)}` : '';
        const res = await fetch(`${API_BASE}/api/inventory${searchParam}`);
        const inventory = await res.json();

        if (inventory.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8">Envanter verisi bulunamadı</td></tr>';
            updateInventoryStats([]);
            displayPurchaseOrderSuggestions([]);
            return;
        }

        tbody.innerHTML = inventory.map(item => {
            const orderSuggestion = item.suggestedOrderMin > 0
                ? `${item.suggestedOrderMin}-${item.suggestedOrderMax} adet`
                : 'Gerek yok';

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
                            ${item.stockStatus}
                        </span>
                    </td>
                    <td>-</td>
                    <td style="color:${item.suggestedOrderMin > 0 ? '#2962ff' : '#9e9ea4'}; font-weight:600;">
                        ${orderSuggestion}
                    </td>
                </tr>
            `;
        }).join('');

        updateInventoryStats(inventory);
        displayPurchaseOrderSuggestions(inventory);
        displayStockAlerts(inventory);
    } catch (e) {
        tbody.innerHTML = '<tr><td colspan="8">Yüklenirken hata oluştu</td></tr>';
        console.warn("Envanter yüklenemedi:", e);
    }
}

function updateInventoryStats(inventory) {
    const statsDiv = document.getElementById("envanterStats");
    if (!statsDiv) return;

    const totalProducts = inventory.length;
    const totalStock = inventory.reduce((sum, item) => sum + item.stock, 0);
    const criticalStock = inventory.filter(item => item.stockStatus === 'Kritik' || item.stockStatus === 'Tükendi').length;
    const lowStock = inventory.filter(item => item.stockStatus === 'Düşük').length;
    const totalInventoryValue = inventory.reduce((sum, item) => sum + (item.stock * item.price), 0);
    const needsReorder = inventory.filter(item => item.suggestedOrderMin > 0).length;

    statsDiv.innerHTML = `
        <div style="display:grid; grid-template-columns: repeat(6, 1fr); gap:15px; margin-bottom:20px;">
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #2962ff;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">Toplam Ürün</div>
                <div style="color:#2962ff; font-size:24px; font-weight:700;">${totalProducts}</div>
            </div>
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #4caf50;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">Toplam Stok</div>
                <div style="color:#4caf50; font-size:24px; font-weight:700;">${totalStock.toLocaleString('tr-TR')}</div>
            </div>
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #f44336;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">Kritik Durum</div>
                <div style="color:#f44336; font-size:24px; font-weight:700;">${criticalStock}</div>
            </div>
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #ff9800;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">Düşük Stok</div>
                <div style="color:#ff9800; font-size:24px; font-weight:700;">${lowStock}</div>
            </div>
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #ff6d00;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">Envanter Değeri</div>
                <div style="color:#ff6d00; font-size:18px; font-weight:700;">${totalInventoryValue.toLocaleString('tr-TR')} ₺</div>
            </div>
            <div style="background:#1d2634; padding:15px; border-radius:5px; border:2px solid #9c27b0;">
                <div style="color:#9e9ea4; font-size:14px; margin-bottom:5px;">Sipariş Gereken</div>
                <div style="color:#9c27b0; font-size:24px; font-weight:700;">${needsReorder}</div>
            </div>
        </div>
    `;
}

function displayStockAlerts(inventory) {
    const alertsDiv = document.getElementById("stokUyarilari");
    if (!alertsDiv) return;

    const criticalItems = inventory.filter(item =>
        item.stockStatus === 'Kritik' || item.stockStatus === 'Tükendi'
    ).slice(0, 5);

    if (criticalItems.length === 0) {
        alertsDiv.innerHTML = `
            <div style="background:#1d2634; padding:15px; border-radius:5px; border-left:4px solid #4caf50;">
                <h3 style="color:#4caf50; margin:0 0 5px 0;">✅ Stok Durumu İyi</h3>
                <p style="color:#9e9ea4; margin:0;">Kritik stok seviyesinde ürün bulunmuyor.</p>
            </div>
        `;
        return;
    }

    alertsDiv.innerHTML = `
        <div style="background:#1d2634; padding:15px; border-radius:5px; border-left:4px solid #f44336;">
            <h3 style="color:#f44336; margin:0 0 10px 0;">⚠️ Acil Stok Uyarıları</h3>
            ${criticalItems.map(item => `
                <div style="background:#0f1620; padding:10px; margin-bottom:8px; border-radius:3px;">
                    <span style="color:white; font-weight:600;">${item.name}</span>
                    <span style="color:#9e9ea4; margin-left:15px;">Stok: <span style="color:#f44336; font-weight:700;">${item.stock}</span></span>
                </div>
            `).join('')}
        </div>
    `;
}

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
                Şu anda satın alma önerisi bulunmuyor.
            </div>
        `;
        return;
    }

    const totalOrderCost = suggestions.reduce((sum, item) => sum + item.suggestedOrderCost, 0);

    suggestionsDiv.innerHTML = `
        <div style="background:#1d2634; padding:15px; border-radius:5px; margin-bottom:15px; border:2px solid #2962ff;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <div>
                    <span style="color:#9e9ea4; font-size:14px;">Toplam Sipariş Maliyet Tahmini (6-12 Ay)</span>
                    <div style="color:#2962ff; font-size:28px; font-weight:700; margin-top:5px;">
                        ${totalOrderCost.toLocaleString('tr-TR')} ₺
                    </div>
                </div>
                <div style="color:#9e9ea4; font-size:14px;">
                    ${suggestions.length} ürün için sipariş önerisi
                </div>
            </div>
        </div>
        
        <table border="1" cellpadding="10" cellspacing="0"
            style="width:100%; background:#1d2634; color:white; border-collapse: collapse; text-align:center;">
            <thead style="background:#2962ff;">
                <tr>
                    <th>Ürün</th>
                    <th>Mevcut Stok</th>
                    <th>Aylık Satış</th>
                    <th>Önerilen Sipariş (6-12 ay)</th>
                    <th>Birim Maliyet</th>
                    <th>Tahmini Tutar</th>
                    <th>Öncelik</th>
                </tr>
            </thead>
            <tbody>
                ${suggestions.map((item, index) => {
        const avgOrder = Math.ceil((item.suggestedOrderMin + item.suggestedOrderMax) / 2);
        const priority = item.monthsOfStock < 2 ? 'Acil' : item.monthsOfStock < 4 ? 'Yüksek' : 'Normal';
        const priorityColor = priority === 'Acil' ? '#f44336' : priority === 'Yüksek' ? '#ff9800' : '#4caf50';

        return `
                        <tr style="border-bottom:1px solid #2a3f5f;">
                            <td style="text-align:left; padding-left:15px; font-weight:600;">${item.name}</td>
                            <td>${item.stock}</td>
                            <td>${item.monthlySalesRate.toFixed(1)}</td>
                            <td style="color:#2962ff; font-weight:700;">
                                ${item.suggestedOrderMin}-${item.suggestedOrderMax} adet
                                <div style="color:#9e9ea4; font-size:12px; font-weight:400;">(Ort: ${avgOrder})</div>
                            </td>
                            <td>${(item.cost || item.price * 0.6).toLocaleString('tr-TR')} ₺</td>
                            <td style="color:#ff6d00; font-weight:700;">
                                ${item.suggestedOrderCost.toLocaleString('tr-TR')} ₺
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

function envanterAra() {
    const arama = document.getElementById("envanterArama").value.trim();
    loadInventory(arama);
}

// Product Sales Charts
async function loadProductSalesChart() {
    try {
        const res = await fetch(`${API_BASE}/api/products/sales-by-product`);
        const data = await res.json();

        const productNames = data.map(item => item.product_name);
        const quantities = data.map(item => item.total_quantity || 0);

        const options = {
            series: [{
                name: 'Satış Adedi',
                data: quantities
            }],
            chart: {
                type: 'bar',
                height: 350,
                toolbar: {
                    show: false
                },
                background: 'transparent'
            },
            plotOptions: {
                bar: {
                    borderRadius: 4,
                    horizontal: false,
                    columnWidth: '60%',
                }
            },
            dataLabels: {
                enabled: false
            },
            xaxis: {
                categories: productNames,
                labels: {
                    style: {
                        colors: '#9e9ea4',
                        fontSize: '12px'
                    }
                }
            },
            yaxis: {
                labels: {
                    style: {
                        colors: '#9e9ea4'
                    },
                    formatter: function (val) {
                        return Math.round(val);
                    }
                }
            },
            colors: ['#2962ff'],
            grid: {
                borderColor: '#2a3f5f',
                strokeDashArray: 4
            },
            tooltip: {
                theme: 'dark',
                y: {
                    formatter: function (val) {
                        return val + ' adet';
                    }
                }
            }
        };

        const chart = new ApexCharts(document.querySelector("#productSalesChart"), options);
        chart.render();
    } catch (err) {
        console.error('Error loading product sales chart:', err);
    }
}

async function loadCategorySalesChart() {
    try {
        const res = await fetch(`${API_BASE}/api/products/sales-by-category`);
        const data = await res.json();

        const categoryNames = data.map(item => item.category_name);
        const quantities = data.map(item => item.total_quantity || 0);

        const options = {
            series: quantities,
            chart: {
                type: 'pie',
                height: 350,
                toolbar: {
                    show: false
                },
                background: 'transparent'
            },
            labels: categoryNames,
            colors: ['#2962ff', '#0bb4ff', '#50e991', '#e4d354', '#e4554b', '#b377ff'],
            legend: {
                position: 'bottom',
                labels: {
                    colors: '#9e9ea4'
                }
            },
            dataLabels: {
                enabled: true,
                style: {
                    fontSize: '14px',
                    fontWeight: 'bold'
                },
                dropShadow: {
                    enabled: false
                }
            },
            tooltip: {
                theme: 'dark',
                y: {
                    formatter: function (val) {
                        return val + ' adet';
                    }
                }
            }
        };

        const chart = new ApexCharts(document.querySelector("#categorySalesChart"), options);
        chart.render();
    } catch (err) {
        console.error('Error loading category sales chart:', err);
    }
}

