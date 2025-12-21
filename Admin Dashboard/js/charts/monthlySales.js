// Monthly Sales Chart (Line Chart)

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
        const res = await fetch(`${API_BASE}/api/dashboard/monthly-sales`);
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
