// Category Charts (Pie & Bar)

async function loadCategorySalesPieChart() {
    const chartElement = document.querySelector("#categorySalesPieChart");
    if (!chartElement) return;

    try {
        const res = await fetch(`${API_BASE}/api/categories?withStats=true`);
        const data = await res.json();

        // Filter categories with sales
        const categoriesWithSales = data.filter(item => item.total_sales > 0);

        if (categoriesWithSales.length === 0) {
            chartElement.innerHTML = `<p style="color:#9e9ea4; text-align:center; padding:50px 0;">${I18N.t('Categories.Charts.NoData')}</p>`;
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
                    formatter: async function (val) {
                        const lang = await I18N.getLang();
                        const qtyLabel = I18N.t('Categories.Series.SalesQty');
                        return `${val.toLocaleString(lang)} ${qtyLabel}`;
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
            chartElement.innerHTML = `<p style="color:#9e9ea4; text-align:center; padding:50px 0;">${I18N.t('Categories.Charts.NoData')}</p>`;
            return;
        }

        const categoryNames = categoriesWithSales.map(item => item.name);
        const salesQuantities = categoriesWithSales.map(item => item.total_sales);
        const revenues = categoriesWithSales.map(item => item.total_revenue);

        const options = {
            series: [{
                name: I18N.t('Categories.Series.SalesQty'),
                data: salesQuantities
            }, {
                name: I18N.t('Categories.Series.Revenue'),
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
                    text: I18N.t('Categories.YAxis.SalesQty'),
                    style: {
                        color: '#9e9ea4'
                    }
                },
                labels: {
                    style: {
                        colors: '#9e9ea4'
                    },
                    formatter: async function (val) {
                        const lang = await I18N.getLang();
                        return Math.round(val).toLocaleString(lang);
                    }
                }
            }, {
                opposite: true,
                title: {
                    text: I18N.t('Categories.YAxis.Revenue'),
                    style: {
                        color: '#9e9ea4'
                    }
                },
                labels: {
                    style: {
                        colors: '#9e9ea4'
                    },
                    formatter: async function (val) {
                        const lang = await I18N.getLang();
                        return val.toLocaleString(lang);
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
                    formatter: async function (val) {
                        const lang = await I18N.getLang();
                        return `${val.toLocaleString(lang)} ${I18N.t('Categories.Series.SalesQty')}`;
                    }
                }, {
                    formatter: async function (val) {
                        const lang = await I18N.getLang();
                        return val.toLocaleString(lang);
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
