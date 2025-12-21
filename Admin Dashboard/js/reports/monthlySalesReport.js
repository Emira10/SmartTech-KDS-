// Monthly Sales Report (June - December)

async function loadMonthlySalesReport() {
    const chartDiv = document.getElementById("monthlySalesReportChart");
    if (!chartDiv) return;

    try {
        const res = await fetch(`${API_BASE}/api/dashboard/monthly-sales`);
        const data = await res.json();

        if (!data || data.length === 0) {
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

        const filteredData = data.filter(item => {
            const [year, month] = item.month.split('-');
            return year === currentYear.toString() && parseInt(month) >= 6;
        });

        if (filteredData.length === 0) {
            chartDiv.innerHTML = `<p style="color:#9e9ea4; text-align:center; padding:20px;">${I18N.t('Reports.MonthlySales.NoPeriodData')}</p>`;
            return;
        }

        const months = filteredData.map(item => {
            const [, month] = item.month.split('-');
            return monthNames[month] || item.month;
        });
        const sales = filteredData.map(item => item.total_sales);

        // Calculate insights
        const maxSales = Math.max(...sales);
        const minSales = Math.min(...sales);
        const maxMonth = months[sales.indexOf(maxSales)];
        const minMonth = months[sales.indexOf(minSales)];

        // Determine trend
        const summerMonths = sales.slice(0, 3); // Jun, Jul, Aug
        const winterMonths = sales.slice(3); // Sep, Oct, Nov, Dec
        const summerAvg = summerMonths.reduce((a, b) => a + b, 0) / summerMonths.length;
        const winterAvg = winterMonths.reduce((a, b) => a + b, 0) / winterMonths.length;

        const options = {
            series: [{
                name: I18N.t('Reports.MonthlySales.Series.Sales'),
                data: sales
            }],
            chart: {
                type: 'bar',
                height: 400,
                background: 'transparent',
                toolbar: {
                    show: true
                }
            },
            plotOptions: {
                bar: {
                    borderRadius: 8,
                    columnWidth: '60%',
                    distributed: false,
                    dataLabels: {
                        position: 'top'
                    }
                }
            },
            colors: ['#2962ff'],
            dataLabels: {
                enabled: true,
                formatter: function (val) {
                    const lang = localStorage.getItem('language') || 'tr';
                    return (val / 1000).toFixed(0) + 'K ₺';
                },
                offsetY: -25,
                style: {
                    fontSize: '12px',
                    colors: ['#fff'],
                    fontWeight: 600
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
            yaxis: {
                labels: {
                    style: {
                        colors: '#9e9ea4',
                        fontSize: '12px'
                    },
                    formatter: function (val) {
                        return (val / 1000).toFixed(0) + 'K ₺';
                    }
                },
                title: {
                    text: I18N.t('Reports.MonthlySales.YAxis.TotalSales'),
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
                text: I18N.t('Reports.MonthlySales.Title').replace('{year}', currentYear),
                align: 'left',
                style: {
                    fontSize: '18px',
                    fontWeight: 600,
                    color: '#2962ff'
                }
            },
            subtitle: {
                text: `${I18N.t('Reports.Common.Highest')}: ${maxMonth} (${(maxSales / 1000).toFixed(0)}K ₺) | ${I18N.t('Reports.Common.Lowest')}: ${minMonth} (${(minSales / 1000).toFixed(0)}K ₺)`,
                align: 'left',
                style: {
                    fontSize: '12px',
                    color: '#9e9ea4'
                }
            },
            tooltip: {
                theme: 'dark',
                y: {
                    formatter: function (val) {
                        return val.toLocaleString(localStorage.getItem('language') || 'tr') + ' ₺';
                    }
                }
            }
        };

        const chart = new ApexCharts(chartDiv, options);
        chart.render();

        // Display insights
        const insightsDiv = document.getElementById("salesInsights");
        if (insightsDiv) {
            const summerTrend = summerAvg > winterAvg ? '📈 ' + I18N.t('Reports.Common.High') : '📉 ' + I18N.t('Reports.Common.Low');
            const winterTrend = winterAvg < summerAvg ? '📉 ' + I18N.t('Reports.Common.Low') : '📈 ' + I18N.t('Reports.Common.High');

            insightsDiv.innerHTML = `
                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin-top: 20px;">
                    <div style="background: #1d2634; padding: 20px; border-radius: 8px; border-left: 4px solid #ff9800;">
                        <div style="color: #9e9ea4; font-size: 14px; margin-bottom: 8px;">${I18N.t('Reports.MonthlySales.SummerSales')}</div>
                        <div style="color: #ff9800; font-size: 24px; font-weight: 700; margin-bottom: 5px;">${summerTrend}</div>
                        <div style="color: #9e9ea4; font-size: 12px;">${I18N.t('Reports.Common.Average')}: ${(summerAvg / 1000).toFixed(0)}K ₺</div>
                    </div>
                    <div style="background: #1d2634; padding: 20px; border-radius: 8px; border-left: 4px solid #2962ff;">
                        <div style="color: #9e9ea4; font-size: 14px; margin-bottom: 8px;">${I18N.t('Reports.MonthlySales.WinterSales')}</div>
                        <div style="color: #2962ff; font-size: 24px; font-weight: 700; margin-bottom: 5px;">${winterTrend}</div>
                        <div style="color: #9e9ea4; font-size: 12px;">${I18N.t('Reports.Common.Average')}: ${(winterAvg / 1000).toFixed(0)}K ₺</div>
                    </div>
                    <div style="background: #1d2634; padding: 20px; border-radius: 8px; border-left: 4px solid #4caf50;">
                        <div style="color: #9e9ea4; font-size: 14px; margin-bottom: 8px;">${I18N.t('Reports.Common.Change')}</div>
                        <div style="color: #4caf50; font-size: 24px; font-weight: 700; margin-bottom: 5px;">
                            ${((winterAvg - summerAvg) / summerAvg * 100).toFixed(1)}%
                        </div>
                        <div style="color: #9e9ea4; font-size: 12px;">${I18N.t('Reports.MonthlySales.SummerToWinter')}</div>
                    </div>
                </div>
            `;
        }
    } catch (e) {
        console.warn(I18N.t('Reports.Common.LoadFailed') + ':', e);
        chartDiv.innerHTML = `<p style="color:#f44336; text-align:center; padding:20px;">${I18N.t('Reports.Common.LoadError')}</p>`;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("monthlySalesReportChart")) {
        loadMonthlySalesReport();
    }
});
