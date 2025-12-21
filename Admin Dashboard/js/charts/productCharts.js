// Product Sales Charts (Bar & Pie)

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
