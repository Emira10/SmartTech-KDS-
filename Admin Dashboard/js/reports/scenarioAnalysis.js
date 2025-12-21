// Scenario Analysis - What-If Calculator

let currentScenarioChart = null;

async function loadScenarioAnalysis() {
    const scenarioDiv = document.getElementById("scenarioAnalysis");
    if (!scenarioDiv) return;

    try {
        const res = await fetch(`${API_BASE}/api/dashboard/monthly-sales`);
        const data = await res.json();

        if (!data || data.length === 0) {
            scenarioDiv.innerHTML = `<p style="color:#9e9ea4; text-align:center; padding:20px;">${I18N.t('Reports.Common.NoData')}</p>`;
            return;
        }

        // Get last 6 months of data
        const recentData = data.slice(-6);

        scenarioDiv.innerHTML = `
            <div style="background: #1d2634; padding: 25px; border-radius: 8px; border: 2px solid #2962ff;">
                <h3 style="color: #2962ff; margin: 0 0 20px 0; font-size: 18px;">${I18N.t('Reports.Scenario.Title')}</h3>
                
                <div style="display: grid; grid-template-columns: 250px 1fr; gap: 30px;">
                    <!-- Input Section -->
                    <div>
                        <div style="margin-bottom: 20px;">
                            <label style="color: #9e9ea4; font-size: 13px; display: block; margin-bottom: 8px;">
                                ${I18N.t('Reports.Scenario.ChangePercent')}
                            </label>
                            <input 
                                type="number" 
                                id="scenarioPercentage" 
                                value="10" 
                                min="-50" 
                                max="100" 
                                step="5"
                                style="width: 100%; padding: 12px; background: #0f1620; color: white; border: 2px solid #2962ff; border-radius: 5px; font-size: 18px; font-weight: 700; text-align: center;"
                            />
                        </div>
                        
                        <button 
                            onclick="calculateScenario()" 
                            style="width: 100%; padding: 12px 20px; background: #2962ff; color: white; border: none; border-radius: 5px; font-size: 14px; font-weight: 600; cursor: pointer; transition: all 0.3s;"
                            onmouseover="this.style.background='#1e4fcc'"
                            onmouseout="this.style.background='#2962ff'"
                        >
                            ${I18N.t('Reports.Scenario.Run')}
                        </button>
                        
                        <div style="margin-top: 20px; padding: 15px; background: #0f1620; border-radius: 5px;">
                            <div style="color: #9e9ea4; font-size: 12px; margin-bottom: 8px;">${I18N.t('Reports.Scenario.Quick.Title')}</div>
                            <button onclick="setScenario(10)" style="width: 100%; padding: 8px; margin-bottom: 5px; background: #1d2634; color: white; border: 1px solid #4caf50; border-radius: 3px; cursor: pointer; font-size: 12px;">${I18N.t('Reports.Scenario.Quick.Plus10')}</button>
                            <button onclick="setScenario(25)" style="width: 100%; padding: 8px; margin-bottom: 5px; background: #1d2634; color: white; border: 1px solid #4caf50; border-radius: 3px; cursor: pointer; font-size: 12px;">${I18N.t('Reports.Scenario.Quick.Plus25')}</button>
                            <button onclick="setScenario(-10)" style="width: 100%; padding: 8px; margin-bottom: 5px; background: #1d2634; color: white; border: 1px solid #f44336; border-radius: 3px; cursor: pointer; font-size: 12px;">${I18N.t('Reports.Scenario.Quick.Minus10')}</button>
                            <button onclick="setScenario(-25)" style="width: 100%; padding: 8px; background: #1d2634; color: white; border: 1px solid #f44336; border-radius: 3px; cursor: pointer; font-size: 12px;">${I18N.t('Reports.Scenario.Quick.Minus25')}</button>
                        </div>
                    </div>
                    
                    <!-- Chart Section -->
                    <div>
                        <div id="scenarioChart" style="min-height: 350px;"></div>
                    </div>
                </div>
                
                <!-- Results Section -->
                <div id="scenarioResults" style="margin-top: 25px; display: none;">
                    <div style="border-top: 2px solid #2a3f5f; padding-top: 20px;">
                        <h4 style="color: #2962ff; margin: 0 0 15px 0; font-size: 16px;">${I18N.t('Reports.Scenario.ResultsTitle')}</h4>
                        <div id="scenarioResultsContent"></div>
                    </div>
                </div>
            </div>
        `;

        // Store data globally for scenario calculation
        window.scenarioData = recentData;

        // Calculate initial scenario with 10%
        calculateScenario();
    } catch (e) {
        console.warn(I18N.t('Reports.Common.LoadFailed') + ':', e);
        scenarioDiv.innerHTML = `<p style="color:#f44336; text-align:center; padding:20px;">${I18N.t('Reports.Common.LoadError')}</p>`;
    }
}

