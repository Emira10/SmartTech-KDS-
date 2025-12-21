// Inventory Analytics Charts

// 1. Bar Chart: Stock Quantity for Each Product
async function loadStockLevelsChart() {
    const chartDiv = document.getElementById("stockLevelsChart");
    if (!chartDiv) return;

    try {
        const res = await fetch(`${API_BASE}/api/dashboard/inventory`);
        const inventory = await res.json();

        if (inventory.length === 0) {
            chartDiv.innerHTML = `<p style="color:#9e9ea4; text-align:center; padding:20px;">${I18N.t('Inventory.Charts.NoData')}</p>`;
            return;
        }

        // Sort by stock quantity (ascending) and take top 15 products
        const sortedInventory = inventory
            .sort((a, b) => a.stock - b.stock)
            .slice(0, 15);

        const productNames = sortedInventory.map(item => item.name.length > 20 ? item.name.substring(0, 20) + '...' : item.name);
        const stockQuantities = sortedInventory.map(item => item.stock);

        // Color-code bars based on stock status
        const barColors = sortedInventory.map(item => {
            if (item.stockStatus === 'Tükendi' || item.stockStatus === 'Kritik') return '#f44336';
            if (item.stockStatus === 'Düşük') return '#ff9800';
            if (item.stockStatus === 'Normal') return '#ffc107';
            return '#4caf50';
        });

        const options = {
            series: [{
                name: I18N.t('Inventory.Series.StockQty'),
                data: stockQuantities
            }],
            chart: {
                type: 'bar',
                height: 400,
                background: 'transparent',
                toolbar: {
                    show: true,
                    tools: {
                        download: true,
                        selection: false,
                        zoom: false,
                        zoomin: false,
                        zoomout: false,
                        pan: false,
                        reset: false
                    }
                }
            },
            plotOptions: {
                bar: {
                    horizontal: true,
                    distributed: true,
                    barHeight: '70%',
                    dataLabels: {
                        position: 'right'
                    }
                }
            },
            colors: barColors,
            dataLabels: {
                enabled: true,
                style: {
                    colors: ['#fff'],
                    fontSize: '12px',
                    fontWeight: 600
                },
                formatter: function (val) {
                    const lang = localStorage.getItem('language') || 'tr';
                    return val.toLocaleString(lang) + ' ' + I18N.t('Inventory.Unit.Items');
                }
            },
            xaxis: {
                categories: productNames,
                labels: {
                    style: {
                        colors: '#9e9ea4',
                        fontSize: '12px'
                    }
                },
                title: {
                    text: I18N.t('Inventory.XAxis.StockQty'),
                    style: {
                        color: '#2962ff',
                        fontSize: '14px',
                        fontWeight: 600
                    }
                }
            },
            yaxis: {
                labels: {
                    style: {
                        colors: '#9e9ea4',
                        fontSize: '11px'
                    }
                }
            },
            grid: {
                borderColor: '#2a3f5f',
                strokeDashArray: 4
            },
            title: {
                text: I18N.t('Inventory.Charts.StockLevelsTitle'),
                align: 'left',
                style: {
                    fontSize: '18px',
                    fontWeight: 600,
                    color: '#2962ff'
                }
            },
            tooltip: {
                theme: 'dark',
                y: {
                    formatter: function (val, { seriesIndex, dataPointIndex, w }) {
                        const item = sortedInventory[dataPointIndex];
                        return `<div style="padding:5px;">
                            <div style="font-weight:600;">${val.toLocaleString(localStorage.getItem('language') || 'tr')} ${I18N.t('Inventory.Unit.Items')}</div>
                            <div style="color:#9e9ea4; font-size:11px; margin-top:3px;">
                                ${I18N.t('Inventory.Tooltip.Status')}: ${I18N.t('Inventory.Status.' + item.stockStatus)}<br/>
                                ${I18N.t('Inventory.Tooltip.MonthlySales')}: ${item.monthlySalesRate.toFixed(1)}<br/>
                                ${item.monthsOfStock < 999 ? `${I18N.t('Inventory.Tooltip.RemainingTime')}: ${item.monthsOfStock.toFixed(1)} ${I18N.t('Inventory.Unit.Month')}` : I18N.t('Inventory.Tooltip.NoSales')}
                            </div>
                        </div>`;
                    }
                }
            },
            legend: {
                show: false
            }
        };

        const chart = new ApexCharts(chartDiv, options);
        chart.render();
    } catch (e) {
        console.warn(I18N.t('Inventory.Errors.ChartStockLevels') + ':', e);
        chartDiv.innerHTML = `<p style="color:#f44336; text-align:center; padding:20px;">${I18N.t('Inventory.Charts.LoadError')}</p>`;
    }
}

