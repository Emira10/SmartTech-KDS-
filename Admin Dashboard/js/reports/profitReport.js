// Monthly Profit Report (June - December)

async function loadProfitReport() {
    const chartDiv = document.getElementById("profitReportChart");
    if (!chartDiv) return;

    try {
        console.log("Loading profit report...");

        // Fetch sales data
        console.log("Fetching sales data from:", `${API_BASE}/api/dashboard/monthly-sales`);
        const salesRes = await fetch(`${API_BASE}/api/dashboard/monthly-sales`);
        console.log("Sales response status:", salesRes.status);
        const salesData = await salesRes.json();
        console.log("Sales data received:", salesData.length, "months");

        // Fetch product cost data
        console.log("Fetching products from:", `${API_BASE}/api/products`);
        const productsRes = await fetch(`${API_BASE}/api/products`);
        console.log("Products response status:", productsRes.status);
        const productsData = await productsRes.json();
        console.log("Products data type:", typeof productsData, "Is array:", Array.isArray(productsData));

        // Handle both array and object responses
        const products = Array.isArray(productsData) ? productsData : (productsData.data || []);
        console.log("Products received:", products.length);

        // Create cost lookup
        const costLookup = {};
        products.forEach(p => {
            costLookup[p.id] = { cost: p.cost || p.price * 0.6, price: p.price };
        });

        // Fetch detailed sales for profit calculation
        console.log("Fetching detailed sales from:", `${API_BASE}/api/sales`);
        const detailedSalesRes = await fetch(`${API_BASE}/api/sales`);
        console.log("Detailed sales response status:", detailedSalesRes.status);
        const detailedSales = await detailedSalesRes.json();
        console.log("Detailed sales received:", detailedSales.length, "records");

        if (!salesData || salesData.length === 0) {
            chartDiv.innerHTML = `<p style="color:#9e9ea4; text-align:center; padding:20px;">${I18N.t('Reports.Common.NoData')}</p>`;
            return;
        }

        // Filter for June-December (current year)
        const currentYear = new Date().getFullYear();
        const monthNames = (function () {
            const lang = localStorage.getItem('language') || 'tr';
            return lang === 'en' ? {
                '06': 'June', '07': 'July', '08': 'August', '09': 'September', '10': 'October', '11': 'November', '12': 'December'
            } : {
                '06': 'Haziran', '07': 'Temmuz', '08': 'Ağustos', '09': 'Eylül', '10': 'Ekim', '11': 'Kasım', '12': 'Aralık'
            };
        })();

        // Calculate profit by month
        const monthlyProfit = {};
        detailedSales.forEach(sale => {
            const saleDate = new Date(sale.sale_date);
            if (saleDate.getFullYear() === currentYear && saleDate.getMonth() >= 5) { // June = month 5
                const monthKey = saleDate.toISOString().substring(0, 7); // YYYY-MM

                if (!monthlyProfit[monthKey]) {
                    monthlyProfit[monthKey] = { revenue: 0, cost: 0 };
                }

                monthlyProfit[monthKey].revenue += sale.total_price;
                const productCost = (costLookup[sale.product_id]?.cost || sale.total_price * 0.6) * sale.quantity;
                monthlyProfit[monthKey].cost += productCost;
            }
        });

        // Sort by month
        const sortedMonths = Object.keys(monthlyProfit).sort();
        const months = sortedMonths.map(m => monthNames[m.split('-')[1]] || m);
        const profits = sortedMonths.map(m => monthlyProfit[m].revenue - monthlyProfit[m].cost);
        const revenues = sortedMonths.map(m => monthlyProfit[m].revenue);

        if (months.length === 0) {
            chartDiv.innerHTML = `<p style="color:#9e9ea4; text-align:center; padding:20px;">${I18N.t('Reports.MonthlySales.NoPeriodData')}</p>`;
            return;
        }

        // Calculate profit margins
        const profitMargins = sortedMonths.map(m => {
            const profit = monthlyProfit[m].revenue - monthlyProfit[m].cost;
            return (profit / monthlyProfit[m].revenue * 100).toFixed(1);
        });

        const options = {
            series: [
                {
                    name: I18N.t('Reports.Profit.Series.Profit'),
                    type: 'column',
                    data: profits
                },
                {
                    name: I18N.t('Reports.Profit.Series.Margin'),
                    type: 'line',
                    data: profitMargins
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
                    borderRadius: 8,
                    columnWidth: '60%'
                }
            },
            colors: ['#4caf50', '#ff9800'],
            dataLabels: {
                enabled: true,
                enabledOnSeries: [0],
                formatter: function (val) {
                    return (val / 1000).toFixed(0) + 'K ₺';
                },
                offsetY: -10,
                style: {
                    fontSize: '11px',
                    colors: ['#2962ff']
                }
            },
            xaxis: {
                categories: months,
                labels: {
                    style: {
                        colors: '#9e9ea4',
                        fontSize: '12px'
                    }
                }
            },
            yaxis: [
                {
                    title: {
                        text: I18N.t('Reports.Profit.YAxis.Profit'),
                        style: {
                            color: '#4caf50',
                            fontSize: '14px',
                            fontWeight: 600
                        }
                    },
                    labels: {
                        style: {
                            colors: '#9e9ea4',
                            fontSize: '12px'
                        },
                        formatter: function (val) {
                            return (val / 1000).toFixed(0) + 'K ₺';
                        }
                    }
                },
                {
                    opposite: true,
                    title: {
                        text: I18N.t('Reports.Profit.YAxis.Margin'),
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
                        },
                        formatter: function (val) {
                            return val.toFixed(1) + '%';
                        }
                    }
                }
            ],
            grid: {
                borderColor: '#2a3f5f',
                strokeDashArray: 4
            },
            title: {
                text: I18N.t('Reports.Profit.Title'),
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
                labels: { colors: '#9e9ea4' }
            },
            tooltip: {
                theme: 'dark',
                shared: true,
                intersect: false,
                y: [
                    {
                        formatter: function (val) {
                            return val.toLocaleString(localStorage.getItem('language') || 'tr') + ' ₺';
                        }
                    },
                    {
                        formatter: function (val) {
                            return val.toFixed(1) + '%';
                        }
                    }
                ]
            }
        };

        const chart = new ApexCharts(chartDiv, options);
        chart.render();

        // Display insights
        const insightsDiv = document.getElementById("profitInsights");
        if (insightsDiv) {
            const totalProfit = profits.reduce((a, b) => a + b, 0);
            const totalRevenue = revenues.reduce((a, b) => a + b, 0);
            const avgMargin = (totalProfit / totalRevenue * 100).toFixed(1);
            const maxProfit = Math.max(...profits);
            const minProfit = Math.min(...profits);
            const maxMonth = months[profits.indexOf(maxProfit)];
            const minMonth = months[profits.indexOf(minProfit)];

            insightsDiv.innerHTML = `
                <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-top: 20px;">
                    <div style="background: #1d2634; padding: 20px; border-radius: 8px; border-left: 4px solid #4caf50;">
                            <div style="color: #9e9ea4; font-size: 14px; margin-bottom: 8px;">${I18N.t('Reports.Profit.TotalProfit')}</div>
                        <div style="color: #4caf50; font-size: 24px; font-weight: 700; margin-bottom: 5px;">
                            ${(totalProfit / 1000).toFixed(0)}K ₺
                        </div>
                        <div style="color: #9e9ea4; font-size: 12px;">Haziran-Aralık</div>
                    </div>
                    <div style="background: #1d2634; padding: 20px; border-radius: 8px; border-left: 4px solid #ff9800;">
                            <div style="color: #9e9ea4; font-size: 14px; margin-bottom: 8px;">${I18N.t('Reports.Common.MonthlyAvg')}</div>
                        <div style="color: #ff9800; font-size: 24px; font-weight: 700; margin-bottom: 5px;">
                            ${avgMargin}%
                        </div>
                        <div style="color: #9e9ea4; font-size: 12px;">Kâr / Gelir</div>
                    </div>
                    <div style="background: #1d2634; padding: 20px; border-radius: 8px; border-left: 4px solid #2962ff;">
                            <div style="color: #9e9ea4; font-size: 14px; margin-bottom: 8px;">${I18N.t('Reports.Common.HighestMonth')}</div>
                        <div style="color: #2962ff; font-size: 20px; font-weight: 700; margin-bottom: 5px;">
                            ${maxMonth}
                        </div>
                        <div style="color: #9e9ea4; font-size: 12px;">${(maxProfit / 1000).toFixed(0)}K ₺ kâr</div>
                    </div>
                    <div style="background: #1d2634; padding: 20px; border-radius: 8px; border-left: 4px solid #f44336;">
                            <div style="color: #9e9ea4; font-size: 14px; margin-bottom: 8px;">${I18N.t('Reports.Common.LowestMonth')}</div>
                        <div style="color: #f44336; font-size: 20px; font-weight: 700; margin-bottom: 5px;">
                            ${minMonth}
                        </div>
                        <div style="color: #9e9ea4; font-size: 12px;">${(minProfit / 1000).toFixed(0)}K ₺ kâr</div>
                    </div>
                </div>
            `;
        }
    } catch (e) {
        console.warn(I18N.t('Reports.Common.LoadFailed') + ':', e);
        chartDiv.innerHTML = `<p style="color:#f44336; text-align:center; padding:20px;">${I18N.t('Reports.Common.LoadError')}</p>`;
    }
}
