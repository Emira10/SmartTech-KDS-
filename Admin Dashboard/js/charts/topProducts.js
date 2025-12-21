// Top Products Chart (Bar Chart)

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
        const res = await fetch(`${API_BASE}/api/dashboard/top-products?limit=5`);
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