// 2. Warning Graph: Low-Stock Items Highlighted
async function loadLowStockWarningChart() {
    const chartDiv = document.getElementById("lowStockWarningChart");
    if (!chartDiv) return;

    try {
        const res = await fetch(`${API_BASE}/api/dashboard/inventory`);
        const inventory = await res.json();

        if (inventory.length === 0) {
            chartDiv.innerHTML = `<p style="color:#9e9ea4; text-align:center; padding:20px;">${I18N.t('Inventory.Charts.NoData')}</p>`;
            return;
        }

        // Filter and categorize by stock status
        const statusCategories = {
            'Tükendi': inventory.filter(i => i.stockStatus === 'Tükendi').length,
            'Kritik': inventory.filter(i => i.stockStatus === 'Kritik').length,
            'Düşük': inventory.filter(i => i.stockStatus === 'Düşük').length,
            'Normal': inventory.filter(i => i.stockStatus === 'Normal').length,
            'Yeterli': inventory.filter(i => i.stockStatus === 'Yeterli').length
        };

        const options = {
            series: Object.values(statusCategories),
            chart: {
                type: 'donut',
                height: 350,
                background: 'transparent'
            },
            labels: Object.keys(statusCategories).map(s => I18N.t('Inventory.Status.' + s)),
            colors: ['#f44336', '#f44336', '#ff9800', '#ffc107', '#4caf50'],
            dataLabels: {
                enabled: true,
                style: {
                    fontSize: '14px',
                    fontWeight: 600,
                    colors: ['#fff']
                },
                dropShadow: {
                    enabled: false
                }
            },
            plotOptions: {
                pie: {
                    donut: {
                        size: '65%',
                        labels: {
                            show: true,
                            name: {
                                show: true,
                                fontSize: '16px',
                                color: '#9e9ea4'
                            },
                            value: {
                                show: true,
                                fontSize: '24px',
                                fontWeight: 700,
                                color: '#fff',
                                formatter: function (val) {
                                    return val + ' ' + I18N.t('Inventory.Unit.Items');
                                }
                            },
                            total: {
                                show: true,
                                label: I18N.t('Inventory.Donut.TotalLabel'),
                                fontSize: '14px',
                                color: '#9e9ea4',
                                formatter: function (w) {
                                    const total = w.globals.seriesTotals.reduce((a, b) => a + b, 0);
                                    return total + ' ' + I18N.t('Inventory.Unit.Items');
                                }
                            }
                        }
                    }
                }
            },
            legend: {
                position: 'bottom',
                labels: {
                    colors: '#9e9ea4'
                },
                markers: {
                    width: 12,
                    height: 12,
                    radius: 3
                }
            },
            title: {
                text: I18N.t('Inventory.Charts.StockStatusTitle'),
                align: 'left',
                style: {
                    fontSize: '18px',
                    fontWeight: 600,
                    color: '#2962ff'
                }
            },
            tooltip: {
                theme: 'dark',
                y: {
                    formatter: function (val) {
                        return val + ' ' + I18N.t('Inventory.Unit.Items');
                    }
                }
            }
        };

        const chart = new ApexCharts(chartDiv, options);
        chart.render();
    } catch (e) {
        console.warn(I18N.t('Inventory.Errors.ChartStockAlerts') + ':', e);
        chartDiv.innerHTML = `<p style="color:#f44336; text-align:center; padding:20px;">${I18N.t('Inventory.Charts.LoadError')}</p>`;
    }
}