function setScenario(percentage) {
    document.getElementById("scenarioPercentage").value = percentage;
    calculateScenario();
}

function calculateScenario() {
    const percentage = parseFloat(document.getElementById("scenarioPercentage").value) || 0;
    const data = window.scenarioData;

    if (!data) return;

    const months = data.map(item => item.month.substring(5, 7)); // Get MM part
    const monthNames = (localStorage.getItem('language') === 'en')
        ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
        : ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    const categories = months.map(m => monthNames[parseInt(m) - 1]);

    const currentSales = data.map(item => item.total_sales);
    const projectedSales = currentSales.map(val => val * (1 + percentage / 100));

    // Calculate totals
    const currentTotal = currentSales.reduce((a, b) => a + b, 0);
    const projectedTotal = projectedSales.reduce((a, b) => a + b, 0);
    const difference = projectedTotal - currentTotal;
    const avgCurrent = currentTotal / currentSales.length;
    const avgProjected = projectedTotal / projectedSales.length;

    // Create/Update Chart
    const chartDiv = document.getElementById("scenarioChart");

    if (currentScenarioChart) {
        currentScenarioChart.destroy();
    }

    const options = {
        series: [
            {
                name: I18N.t('Reports.Scenario.Series.Current'),
                data: currentSales
            },
            {
                name: `${I18N.t('Reports.Scenario.Series.Projected')} (${percentage > 0 ? '+' : ''}${percentage}%)`,
                data: projectedSales
            }
        ],
        chart: {
            type: 'bar',
            height: 350,
            background: 'transparent',
            toolbar: {
                show: false
            }
        },
        plotOptions: {
            bar: {
                horizontal: false,
                columnWidth: '60%',
                borderRadius: 5
            }
        },
        colors: ['#2962ff', percentage >= 0 ? '#4caf50' : '#f44336'],
        dataLabels: {
            enabled: false
        },
        stroke: {
            show: true,
            width: 2,
            colors: ['transparent']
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
                    colors: '#9e9ea4',
                    fontSize: '12px'
                },
                formatter: function (val) {
                    return (val / 1000).toFixed(0) + 'K ₺';
                }
            }
        },
        grid: {
            borderColor: '#2a3f5f',
            strokeDashArray: 4
        },
        legend: {
            position: 'top',
            horizontalAlign: 'center',
            labels: {
                colors: '#9e9ea4'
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

    currentScenarioChart = new ApexCharts(chartDiv, options);
    currentScenarioChart.render();

    // Show results
    const resultsDiv = document.getElementById("scenarioResults");
    const resultsContent = document.getElementById("scenarioResultsContent");

    resultsDiv.style.display = 'block';

    const impactColor = difference >= 0 ? '#4caf50' : '#f44336';
    const impactIcon = difference >= 0 ? '📈' : '📉';

    resultsContent.innerHTML = `
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px;">
            <div style="background: #0f1620; padding: 20px; border-radius: 8px;">
                <div style="color: #9e9ea4; font-size: 13px; margin-bottom: 8px;">${I18N.t('Reports.Scenario.TotalCurrent')}</div>
                <div style="color: #2962ff; font-size: 22px; font-weight: 700;">
                    ${(currentTotal / 1000).toFixed(0)}K ₺
                </div>
                <div style="color: #9e9ea4; font-size: 11px; margin-top: 5px;">${I18N.t('Reports.Common.Average')}: ${(avgCurrent / 1000).toFixed(0)}K ₺/${I18N.t('Reports.Common.MonthShort')}</div>
            </div>
            
            <div style="background: #0f1620; padding: 20px; border-radius: 8px;">
                <div style="color: #9e9ea4; font-size: 13px; margin-bottom: 8px;">${I18N.t('Reports.Scenario.TotalProjected')}</div>
                <div style="color: ${impactColor}; font-size: 22px; font-weight: 700;">
                    ${(projectedTotal / 1000).toFixed(0)}K ₺
                </div>
                <div style="color: #9e9ea4; font-size: 11px; margin-top: 5px;">${I18N.t('Reports.Common.Average')}: ${(avgProjected / 1000).toFixed(0)}K ₺/${I18N.t('Reports.Common.MonthShort')}</div>
            </div>
            
            <div style="background: #0f1620; padding: 20px; border-radius: 8px;">
                <div style="color: #9e9ea4; font-size: 13px; margin-bottom: 8px;">${I18N.t('Reports.Common.Difference')}</div>
                <div style="color: ${impactColor}; font-size: 22px; font-weight: 700;">
                    ${impactIcon} ${difference >= 0 ? '+' : ''}${(difference / 1000).toFixed(0)}K ₺
                </div>
                <div style="color: #9e9ea4; font-size: 11px; margin-top: 5px;">${percentage > 0 ? I18N.t('Reports.Common.Increase') : percentage < 0 ? I18N.t('Reports.Common.Decrease') : I18N.t('Reports.Common.NoChange')}</div>
            </div>
            
            <div style="background: #0f1620; padding: 20px; border-radius: 8px;">
                <div style="color: #9e9ea4; font-size: 13px; margin-bottom: 8px;">${I18N.t('Reports.Common.ChangePercent')}</div>
                <div style="color: ${impactColor}; font-size: 22px; font-weight: 700;">
                    ${percentage > 0 ? '+' : ''}${percentage}%
                </div>
                <div style="color: #9e9ea4; font-size: 11px; margin-top: 5px;">${I18N.t('Reports.Scenario.ScenarioImpact')}</div>
            </div>
        </div>
        
        <div style="margin-top: 20px; padding: 15px; background: #0f1620; border-left: 4px solid ${impactColor}; border-radius: 5px;">
            <div style="color: ${impactColor}; font-weight: 600; margin-bottom: 8px;">${I18N.t('Reports.Scenario.SummaryTitle')}</div>
            <div style="color: #9e9ea4; font-size: 13px; line-height: 1.6;">
                ${percentage > 0
            ? I18N.t('Reports.Scenario.SummaryIncrease').replace('{percent}', percentage).replace('{diffK}', (difference / 1000).toFixed(0)).replace('{avgDiffK}', ((avgProjected - avgCurrent) / 1000).toFixed(0))
            : percentage < 0
                ? I18N.t('Reports.Scenario.SummaryDecrease').replace('{percent}', Math.abs(percentage)).replace('{diffK}', (Math.abs(difference) / 1000).toFixed(0)).replace('{avgDiffK}', (Math.abs(avgProjected - avgCurrent) / 1000).toFixed(0))
                : I18N.t('Reports.Scenario.SummaryNoChange')
        }
            </div>
        </div>
    `;
}

document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("scenarioAnalysis")) {
        loadScenarioAnalysis();
    }
});
