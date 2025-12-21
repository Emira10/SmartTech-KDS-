// Inventory Movement Report (6-12 months)

async function loadInventoryReport() {
    const chartDiv = document.getElementById("inventoryReportChart");
    if (!chartDiv) return;

    try {
        const res = await fetch(`${API_BASE}/api/dashboard/inventory`);
        const inventory = await res.json();

        if (!inventory || inventory.length === 0) {
            chartDiv.innerHTML = `<p style="color:#9e9ea4; text-align:center; padding:20px;">${I18N.t('Reports.Common.NoData')}</p>`;
            return;
        }

        // Categorize products by stock movement trend
        const decreasing = inventory.filter(item =>
            item.monthlySalesRate > 0 && item.monthsOfStock < 6
        ).slice(0, 10);

        const stable = inventory.filter(item =>
            item.monthsOfStock >= 6 && item.monthsOfStock < 12
        ).slice(0, 10);

        const increasing = inventory.filter(item =>
            item.monthsOfStock >= 12 || item.monthlySalesRate === 0
        ).slice(0, 10);

        // Prepare chart data - show products by stock status
        const productNames = inventory.slice(0, 15).map(item =>
            item.name.length > 25 ? item.name.substring(0, 25) + '...' : item.name
        );
        const currentStock = inventory.slice(0, 15).map(item => item.stock);
        const monthsLeft = inventory.slice(0, 15).map(item =>
            item.monthsOfStock < 999 ? item.monthsOfStock : 0
        );

        const options = {
            series: [
                {
                    name: 'Mevcut Stok',
                    type: 'column',
                    data: currentStock
                },
                {
                    name: 'Kalan Ay Sayısı',
                    type: 'line',
                    data: monthsLeft
                }
            ],
            chart: {
                type: 'line',
                height: 400,
                background: 'transparent',
                toolbar: {
                    show: true
                }
            },
            stroke: {
                width: [0, 3],
                curve: 'smooth'
            },
            plotOptions: {
                bar: {
                    borderRadius: 5,
                    columnWidth: '70%'
                }
            },
            colors: ['#2962ff', '#ff9800'],
            dataLabels: {
                enabled: false
            },
            xaxis: {
                categories: productNames,
                labels: {
                    style: {
                        colors: '#9e9ea4',
                        fontSize: '10px'
                    },
                    rotate: -45,
                    rotateAlways: true
                }
            },
            yaxis: [
                {
                    title: {
                        text: 'Stok Miktarı',
                        style: {
                            color: '#2962ff',
                            fontSize: '14px',
                            fontWeight: 600
                        }
                    },
                    labels: {
                        style: {
                            colors: '#9e9ea4',
                            fontSize: '12px'
                        }
                    }
                },
                {
                    opposite: true,
                    title: {
                        text: 'Kalan Ay',
                        style: {
                            color: '#ff9800',
                            fontSize: '14px',
                            fontWeight: 600
                        }
                    },
                    labels: {
                        style: {
                            colors: '#9e9ea4',
                            fontSize: '12px'
                        }
                    }
                }
            ],
            grid: {
                borderColor: '#2a3f5f',
                strokeDashArray: 4
            },
            title: {
                text: '📦 Envanter Hareket Raporu (6-12 Aylık)',
                align: 'left',
                style: {
                    fontSize: '18px',
                    fontWeight: 600,
                    color: '#2962ff'
                }
            },
            legend: {
                position: 'top',
                horizontalAlign: 'right',
                labels: {
                    colors: '#9e9ea4'
                }
            },
            tooltip: {
                theme: 'dark',
                shared: true,
                intersect: false
            }
        };

        const chart = new ApexCharts(chartDiv, options);
        chart.render();

        // Display insights
        const insightsDiv = document.getElementById("inventoryInsights");
        if (insightsDiv) {
            const lang = localStorage.getItem('language') || 'tr';
            insightsDiv.innerHTML = `
                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-top: 20px;">
                    <!-- Decreasing Stock -->
                    <div style="background: #1d2634; padding: 20px; border-radius: 8px; border-left: 4px solid #f44336;">
                        <h4 style="color: #f44336; margin: 0 0 15px 0; font-size: 16px;">${I18N.t('Reports.Inventory.Insights.DecreasingTitle')}</h4>
                        <div style="color: #9e9ea4; font-size: 12px; margin-bottom: 10px;">${decreasing.length} ${I18N.t('Reports.Inventory.Insights.DecreasingCountText')}</div>
                        ${decreasing.slice(0, 5).map(item => `
                            <div style="background: #0f1620; padding: 8px; margin-bottom: 6px; border-radius: 3px;">
                                <div style="color: white; font-size: 13px; font-weight: 600; margin-bottom: 3px;">${item.name}</div>
                                <div style="display: flex; justify-content: space-between;">
                                    <span style="color: #f44336; font-size: 11px;">${I18N.t('Reports.Inventory.Insights.StockLabel')}: ${item.stock}</span>
                                    <span style="color: #ff9800; font-size: 11px;">~${item.monthsOfStock.toFixed(1)} ${I18N.t('Inventory.Unit.Month')}</span>
                                </div>
                            </div>
                        `).join('')}
                        <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid #2a3f5f; color: #f44336; font-size: 12px; font-weight: 600;">
                            ⚠️ ${I18N.t('Reports.Inventory.Insights.UrgentOrderNote')}
                        </div>
                    </div>

                    <!-- Stable Stock -->
                    <div style="background: #1d2634; padding: 20px; border-radius: 8px; border-left: 4px solid #4caf50;">
                        <h4 style="color: #4caf50; margin: 0 0 15px 0; font-size: 16px;">${I18N.t('Reports.Inventory.Insights.StableTitle')}</h4>
                        <div style="color: #9e9ea4; font-size: 12px; margin-bottom: 10px;">${stable.length} ${I18N.t('Reports.Inventory.Insights.StableCountText')}</div>
                        ${stable.slice(0, 5).map(item => `
                            <div style="background: #0f1620; padding: 8px; margin-bottom: 6px; border-radius: 3px;">
                                <div style="color: white; font-size: 13px; font-weight: 600; margin-bottom: 3px;">${item.name}</div>
                                <div style="display: flex; justify-content: space-between;">
                                    <span style="color: #4caf50; font-size: 11px;">${I18N.t('Reports.Inventory.Insights.StockLabel')}: ${item.stock}</span>
                                    <span style="color: #9e9ea4; font-size: 11px;">~${item.monthsOfStock.toFixed(1)} ${I18N.t('Inventory.Unit.Month')}</span>
                                </div>
                            </div>
                        `).join('')}
                        <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid #2a3f5f; color: #4caf50; font-size: 12px; font-weight: 600;">
                            ✓ ${I18N.t('Reports.Inventory.Insights.StableNote')}
                        </div>
                    </div>

                    <!-- Increasing/Stagnant Stock -->
                    <div style="background: #1d2634; padding: 20px; border-radius: 8px; border-left: 4px solid #ff9800;">
                        <h4 style="color: #ff9800; margin: 0 0 15px 0; font-size: 16px;">${I18N.t('Reports.Inventory.Insights.HighStockTitle')}</h4>
                        <div style="color: #9e9ea4; font-size: 12px; margin-bottom: 10px;">${increasing.length} ${I18N.t('Reports.Inventory.Insights.HighStockCountText')}</div>
                        ${increasing.slice(0, 5).map(item => `
                            <div style="background: #0f1620; padding: 8px; margin-bottom: 6px; border-radius: 3px;">
                                <div style="color: white; font-size: 13px; font-weight: 600; margin-bottom: 3px;">${item.name}</div>
                                <div style="display: flex; justify-content: space-between;">
                                    <span style="color: #ff9800; font-size: 11px;">${I18N.t('Reports.Inventory.Insights.StockLabel')}: ${item.stock}</span>
                                    <span style="color: #9e9ea4; font-size: 11px;">${item.monthlySalesRate === 0 ? I18N.t('Reports.Inventory.Insights.NoSales') : '12+ ' + I18N.t('Inventory.Unit.Month')}</span>
                                </div>
                            </div>
                        `).join('')}
                        <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid #2a3f5f; color: #ff9800; font-size: 12px; font-weight: 600;">
                            ⚡ ${I18N.t('Reports.Inventory.Insights.HighStockNote')}
                        </div>
                    </div>
                </div>
            `;
        }
    } catch (e) {
        console.error("Envanter raporu yüklenemedi:", e);
        console.error("Error details:", e.message, e.stack);
        chartDiv.innerHTML = `<p style="color:#f44336; text-align:center; padding:20px;">Rapor yüklenemedi: ${e.message}</p>`;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("inventoryReportChart")) {
        loadInventoryReport();
    }
});
