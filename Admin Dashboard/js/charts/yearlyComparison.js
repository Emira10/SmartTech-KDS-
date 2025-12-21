// Yearly Comparison Chart (Column Chart)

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
        const res = await fetch(`${API_BASE}/api/dashboard/yearly-comparison`);
        if (!res.ok) throw new Error('API error');
        const yearData = await res.json();

        const series = Object.keys(yearData).map(year => ({
            name: year,
            data: yearData[year]
        }));

        if (series.length > 0 && yearlyComparisonChart) {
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
