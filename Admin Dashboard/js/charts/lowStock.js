// Low Stock Chart (Donut Chart)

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
        const res = await fetch(`${API_BASE}/api/dashboard/low-stock-products?limit=10`);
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
