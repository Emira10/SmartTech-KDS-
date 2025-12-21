// Customer Analytics Charts

// Line Chart: New Customers Per Month
async function loadNewCustomersChart() {
    const chartElement = document.querySelector("#newCustomersChart");
    if (!chartElement) return;

    try {
        const res = await fetch(`${API_BASE}/api/customers/analytics/new-per-month`);
        const data = await res.json();

        if (data.length === 0) {
            chartElement.innerHTML = `<p style="color:#9e9ea4; text-align:center; padding:50px 0;">${I18N.t('Customers.Charts.NoData')}</p>`;
            return;
        }

        const monthNames = (function () {
            const lang = (localStorage.getItem('language') || 'tr');
            return lang === 'en'
                ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
                : ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
        })();
        const categories = data.map(item => {
            const [year, month] = item.month.split('-');
            return monthNames[parseInt(month) - 1] + ' ' + year.substring(2);
        });
        const newCustomers = data.map(item => item.new_customers);

        const options = {
            series: [{
                name: I18N.t('Customers.Series.NewCustomers'),
                data: newCustomers
            }],
            chart: {
                type: 'line',
                height: 350,
                toolbar: {
                    show: false
                },
                background: 'transparent'
            },
            stroke: {
                curve: 'smooth',
                width: 3
            },
            colors: ['#2962ff'],
            dataLabels: {
                enabled: false
            },
            xaxis: {
                categories: categories,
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
            grid: {
                borderColor: '#2a3f5f',
                strokeDashArray: 4
            },
            tooltip: {
                theme: 'dark',
                y: {
                    formatter: function (val) {
                        return `${val} ${I18N.t('Customers.Tooltip.CustomerUnit')}`;
                    }
                }
            },
            markers: {
                size: 5,
                colors: ['#2962ff'],
                strokeColors: '#1d2634',
                strokeWidth: 2,
                hover: {
                    size: 7
                }
            }
        };

        const chart = new ApexCharts(chartElement, options);
        chart.render();
    } catch (err) {
        console.error('Error loading new customers chart:', err);
        chartElement.innerHTML = `<p style="color:#f44336; text-align:center; padding:50px 0;">${I18N.t('Customers.Charts.LoadError')}</p>`;
    }
}

// Pie Chart: Customer Types (New vs Returning)
async function loadCustomerTypesChart() {
    const chartElement = document.querySelector("#customerTypesChart");
    if (!chartElement) return;

    try {
        const res = await fetch(`${API_BASE}/api/customers/analytics/types`);
        const data = await res.json();

        if (data.length === 0) {
            chartElement.innerHTML = `<p style="color:#9e9ea4; text-align:center; padding:50px 0;">${I18N.t('Customers.Charts.NoData')}</p>`;
            return;
        }

        const labels = data.map(item => item.customer_type);
        const series = data.map(item => item.count);

        const options = {
            series: series,
            chart: {
                type: 'pie',
                height: 350,
                toolbar: {
                    show: false
                },
                background: 'transparent'
            },
            labels: labels,
            colors: ['#2962ff', '#50e991'],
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
                        return `${val} ${I18N.t('Customers.Tooltip.CustomerUnit')}`;
                    }
                }
            }
        };

        const chart = new ApexCharts(chartElement, options);
        chart.render();
    } catch (err) {
        console.error('Error loading customer types chart:', err);
        chartElement.innerHTML = `<p style="color:#f44336; text-align:center; padding:50px 0;">${I18N.t('Customers.Charts.LoadError')}</p>`;
    }
}

// Bar Chart: Top Purchasing Regions
async function loadTopRegionsChart() {
    const chartElement = document.querySelector("#topRegionsChart");
    if (!chartElement) return;

    try {
        const res = await fetch(`${API_BASE}/api/customers/analytics/top-regions?limit=10`);
        const data = await res.json();

        if (data.length === 0) {
            chartElement.innerHTML = `<p style="color:#9e9ea4; text-align:center; padding:50px 0;">${I18N.t('Customers.Charts.NoRegions')}</p>`;
            return;
        }

        const regions = data.map(item => item.region);
        const customerCounts = data.map(item => item.customer_count);
        const revenues = data.map(item => item.total_revenue);

        const options = {
            series: [{
                name: I18N.t('Customers.Series.CustomerCount'),
                data: customerCounts
            }, {
                name: I18N.t('Customers.Series.TotalRevenue'),
                data: revenues
            }],
            chart: {
                type: 'bar',
                height: 400,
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
                categories: regions,
                labels: {
                    style: {
                        colors: '#9e9ea4',
                        fontSize: '12px'
                    },
                    rotate: -45,
                    rotateAlways: true
                }
            },
            yaxis: [{
                title: {
                    text: I18N.t('Customers.YAxis.CustomerCount'),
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
                    text: I18N.t('Customers.YAxis.TotalRevenue'),
                    style: {
                        color: '#9e9ea4'
                    }
                },
                labels: {
                    style: {
                        colors: '#9e9ea4'
                    },
                    formatter: function (val) {
                        return (val / 1000).toFixed(0) + 'K';
                    }
                }
            }],
            colors: ['#2962ff', '#ff6d00'],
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
                        return `${val} ${I18N.t('Customers.Tooltip.CustomerUnit')}`;
                    }
                }, {
                    formatter: function (val) {
                        return val.toLocaleString(localStorage.getItem('language') || 'tr') + ' ₺';
                    }
                }]
            }
        };

        const chart = new ApexCharts(chartElement, options);
        chart.render();
    } catch (err) {
        console.error('Error loading top regions chart:', err);
        chartElement.innerHTML = `<p style="color:#f44336; text-align:center; padding:50px 0;">${I18N.t('Customers.Charts.LoadError')}</p>`;
    }
}

// Initialize charts on DOMContentLoaded
document.addEventListener("DOMContentLoaded", () => {
    if (document.querySelector("#musteriler")) {
        loadNewCustomersChart();
        loadCustomerTypesChart();
        loadTopRegionsChart();
    }
});