// 3. Trend Line: Monthly Stock Movement (Sales Trend)
async function loadStockTrendChart() {
    const chartDiv = document.getElementById("stockTrendChart");
    if (!chartDiv) return;

    try {
        const res = await fetch(`${API_BASE}/api/dashboard/monthly-sales`);
        const data = await res.json();

        if (!data || data.length === 0) {
            chartDiv.innerHTML = `<p style="color:#9e9ea4; text-align:center; padding:20px;">${I18N.t('Inventory.Charts.NoData')}</p>`;
            return;
        }

        // Calculate cumulative stock impact (sales reduce stock)
        // Assuming starting stock baseline
        const months = data.map(item => item.month);
        const totalSales = data.map(item => item.total_sold);

        // Calculate trend: higher sales = decreasing stock trend
        const options = {
            series: [{
                name: I18N.t('Inventory.Series.TotalSales'),
                data: totalSales
            }],
            chart: {
                type: 'line',
                height: 350,
                background: 'transparent',
                toolbar: {
                    show: true
                },
                zoom: {
                    enabled: false
                }
            },
            stroke: {
                curve: 'smooth',
                width: 3,
                colors: ['#2962ff']
            },
            markers: {
                size: 5,
                colors: ['#2962ff'],
                strokeColors: '#fff',
                strokeWidth: 2,
                hover: {
                    size: 7
                }
            },
            xaxis: {
                categories: months,
                labels: {
                    style: {
                        colors: '#9e9ea4',
                        fontSize: '12px'
                    },
                    rotate: -45,
                    rotateAlways: true
                },
                title: {
                    text: I18N.t('Inventory.XAxis.Month'),
                    style: {
                        color: '#2962ff',
                        fontSize: '14px',
                        fontWeight: 600
                    }
                }
            },
            yaxis: {
                labels: {
                    style: {
                        colors: '#9e9ea4',
                        fontSize: '12px'
                    },
                    formatter: function (val) {
                        return Math.round(val);
                    }
                },
                title: {
                    text: I18N.t('Inventory.YAxis.TotalSalesCount'),
                    style: {
                        color: '#2962ff',
                        fontSize: '14px',
                        fontWeight: 600
                    }
                }
            },
            grid: {
                borderColor: '#2a3f5f',
                strokeDashArray: 4
            },
            title: {
                text: I18N.t('Inventory.Charts.SalesTrendTitle'),
                align: 'left',
                style: {
                    fontSize: '18px',
                    fontWeight: 600,
                    color: '#2962ff'
                }
            },
            subtitle: {
                text: I18N.t('Inventory.Charts.SalesTrendSubtitle'),
                align: 'left',
                style: {
                    fontSize: '12px',
                    color: '#9e9ea4'
                }
            },
            tooltip: {
                theme: 'dark',
                x: {
                    show: true
                },
                y: {
                    formatter: function (val) {
                        const lang = localStorage.getItem('language') || 'tr';
                        return Math.round(val).toLocaleString(lang) + ' ' + I18N.t('Inventory.Tooltip.SoldUnits');
                    }
                }
            },
            fill: {
                type: 'gradient',
                gradient: {
                    shade: 'dark',
                    type: 'vertical',
                    shadeIntensity: 0.5,
                    opacityFrom: 0.7,
                    opacityTo: 0.3
                }
            }
        };

        const chart = new ApexCharts(chartDiv, options);
        chart.render();
    } catch (e) {
        console.warn(I18N.t('Inventory.Errors.ChartStockTrend') + ':', e);
        chartDiv.innerHTML = `<p style="color:#f44336; text-align:center; padding:20px;">${I18N.t('Inventory.Charts.LoadError')}</p>`;
    }
}

// Initialize all inventory charts on DOMContentLoaded
document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("stockLevelsChart")) {
        loadStockLevelsChart();
    }
    if (document.getElementById("lowStockWarningChart")) {
        loadLowStockWarningChart();
    }
    if (document.getElementById("stockTrendChart")) {
        loadStockTrendChart();
    }
});
