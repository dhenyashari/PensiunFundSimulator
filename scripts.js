// --- 1. Global Data & Navigation ---

// Hardcoded Indonesia Inflation Data (1969-2025)
// Source: User provided CSV
const INFLATION_DATA = [
    { year: 2025, value: 2.92 }, { year: 2024, value: 1.57 }, { year: 2023, value: 2.61 }, { year: 2022, value: 5.51 },
    { year: 2021, value: 1.87 }, { year: 2020, value: 1.68 }, { year: 2019, value: 2.72 }, { year: 2018, value: 3.13 },
    { year: 2017, value: 3.61 }, { year: 2016, value: 3.02 }, { year: 2015, value: 3.35 }, { year: 2014, value: 8.36 },
    { year: 2013, value: 8.38 }, { year: 2012, value: 4.30 }, { year: 2011, value: 3.79 }, { year: 2010, value: 6.96 },
    { year: 2009, value: 2.78 }, { year: 2008, value: 11.06 }, { year: 2007, value: 6.59 }, { year: 2006, value: 6.60 },
    { year: 2005, value: 17.11 }, { year: 2004, value: 6.40 }, { year: 2003, value: 5.16 }, { year: 2002, value: 10.03 },
    { year: 2001, value: 12.55 }, { year: 2000, value: 9.40 }, { year: 1999, value: 2.00 }, { year: 1998, value: 77.60 },
    { year: 1997, value: 11.10 }, { year: 1996, value: 6.50 }, { year: 1995, value: 8.60 }, { year: 1994, value: 9.24 },
    { year: 1993, value: 9.77 }, { year: 1992, value: 4.94 }, { year: 1991, value: 9.52 }, { year: 1990, value: 9.53 },
    { year: 1989, value: 5.97 }, { year: 1988, value: 5.47 }, { year: 1987, value: 8.90 }, { year: 1986, value: 8.83 },
    { year: 1985, value: 4.31 }, { year: 1984, value: 8.76 }, { year: 1983, value: 11.46 }, { year: 1982, value: 9.69 },
    { year: 1981, value: 7.09 }, { year: 1980, value: 15.97 }, { year: 1979, value: 21.77 }, { year: 1978, value: 6.69 },
    { year: 1977, value: 11.82 }, { year: 1976, value: 14.20 }, { year: 1975, value: 19.69 }, { year: 1974, value: 33.32 },
    { year: 1973, value: 23.30 }, { year: 1972, value: 25.84 }, { year: 1971, value: 2.47 }, { year: 1970, value: 8.88 },
    { year: 1969, value: 9.89 }
];

/* reference:
 - https://www.casebitcoin.com/
 - https://marketchameleon.com/Overview/TLT/?lu=true
 - Data source return and volatility: https://www.investing.com/ based on 02 Feb 2012 - 09 Jan 2026 -> processing by gemini https://gemini.google.com/share/c498900c9950
*/
const ASSETS = {
    STOCK: { return: 13.29, vol: 15.03 },    // S&P 500
    BOND: { return: -0.59, vol: 4.9 },       // AGG (20 year bond)
    GOLD: { return: 7.67, vol: 15.03 },      // XAUUSD (Commodity)
    BITCOIN: { return: 67.71, vol: 63.44 }   // BTCUSD (https://www.trefis.com/stock/spy/articles2/586966/stocks-bonds-gold-crypto-market-update-1-7-2026/2026-01-08)
};

// --- Simulation State Management ---
// Store simulation results for scenario toggling
let basicSimResults = null;
let portfolioSimResults = null;
let advSimResults = null;

// Scenario tracking for all pages
let currentBasicScenario = 'median';
let currentBasicPathWiseScenario = 'median';
let currentPortfolioScenario = 'median';
let currentPortfolioPathWiseScenario = 'median';
let currentAdvScenario = 'median';
let currentAdvPathWiseScenario = 'median';

// CAGR History Data (https://www.casebitcoin.com/)
const CAGR_HISTORY_DATA = [
    { period: '5 tahun', btc: 19, gold: 19, bond: 5.46, snp: 13 },
    { period: '6 tahun', btc: 50, gold: 19, bond: 5.46, snp: 13 },
    { period: '7 tahun', btc: 57, gold: 19, bond: 5.46, snp: 15 },
    { period: '8 tahun', btc: 25, gold: 16, bond: 5.46, snp: 12 },
    { period: '9 tahun', btc: 67, gold: 16, bond: 5.46, snp: 13 },
    { period: '10 tahun', btc: 71, gold: 15, bond: 5.46, snp: 14 },
];

// Inflation Chart Color Constants
const INFLATION_CHART_COLORS = {
    SCATTER: {
        background: 'rgba(59, 130, 246, 0.6)',
        border: 'rgba(37, 99, 235, 0.9)'
    },
    BOXPLOT: {
        background: 'rgba(147, 51, 234, 0.3)',
        border: 'rgba(126, 34, 206, 0.8)',
        /*
        outlierBackground: 'rgba(239, 68, 68, 0.7)',
        outlierBorder: 'rgba(220, 38, 38, 0.9)',
        meanBorder: 'rgba(251, 146, 60, 1)',
        meanBackground: 'rgba(251, 146, 60, 1)'
        */
    }
};

// Chart instances for all pages
let basicChartInstance = null;
let basicChartPathWiseInstance = null;
let portfolioChartInstance = null;
let portfolioChartPathWiseInstance = null;
let inflationChartInstance = null;
let advancedChartInstance = null;
let advancedChartPathWiseInstance = null;

function openTab(evt, tabName) {
    // Hide all contents
    const content = document.getElementsByClassName("tab-content");
    for (let i = 0; i < content.length; i++) {
        content[i].classList.remove("active");
    }

    // Deactivate all buttons
    const buttons = document.getElementsByClassName("tab-btn");
    for (let i = 0; i < buttons.length; i++) {
        buttons[i].classList.remove("active");
    }

    // Show current tab and activate button
    document.getElementById(tabName).classList.add("active");
    evt.currentTarget.classList.add("active");

    // Render charts if tab is opened
    if (tabName === 'inflation-viz') {
        renderInflationChart();
    }
}

// --- Sticky Header with Shrinking Animation ---
/**
 * Manages sticky header and navigation behavior on scroll
 * Adds 'shrunk' class when user scrolls past threshold for compact header
 */
function initStickyHeader() {
    const header = document.querySelector('header');
    const nav = document.querySelector('nav');
    const scrollThreshold = 50; // Pixels to scroll before shrinking

    let ticking = false; // Throttle scroll events for performance

    function updateHeaderState() {
        const scrollY = window.scrollY || window.pageYOffset;

        if (scrollY > scrollThreshold) {
            header.classList.add('shrunk');
            nav.classList.add('shrunk');
            // Update nav top position to stick below shrunken header
            nav.style.top = header.offsetHeight + 'px';
        } else {
            header.classList.remove('shrunk');
            nav.classList.remove('shrunk');
            nav.style.top = '0';
        }

        ticking = false;
    }

    function requestTick() {
        if (!ticking) {
            window.requestAnimationFrame(updateHeaderState);
            ticking = true;
        }
    }

    // Initialize on load
    updateHeaderState();

    // Listen to scroll events (throttled with requestAnimationFrame)
    window.addEventListener('scroll', requestTick, { passive: true });
}

// Initialize sticky header when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initStickyHeader);
} else {
    initStickyHeader();
}

// --- 2. Helper Functions ---
// Setup currency input formatting for all inputs with class 'format-currency'
function setupCurrencyInputs() {
    document.querySelectorAll('.format-currency').forEach(input => {
        // Format on load
        formatInput(input);

        // Format on input
        input.addEventListener('input', function (e) {
            formatInput(e.target);
        });
    });
}

function formatInput(input) {
    let value = input.value.replace(/\./g, '').replace(/,/g, '').replace(/[^0-9]/g, '');
    if (value === '') return;

    // Format with dots as thousands separator (Indonesian style)
    const formatted = new Intl.NumberFormat('id-ID').format(value);
    input.value = formatted;
}

function parseLocaleNumber(stringNumber) {
    // Remove dots (thousand separators) and convert to float
    // Ensure stringNumber is a string
    if (typeof stringNumber !== 'string') {
        stringNumber = String(stringNumber);
    }
    const cleaned = stringNumber.replace(/\./g, '');
    return parseFloat(cleaned);
}

function formatCurrency(value) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(value);
}

// Utility: Box-Muller transform for normal distribution
function randn_bm() {
    let u = 0, v = 0;
    while (u === 0) u = Math.random(); //Converting [0,1) to (0,1)
    while (v === 0) v = Math.random();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

// --- Shared Monte Carlo Simulation Utilities ---

/**
 * Calculate portfolio expected return using weighted average
 * Formula: E(Rp) = Σ(wi × E(Ri))
 * 
 * @param {Object} weights - Asset allocation weights {btc, stock, bond, gold}
 * @param {Object} assets - Asset characteristics (ASSETS constant)
 * @returns {number} Portfolio expected return (percentage)
 */
function calculatePortfolioReturn(weights, assets) {
    return (weights.btc * assets.BITCOIN.return) +
        (weights.stock * assets.STOCK.return) +
        (weights.bond * assets.BOND.return) +
        (weights.gold * assets.GOLD.return);
}

/**
 * Calculate portfolio volatility using simplified weighted average with diversification bonus
 * Note: This is a simplified model. True portfolio volatility requires covariance matrix.
 * Diversification factor: 80% (3+ assets), 90% (2 assets), 100% (1 asset)
 * 
 * @param {Object} weights - Asset allocation weights {btc, stock, bond, gold}
 * @param {Object} assets - Asset characteristics (ASSETS constant)
 * @returns {number} Portfolio volatility (percentage)
 */
function calculatePortfolioVolatility(weights, assets) {
    // Calculate weighted average volatility
    const baseVol = (weights.btc * assets.BITCOIN.vol) +
        (weights.stock * assets.STOCK.vol) +
        (weights.bond * assets.BOND.vol) +
        (weights.gold * assets.GOLD.vol);

    // Apply diversification benefit based on number of significant holdings (>10%)
    const significantAssets = Object.values(weights).filter(w => w > 0.1).length;
    const diversificationFactor = significantAssets > 2 ? 0.8 :
        (significantAssets > 1 ? 0.9 : 1.0);

    return baseVol * diversificationFactor;
}

/**
 * Run Monte Carlo simulation for retirement portfolio planning
 * Uses stochastic modeling for both investment returns and inflation
 * 
 * @param {Object} config - Simulation configuration
 * @param {number} config.initialAmount - Starting portfolio value
 * @param {number} config.annualWithdrawal - Annual withdrawal amount
 * @param {number} config.years - Number of years to simulate
 * @param {number} config.annualReturn - Expected annual return (decimal, e.g., 0.10 for 10%)
 * @param {number} config.volatility - Return volatility/std deviation (decimal)
 * @param {number} config.inflation - Expected annual inflation (decimal)
 * @param {number} config.inflationVolatility - Inflation volatility (decimal)
 * @param {number} config.numRuns - Number of Monte Carlo simulations to run
 * @param {number} [config.age=0] - Starting age (optional, for labeling)
 * @returns {Object} Simulation results with trajectories, statistics, and safety metrics
 */
function runMonteCarloSimulation(config) {
    const {
        initialAmount,
        annualWithdrawal,
        years,
        annualReturn,
        volatility,
        inflation,
        inflationVolatility,
        numRuns,
        age = 0
    } = config;

    let successCount = 0;
    let trajectories = [];
    let inflationTrajectories = []; // NEW: Track inflation for each simulation

    // Run Monte Carlo simulations
    for (let run = 0; run < numRuns; run++) {
        let balance = initialAmount;
        let currentWithdrawal = annualWithdrawal;
        let trajectory = [balance];
        let inflationPath = [inflation]; // NEW: Start with base inflation rate

        for (let y = 1; y <= years; y++) {
            // Apply stochastic return with volatility
            const returnShock = randn_bm();
            const yearReturn = annualReturn + (volatility * returnShock);
            balance = balance * (1 + yearReturn);

            // Subtract annual withdrawal
            balance -= currentWithdrawal;

            // Apply stochastic inflation to withdrawal amount
            const inflationShock = randn_bm();
            const yearInflation = inflation + (inflationVolatility * inflationShock);
            currentWithdrawal *= (1 + yearInflation);

            // NEW: Store the actual inflation rate used this year
            inflationPath.push(yearInflation);

            if (balance <= 0) {
                balance = 0;
            }

            trajectory.push(balance);

            if (balance <= 0) break; // Fund depleted
        }

        if (balance > 0) successCount++;

        // Fill remaining years with 0 for consistent array length
        while (trajectory.length <= years) {
            trajectory.push(0);
        }
        // NEW: Fill remaining inflation years with last actual rate (not base rate)
        // This prevents all padded years from showing the same inflation value
        const lastInflation = inflationPath.length > 0 ? inflationPath[inflationPath.length - 1] : inflation;
        while (inflationPath.length <= years) {
            inflationPath.push(lastInflation);
        }

        trajectories.push(trajectory);
        inflationTrajectories.push(inflationPath); // NEW: Store inflation trajectory
    }


    // Calculate percentile trajectories (5th, 50th, 95th)
    const labels = Array.from({ length: years + 1 }, (_, i) => age + i);
    const bestCase = [];
    const medianCase = [];
    const worstCase = [];
    const var99Case = [];  // 99% VaR (most conservative)

    // NEW: Calculate percentile inflation trajectories
    const inflationBest = [];
    const inflationMedian = [];
    const inflationWorst = [];

    for (let t = 0; t <= years; t++) {
        const yearBalances = trajectories.map(traj => traj[t]).sort((a, b) => a - b);
        var99Case.push(yearBalances[Math.floor(numRuns * 0.01)]);   // 1st percentile (99% VaR)
        worstCase.push(yearBalances[Math.floor(numRuns * 0.05)]);   // 5th percentile (95% VaR)
        medianCase.push(yearBalances[Math.floor(numRuns * 0.50)]);  // 50th percentile (median)
        bestCase.push(yearBalances[Math.floor(numRuns * 0.95)]);    // 95th percentile

        // NEW: Calculate inflation percentiles
        const yearInflations = inflationTrajectories.map(traj => traj[t]).sort((a, b) => a - b);
        inflationWorst.push(yearInflations[Math.floor(numRuns * 0.05)]);   // 5th percentile (worst - highest inflation)
        inflationMedian.push(yearInflations[Math.floor(numRuns * 0.50)]);  // 50th percentile (median)
        inflationBest.push(yearInflations[Math.floor(numRuns * 0.95)]);    // 95th percentile (best - lowest inflation)
    }

    // Determine safety metrics based on median trajectory
    let safeUntilYear = years;
    let isSafe = true;
    for (let i = 0; i < medianCase.length; i++) {
        if (medianCase[i] <= 0) {
            safeUntilYear = i;
            isSafe = false;
            break;
        }
    }

    const successRate = (successCount / numRuns) * 100;

    // ====================================================================
    // NEW: Path-Wise / Whole Trajectory Selection Model
    // Select complete simulation trajectories based on composite scoring:
    // 1. Primary criterion: Years survived (how long fund lasts)
    // 2. Secondary criterion: Final balance at that point  
    // This shows realistic human experience vs cross-sectional statistical bounds
    // ====================================================================

    const trajectoryScores = [];
    for (let simIdx = 0; simIdx < numRuns; simIdx++) {
        const trajectory = trajectories[simIdx];

        // Find when fund depletes (balance <= 0)
        let yearsSurvived = years;  // Default: lasted full duration
        let balanceAtPoint = trajectory[years];

        for (let y = 0; y <= years; y++) {
            if (trajectory[y] <= 0) {
                yearsSurvived = y;
                balanceAtPoint = 0;
                break;
            }
        }

        // If fund never depletes, use final year balance
        if (yearsSurvived === years) {
            balanceAtPoint = trajectory[years];
        }

        trajectoryScores.push({
            simIdx,
            yearsSurvived,
            balanceAtPoint,
            // Composite score: years survived is primary (multiply by large number)
            // Balance is secondary (for tie-breaking among same longevity)
            compositeScore: (yearsSurvived * 1e15) + balanceAtPoint
        });
    }

    // Sort by composite score (ascending: lower is worse, higher is better)
    trajectoryScores.sort((a, b) => a.compositeScore - b.compositeScore);

    // Select trajectory indices at percentiles based on composite score
    const pathWiseWorstIdx = trajectoryScores[Math.floor(numRuns * 0.05)].simIdx;    // 5th percentile
    const pathWiseMedianIdx = trajectoryScores[Math.floor(numRuns * 0.50)].simIdx;   // 50th percentile
    const pathWiseBestIdx = trajectoryScores[Math.floor(numRuns * 0.95)].simIdx;     // 95th percentile

    // Extract the full trajectories
    const pathWise = {
        bestPath: trajectories[pathWiseBestIdx],
        medianPath: trajectories[pathWiseMedianIdx],
        worstPath: trajectories[pathWiseWorstIdx],
        // Also include corresponding inflation paths
        inflationBest: inflationTrajectories[pathWiseBestIdx],
        inflationMedian: inflationTrajectories[pathWiseMedianIdx],
        inflationWorst: inflationTrajectories[pathWiseWorstIdx]
    };

    return {
        successRate,           // Percentage of simulations where funds last full duration
        trajectories,          // All simulation trajectories
        labels,                // Year/age labels for charts
        // Cross-Sectional Model (existing)
        bestCase,              // 95th percentile trajectory
        medianCase,            // 50th percentile (median) trajectory
        worstCase,             // 5th percentile trajectory (95% VaR)
        var99Case,             // 1st percentile trajectory (99% VaR - most conservative)
        yearsSafe: safeUntilYear,     // Number of years funds last (median)
        isSafe,                // Whether funds last the full duration
        projectedEndAge: age + safeUntilYear,  // Age when funds depleted (median)
        // Value at Risk (VaR) Metrics
        var95Initial: worstCase[0],     // 95% VaR at start (5th percentile)
        var99Initial: var99Case[0],     // 99% VaR at start (1st percentile - most conservative)
        // Cross-Sectional Inflation trajectories
        inflationBest,         // 95th percentile inflation (lowest/best inflation)
        inflationMedian,       // 50th percentile inflation (median)
        inflationWorst,        // 5th percentile inflation (highest/worst inflation)
        // NEW: Path-Wise Model - actual complete trajectories
        pathWise               // Object containing bestPath, medianPath, worstPath + inflation
    };
}

// --- 3. Basic 4% Simulator Logic ---

function runBasicSimulation() {
    const age = parseInt(document.getElementById('basic-age').value);
    const lifeExpectancy = parseInt(document.getElementById('basic-life').value);
    const initial = parseLocaleNumber(document.getElementById('basic-initial').value);
    const monthlySpending = parseLocaleNumber(document.getElementById('basic-withdrawal').value);
    const annualReturn = parseFloat(document.getElementById('basic-return').value) / 100;
    const volatility = parseFloat(document.getElementById('basic-volatility').value) / 100;
    const inflation = parseFloat(document.getElementById('basic-inflation').value) / 100;
    const inflationVolatility = parseFloat(document.getElementById('basic-inflation-vol').value) / 100;
    const simulations = parseInt(document.getElementById('basic-runs').value);

    const annualWithdrawal = monthlySpending * 12;
    const yearsToSimulate = lifeExpectancy - age + 1; // Simulate a bit past life expectancy
    const safeWithdrawalAmount = initial * 0.04; // 4% Rule Baseline

    // ✨ Use shared Monte Carlo simulation function
    const simResults = runMonteCarloSimulation({
        initialAmount: initial,
        annualWithdrawal: annualWithdrawal,
        years: yearsToSimulate,
        annualReturn: annualReturn,
        volatility: volatility,
        inflation: inflation,
        inflationVolatility: inflationVolatility,
        numRuns: simulations,
        age: age
    });

    // Extract results
    const { successRate, labels, bestCase, medianCase, worstCase, var99Case, yearsSafe, isSafe, projectedEndAge, var95Initial, var99Initial, inflationBest, inflationMedian, inflationWorst, pathWise } = simResults;
    const fireNumber = annualWithdrawal * 25;

    // Store simulation results for scenario toggling
    basicSimResults = {
        age,
        yearsToSimulate,
        annualWithdrawal,
        annualReturn,
        inflation,
        simulations,
        // Cross-Sectional Model
        bestCase,
        medianCase,
        worstCase,
        var99Case,  // Store for potential future use
        yearsSafe,
        isSafe,
        projectedEndAge,
        var95Initial,  // Store VaR metrics
        var99Initial,
        // Cross-Sectional Inflation
        inflationBest,
        inflationMedian,
        inflationWorst,
        // NEW: Path-Wise Model
        pathWise
    };

    // Show model comparison container (contains both charts and toggles)
    document.getElementById('basic-model-comparison').style.display = 'grid';

    // --- Update UI ---
    // Update Simulation Summary
    const summaryContainer = document.getElementById('simulation-summary-container');

    let statusHtml = '';
    const realReturn = ((1 + annualReturn) / (1 + inflation)) - 1;
    const monthlySafeWithdrawal = (initial * 0.04) / 12;
    const monthlySurplus = monthlySafeWithdrawal - monthlySpending;
    const fireSurplus = initial - fireNumber;

    if (isSafe) {
        statusHtml = `
            <div class="result-status-card status-success">
                <span class="status-icon">🎉</span>
                <div class="status-title">Rencana Pensiun Aman!</div>
                <div class="status-desc">Dana Anda diproyeksikan bertahan hingga usia <b>${projectedEndAge >= 100 ? '100+' : projectedEndAge}</b> tahun</div>
                <div style="margin-top:0.5rem; font-size:0.9rem; font-weight:600; color:var(--success);">Success Rate: ${successRate.toFixed(1)}%</div>
            </div>

            <div class="total-fund-box">
                <div class="tf-label">Total Dana PENDI</div>
                <div class="tf-value">${formatCurrency(initial)}</div>
            </div>

            <div class="metrics-grid-4">
                <div class="metric-box-new blue">
                    <div class="mb-label">FIRE Number (25x)</div>
                    <div class="mb-value">${formatCurrency(fireNumber)}</div>
                </div>
                <div class="metric-box-new green">
                    <div class="mb-label">Penarikan 4%/Tahun</div>
                    <div class="mb-value">${formatCurrency(initial * 0.04)}</div>
                </div>
                <div class="metric-box-new purple">
                    <div class="mb-label">Dana Bertahan</div>
                    <div class="mb-value">${yearsSafe >= yearsToSimulate ? yearsToSimulate + '+' : yearsSafe} tahun</div>
                </div>
                <div class="metric-box-new yellow">
                    <div class="mb-label">Usia Saat Dana Habis</div>
                    <div class="mb-value">${projectedEndAge >= 100 ? '100+' : projectedEndAge} tahun</div>
                </div>
            </div>

            <div class="metrics-grid-2" style="margin-top: 1rem;">
                <div class="metric-box-new red">
                    <div class="mb-label">Value at Risk (95%)</div>
                    <div class="mb-value">${formatCurrency(var95Initial)}</div>
                    <div style="font-size:0.75rem; opacity:0.9; margin-top:0.3rem;">Worst case (5th percentile)</div>
                </div>
                <div class="metric-box-new orange">
                    <div class="mb-label">Value at Risk (99%)</div>
                    <div class="mb-value">${formatCurrency(var99Initial)}</div>
                    <div style="font-size:0.75rem; opacity:0.9; margin-top:0.3rem;">Most conservative (1st %ile)</div>
                </div>
            </div>

             <div class="assumptions-bar">
                Asumsi: Return <b>${(annualReturn * 100).toFixed(1)}%</b>/thn, Inflasi <b>${(inflation * 100).toFixed(1)}%</b>/thn, Real Return <b>${(realReturn * 100).toFixed(1)}%</b>/thn
            </div>

            <div class="info-box var-explanation" style="margin-top: 1rem; padding: 1rem; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px;">
                <div style="font-weight:600; color:#1e40af; margin-bottom:0.5rem; font-size:0.95rem;">📊 Value at Risk (VaR) Explained</div>
                <ul style="margin:0; padding-left:1.5rem; font-size:0.85rem; color:#1e3a8a;">
                    <li><b>95% VaR</b>: In 95% of ${simulations.toLocaleString()} scenarios, your portfolio performs BETTER than ${formatCurrency(var95Initial)}</li>
                    <li><b>99% VaR</b>: In 99% of scenarios, you'll have MORE than ${formatCurrency(var99Initial)} (ultra-conservative)</li>
                    <li><b>Calculation</b>: From ${simulations.toLocaleString()} simulations, 95% VaR = ${Math.floor(simulations * 0.05)}th worst outcome</li>
                </ul>
            </div>

            <div class="surplus-box">
                <div class="sb-title">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    Surplus dari FIRE Number:
                </div>
                <div class="sb-value">${formatCurrency(Math.abs(fireSurplus))}</div>
                <div class="sb-desc">Dana Anda melebihi FIRE Number, sangat aman!</div>
            </div>

            <div class="monthly-detail-box">
                <div class="md-header">Rincian Penarikan Bulanan</div>
                <div class="md-row">
                    <span>Penarikan 4% Rule/bulan</span>
                    <span class="md-val">${formatCurrency(monthlySafeWithdrawal)}</span>
                </div>
                <div class="md-row">
                    <span>Kebutuhan bulanan Anda</span>
                    <span class="md-val">${formatCurrency(monthlySpending)}</span>
                </div>
                <div class="md-row highlight">
                    <span>Surplus Bulanan</span>
                    <span class="md-val">${formatCurrency(monthlySurplus)}</span>
                </div>
            </div>
        `;
    } else {
        statusHtml = `
            <div class="result-status-card status-danger">
                 <span class="status-icon">⚠️</span>
                <div class="status-title">Dana PENDI KURANG</div>
                <div class="status-desc">Dana habis di usia <b>${projectedEndAge}</b> tahun (target: ${lifeExpectancy} tahun)</div>
                <div style="margin-top:0.5rem; font-size:0.9rem; font-weight:600; color:var(--danger);">Success Rate: ${successRate.toFixed(1)}% dari ${simulations} simulasi</div>
            </div>

             <div class="total-fund-box" style="background-color:#ef4444; box-shadow: 0 4px 6px -1px rgba(239, 68, 68, 0.3);">
                <div class="tf-label">Total Dana PENDI</div>
                <div class="tf-value">${formatCurrency(initial)}</div>
            </div>

             <div class="metrics-grid-4">
                <div class="metric-box-new blue">
                    <div class="mb-label">FIRE Number (25x)</div>
                    <div class="mb-value">${formatCurrency(fireNumber)}</div>
                </div>
                <div class="metric-box-new green">
                    <div class="mb-label">Penarikan 4%/Tahun</div>
                    <div class="mb-value">${formatCurrency(initial * 0.04)}</div>
                </div>
                <div class="metric-box-new purple" style="background-color:#fef2f2; color:#991b1b;">
                    <div class="mb-label">Dana Bertahan</div>
                    <div class="mb-value">${yearsSafe} tahun</div>
                </div>
                <div class="metric-box-new yellow" style="background-color:#fff7ed; color:#9a3412;">
                    <div class="mb-label">Usia Saat Dana Habis</div>
                    <div class="mb-value">${projectedEndAge} tahun</div>
                </div>
            </div>

            <div class="metrics-grid-2" style="margin-top: 1rem;">
                <div class="metric-box-new red">
                    <div class="mb-label">Value at Risk (95%)</div>
                    <div class="mb-value">${formatCurrency(var95Initial)}</div>
                    <div style="font-size:0.75rem; opacity:0.9; margin-top:0.3rem;">Worst case (5th percentile)</div>
                </div>
                <div class="metric-box-new orange">
                    <div class="mb-label">Value at Risk (99%)</div>
                    <div class="mb-value">${formatCurrency(var99Initial)}</div>
                    <div style="font-size:0.75rem; opacity:0.9; margin-top:0.3rem;">Most conservative (1st %ile)</div>
                </div>
            </div>

            <div class="assumptions-bar">
                Asumsi: Return <b>${(annualReturn * 100).toFixed(1)}%</b>/thn, Inflasi <b>${(inflation * 100).toFixed(1)}%</b>/thn, Real Return <b>${(realReturn * 100).toFixed(1)}%</b>/thn
            </div>

            <div class="info-box var-explanation" style="margin-top: 1rem; padding: 1rem; background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px;">
                <div style="font-weight:600; color:#991b1b; margin-bottom:0. 5rem; font-size:0.95rem;">⚠️ Value at Risk (VaR) Analysis</div>
                <ul style="margin:0; padding-left:1.5rem; font-size:0.85rem; color:#7f1d1d;">
                    <li><b>95% VaR</b>: Analyze 95% VaR ${formatCurrency(var95Initial)} shows downside risk</li>
                    <li><b>99% VaR</b>: Ultra-conservative ${formatCurrency(var99Initial)} - plan for worst scenarios</li>
                    <li><b>Based on ${simulations.toLocaleString()} simulations</b>: Statistical confidence in these projections</li>
                </ul>
            </div>

             ${fireSurplus >= 0 ? `
             <div class="surplus-box">
                 <div class="sb-title">
                     <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                     Surplus dari FIRE Number:
                 </div>
                 <div class="sb-value">${formatCurrency(Math.abs(fireSurplus))}</div>
                 <div class="sb-desc">Dana Anda melebihi FIRE Number, namun simulasi menunjukkan dana tidak cukup hingga usia harapan hidup.</div>
             </div>
             ` : `
             <div class="surplus-box" style="background-color:#fef2f2; border-color:#fecaca;">
                 <div class="sb-title" style="color:#b91c1c;">
                     <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                     Kekurangan dari FIRE Number:
                 </div>
                 <div class="sb-value" style="color:#dc2626;">-${formatCurrency(Math.abs(fireSurplus))}</div>
                 <div class="sb-desc" style="color:#b91c1c;">Anda perlu menambah dana atau mengurangi pengeluaran.</div>
             </div>
             `}

             <div class="monthly-detail-box">
                 <div class="md-header">Rincian Penarikan Bulanan</div>
                 <div class="md-row">
                     <span>Penarikan 4% Rule/bulan</span>
                     <span class="md-val">${formatCurrency(monthlySafeWithdrawal)}</span>
                 </div>
                 <div class="md-row">
                     <span>Kebutuhan bulanan Anda</span>
                     <span class="md-val">${formatCurrency(monthlySpending)}</span>
                 </div>
                 ${monthlySurplus >= 0 ? `
                 <div class="md-row highlight">
                     <span>Surplus Bulanan</span>
                     <span class="md-val">${formatCurrency(monthlySurplus)}</span>
                 </div>
                 ` : `
                 <div class="md-row highlight" style="color:var(--danger); border-color:#fecaca;">
                     <span>Defisit Bulanan</span>
                     <span class="md-val" style="color:var(--danger);">${formatCurrency(monthlySurplus)}</span>
                 </div>
                 `}
             </div>

        `;
    }

    summaryContainer.innerHTML = statusHtml;

    // --- PROJECTION PANEL (New) ---
    // Render with median scenario by default
    renderBasicProjectionPanel('median');

    // --- DEVIATION TABLE (Result Panel Sync) ---
    // Render with median scenario by default
    renderBasicDeviationTable('median');

    // Chart
    const ctx = document.getElementById('basic-sim-chart').getContext('2d');
    if (basicChartInstance) basicChartInstance.destroy();

    const datasets = [
        {
            label: 'Best Case (95th %ile)',
            data: bestCase,
            borderColor: '#22c55e', // Green
            backgroundColor: 'rgba(34, 197, 94, 0.1)',
            fill: false,
            tension: 0.1,
            pointRadius: 0
        },
        {
            label: 'Median Case (50th %ile)',
            data: medianCase,
            borderColor: '#3b82f6', // Blue
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            fill: false,
            tension: 0.1,
            pointRadius: 0
        },
        {
            label: 'Worst Case (5th %ile - 95% VaR)',
            data: worstCase,
            borderColor: '#ef4444', // Red
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            fill: false,
            tension: 0.1,
            pointRadius: 0
        }
    ];

    basicChartInstance = new Chart(ctx, {
        type: 'line',
        data: { labels: labels, datasets: datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            plugins: {
                legend: { display: false },
                title: { display: true, text: `Monte Carlo Simulation (${simulations.toLocaleString()} runs) - Value at Risk (VaR) Analysis` },
                tooltip: {
                    enabled: true,
                    callbacks: {
                        title: function (context) {
                            return `Age: ${context[0].label} `;
                        },
                        label: function (context) {
                            const label = context.dataset.label || '';
                            const value = context.parsed.y;
                            let formattedValue;
                            if (value >= 1000000000) {
                                formattedValue = 'Rp ' + (value / 1000000000).toFixed(2) + ' Miliar';
                            } else if (value >= 1000000) {
                                formattedValue = 'Rp ' + (value / 1000000).toFixed(2) + ' Juta';
                            } else if (value > 0) {
                                formattedValue = formatCurrency(value);
                            } else {
                                formattedValue = 'Rp 0 (Fund Depleted)';
                            }
                            return `${label}: ${formattedValue} `;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function (value) {
                            if (value >= 1000000000) return 'Rp' + (value / 1000000000).toFixed(1) + 'M';
                            if (value >= 1000000) return 'Rp' + (value / 1000000).toFixed(0) + 'Jt';
                            return 'Rp' + value;
                        }
                    }
                },
                x: { title: { display: true, text: 'Age (Years)' } }
            }
        }
    });

    // ====================================================================
    // Path-Wise Chart (NEW)
    // ====================================================================
    const ctxPathWise = document.getElementById('basic-sim-chart-pathwise').getContext('2d');
    if (basicChartPathWiseInstance) basicChartPathWiseInstance.destroy();

    const datasetsPathWise = [
        {
            label: 'Best Path (95th %ile final)',
            data: pathWise.bestPath,
            borderColor: '#22c55e',
            backgroundColor: 'rgba(34, 197, 94, 0.1)',
            fill: false,
            tension: 0.1,
            pointRadius: 0
        },
        {
            label: 'Median Path (50th %ile final)',
            data: pathWise.medianPath,
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            fill: false,
            tension: 0.1,
            pointRadius: 0
        },
        {
            label: 'Worst Path (5th %ile final)',
            data: pathWise.worstPath,
            borderColor: '#ef4444',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            fill: false,
            tension: 0.1,
            pointRadius: 0
        }
    ];

    basicChartPathWiseInstance = new Chart(ctxPathWise, {
        type: 'line',
        data: { labels: labels, datasets: datasetsPathWise },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            plugins: {
                legend: { display: false },
                title: {
                    display: true,
                    text: `Path-Wise: Complete Trajectories (${simulations.toLocaleString()} runs)`
                },
                tooltip: {
                    enabled: true,
                    callbacks: {
                        title: function (context) {
                            return `Age: ${context[0].label}`;
                        },
                        label: function (context) {
                            const label = context.dataset.label || '';
                            const value = context.parsed.y;
                            let formattedValue;
                            if (value >= 1000000000) {
                                formattedValue = 'Rp ' + (value / 1000000000).toFixed(2) + ' Miliar';
                            } else if (value >= 1000000) {
                                formattedValue = 'Rp ' + (value / 1000000).toFixed(2) + ' Juta';
                            } else if (value > 0) {
                                formattedValue = formatCurrency(value);
                            } else {
                                formattedValue = 'Rp 0 (Fund Depleted)';
                            }
                            return `${label}: ${formattedValue}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function (value) {
                            if (value >= 1000000000) return 'Rp' + (value / 1000000000).toFixed(1) + 'M';
                            if (value >= 1000000) return 'Rp' + (value / 1000000).toFixed(0) + 'Jt';
                            return 'Rp' + value;
                        }
                    }
                },
                x: { title: { display: true, text: 'Age (Years)' } }
            }
        }
    });

    // --- ANALISA & REKOMENDASI (New Feature) ---
    let analysisHtml = "";
    if (!isSafe) {
        // PERLU PERENCANAAN TAMBAHAN (Danger)
        analysisHtml = `
            <div class="analysis-container">
                <div class="analysis-section-title">
                    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                    Analisis & Rekomendasi
                </div>

                <div class="status-alert-box alert-danger">
                    <div class="alert-title">
                        ⚠️ Dana PENDI Perlu Penyesuaian
                    </div>
                    <ul class="alert-list">
                        <li>Dana ${formatCurrency(initial)} hanya bertahan ${yearsSafe.toFixed(0)} tahun</li>
                        <li>Dana akan habis di usia ${projectedEndAge.toFixed(0)} tahun (target: ${lifeExpectancy} tahun)</li>
                        <li>Success Rate: ${successRate.toFixed(1)}% (dari ${simulations} simulasi)</li>
                        <li>Kekurangan dari FIRE Number: ${formatCurrency(Math.abs(fireSurplus))}</li>
                    </ul>
                </div>

                <div class="recommendation-box">
                    <div class="rec-title">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-1 1.5-2 1.5-3.5 0-2.2-1.8-4-4-4-2.2 0-4 1.8-4 4 0 1.5.5 2.5 1.5 3.5.8.8 1.3 1.5 1.5 2.5"></path><path d="M9 18h6"></path><path d="M10 22h4"></path></svg>
                        Rekomendasi Solusi
                    </div>
                    <ul class="rec-list">
                        <li>📉 <b>Opsi 1:</b> Kurangi pengeluaran ke ${formatCurrency(safeWithdrawalAmount / 12)}/bulan (sesuai 4% Rule)</li>
                        <li>💰 <b>Opsi 2:</b> Tambah dana investasi sebesar ${formatCurrency(Math.abs(fireSurplus))}</li>
                        <li>📈 <b>Opsi 3:</b> Tingkatkan return investasi (pertimbangkan saham/reksadana saham)</li>
                        <li>💼 <b>Opsi 4:</b> Cari pendapatan pasif tambahan (sewa properti, dividen, dll)</li>
                        <li>⏰ <b>Opsi 5:</b> Tunda pensiun beberapa tahun untuk menambah dana</li>
                    </ul>
                </div>

                <div class="inflation-projection-box">
                    <div class="inflation-proj-title">
                        📊 Proyeksi Pengeluaran dengan Inflasi ${(inflation * 100).toFixed(0)}%/tahun
                    </div>
                    <div class="inflation-proj-grid">
                        <div class="inflation-proj-card">
                            <div class="inf-year-label">Tahun ke-1</div>
                            <div class="inf-amount">${formatCurrency(monthlySpending)}</div>
                            <div class="inf-unit">/bulan</div>
                        </div>
                        <div class="inflation-proj-card">
                            <div class="inf-year-label">Tahun ke-10</div>
                            <div class="inf-amount">${formatCurrency(monthlySpending * Math.pow(1 + inflation, 10))}</div>
                            <div class="inf-unit">/bulan</div>
                        </div>
                        <div class="inflation-proj-card">
                            <div class="inf-year-label">Tahun ke-20</div>
                            <div class="inf-amount">${formatCurrency(monthlySpending * Math.pow(1 + inflation, 20))}</div>
                            <div class="inf-unit">/bulan</div>
                        </div>
                    </div>
                    <div class="inflation-warning">
                        ⚠️ Pengeluaran Anda akan naik ${(((Math.pow(1 + inflation, 20) - 1) * 100).toFixed(0))}% dalam 20 tahun karena inflasi!
                    </div>
                </div>
            </div>
            `;
    } else {
        // DANA AMAN (Success)
        analysisHtml = `
            <div class="analysis-container">
                <div class="analysis-section-title">
                    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                    Analisis & Rekomendasi
                </div>

                <div class="status-alert-box alert-success">
                    <div class="alert-title">
                        ✅ Rencana Dana Pendi Optimal!
                    </div>
                    <ul class="alert-list">
                        <li>Dana ${formatCurrency(initial)} mencukupi hingga usia harapan hidup</li>
                        <li>Proyeksi usia dana tersedia: ${projectedEndAge >= 100 ? '100+' : projectedEndAge.toFixed(0)} tahun</li>
                        <li>Success Rate: ${successRate.toFixed(1)}% (dari ${simulations} simulasi)</li>
                        <li>Surplus dari FIRE Number: ${formatCurrency(fireSurplus)}</li>
                    </ul>
                </div>

                <div class="recommendation-box">
                    <div class="rec-title">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-1 1.5-2 1.5-3.5 0-2.2-1.8-4-4-4-2.2 0-4 1.8-4 4 0 1.5.5 2.5 1.5 3.5.8.8 1.3 1.5 1.5 2.5"></path><path d="M9 18h6"></path><path d="M10 22h4"></path></svg>
                        Strategi Maintaining Dana Pendi
                    </div>
                    <ul class="rec-list">
                        <li>🛡️ <b>Opsi 1:</b> Pertahankan alokasi aset untuk menjaga pertumbuhan dana</li>
                        <li>📈 <b>Opsi 2:</b> Monitor dan sesuaikan dengan kondisi pasar</li>
                        <li>💎 <b>Opsi 3:</b> Pertimbangkan perencanaan warisan (Legacy Planning)</li>
                        <li>✈️ <b>Opsi 4:</b> Pensiun dengan tenang, rencana Anda sudah sangat solid!</li>
                    </ul>
                </div>

                <div class="inflation-projection-box">
                    <div class="inflation-proj-title">
                        📊 Proyeksi Pengeluaran dengan Inflasi ${(inflation * 100).toFixed(0)}%/tahun
                    </div>
                    <div class="inflation-proj-grid">
                        <div class="inflation-proj-card">
                            <div class="inf-year-label">Tahun ke-1</div>
                            <div class="inf-amount">${formatCurrency(monthlySpending)}</div>
                            <div class="inf-unit">/bulan</div>
                        </div>
                        <div class="inflation-proj-card">
                            <div class="inf-year-label">Tahun ke-10</div>
                            <div class="inf-amount">${formatCurrency(monthlySpending * Math.pow(1 + inflation, 10))}</div>
                            <div class="inf-unit">/bulan</div>
                        </div>
                        <div class="inflation-proj-card">
                            <div class="inf-year-label">Tahun ke-20</div>
                            <div class="inf-amount">${formatCurrency(monthlySpending * Math.pow(1 + inflation, 20))}</div>
                            <div class="inf-unit">/bulan</div>
                        </div>
                    </div>
                    <div class="inflation-warning">
                        ⚠️ Pengeluaran Anda akan naik ${(((Math.pow(1 + inflation, 20) - 1) * 100).toFixed(0))}% dalam 20 tahun karena inflasi!
                    </div>
                </div>
            </div>
            `;
    }

    document.getElementById('analysis-projection-container').innerHTML = analysisHtml;
}

// Tooltip logic for projection bar
function showProjTooltip(e, age, balance, withdrawn, needed) {
    // Check for tooltip on any of the three pages
    const tooltip = document.getElementById('proj-tooltip') ||
        document.getElementById('portfolio-proj-tooltip') ||
        document.getElementById('adv-proj-tooltip');
    if (!tooltip) return;

    // Determine status
    // Re-parse strings to numbers for logic is hard, pass safe boolean maybe?
    // Just simple:
    tooltip.innerHTML = `
        <div class="tooltip-header">At Age ${age}</div>
        <div class="tooltip-row"><span>Saldo:</span> <strong style="color:white;">${balance}</strong></div>
        <div class="tooltip-row"><span>Penarikan:</span> <strong style="color:white;">${withdrawn}</strong></div>
        <div class="tooltip-row"><span>5-Year Need:</span> <strong style="color:white;">${needed}</strong></div>
    `;

    tooltip.style.opacity = '1';
    tooltip.style.left = (e.clientX + 15) + 'px';
    tooltip.style.top = (e.clientY + 15) + 'px';
}

function hideProjTooltip() {
    // Hide tooltip on any of the three pages
    const tooltip = document.getElementById('proj-tooltip') ||
        document.getElementById('portfolio-proj-tooltip') ||
        document.getElementById('adv-proj-tooltip');
    if (tooltip) tooltip.style.opacity = '0';
}

// --- Scenario Toggle Handlers ---

/**
 * Toggle scenario for 4% Rule Simulator
 * @param {string} scenario - 'best', 'median', or 'worst'
 */
function toggleBasicScenario(scenario) {
    if (!basicSimResults) return; // No simulation results yet

    currentBasicScenario = scenario;

    // Update button states
    document.querySelectorAll('#basic-scenario-toggle .scenario-toggle-btn').forEach(btn => {
        btn.classList.remove('active');
        btn.setAttribute('aria-pressed', 'false');
    });

    const activeBtn = document.querySelector(`#basic-scenario-toggle .scenario-toggle-btn.${scenario}`);
    if (activeBtn) {
        activeBtn.classList.add('active');
        activeBtn.setAttribute('aria-pressed', 'true');
    }

    // Re-render projection panel and deviation table with selected scenario
    renderBasicProjectionPanel(scenario);
    renderBasicDeviationTable(scenario);
}

/**
 * Toggle scenario for Path-Wise model on 4% Rule Simulator
 * @param {string} scenario - 'best', 'median', or 'worst'
 */
function toggleBasicScenarioPathWise(scenario) {
    if (!basicSimResults || !basicSimResults.pathWise) return;

    // Update active button states
    const buttons = document.querySelectorAll('#basic-scenario-toggle-pathwise .scenario-toggle-btn');
    buttons.forEach(btn => {
        btn.classList.remove('active');
        btn.setAttribute('aria-pressed', 'false');
    });

    const activeButton = document.querySelector(`#basic-scenario-toggle-pathwise .scenario-toggle-btn.${scenario}`);
    if (activeButton) {
        activeButton.classList.add('active');
        activeButton.setAttribute('aria-pressed', 'true');
    }

    // Path-Wise chart shows ALL scenarios at once (like Cross-Sectional)
    // No need to hide/show datasets

    // Store current scenario for Path-Wise model
    currentBasicPathWiseScenario = scenario;

    // Update deviation table and projection panel using Path-Wise data
    renderBasicProjectionPanelPathWise(scenario);
    renderBasicDeviationTablePathWise(scenario);
}

/**
 * Toggle scenario for Portfolio Allocation
 * @param {string} scenario - 'best', 'median', or 'worst'
 */
function togglePortfolioScenario(scenario) {
    if (!portfolioSimResults) return; // No simulation results yet

    currentPortfolioScenario = scenario;

    // Update button states
    document.querySelectorAll('#portfolio-scenario-toggle .scenario-toggle-btn').forEach(btn => {
        btn.classList.remove('active');
        btn.setAttribute('aria-pressed', 'false');
    });

    const activeBtn = document.querySelector(`#portfolio-scenario-toggle .scenario-toggle-btn.${scenario}`);
    if (activeBtn) {
        activeBtn.classList.add('active');
        activeBtn.setAttribute('aria-pressed', 'true');
    }

    // Re-render projection panel and deviation table with selected scenario
    renderPortfolioProjectionPanel(scenario);
    renderPortfolioDeviationTable(scenario);
}

/**
 * Toggle scenario for Path-Wise model on Portfolio Allocation
 * @param {string} scenario - 'best', 'median', or 'worst'
 */
function togglePortfolioScenarioPathWise(scenario) {
    if (!portfolioSimResults || !portfolioSimResults.pathWise) return;

    // Update active button states
    const buttons = document.querySelectorAll('#portfolio-scenario-toggle-pathwise .scenario-toggle-btn');
    buttons.forEach(btn => {
        btn.classList.remove('active');
        btn.setAttribute('aria-pressed', 'false');
    });

    const activeButton = document.querySelector(`#portfolio-scenario-toggle-pathwise .scenario-toggle-btn.${scenario}`);
    if (activeButton) {
        activeButton.classList.add('active');
        activeButton.setAttribute('aria-pressed', 'true');
    }

    // Path-Wise chart shows ALL scenarios at once (like Cross-Sectional)
    // No chart update needed - all paths always visible

    // Store current scenario for Path-Wise model
    currentPortfolioPathWiseScenario = scenario;

    // Update deviation table and projection panel using Path-Wise data
    renderPortfolioProjectionPanelPathWise(scenario);
    renderPortfolioDeviationTablePathWise(scenario);
}

// ====================================================================
// Path-Wise Rendering Functions (NEW)
// These render the projection panel and deviation table using complete
// trajectories instead of cross-sectional percentiles
// ====================================================================

/**
 * Render projection panel using Path-Wise data
 */
function renderBasicProjectionPanelPathWise(scenario) {
    const { age, yearsToSimulate, annualWithdrawal, pathWise } = basicSimResults;

    const balances = scenario === 'best' ? pathWise.bestPath :
        scenario === 'worst' ? pathWise.worstPath :
            pathWise.medianPath;

    const inflations = scenario === 'best' ? pathWise.inflationBest :
        scenario === 'worst' ? pathWise.inflationWorst :
            pathWise.inflationMedian;

    let projectionHtml = `
        <div class="projection-panel">
            <div class="proj-header-row">
                <div class="proj-title-area">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#10b981"><line x1="12" y1="20" x2="12" y2="10"></line><line x1="18" y1="20" x2="18" y2="4"></line><line x1="6" y1="20" x2="6" y2="16"></line></svg>
                    <span>5-Year Projection (🎯 Path-Wise: ${scenario.charAt(0).toUpperCase() + scenario.slice(1)} Path)</span>
                </div>
            </div>
            
            <div id="proj-tooltip" class="proj-floating-tooltip"></div>
    `;

    const get5YearNeed = (startYearIdx) => {
        let need = 0;
        let w = annualWithdrawal;
        for (let k = 0; k < startYearIdx; k++) {
            w *= (1 + (inflations[k] || inflations[0]));
        }
        for (let k = 0; k < 5; k++) {
            need += w;
            w *= (1 + (inflations[startYearIdx + k] || inflations[inflations.length - 1]));
        }
        return need;
    };

    for (let i = 0; i < yearsToSimulate; i += 5) {
        if (i >= balances.length) break;

        const currentBalance = balances[i];
        const ageAtPoint = age + i;
        const fiveYearNeed = get5YearNeed(i);

        let pct = (currentBalance / fiveYearNeed) * 100;
        if (pct > 100) pct = 100;
        if (pct < 0) pct = 0;

        let barColor = '#10b981';
        if (currentBalance <= 0) {
            barColor = '#ef4444';
            pct = 0;
        } else if (pct < 10) {
            barColor = '#ef4444';
        } else if (currentBalance < fiveYearNeed) {
            barColor = '#f59e0b';
        }

        let currentYearWithdrawal = annualWithdrawal;
        for (let k = 0; k < i; k++) {
            currentYearWithdrawal *= (1 + (inflations[k] || inflations[0]));
        }

        const balStr = formatCurrency(currentBalance);
        const needStr = formatCurrency(fiveYearNeed);
        const withdrawStr = formatCurrency(currentYearWithdrawal);

        projectionHtml += `
            <div class="proj-row">
                <div class="proj-label">Age ${ageAtPoint}</div>
                <div class="proj-bar-container">
                    <div class="proj-bar" 
                         style="width: ${pct}%; background-color: ${barColor};"
                         onmousemove="showProjTooltip(event, '${ageAtPoint}', '${balStr}', '${withdrawStr}', '${needStr}')"
                         onmouseleave="hideProjTooltip()">
                    </div>
                </div>
                <div class="proj-value ${currentBalance <= 0 ? 'danger' : ''}">${balStr}</div>
            </div>
        `;

        if (currentBalance <= 0) break;
    }

    projectionHtml += `
            <div class="proj-legend">
                <div class="legend-item"><div class="legend-dot dot-green"></div> Safe (>5 yrs coverage)</div>
                <div class="legend-item"><div class="legend-dot dot-orange"></div> Risk (<5 yrs coverage)</div>
                <div class="legend-item"><div class="legend-dot dot-red"></div> Fund below 25% </div>
            </div>
        </div>
    `;

    document.getElementById('projection-panel-container').innerHTML = projectionHtml;
}

/**
 * Render deviation table using Path-Wise data  
 */
function renderBasicDeviationTablePathWise(scenario) {
    const { age, yearsToSimulate, annualWithdrawal, annualReturn, inflation, simulations, pathWise } = basicSimResults;

    const balances = scenario === 'best' ? pathWise.bestPath :
        scenario === 'worst' ? pathWise.worstPath :
            pathWise.medianPath;

    const inflations = scenario === 'best' ? pathWise.inflationBest :
        scenario === 'worst' ? pathWise.inflationWorst :
            pathWise.inflationMedian;

    let deviationTableHtml = '';

    for (let y = 1; y <= yearsToSimulate; y++) {
        const idx = y;
        if (idx >= balances.length) break;

        const fundBalance = balances[idx];
        const prevBalance = balances[idx - 1];

        // Calculate current withdrawal with actual inflation
        let currentWithdrawalVal = annualWithdrawal;
        for (let k = 0; k < y - 1; k++) {
            currentWithdrawalVal *= (1 + (inflations[k] || inflation));
        }

        const netChange = fundBalance - prevBalance;
        const portfolioReturn = fundBalance <= 0 ? 0 : (netChange + currentWithdrawalVal);
        const returnPct = (fundBalance <= 0 || prevBalance <= 0) ? 0 : (portfolioReturn / prevBalance) * 100;
        const yearsRemaining = fundBalance > 0 ? fundBalance / currentWithdrawalVal : 0;
        const currentAge = age + y;
        const yearInflationRate = inflations[idx] * 100;

        let rowClass = '';
        if (fundBalance <= 0) {
            rowClass = 'deviation-row-danger';
        } else if (yearsRemaining < 5) {
            rowClass = 'deviation-row-warning';
        } else {
            rowClass = 'deviation-row-safe';
        }

        deviationTableHtml += `
            <tr class="${rowClass}">
            <td>${y}</td>
            <td>${currentAge}</td>
            <td>${formatCurrency(fundBalance)}</td>
            <td>${formatCurrency(currentWithdrawalVal)}</td>
            <td style="text-align: center;">${yearInflationRate.toFixed(2)}%</td>
            <td style="color: ${portfolioReturn >= 0 ? 'var(--success)' : 'var(--danger)'}">${formatCurrency(portfolioReturn)}</td>
            <td style="color: ${returnPct >= 0 ? 'var(--success)' : 'var(--danger)'}; font-weight: 600;">${returnPct.toFixed(2)}%</td>
            <td style="color: ${netChange >= 0 ? 'var(--success)' : 'var(--danger)'}">${formatCurrency(netChange)}</td>
            <td>${fundBalance > 0 ? yearsRemaining.toFixed(1) : '0.0'}</td>
        </tr>
        `;

        if (fundBalance <= 0) break;
    }

    const deviationTableFullHtml = `
        <div class="deviation-table-container">
            <div class="deviation-header">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#3b82f6"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line><line x1="15" y1="3" x2="15" y2="21"></line><line x1="3" y1="9" x2="21" y2="9"></line><line x1="3" y1="15" x2="21" y2="15"></line></svg>
                Rincian Tahun-per-Tahun (🎯 Path-Wise: ${scenario.charAt(0).toUpperCase() + scenario.slice(1)} Trajectory)
            </div>
            <div class="deviation-table-wrapper">
                <table class="deviation-table">
                    <thead>
                        <tr>
                            <th>Tahun</th>
                            <th>Usia</th>
                            <th>Saldo Dana</th>
                            <th>Penarikan Tahunan</th>
                            <th>Annual Inflation Rate (%)</th>
                            <th>Return (Rp)</th>
                            <th>Return (%)</th>
                            <th>Perubahan Bersih</th>
                            <th>Dana Bertahan (tahun)</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${deviationTableHtml}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    document.getElementById('deviation-table-container').innerHTML = deviationTableFullHtml;
}

// --- Rendering Helper Functions ---

/**
 * Render projection panel for 4% Rule Simulator with selected scenario
 * @param {string} scenario - 'best', 'median', or 'worst'
 */
function renderBasicProjectionPanel(scenario) {
    if (!basicSimResults) return;

    const { age, yearsToSimulate, annualWithdrawal, inflation, bestCase, medianCase, worstCase } = basicSimResults;
    const selectedCase = scenario === 'best' ? bestCase : (scenario === 'worst' ? worstCase : medianCase);

    let projectionHtml = `
        <div class="projection-panel">
            <div class="proj-header-row">
                <div class="proj-title-area">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#10b981"><line x1="12" y1="20" x2="12" y2="10"></line><line x1="18" y1="20" x2="18" y2="4"></line><line x1="6" y1="20" x2="6" y2="16"></line></svg>
                    <span>5-Year Projection (${scenario.charAt(0).toUpperCase() + scenario.slice(1)} Case)</span>
                </div>
            </div>
            
            <div id="proj-tooltip" class="proj-floating-tooltip"></div>
    `;

    const get5YearNeed = (startYearIdx) => {
        let need = 0;
        let w = annualWithdrawal * Math.pow(1 + inflation, startYearIdx);
        for (let k = 0; k < 5; k++) {
            need += w;
            w *= (1 + inflation);
        }
        return need;
    };

    for (let i = 0; i < yearsToSimulate; i += 5) {
        if (i >= selectedCase.length) break;

        const currentBalance = selectedCase[i];
        const ageAtPoint = age + i;
        const fiveYearNeed = get5YearNeed(i);

        let pct = (currentBalance / fiveYearNeed) * 100;
        if (pct > 100) pct = 100;
        if (pct < 0) pct = 0;

        let barColor = '#10b981';
        if (currentBalance <= 0) {
            barColor = '#ef4444';
            pct = 0;
        } else if (pct < 10) {
            barColor = '#ef4444';
        } else if (currentBalance < fiveYearNeed) {
            barColor = '#f59e0b';
        }

        const balStr = formatCurrency(currentBalance);
        const needStr = formatCurrency(fiveYearNeed);
        const withdrawStr = formatCurrency(annualWithdrawal * Math.pow(1 + inflation, i));

        projectionHtml += `
            <div class="proj-row">
                <div class="proj-label">Age ${ageAtPoint}</div>
                <div class="proj-bar-container">
                    <div class="proj-bar" 
                         style="width: ${pct}%; background-color: ${barColor};"
                         onmousemove="showProjTooltip(event, '${ageAtPoint}', '${balStr}', '${withdrawStr}', '${needStr}')"
                         onmouseleave="hideProjTooltip()">
                    </div>
                </div>
                <div class="proj-value ${currentBalance <= 0 ? 'danger' : ''}">${balStr}</div>
            </div>
        `;

        if (currentBalance <= 0) break;
    }

    projectionHtml += `
            <div class="proj-legend">
                <div class="legend-item"><div class="legend-dot dot-green"></div> Safe (>5 yrs coverage)</div>
                <div class="legend-item"><div class="legend-dot dot-orange"></div> Risk (<5 yrs coverage)</div>
                <div class="legend-item"><div class="legend-dot dot-red"></div> Fund below 25% </div>
            </div>
        </div>
    `;

    document.getElementById('projection-panel-container').innerHTML = projectionHtml;
}

/**
 * Render deviation table for 4% Rule Simulator with selected scenario
 * @param {string} scenario - 'best', 'median', or 'worst'
 */
function renderBasicDeviationTable(scenario) {
    if (!basicSimResults) return;

    const { age, yearsToSimulate, annualWithdrawal, annualReturn, inflation, simulations, bestCase, medianCase, worstCase, inflationBest, inflationMedian, inflationWorst } = basicSimResults;
    const selectedCase = scenario === 'best' ? bestCase : (scenario === 'worst' ? worstCase : medianCase);
    // NEW: Select corresponding inflation trajectory
    const selectedInflation = scenario === 'best' ? inflationBest : (scenario === 'worst' ? inflationWorst : inflationMedian);

    let deviationTableHtml = '';
    for (let y = 1; y <= yearsToSimulate; y++) {
        const idx = y;
        if (idx >= selectedCase.length) break;

        const fundBalance = selectedCase[idx];
        const prevBalance = selectedCase[idx - 1];
        const currentWithdrawalVal = annualWithdrawal * Math.pow(1 + inflation, y - 1);
        const netChange = fundBalance - prevBalance;
        // FIX: When fund is depleted (balance = 0), returns should be 0
        const portfolioReturn = fundBalance <= 0 ? 0 : (netChange + currentWithdrawalVal);
        const returnPct = (fundBalance <= 0 || prevBalance <= 0) ? 0 : (portfolioReturn / prevBalance) * 100;
        const yearsRemaining = fundBalance / currentWithdrawalVal;
        const currentAge = age + y;
        // NEW: Use actual simulated inflation rate for this year
        const yearInflationRate = selectedInflation[idx] * 100;

        let rowClass = '';
        if (fundBalance <= 0) {
            rowClass = 'deviation-row-danger';
        } else if (yearsRemaining < 5) {
            rowClass = 'deviation-row-warning';
        } else {
            rowClass = 'deviation-row-safe';
        }

        deviationTableHtml += `
            <tr class="${rowClass}">
            <td>${y}</td>
            <td>${currentAge}</td>
            <td>${formatCurrency(fundBalance)}</td>
            <td>${formatCurrency(currentWithdrawalVal)}</td>
            <td style="text-align: center;">${yearInflationRate.toFixed(2)}%</td>
            <td style="color: ${portfolioReturn >= 0 ? 'var(--success)' : 'var(--danger)'}">${formatCurrency(portfolioReturn)}</td>
            <td style="color: ${returnPct >= 0 ? 'var(--success)' : 'var(--danger)'}; font-weight: 600;">${returnPct.toFixed(2)}%</td>
            <td style="color: ${netChange >= 0 ? 'var(--success)' : 'var(--danger)'}">${formatCurrency(netChange)}</td>
            <td>${fundBalance > 0 ? yearsRemaining.toFixed(1) : '0.0'}</td>
        </tr>
        `;

        if (fundBalance <= 0) break;
    }

    const deviationTableFullHtml = `
        <div class="deviation-table-container">
            <div class="deviation-header">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#3b82f6"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line><line x1="15" y1="3" x2="15" y2="21"></line><line x1="3" y1="9" x2="21" y2="9"></line><line x1="3" y1="15" x2="21" y2="15"></line></svg>
                Rincian Tahun-per-Tahun (${scenario.charAt(0).toUpperCase() + scenario.slice(1)} Case)
            </div>
            <div class="deviation-table-wrapper">
                <table class="deviation-table">
                    <thead>
                        <tr>
                            <th>Tahun</th>
                            <th>Usia</th>
                            <th>Saldo Dana</th>
                            <th>Penarikan Tahunan</th>
                            <th>Inflasi Tahunan (%)</th>
                            <th>Return (Rp)</th>
                            <th>Return (%)</th>
                            <th>Perubahan Bersih</th>
                            <th>Tahun Tersisa</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${deviationTableHtml}
                    </tbody>
                </table>
            </div>
            <div class="deviation-note">
                <strong>Catatan:</strong> 
                <ul>
                    <li>"Saldo Dana" adalah saldo ${scenario} dari ${simulations} simulasi Monte Carlo</li>
                    <li>"Penarikan Tahunan" disesuaikan dengan inflasi ${(inflation * 100).toFixed(1)}% per tahun</li>
                    <li>"Inflasi Tahunan (%)" adalah tingkat inflasi ekspektasi yang digunakan dalam simulasi</li>
                    <li>"Return (Rp)" adalah hasil investasi sebelum penarikan (gross return)</li>
                    <li>"Return (%)" adalah persentase return terhadap saldo tahun sebelumnya</li>
                    <li>"Perubahan Bersih" = (Return Investasi) - (Penarikan Tahunan)</li>
                    <li>"Tahun Tersisa" = Saldo ÷ Penarikan Tahunan (estimasi sederhana)</li>
                </ul>
            </div>
    </div>
            `;

    document.getElementById('deviation-table-container').innerHTML = deviationTableFullHtml;
}

/**
 * Render projection panel for Portfolio Allocation with selected scenario
 * @param {string} scenario - 'best', 'median', or 'worst'
 */
function renderPortfolioProjectionPanel(scenario) {
    if (!portfolioSimResults) return;

    const { age, years, annualWithdrawal, inflation, bestCase, medianCase, worstCase } = portfolioSimResults;
    const selectedCase = scenario === 'best' ? bestCase : (scenario === 'worst' ? worstCase : medianCase);

    let projectionHtml = `
        <div class="projection-panel">
            <div class="proj-header-row">
                <div class="proj-title-area">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#10b981"><line x1="12" y1="20" x2="12" y2="10"></line><line x1="18" y1="20" x2="18" y2="4"></line><line x1="6" y1="20" x2="6" y2="16"></line></svg>
                    <span>5-Year Portfolio Projection (${scenario.charAt(0).toUpperCase() + scenario.slice(1)} Case)</span>
                </div>
            </div>
            
            <div id="portfolio-proj-tooltip" class="proj-floating-tooltip"></div>
    `;

    const get5YearNeed = (startYearIdx) => {
        let need = 0;
        let w = annualWithdrawal * Math.pow(1 + inflation, startYearIdx);
        for (let k = 0; k < 5; k++) {
            need += w;
            w *= (1 + inflation);
        }
        return need;
    };

    for (let i = 0; i < years; i += 5) {
        if (i >= selectedCase.length) break;

        const currentBalance = selectedCase[i];
        const ageAtPoint = age + i;
        const fiveYearNeed = get5YearNeed(i);

        let pct = (currentBalance / fiveYearNeed) * 100;
        if (pct > 100) pct = 100;
        if (pct < 0) pct = 0;

        let barColor = '#10b981';
        if (currentBalance <= 0) {
            barColor = '#ef4444';
            pct = 0;
        } else if (pct < 10) {
            barColor = '#ef4444';
        } else if (currentBalance < fiveYearNeed) {
            barColor = '#f59e0b';
        }

        const balStr = formatCurrency(currentBalance);
        const needStr = formatCurrency(fiveYearNeed);
        const withdrawStr = formatCurrency(annualWithdrawal * Math.pow(1 + inflation, i));

        projectionHtml += `
            <div class="proj-row">
                <div class="proj-label">Age ${ageAtPoint}</div>
                <div class="proj-bar-container">
                    <div class="proj-bar" 
                         style="width: ${pct}%; background-color: ${barColor};"
                         onmousemove="showProjTooltip(event, '${ageAtPoint}', '${balStr}', '${withdrawStr}', '${needStr}')"
                         onmouseleave="hideProjTooltip()">
                    </div>
                </div>
                <div class="proj-value ${currentBalance <= 0 ? 'danger' : ''}">${balStr}</div>
            </div>
        `;

        if (currentBalance <= 0) break;
    }

    projectionHtml += `
            <div class="proj-legend">
                <div class="legend-item"><div class="legend-dot dot-green"></div> Safe (>5 yrs coverage)</div>
                <div class="legend-item"><div class="legend-dot dot-orange"></div> Risk (<5 yrs coverage)</div>
                <div class="legend-item"><div class="legend-dot dot-red"></div> Fund below 25% </div>
            </div>
        </div>
    `;

    document.getElementById('portfolio-projection-panel-container').innerHTML = projectionHtml;
}

/**
 * Render deviation table for Portfolio Allocation with selected scenario
 * @param {string} scenario - 'best', 'median', or 'worst'
 */
function renderPortfolioDeviationTable(scenario) {
    if (!portfolioSimResults) return;

    const { age, years, annualWithdrawal, inflation, simulations, bestCase, medianCase, worstCase, inflationBest, inflationMedian, inflationWorst } = portfolioSimResults;
    const selectedCase = scenario === 'best' ? bestCase : (scenario === 'worst' ? worstCase : medianCase);
    // NEW: Select corresponding inflation trajectory
    const selectedInflation = scenario === 'best' ? inflationBest : (scenario === 'worst' ? inflationWorst : inflationMedian);

    let deviationTableHtml = '';
    for (let y = 1; y <= years; y++) {
        const idx = y;
        if (idx >= selectedCase.length) break;

        const fundBalance = selectedCase[idx];
        const prevBalance = selectedCase[idx - 1];
        const currentWithdrawalVal = annualWithdrawal * Math.pow(1 + inflation, y - 1);
        const netChange = fundBalance - prevBalance;
        // FIX: When fund is depleted (balance = 0), returns should be 0
        const portfolioReturn = fundBalance <= 0 ? 0 : (netChange + currentWithdrawalVal);
        const returnPct = (fundBalance <= 0 || prevBalance <= 0) ? 0 : (portfolioReturn / prevBalance) * 100;
        const yearsRemaining = fundBalance / currentWithdrawalVal;
        const currentAge = age + y;
        // NEW: Use actual simulated inflation rate for this year
        const yearInflationRate = selectedInflation[idx] * 100;

        let rowClass = '';
        if (fundBalance <= 0) {
            rowClass = 'deviation-row-danger';
        } else if (yearsRemaining < 5) {
            rowClass = 'deviation-row-warning';
        } else {
            rowClass = 'deviation-row-safe';
        }

        deviationTableHtml += `
            <tr class="${rowClass}">
            <td>${y}</td>
            <td>${currentAge}</td>
            <td>${formatCurrency(fundBalance)}</td>
            <td>${formatCurrency(currentWithdrawalVal)}</td>
            <td style="text-align: center;">${yearInflationRate.toFixed(2)}%</td>
            <td style="color: ${portfolioReturn >= 0 ? 'var(--success)' : 'var(--danger)'}">${formatCurrency(portfolioReturn)}</td>
            <td style="color: ${returnPct >= 0 ? 'var(--success)' : 'var(--danger)'}; font-weight: 600;">${returnPct.toFixed(2)}%</td>
            <td style="color: ${netChange >= 0 ? 'var(--success)' : 'var(--danger)'}">${formatCurrency(netChange)}</td>
            <td>${fundBalance > 0 ? yearsRemaining.toFixed(1) : '0.0'}</td>
        </tr>
        `;

        if (fundBalance <= 0) break;
    }

    const deviationTableFullHtml = `
        <div class="deviation-table-container">
            <div class="deviation-header">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#3b82f6"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line><line x1="15" y1="3" x2="15" y2="21"></line><line x1="3" y1="9" x2="21" y2="9"></line><line x1="3" y1="15" x2="21" y2="15"></line></svg>
                Portfolio Breakdown (${scenario.charAt(0).toUpperCase() + scenario.slice(1)} Case)
            </div>
            <div class="deviation-table-wrapper">
                <table class="deviation-table">
                    <thead>
                        <tr>
                            <th>Tahun</th>
                            <th>Usia</th>
                            <th>Saldo Portfolio</th>
                            <th>Penarikan Tahunan</th>
                            <th>Inflasi Tahunan (%)</th>
                            <th>Return (Rp)</th>
                            <th>Return (%)</th>
                            <th>Perubahan Bersih</th>
                            <th>Tahun Tersisa</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${deviationTableHtml}
                    </tbody>
                </table>
            </div>
            <div class="deviation-note">
                <strong>Catatan:</strong> 
                <ul>
                    <li>"Saldo Portfolio" adalah saldo ${scenario} dari ${simulations} simulasi Monte Carlo</li>
                    <li>"Penarikan Tahunan" disesuaikan dengan inflasi ${(inflation * 100).toFixed(1)}% per tahun</li>
                    <li>"Inflasi Tahunan (%)" adalah tingkat inflasi ekspektasi yang digunakan dalam simulasi</li>
                    <li>"Return (Rp)" adalah hasil investasi sebelum penarikan (gross return)</li>
                    <li>"Return (%)" adalah persentase return terhadap saldo tahun sebelumnya</li>
                    <li>"Perubahan Bersih" = (Return Portfolio) - (Penarikan Tahunan)</li>
                    <li>"Tahun Tersisa" = Saldo ÷ Penarikan Tahunan (estimasi sederhana)</li>
                </ul>
            </div>
        </div>
    `;

    document.getElementById('portfolio-deviation-table-container').innerHTML = deviationTableFullHtml;
}

/**
 * Render projection panel using Path-Wise data for Portfolio Allocation
 * @param {string} scenario - 'best', 'median', or 'worst'
 */
function renderPortfolioProjectionPanelPathWise(scenario) {
    if (!portfolioSimResults || !portfolioSimResults.pathWise) return;

    const { age, years, annualWithdrawal, pathWise } = portfolioSimResults;

    // Select the appropriate trajectory
    const balances = scenario === 'best' ? pathWise.bestPath :
        scenario === 'worst' ? pathWise.worstPath :
            pathWise.medianPath;

    const inflations = scenario === 'best' ? pathWise.inflationBest :
        scenario === 'worst' ? pathWise.inflationWorst :
            pathWise.inflationMedian;

    let projectionHtml = `
        <div class="projection-panel">
            <div class="proj-header-row">
                <div class="proj-title-area">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#10b981"><line x1="12" y1="20" x2="12" y2="10"></line><line x1="18" y1="20" x2="18" y2="4"></line><line x1="6" y1="20" x2="6" y2="16"></line></svg>
                    <span>5-Year Projection (🎯 Path-Wise: ${scenario.charAt(0).toUpperCase() + scenario.slice(1)} Path)</span>
                </div>
            </div>
            
            <div id="portfolio-proj-tooltip" class="proj-floating-tooltip"></div>
    `;

    const get5YearNeed = (startYearIdx) => {
        let need = 0;
        let w = annualWithdrawal;
        for (let k = 0; k < startYearIdx; k++) {
            w *= (1 + (inflations[k] || inflations[0]));
        }
        for (let k = 0; k < 5; k++) {
            need += w;
            w *= (1 + (inflations[startYearIdx + k] || inflations[inflations.length - 1]));
        }
        return need;
    };

    for (let i = 0; i < years; i += 5) {
        if (i >= balances.length) break;

        const currentBalance = balances[i];
        const ageAtPoint = age + i;
        const fiveYearNeed = get5YearNeed(i);

        let pct = (currentBalance / fiveYearNeed) * 100;
        if (pct > 100) pct = 100;
        if (pct < 0) pct = 0;

        let barColor = '#10b981';
        if (currentBalance <= 0) {
            barColor = '#ef4444';
            pct = 0;
        } else if (pct < 10) {
            barColor = '#ef4444';
        } else if (currentBalance < fiveYearNeed) {
            barColor = '#f59e0b';
        }

        const balStr = formatCurrency(currentBalance);
        const needStr = formatCurrency(fiveYearNeed);
        const withdrawStr = formatCurrency(annualWithdrawal * Math.pow(1 + (inflations[i] || inflations[0]), i));

        projectionHtml += `
            <div class="proj-row">
                <div class="proj-label">Age ${ageAtPoint}</div>
                <div class="proj-bar-container">
                    <div class="proj-bar" 
                         style="width: ${pct}%; background-color: ${barColor};"
                         onmousemove="showPortfolioTooltip(event, '${ageAtPoint}', '${balStr}', '${withdrawStr}', '${needStr}')"
                         onmouseleave="hidePortfolioTooltip()">
                    </div>
                </div>
                <div class="proj-value ${currentBalance <= 0 ? 'danger' : ''}">${balStr}</div>
            </div>
        `;

        if (currentBalance <= 0) break;
    }

    projectionHtml += `
            <div class="proj-legend">
                <div class="legend-item"><div class="legend-dot dot-green"></div> Safe (>5 yrs coverage)</div>
                <div class="legend-item"><div class="legend-dot dot-orange"></div> Risk (<5 yrs coverage)</div>
                <div class="legend-item"><div class="legend-dot dot-red"></div> Critical or Depleted</div>
            </div>
        </div>
    `;

    document.getElementById('portfolio-projection-panel-container').innerHTML = projectionHtml;
}

/**
 * Render deviation table using Path-Wise data for Portfolio Allocation
 * @param {string} scenario - 'best', 'median', or 'worst'
 */
function renderPortfolioDeviationTablePathWise(scenario) {
    if (!portfolioSimResults || !portfolioSimResults.pathWise) return;

    const { age, years, annualWithdrawal, pathWise, simulations, inflation } = portfolioSimResults;

    // Select the appropriate trajectory
    const balances = scenario === 'best' ? pathWise.bestPath :
        scenario === 'worst' ? pathWise.worstPath :
            pathWise.medianPath;

    const inflations = scenario === 'best' ? pathWise.inflationBest :
        scenario === 'worst' ? pathWise.inflationWorst :
            pathWise.inflationMedian;

    let deviationTableHtml = '';
    for (let y = 1; y <= years; y++) {
        const idx = y;
        if (idx >= balances.length) break;

        const fundBalance = balances[idx];
        const prevBalance = balances[idx - 1];
        const yearInflationRate = inflations[idx] * 100;
        const currentWithdrawalVal = annualWithdrawal * Math.pow(1 + inflation, y - 1);
        const netChange = fundBalance - prevBalance;

        // Calculate return
        const portfolioReturn = fundBalance <= 0 ? 0 : (netChange + currentWithdrawalVal);
        const returnPct = (fundBalance <= 0 || prevBalance <= 0) ? 0 : (portfolioReturn / prevBalance) * 100;
        const yearsRemaining = fundBalance / currentWithdrawalVal;
        const currentAge = age + y;

        let rowClass = '';
        if (fundBalance <= 0) {
            rowClass = 'deviation-row-danger';
        } else if (yearsRemaining < 5) {
            rowClass = 'deviation-row-warning';
        } else {
            rowClass = 'deviation-row-safe';
        }

        deviationTableHtml += `
            <tr class="${rowClass}">
                <td>${y}</td>
                <td>${currentAge}</td>
                <td>${formatCurrency(fundBalance)}</td>
                <td>${formatCurrency(currentWithdrawalVal)}</td>
                <td style="text-align: center;">${yearInflationRate.toFixed(2)}%</td>
                <td style="color: ${portfolioReturn >= 0 ? 'var(--success)' : 'var(--danger)'}">${formatCurrency(portfolioReturn)}</td>
                <td style="color: ${returnPct >= 0 ? 'var(--success)' : 'var(--danger)'}; font-weight: 600;">${returnPct.toFixed(2)}%</td>
                <td style="color: ${netChange >= 0 ? 'var(--success)' : 'var(--danger)'}"}>${formatCurrency(netChange)}</td>
                <td>${fundBalance > 0 ? yearsRemaining.toFixed(1) : '0.0'}</td>
            </tr>
        `;

        if (fundBalance <= 0) break;
    }

    const deviationTableFullHtml = `
        <div class="deviation-table-container">
            <div class="deviation-header">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#3b82f6"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line><line x1="15" y1="3" x2="15" y2="21"></line><line x1="3" y1="9" x2="21" y2="9"></line><line x1="3" y1="15" x2="21" y2="15"></line></svg>
                Portfolio Breakdown (🎯 Path-Wise: ${scenario.charAt(0).toUpperCase() + scenario.slice(1)} Trajectory)
            </div>
            <div class="deviation-table-wrapper">
                <table class="deviation-table">
                    <thead>
                        <tr>
                            <th>Tahun</th>
                            <th>Usia</th>
                            <th>Saldo Portfolio</th>
                            <th>Penarikan Tahunan</th>
                            <th>Inflasi Tahunan (%)</th>
                            <th>Return (Rp)</th>
                            <th>Return (%)</th>
                            <th>Perubahan Bersih</th>
                            <th>Tahun Tersisa</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${deviationTableHtml}
                    </tbody>
                </table>
            </div>
            <div class="deviation-note">
                <strong>Catatan:</strong> 
                <ul>
                    <li>"Saldo Portfolio" berasal dari ${scenario} path trajectory dari ${simulations} simulasi Monte Carlo</li>
                    <li>"Penarikan Tahunan" disesuaikan dengan inflasi yang bervariasi setiap tahun</li>
                    <li>"Inflasi Tahunan (%)" adalah tingkat inflasi aktual yang digunakan dalam path ini</li>
                    <li>"Return (Rp)" adalah hasil investasi sebelum penarikan (gross return)</li>
                    <li>"Return (%)" adalah persentase return terhadap saldo tahun sebelumnya</li>
                    <li>"Perubahan Bersih" = (Return Portfolio) - (Penarikan Tahunan)</li>
                    <li>"Tahun Tersisa" = Saldo ÷ Penarikan Tahunan (estimasi sederhana)</li>
                </ul>
            </div>
        </div>
    `;

    document.getElementById('portfolio-deviation-table-container').innerHTML = deviationTableFullHtml;
}

// --- 4. Portfolio Allocation Simulator ---

function updateAllocTotal() {
    const btc = parseFloat(document.getElementById('alloc-bitcoin').value) || 0;
    const stock = parseFloat(document.getElementById('alloc-stock').value) || 0;
    const bond = parseFloat(document.getElementById('alloc-obligation').value) || 0;
    const gold = parseFloat(document.getElementById('alloc-gold').value) || 0;

    const total = btc + stock + bond + gold;
    const el = document.getElementById('alloc-total');
    el.innerText = `Total: ${total}% `;

    if (Math.abs(total - 100) < 0.1) {
        el.classList.add('total-valid');
        el.classList.remove('total-invalid');
        return true;
    } else {
        el.classList.add('total-invalid');
        el.classList.remove('total-valid');
        return false;
    }
}

// Add listeners to alloc inputs
document.querySelectorAll('.alloc-input').forEach(input => {
    input.addEventListener('input', updateAllocTotal);
});

function runPortfolioSimulation() {
    if (!updateAllocTotal()) {
        alert("Total allocation must equal 100%");
        return;
    }

    // Get allocation weights
    const weights = {
        btc: parseFloat(document.getElementById('alloc-bitcoin').value) / 100,
        stock: parseFloat(document.getElementById('alloc-stock').value) / 100,
        bond: parseFloat(document.getElementById('alloc-obligation').value) / 100,
        gold: parseFloat(document.getElementById('alloc-gold').value) / 100
    };

    // Get simulation parameters
    const age = parseInt(document.getElementById('portfolio-age').value);
    const lifeExpectancy = parseInt(document.getElementById('portfolio-life').value);
    const initial = parseLocaleNumber(document.getElementById('alloc-initial').value);
    const monthlySpending = parseLocaleNumber(document.getElementById('alloc-withdrawal').value);
    const inflation = parseFloat(document.getElementById('portfolio-inflation').value) / 100;
    const inflationVolatility = parseFloat(document.getElementById('portfolio-inflation-vol').value) / 100;
    const simulations = parseInt(document.getElementById('portfolio-runs').value);

    // Convert monthly spending to annual withdrawal
    const annualWithdrawal = monthlySpending * 12;

    // Calculate years to simulate (same as 4% Rule Simulator)
    const years = lifeExpectancy - age + 1;

    // ✨ STEP 1: Calculate portfolio metrics using shared helper functions
    const weightedReturn = calculatePortfolioReturn(weights, ASSETS);
    const weightedVol = calculatePortfolioVolatility(weights, ASSETS);

    // Convert to decimal for simulation
    const annualReturn = weightedReturn / 100;
    const volatility = weightedVol / 100;

    // Display calculated portfolio metrics
    document.getElementById('port-exp-return').innerText = weightedReturn.toFixed(1) + '%';
    document.getElementById('port-exp-vol').innerText = weightedVol.toFixed(1) + '%';

    // ✨ STEP 2: Run Monte Carlo simulation using shared function
    const simResults = runMonteCarloSimulation({
        initialAmount: initial,
        annualWithdrawal: annualWithdrawal,
        years: years,
        annualReturn: annualReturn,
        volatility: volatility,
        inflation: inflation,
        inflationVolatility: inflationVolatility,
        numRuns: simulations,
        age: age
    });

    // Extract results
    const { successRate, labels, bestCase, medianCase, worstCase, var99Case, yearsSafe, isSafe, projectedEndAge, var95Initial, var99Initial, inflationBest, inflationMedian, inflationWorst, pathWise } = simResults;

    // Store simulation results for scenario toggling
    portfolioSimResults = {
        age,
        years,
        annualWithdrawal,
        inflation,
        simulations,
        // Cross-Sectional Model
        bestCase,
        medianCase,
        worstCase,
        var99Case,
        var95Initial,
        var99Initial,
        // Cross-Sectional Inflation
        inflationBest,
        inflationMedian,
        inflationWorst,
        // NEW: Path-Wise Model
        pathWise
    };

    // Show model comparison container (both charts and toggles)
    document.getElementById('portfolio-model-comparison').style.display = 'grid';

    // Update success rate display
    document.getElementById('port-success-rate').innerText = successRate.toFixed(1) + '%';

    // Calcul additional metrics
    const fireNumber = annualWithdrawal * 25;
    const fireSurplus = initial - fireNumber;

    // --- Update Simulation Summary ---
    const summaryContainer = document.getElementById('portfolio-simulation-summary-container');
    let statusHtml = '';
    const realReturn = ((1 + annualReturn) / (1 + inflation)) - 1;

    if (isSafe) {
        statusHtml = `
            <div class="result-status-card status-success">
                <span class="status-icon">🎉</span>
                <div class="status-title">Portfolio Aman!</div>
                <div class="status-desc">Dana portfolio diproyeksikan bertahan hingga tahun ke-<b>${yearsSafe >= years ? years + '+' : yearsSafe}</b></div>
                <div style="margin-top:0.5rem; font-size:0.9rem; font-weight:600; color:var(--success);">Success Rate: ${successRate.toFixed(1)}%</div>
            </div>

            <div class="total-fund-box">
                <div class="tf-label">Total Portfolio Value</div>
                <div class="tf-value">${formatCurrency(initial)}</div>
            </div>

            <div class="metrics-grid-4">
                <div class="metric-box-new blue">
                    <div class="mb-label">FIRE Number (25x)</div>
                    <div class="mb-value">${formatCurrency(fireNumber)}</div>
                </div>
                <div class="metric-box-new green">
                    <div class="mb-label">Penarikan 4%/Tahun</div>
                    <div class="mb-value">${formatCurrency(annualWithdrawal)}</div>
                </div>
                <div class="metric-box-new purple">
                    <div class="mb-label">Dana Bertahan</div>
                    <div class="mb-value">${yearsSafe >= years ? years + '+' : yearsSafe} tahun</div>
                </div>
                <div class="metric-box-new orange">
                    <div class="mb-label">Usia Saat Dana Habis</div>
                    <div class="mb-value">${projectedEndAge >= 100 ? '100+' : projectedEndAge} tahun</div>
                </div>
            </div>

            <div class="metrics-grid-2" style="margin-top: 1rem;">
                <div class="metric-box-new red">
                    <div class="mb-label">Value at Risk (95%)</div>
                    <div class="mb-value">${formatCurrency(var95Initial)}</div>
                    <div style="font-size:0.75rem; opacity:0.9; margin-top:0.3rem;">Worst case (5th percentile)</div>
                </div>
                <div class="metric-box-new orange">
                    <div class="mb-label">Value at Risk (99%)</div>
                    <div class="mb-value">${formatCurrency(var99Initial)}</div>
                    <div style="font-size:0.75rem; opacity:0.9; margin-top:0.3rem;">Most conservative (1st %ile)</div>
                </div>
            </div>

            <div class="assumptions-bar">
                Portfolio: <b>BTC ${(weights.btc * 100).toFixed(0)}%</b>, <b>Stock ${(weights.stock * 100).toFixed(0)}%</b>, <b>Bond ${(weights.bond * 100).toFixed(0)}%</b>, <b>Gold ${(weights.gold * 100).toFixed(0)}%</b> | 
                Inflasi <b>${(inflation * 100).toFixed(1)}%</b>/thn
            </div>

            <div class="info-box var-explanation" style="margin-top: 1rem; padding: 1rem; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px;">
                <div style="font-weight:600; color:#1e40af; margin-bottom:0.5rem; font-size:0.95rem;">📊 Value at Risk (VaR) & Portfolio Value</div>
                <ul style="margin:0; padding-left:1.5rem; font-size:0.85rem; color:#1e3a8a; line-height:1.6;">
                    <li><b>What is VaR?</b> VaR measures the minimum portfolio value in worst-case scenarios</li>
                    <li><b>95% VaR = ${formatCurrency(var95Initial)}</b>: With ${formatCurrency(initial)} initial portfolio, even in the worst 5% of ${simulations.toLocaleString()} scenarios, you'll have AT LEAST this amount</li>
                    <li><b>99% VaR = ${formatCurrency(var99Initial)}</b>: Ultra-conservative threshold - 99% of outcomes will be BETTER than this</li>
                    <li><b>Correlation to Portfolio Value</b>: Higher initial portfolio → Higher VaR. If you double your initial investment to ${formatCurrency(initial * 2)}, VaR would approximately double too</li>
                    <li><b>Portfolio Mix Matters</b>: Your current allocation (BTC ${(weights.btc * 100).toFixed(0)}%, Stock ${(weights.stock * 100).toFixed(0)}%, Bond ${(weights.bond * 100).toFixed(0)}%, Gold ${(weights.gold * 100).toFixed(0)}%) affects VaR - higher risk assets = more VaR volatility</li>
                </ul>
            </div>
        `;
    } else {
        statusHtml = `
            <div class="result-status-card status-danger">
                <span class="status-icon">⚠️</span>
                <div class="status-title">Portfolio KURANG</div>
                <div class="status-desc">Dana habis pada tahun ke-<b>${yearsSafe}</b> (Usia ${projectedEndAge} tahun)</div>
                <div style="margin-top:0.5rem; font-size:0.9rem; font-weight:600; color:var(--danger);">Success Rate: ${successRate.toFixed(1)}%</div>
            </div>

            <div class="total-fund-box" style="background-color:#ef4444; box-shadow: 0 4px 6px -1px rgba(239, 68, 68, 0.3);">
                <div class="tf-label">Total Portfolio Value</div>
                <div class="tf-value">${formatCurrency(initial)}</div>
            </div>

            <div class="metrics-grid-4">
                <div class="metric-box-new blue">
                    <div class="mb-label">FIRE Number (25x)</div>
                    <div class="mb-value">${formatCurrency(fireNumber)}</div>
                </div>
                <div class="metric-box-new green">
                    <div class="mb-label">Penarikan 4%/Tahun</div>
                    <div class="mb-value">${formatCurrency(annualWithdrawal)}</div>
                </div>
                <div class="metric-box-new purple" style="background-color:#fef2f2; color:#991b1b;">
                    <div class="mb-label">Dana Bertahan</div>
                    <div class="mb-value">${yearsSafe} tahun</div>
                </div>
                <div class="metric-box-new orange" style="background-color:#fff7ed; color:#9a3412;">
                    <div class="mb-label">Usia Saat Dana Habis</div>
                    <div class="mb-value">${projectedEndAge} tahun</div>
                </div>
            </div>

            <div class="metrics-grid-2" style="margin-top: 1rem;">
                <div class="metric-box-new red">
                    <div class="mb-label">Value at Risk (95%)</div>
                    <div class="mb-value">${formatCurrency(var95Initial)}</div>
                    <div style="font-size:0.75rem; opacity:0.9; margin-top:0.3rem;">Worst case (5th percentile)</div>
                </div>
                <div class="metric-box-new orange">
                    <div class="mb-label">Value at Risk (99%)</div>
                    <div class="mb-value">${formatCurrency(var99Initial)}</div>
                    <div style="font-size:0.75rem; opacity:0.9; margin-top:0.3rem;">Most conservative (1st %ile)</div>
                </div>
            </div>

            <div class="assumptions-bar">
                Portfolio: <b>BTC ${(weights.btc * 100).toFixed(0)}%</b>, <b>Stock ${(weights.stock * 100).toFixed(0)}%</b>, <b>Bond ${(weights.bond * 100).toFixed(0)}%</b>, <b>Gold ${(weights.gold * 100).toFixed(0)}%</b> | 
                Inflasi <b>${(inflation * 100).toFixed(1)}%</b>/thn
            </div>

            <div class="info-box var-explanation" style="margin-top: 1rem; padding: 1rem; background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px;">
                <div style="font-weight:600; color:#991b1b; margin-bottom:0.5rem; font-size:0.95rem;">⚠️ Value at Risk (VaR) & Portfolio Analysis</div>
                <ul style="margin:0; padding-left:1.5rem; font-size:0.85rem; color:#7f1d1d; line-height:1.6;">
                    <li><b>Critical Insight</b>: VaR shows your portfolio's downside protection</li>
                    <li><b>95% VaR = ${formatCurrency(var95Initial)}</b>: Based on ${formatCurrency(initial)} initial value, worst 5% scenarios still preserve significant value</li>
                    <li><b>Portfolio Relationship</b>: VaR scales with initial portfolio. To improve outcomes, either: (1) Increase initial portfolio, (2) Reduce withdrawals, or (3) Optimize asset allocation</li>
                    <li><b>Current Risk Profile</b>: BTC ${(weights.btc * 100).toFixed(0)}% (high volatility), Stock ${(weights.stock * 100).toFixed(0)}% (medium), Bond ${(weights.bond * 100).toFixed(0)}% (stable), Gold ${(weights.gold * 100).toFixed(0)}% (hedge)</li>
                    <li><b>Action</b>: Consider increasing bond/gold % for better downside protection, or increase initial portfolio to ${formatCurrency(fireNumber)} (FIRE Number)</li>
                </ul>
            </div>
        `;
    }

    summaryContainer.innerHTML = statusHtml;

    // --- Projection Panel ---
    renderPortfolioProjectionPanel('median');

    // --- Deviation Table ---
    renderPortfolioDeviationTable('median');

    // Chart

    let projectionHtml = `
        <div class="projection-panel">
            <div class="proj-header-row">
                <div class="proj-title-area">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#10b981"><line x1="12" y1="20" x2="12" y2="10"></line><line x1="18" y1="20" x2="18" y2="4"></line><line x1="6" y1="20" x2="6" y2="16"></line></svg>
                    <span>5-Year Projection</span>
                </div>
            </div>
            
            <div id="portfolio-proj-tooltip" class="proj-floating-tooltip"></div>
    `;

    // Helper function to calculate 5-year need
    const get5YearNeed = (startYearIdx) => {
        let need = 0;
        let w = annualWithdrawal * Math.pow(1 + inflation, startYearIdx);
        for (let k = 0; k < 5; k++) {
            need += w;
            w *= (1 + inflation);
        }
        return need;
    };

    for (let i = 0; i < years; i += 5) {
        if (i >= medianCase.length) break;

        const currentBalance = medianCase[i];
        const ageAtPoint = age + i;
        const fiveYearNeed = get5YearNeed(i);

        let pct = (currentBalance / fiveYearNeed) * 100;
        if (pct > 100) pct = 100;
        if (pct < 0) pct = 0;

        let barColor = '#10b981'; // Green
        if (currentBalance <= 0) {
            barColor = '#ef4444';
            pct = 0;
        } else if (pct < 10) {
            barColor = '#ef4444';
        } else if (currentBalance < fiveYearNeed) {
            barColor = '#f59e0b';
        }

        const balStr = formatCurrency(currentBalance);
        const needStr = formatCurrency(fiveYearNeed);
        const withdrawStr = formatCurrency(annualWithdrawal * Math.pow(1 + inflation, i));

        projectionHtml += `
            <div class="proj-row">
                <div class="proj-label">Age ${ageAtPoint}</div>
                <div class="proj-bar-container">
                    <div class="proj-bar" 
                         style="width: ${pct}%; background-color: ${barColor};"
                         onmousemove="showPortfolioTooltip(event, '${i}', '${balStr}', '${withdrawStr}', '${needStr}')"
                         onmouseleave="hidePortfolioTooltip()">
                    </div>
                </div>
                <div class="proj-value" style="color: ${barColor};">${balStr}</div>
            </div>
        `;

        if (currentBalance <= 0) break;
    }

    projectionHtml += `
            <div class="proj-legend">
                <div class="legend-item"><div class="legend-dot dot-green"></div> Safe (>5 yrs coverage)</div>
                <div class="legend-item"><div class="legend-dot dot-orange"></div> Risk (<5 yrs coverage)</div>
                <div class="legend-item"><div class="legend-dot dot-red"></div> Critical or Depleted</div>
            </div>
        </div>
    `;

    document.getElementById('portfolio-projection-panel-container').innerHTML = projectionHtml;

    // --- Deviation Table ---
    let deviationTableHtml = '';
    for (let y = 1; y <= years; y++) {
        const idx = y;
        if (idx >= medianCase.length) break;

        const fundBalance = medianCase[idx];
        const prevBalance = medianCase[idx - 1];
        const currentWithdrawalVal = annualWithdrawal * Math.pow(1 + inflation, y - 1);
        const netChange = fundBalance - prevBalance;
        // FIX: When fund is depleted (balance = 0), returns should be 0
        const portfolioReturn = fundBalance <= 0 ? 0 : (netChange + currentWithdrawalVal);
        const returnPct = (fundBalance <= 0 || prevBalance <= 0) ? 0 : (portfolioReturn / prevBalance) * 100;
        const yearsRemaining = fundBalance / currentWithdrawalVal;
        const currentAge = age + y;
        // NEW: Use actual simulated inflation rate for this year
        const yearInflationRate = inflationMedian[idx] * 100;

        let rowClass = '';
        if (fundBalance <= 0) {
            rowClass = 'deviation-row-danger';
        } else if (yearsRemaining < 5) {
            rowClass = 'deviation-row-warning';
        } else {
            rowClass = 'deviation-row-safe';
        }

        deviationTableHtml += `
            <tr class="${rowClass}">
                <td>${y}</td>
                <td>${currentAge}</td>
                <td>${formatCurrency(fundBalance)}</td>
                <td>${formatCurrency(currentWithdrawalVal)}</td>
                <td style="text-align: center;">${yearInflationRate.toFixed(2)}%</td>
                <td style="color: ${portfolioReturn >= 0 ? 'var(--success)' : 'var(--danger)'}">${formatCurrency(portfolioReturn)}</td>
                <td style="color: ${returnPct >= 0 ? 'var(--success)' : 'var(--danger)'}; font-weight: 600;">${returnPct.toFixed(2)}%</td>
                <td style="color: ${netChange >= 0 ? 'var(--success)' : 'var(--danger)'}">${formatCurrency(netChange)}</td>
                <td>${fundBalance > 0 ? yearsRemaining.toFixed(1) : '0.0'}</td>
            </tr>
        `;

        if (fundBalance <= 0) break;
    }

    const deviationTableFullHtml = `
        <div class="deviation-table-container">
            <div class="deviation-header">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#3b82f6"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line><line x1="15" y1="3" x2="15" y2="21"></line><line x1="3" y1="9" x2="21" y2="9"></line><line x1="3" y1="15" x2="21" y2="15"></line></svg>
                Rincian Tahun-per-Tahun Portfolio (Median Case)
            </div>
            <div class="deviation-table-wrapper">
                <table class="deviation-table">
                    <thead>
                        <tr>
                            <th>Tahun</th>
                            <th>Usia</th>
                            <th>Saldo Portfolio</th>
                            <th>Penarikan Tahunan</th>
                            <th>Inflasi Tahunan (%)</th>
                            <th>Return (Rp)</th>
                            <th>Return (%)</th>
                            <th>Perubahan Bersih</th>
                            <th>Tahun Tersisa</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${deviationTableHtml}
                    </tbody>
                </table>
            </div>
            <div class="deviation-note">
                <strong>Catatan:</strong> 
                <ul>
                    <li>"Saldo Portfolio" adalah saldo median dari ${simulations} simulasi Monte Carlo</li>
                    <li>"Penarikan Tahunan" disesuaikan dengan inflasi ${(inflation * 100).toFixed(1)}% per tahun</li>
                    <li>"Inflasi Tahunan (%)" adalah tingkat inflasi ekspektasi yang digunakan dalam simulasi</li>
                    <li>"Return (Rp)" adalah hasil investasi sebelum penarikan (gross return)</li>
                    <li>"Return (%)" adalah persentase return terhadap saldo tahun sebelumnya</li>
                    <li>Portfolio Return: ${weightedReturn.toFixed(1)}% | Portfolio Volatility: ${weightedVol.toFixed(1)}%</li>
                    <li>Diversification: ${Object.values(weights).filter(w => w > 0.1).length} significant assets</li>
                </ul>
            </div>
        </div>
    `;

    document.getElementById('portfolio-deviation-table-container').innerHTML = deviationTableFullHtml;

    // --- Analysis & Recommendations ---
    let analysisHtml = '';
    if (!isSafe) {
        analysisHtml = `
            <div class="analysis-container">
                <div class="analysis-section-title">
                    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                    Analisis Portfolio & Rekomendasi
                </div>

                <div class="status-alert-box alert-danger">
                    <div class="alert-title">
                        ⚠️ Portfolio Perlu Penyesuaian
                    </div>
                    <ul class="alert-list">
                        <li>Portfolio ${formatCurrency(initial)} hanya bertahan ${yearsSafe} tahun</li>
                        <li>Success Rate: ${successRate.toFixed(1)}% (dari ${simulations} simulasi)</li>
                        <li>Expected Return: ${weightedReturn.toFixed(1)}% | Volatility: ${weightedVol.toFixed(1)}%</li>
                    </ul>
                </div>

                <div class="recommendation-box">
                    <div class="rec-title">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-1 1.5-2 1.5-3.5 0-2.2-1.8-4-4-4-2.2 0-4 1.8-4 4 0 1.5.5 2.5 1.5 3.5.8.8 1.3 1.5 1.5 2.5"></path><path d="M9 18h6"></path><path d="M10 22h4"></path></svg>
                        Rekomendasi Perbaikan Portfolio
                    </div>
                    <ul class="rec-list">
                        <li>📊 <b>Opsi 1:</b> Rebalance allocation - Increase stable assets (bonds) percentage</li>
                        <li>💰 <b>Opsi 2:</b> Tambah dana investasi awal</li>
                        <li>📉 <b>Opsi 3:</b> Kurangi penarikan tahunan ke ${formatCurrency(initial * 0.04)}/tahun (4% rule)</li>
                        <li>⏰ <b>Opsi 4:</b> Perpanjang periode akumulasi sebelum mulai withdraw</li>
                    </ul>
                </div>

                <div class="inflation-projection-box">
                    <div class="inflation-proj-title">
                        📊 Proyeksi Pengeluaran dengan Inflasi ${(inflation * 100).toFixed(0)}%/tahun
                    </div>
                    <div class="inflation-proj-grid">
                        <div class="inflation-proj-card">
                            <div class="inf-year-label">Tahun ke-1</div>
                            <div class="inf-amount">${formatCurrency(monthlySpending)}</div>
                            <div class="inf-unit">/bulan</div>
                        </div>
                        <div class="inflation-proj-card">
                            <div class="inf-year-label">Tahun ke-10</div>
                            <div class="inf-amount">${formatCurrency(monthlySpending * Math.pow(1 + inflation, 10))}</div>
                            <div class="inf-unit">/bulan</div>
                        </div>
                        <div class="inflation-proj-card">
                            <div class="inf-year-label">Tahun ke-20</div>
                            <div class="inf-amount">${formatCurrency(monthlySpending * Math.pow(1 + inflation, 20))}</div>
                            <div class="inf-unit">/bulan</div>
                        </div>
                    </div>
                    <div class="inflation-warning">
                        ⚠️ Pengeluaran Anda akan naik ${(((Math.pow(1 + inflation, 20) - 1) * 100).toFixed(0))}% dalam 20 tahun karena inflasi!
                    </div>
                </div>
            </div>
        `;
    } else {
        analysisHtml = `
            <div class="analysis-container">
                <div class="analysis-section-title">
                    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                    Analisis Portfolio & Rekomendasi
                </div>

                <div class="status-alert-box alert-success">
                    <div class="alert-title">
                        ✅ Portfolio Allocation Optimal!
                    </div>
                    <ul class="alert-list">
                        <li>Portfolio balance: ${formatCurrency(initial)}</li>
                        <li>Success Rate: ${successRate.toFixed(1)}% (dari ${simulations} simulasi)</li>
                        <li>Expected Return: ${weightedReturn.toFixed(1)}% | Volatility: ${weightedVol.toFixed(1)}%</li>
                        <li>Dana bertahan ${yearsSafe >= years ? years + '+' : yearsSafe} tahun</li>
                    </ul>
                </div>

                <div class="recommendation-box">
                    <div class="rec-title">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-1 1.5-2 1.5-3.5 0-2.2-1.8-4-4-4-2.2 0-4 1.8-4 4 0 1.5.5 2.5 1.5 3.5.8.8 1.3 1.5 1.5 2.5"></path><path d="M9 18h6"></path><path d="M10 22h4"></path></svg>
                        Strategi Maintaining Portfolio
                    </div>
                    <ul class="rec-list">
                        <li>🛡️ <b>Opsi 1:</b> Rebalance annually to maintain target allocation</li>
                        <li>📈 <b>Opsi 2:</b> Monitor and adjust for market conditions</li>
                        <li>💎 <b>Opsi 3:</b> Consider tax-efficient withdrawal strategies</li>
                        <li>🌍 <b>Opsi 4:</b> Maintain emergency fund separate from portfolio</li>
                    </ul>
                </div>

                <div class="inflation-projection-box">
                    <div class="inflation-proj-title">
                        📊 Proyeksi Pengeluaran dengan Inflasi ${(inflation * 100).toFixed(0)}%/tahun
                    </div>
                    <div class="inflation-proj-grid">
                        <div class="inflation-proj-card">
                            <div class="inf-year-label">Tahun ke-1</div>
                            <div class="inf-amount">${formatCurrency(monthlySpending)}</div>
                            <div class="inf-unit">/bulan</div>
                        </div>
                        <div class="inflation-proj-card">
                            <div class="inf-year-label">Tahun ke-10</div>
                            <div class="inf-amount">${formatCurrency(monthlySpending * Math.pow(1 + inflation, 10))}</div>
                            <div class="inf-unit">/bulan</div>
                        </div>
                        <div class="inflation-proj-card">
                            <div class="inf-year-label">Tahun ke-20</div>
                            <div class="inf-amount">${formatCurrency(monthlySpending * Math.pow(1 + inflation, 20))}</div>
                            <div class="inf-unit">/bulan</div>
                        </div>
                    </div>
                    <div class="inflation-warning">
                        ⚠️ Pengeluaran Anda akan naik ${(((Math.pow(1 + inflation, 20) - 1) * 100).toFixed(0))}% dalam 20 tahun karena inflasi!
                    </div>
                </div>
            </div>
        `;
    }

    document.getElementById('portfolio-analysis-container').innerHTML = analysisHtml;

    // --- Chart ---
    const ctx = document.getElementById('portfolio-sim-chart').getContext('2d');
    if (portfolioChartInstance) portfolioChartInstance.destroy();

    const datasets = [
        {
            label: 'Best Case (95th %)',
            data: bestCase,
            borderColor: '#22c55e',
            backgroundColor: 'rgba(34, 197, 94, 0.1)',
            fill: false,
            tension: 0.1,
            pointRadius: 0
        },
        {
            label: 'Median Case (50th %)',
            data: medianCase,
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            fill: false,
            tension: 0.1,
            pointRadius: 0
        },
        {
            label: 'Worst Case (5th %)',
            data: worstCase,
            borderColor: '#ef4444',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            fill: false,
            tension: 0.1,
            pointRadius: 0
        }
    ];

    portfolioChartInstance = new Chart(ctx, {
        type: 'line',
        data: { labels: labels, datasets: datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            plugins: {
                legend: { display: false },
                title: {
                    display: true,
                    text: `Portfolio Trajectories (BTC ${(weights.btc * 100).toFixed(0)}%, Stock ${(weights.stock * 100).toFixed(0)}%, Bond ${(weights.bond * 100).toFixed(0)}%, Gold ${(weights.gold * 100).toFixed(0)}%)`
                },
                tooltip: {
                    enabled: true,
                    callbacks: {
                        title: function (context) {
                            return `Year: ${context[0].label}`;
                        },
                        label: function (context) {
                            const label = context.dataset.label || '';
                            const value = context.parsed.y;
                            let formattedValue;
                            if (value >= 1000000000) {
                                formattedValue = 'Rp ' + (value / 1000000000).toFixed(2) + ' Miliar';
                            } else if (value >= 1000000) {
                                formattedValue = 'Rp ' + (value / 1000000).toFixed(2) + ' Juta';
                            } else if (value > 0) {
                                formattedValue = formatCurrency(value);
                            } else {
                                formattedValue = 'Rp 0 (Depleted)';
                            }
                            return `${label}: ${formattedValue}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function (value) {
                            if (value >= 1000000000) return 'Rp' + (value / 1000000000).toFixed(1) + 'M';
                            if (value >= 1000000) return 'Rp' + (value / 1000000).toFixed(0) + 'Jt';
                            return 'Rp' + value;
                        }
                    }
                },
                x: { title: { display: true, text: 'Years' } }
            }
        }
    });

    // === Path-Wise Chart (NEW) ===
    const ctxPathWise = document.getElementById('portfolio-sim-chart-pathwise').getContext('2d');
    if (portfolioChartPathWiseInstance) portfolioChartPathWiseInstance.destroy();

    const datasetsPathWise = [
        {
            label: 'Best Path (95th %ile final)',
            data: pathWise.bestPath,
            borderColor: '#22c55e',
            backgroundColor: 'rgba(34, 197, 94, 0.1)',
            fill: false,
            tension: 0.1,
            pointRadius: 0
        },
        {
            label: 'Median Path (50th %ile final)',
            data: pathWise.medianPath,
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            fill: false,
            tension: 0.1,
            pointRadius: 0
        },
        {
            label: 'Worst Path (5th %ile final)',
            data: pathWise.worstPath,
            borderColor: '#ef4444',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            fill: false,
            tension: 0.1,
            pointRadius: 0
        }
    ];

    portfolioChartPathWiseInstance = new Chart(ctxPathWise, {
        type: 'line',
        data: { labels: labels, datasets: datasetsPathWise },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            plugins: {
                legend: { display: false },
                title: {
                    display: true,
                    text: `Path-Wise: Complete Trajectories (${simulations.toLocaleString()} runs)`
                },
                tooltip: {
                    enabled: true,
                    callbacks: {
                        title: function (context) {
                            return `Year: ${context[0].label}`;
                        },
                        label: function (context) {
                            const label = context.dataset.label || '';
                            const value = context.parsed.y;
                            let formattedValue;
                            if (value >= 1000000000) {
                                formattedValue = 'Rp ' + (value / 1000000000).toFixed(2) + ' Miliar';
                            } else if (value >= 1000000) {
                                formattedValue = 'Rp ' + (value / 1000000).toFixed(2) + ' Juta';
                            } else if (value > 0) {
                                formattedValue = formatCurrency(value);
                            } else {
                                formattedValue = 'Rp 0 (Depleted)';
                            }
                            return `${label}: ${formattedValue}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function (value) {
                            if (value >= 1000000000) return 'Rp' + (value / 1000000000).toFixed(1) + 'M';
                            if (value >= 1000000) return 'Rp' + (value / 1000000).toFixed(0) + 'Jt';
                            return 'Rp' + value;
                        }
                    }
                },
                x: { title: { display: true, text: 'Years' } }
            }
        }
    });
}

// Portfolio tooltip functions
function showPortfolioTooltip(e, year, balance, withdrawn, needed) {
    const tooltip = document.getElementById('portfolio-proj-tooltip');
    if (!tooltip) return;

    tooltip.innerHTML = `
        <div class="tooltip-header">Year ${year}</div>
        <div class="tooltip-row"><span>Saldo:</span> <strong style="color:white;">${balance}</strong></div>
        <div class="tooltip-row"><span>Penarikan:</span> <strong style="color:white;">${withdrawn}</strong></div>
        <div class="tooltip-row"><span>5-Year Need:</span> <strong style="color:white;">${needed}</strong></div>
    `;

    tooltip.style.opacity = '1';
    tooltip.style.left = (e.clientX + 15) + 'px';
    tooltip.style.top = (e.clientY + 15) + 'px';
}

function hidePortfolioTooltip() {
    const tooltip = document.getElementById('portfolio-proj-tooltip');
    if (tooltip) tooltip.style.opacity = '0';
}


// --- 5. FIRE Calculator ---
function calculateFIRE() {
    const expenses = parseLocaleNumber(document.getElementById('fire-monthly-expenses').value);
    const savings = parseLocaleNumber(document.getElementById('fire-current-savings').value);
    const annualContrib = parseLocaleNumber(document.getElementById('fire-annual-savings').value);
    const roi = parseFloat(document.getElementById('fire-roi').value) / 100;

    const fireNumber = expenses * 12 * 25;
    const percentage = Math.min((savings / fireNumber) * 100, 100);

    document.getElementById('fire-number').innerText = formatCurrency(fireNumber);
    document.getElementById('fire-status').innerText = `You are ${percentage.toFixed(1)}% of the way there.`;

    // Time calculations (Logarithmic growth)
    // Future Value formula solving for n? Complex with monthly additions.
    // Iterative approach
    let balance = savings;
    let year = 0;
    while (balance < fireNumber && year < 100) {
        balance = balance * (1 + roi) + annualContrib;
        year++;
    }

    if (year >= 100) {
        document.getElementById('fire-time').innerText = "Estimated time: > 100 years (Increase savings!)";
    } else {
        document.getElementById('fire-time').innerText = `Estimated time to FIRE: ${year} years`;
    }
}

// --- 6. Inflation Viz (Box-Whisker) ---

// Helper: Calculate Box Plot statistics (Tukey method)
function calculateBoxPlotStats(values) {
    if (values.length === 0) return null;

    values.sort((a, b) => a - b);
    const n = values.length;

    // Population Mean & StdDev
    const mean = values.reduce((sum, val) => sum + val, 0) / n;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / n;
    const stdDev = Math.sqrt(variance);

    // Quantile helper (Linear Interpolation)
    const quantile = (q) => {
        const pos = (n - 1) * q;
        const base = Math.floor(pos);
        const rest = pos - base;
        if (values[base + 1] !== undefined) {
            return values[base] + rest * (values[base + 1] - values[base]);
        } else {
            return values[base];
        }
    };

    const q1 = quantile(0.25);
    const median = quantile(0.50);
    const q3 = quantile(0.75);
    const iqr = q3 - q1;

    // Tukey Fences
    const lowerFence = q1 - 1.5 * iqr;
    const upperFence = q3 + 1.5 * iqr;

    // Whiskers (Min/Max values within fences)
    const validValues = values.filter(v => v >= lowerFence && v <= upperFence);
    const min = validValues.length > 0 ? Math.min(...validValues) : q1;
    const max = validValues.length > 0 ? Math.max(...validValues) : q3;

    // Outliers
    const outliers = values.filter(v => v < lowerFence || v > upperFence);

    // Inner Standard Deviation (StdDev of data within whiskers)
    let innerStdDev = 0;
    let innerMean = 0; // Mean of data inside box whisker (excluding outliers)
    if (validValues.length > 0) {
        innerMean = validValues.reduce((sum, val) => sum + val, 0) / validValues.length;
        const innerVariance = validValues.reduce((sum, val) => sum + Math.pow(val - innerMean, 2), 0) / validValues.length;
        innerStdDev = Math.sqrt(innerVariance);
    }

    return {
        min,
        q1,
        median,
        q3,
        max,
        outliers,
        mean,          // Mean of all data
        stdDev,
        innerStdDev,
        innerMean,     // Mean of box whisker data (excluding outliers)
        iqr,           // Add IQR for reference
        all: values    // For reference
    };
}

/**
 * Creates interactive toggle controls for inflation chart datasets
 */
function createInflationToggleControls() {
    const controlsContainer = document.getElementById('inflation-chart-controls');
    if (!controlsContainer) return;

    controlsContainer.innerHTML = `
            <div class="chart-toggle-controls">
            <button class="toggle-btn scatter-toggle active" data-dataset="0">
                <span class="toggle-btn-indicator"></span>
                Time Series Data
            </button>
            <button class="toggle-btn boxplot-toggle active" data-dataset="1">
                <span class="toggle-btn-indicator"></span>
                Distribution Summary
            </button>
        </div>
            `;

    // Add click handlers
    const toggleButtons = controlsContainer.querySelectorAll('.toggle-btn');
    toggleButtons.forEach(btn => {
        btn.addEventListener('click', function () {
            const datasetIndex = parseInt(this.getAttribute('data-dataset'));
            if (!inflationChartInstance) return;

            const isVisible = inflationChartInstance.isDatasetVisible(datasetIndex);

            if (isVisible) {
                inflationChartInstance.hide(datasetIndex);
                this.classList.remove('active');
            } else {
                inflationChartInstance.show(datasetIndex);
                this.classList.add('active');
            }

            // Handle x-axis visibility for scatter plot
            if (datasetIndex === 0) {
                const scatterIsVisible = inflationChartInstance.isDatasetVisible(0);
                inflationChartInstance.options.scales['x-years'].display = scatterIsVisible;
                inflationChartInstance.update('default');
            }
        });
    });
}

function renderInflationChart() {
    if (inflationChartInstance) inflationChartInstance.destroy();
    // Remove references to time chart if any exists
    if (typeof inflationTimeChartInstance !== 'undefined' && inflationTimeChartInstance) {
        inflationTimeChartInstance.destroy();
        inflationTimeChartInstance = null;
    }

    // 1. Prepare Data - Sort chronologically from oldest to newest
    const sortedData = [...INFLATION_DATA].sort((a, b) => a.year - b.year);
    const inflationValues = sortedData.map(d => d.value);

    // Calculate Box Plot Stats
    const stats = calculateBoxPlotStats(inflationValues);

    // Prepare box plot data - use string 'all' as x value for category axis
    const boxPlotData = {
        min: stats.min,
        q1: stats.q1,
        median: stats.median,
        q3: stats.q3,
        max: stats.max,
        outliers: stats.outliers,
        mean: stats.mean
    };

    // 2. Create scatter data with year on x-axis
    const scatterData = sortedData.map(d => ({
        x: d.year, // Use actual year
        y: d.value
    }));

    // 3. Box plot on separate y-axis (using category scale)
    const boxDatasetData = [{
        x: 'Distribution', // Category label
        ...boxPlotData
    }];

    const ctx = document.getElementById('inflation-chart').getContext('2d');

    inflationChartInstance = new Chart(ctx, {
        data: {
            datasets: [
                {
                    type: 'scatter',
                    label: 'Inflation Data Points',
                    data: scatterData,
                    backgroundColor: 'rgba(59, 130, 246, 0.6)', // Blue
                    borderColor: 'rgba(37, 99, 235, 0.9)',
                    borderWidth: 1.5,
                    pointRadius: 4,
                    pointHoverRadius: 7,
                    pointStyle: 'circle',
                    showLine: false,
                    xAxisID: 'x-years'
                },
                {
                    type: 'boxplot',
                    label: 'Distribution Summary',
                    data: boxDatasetData,
                    backgroundColor: INFLATION_CHART_COLORS.BOXPLOT.background,
                    borderColor: INFLATION_CHART_COLORS.BOXPLOT.border,
                    borderWidth: 2,
                    /*
                    outlierBackgroundColor: INFLATION_CHART_COLORS.BOXPLOT.outlierBackground,
                    outlierBorderColor: INFLATION_CHART_COLORS.BOXPLOT.outlierBorder,
                    outlierBorderWidth: 2,
                    outlierRadius: 5,
                    itemRadius: 0,
                    itemBackgroundColor: 'transparent',
                    meanBorderColor: INFLATION_CHART_COLORS.BOXPLOT.meanBorder,
                    meanBackgroundColor: INFLATION_CHART_COLORS.BOXPLOT.meanBackground,
                    meanBorderWidth: 2,
                    meanRadius: 5,
                    */
                    padding: 10,
                    outlierHitRadius: 4,
                    xAxisID: 'x-category',
                    barPercentage: 0.5,
                    categoryPercentage: 0.5,
                    maxBarThickness: 80
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 500,
            },
            plugins: {
                title: {
                    display: true,
                    text: 'Indonesia Inflation Data (1969-2025) with Distribution Summary',
                    font: { size: 18, weight: 'bold' }
                },
                legend: {
                    display: true,
                    position: 'top',
                    onClick: function (e, legendItem, legend) {
                        const index = legendItem.datasetIndex;
                        const ci = legend.chart;

                        // Default behavior: toggle visibility
                        if (ci.isDatasetVisible(index)) {
                            ci.hide(index);
                            legendItem.hidden = true;
                        } else {
                            ci.show(index);
                            legendItem.hidden = false;
                        }

                        // Custom automation: Check Scatter Plot (Index 0) visibility
                        const scatterIsVisible = ci.isDatasetVisible(0);

                        // Smoothly toggle the year axis availability
                        // checking specifically to avoid redundant updates if state matches
                        const currentXAxisDisplay = ci.options.scales['x-years'].display;

                        if (currentXAxisDisplay !== scatterIsVisible) {
                            ci.options.scales['x-years'].display = scatterIsVisible;
                            // Call update with specific mode to animate the layout change
                            ci.update('default');
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        title: function (context) {
                            if (context[0].dataset.type === 'boxplot') {
                                return 'Distribution Summary';
                            }
                            const dataPoint = context[0].raw;
                            return `Year ${dataPoint.x} `;
                        },
                        label: function (context) {
                            if (context.dataset.type === 'boxplot') {
                                const r = context.raw;
                                const s = stats;
                                return [
                                    `Max(Whisker):  ${r.max.toFixed(2)}% `,
                                    `Q3(75th):      ${r.q3.toFixed(2)}% `,
                                    `Median(50th):  ${r.median.toFixed(2)}% `,
                                    `Mean(Average): ${s.mean.toFixed(2)}% `,
                                    `Q1(25th):      ${r.q1.toFixed(2)}% `,
                                    `Min(Whisker):  ${r.min.toFixed(2)}% `,
                                    `Inner Std Dev:  ${s.innerStdDev.toFixed(2)}% `,
                                    `Outliers:       ${r.outliers.length} points`
                                ];
                            } else {
                                const dataPoint = context.raw;
                                return `Inflation Rate: ${dataPoint.y.toFixed(2)}% `;
                            }
                        }
                    }
                }
            },
            scales: {
                'x-years': {
                    type: 'linear',
                    position: 'bottom',
                    title: {
                        display: true,
                        text: 'Year',
                        font: { size: 14, weight: 'bold' }
                    },
                    ticks: {
                        stepSize: 5,
                        callback: function (value) {
                            return Math.round(value);
                        }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                'x-category': {
                    type: 'category',
                    position: 'bottom',
                    display: false, // Hide this axis visually
                    offset: true // Crucial: Keeps the single category centered
                },
                y: {
                    title: {
                        display: true,
                        text: 'Inflation Rate (%)',
                        font: { size: 14, weight: 'bold' }
                    },
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.08)'
                    }
                }
            }
        }
    });

    // Update Metrics Panel
    const metricsContainer = document.getElementById('inflation-metrics');
    if (metricsContainer) {
        metricsContainer.innerHTML = `
            <div class="metric-card small metric-blue">
                <label>Mean (All Data)</label>
                <div>${stats.mean.toFixed(2)}%</div>
            </div>
            <div class="metric-card small metric-blue">
                <label>Mean (Box Whisker)</label>
                <div>${stats.innerMean.toFixed(2)}%</div>
            </div>
            <div class="metric-card small metric-gray">
                <label>Median</label>
                <div>${stats.median.toFixed(2)}%</div>
            </div>
            <div class="metric-card small metric-purple">
                <label>Inner Std Dev</label>
                <div>${stats.innerStdDev.toFixed(2)}%</div>
            </div>
            <div class="metric-card small metric-orange">
                <label>Q1 / Q3</label>
                <div>${stats.q1.toFixed(2)}% / ${stats.q3.toFixed(2)}%</div>
            </div>
            <div class="metric-card small metric-red">
                <label>Min / Max (Whisker)</label>
                <div>${stats.min.toFixed(2)}% / ${stats.max.toFixed(2)}%</div>
            </div>
            <div class="metric-card small metric-gray">
                <label>Total Data Points</label>
                <div>${inflationValues.length} (1969-2025)</div>
            </div>
            <div class="metric-card small metric-orange">
                <label>Outliers</label>
                <div>${stats.outliers.length} points</div>
            </div>
        `;
    }

}

function renderCAGRTable() {
    const tbody = document.getElementById('cagr-table-body');
    if (!tbody) return;

    let html = '';
    // Data Rows
    CAGR_HISTORY_DATA.forEach(row => {
        html += `
            <tr>
                <td>${row.period}</td>
                <td class="col-btc">+${row.btc}%</td>
                <td style="color:#d97706">+${row.gold}%</td>
                <td class="col-bond">+${row.bond.toFixed(1)}%</td>
                <td style="color:#16a34a">+${row.snp}%</td>
            </tr >
            `;
    });

    // Final Row: Risk/Volatility
    html += `
            <tr style="background-color:#f8fafc; border-top: 2px solid #e2e8f0;">
            <td style="font-weight:700;">Volatility</td>
            <td class="col-btc" style="font-weight:700;">${ASSETS.BITCOIN.vol}%</td>
            <td style="color:#d97706; font-weight:700;">${ASSETS.GOLD.vol}%</td>
            <td class="col-bond" style="font-weight:700;">${ASSETS.BOND.vol}%</td>
            <td style="color:#16a34a; font-weight:700;">${ASSETS.STOCK.vol}%</td>
        </tr >
            `;

    tbody.innerHTML = html;
}

function renderAdvancedCAGRTable() {
    const tbody = document.getElementById('adv-cagr-table-body');
    if (!tbody) return;

    let html = '';
    // Data Rows
    CAGR_HISTORY_DATA.forEach(row => {
        html += `
            <tr>
                <td>${row.period}</td>
                <td class="col-btc">+${row.btc}%</td>
                <td style="color:#d97706">+${row.gold}%</td>
                <td class="col-bond">+${row.bond.toFixed(1)}%</td>
                <td style="color:#16a34a">+${row.snp}%</td>
            </tr>
            `;
    });

    // Final Row: Risk/Volatility
    html += `
            <tr style="background-color:#f8fafc; border-top: 2px solid #e2e8f0;">
                <td style="font-weight:700;">Volatility</td>
                <td class="col-btc" style="font-weight:700;">${ASSETS.BITCOIN.vol}%</td>
                <td style="color:#d97706; font-weight:700;">${ASSETS.GOLD.vol}%</td>
                <td class="col-bond" style="font-weight:700;">${ASSETS.BOND.vol}%</td>
                <td style="color:#16a34a; font-weight:700;">${ASSETS.STOCK.vol}%</td>
            </tr>
        `;

    tbody.innerHTML = html;
}

// --- 7. CAGR Calculator ---
function calculateCAGR() {
    const start = parseLocaleNumber(document.getElementById('cagr-start').value);
    const end = parseLocaleNumber(document.getElementById('cagr-end').value);
    const years = parseFloat(document.getElementById('cagr-years').value);

    if (start <= 0 || years <= 0) {
        alert("Please enter valid positive numbers");
        return;
    }

    const cagr = (Math.pow((end / start), (1 / years)) - 1) * 100;
    document.getElementById('cagr-result-value').innerText = cagr.toFixed(2) + '%';
}


// --- 8. Advanced Portfolio (GBM + Cholesky Decomposition) ---

// Correlation Matrix (Asset Order: BTC, Stock, Bond, Gold)
// Source: https://www.trefis.com/stock/spy/articles2/586966/stocks-bonds-gold-crypto-market-update-1-7-2026/2026-01-08
// from gemini processing based on deep research 
const CORR_MATRIX = [
    [1.00, 0.417, -0.05, 0.15], // BTC
    [0.417, 1.00, -0.20, 0.10], // Stock
    [-0.05, -0.20, 1.00, 0.30], // Bond
    [0.15, 0.10, 0.30, 1.00]  // Gold
];

// Correlation Matrix (Asset Order: BTC, Stock, Bond, Gold) 10Y
// Source: https://www.trefis.com/stock/spy/articles2/586966/stocks-bonds-gold-crypto-market-update-1-7-2026/2026-01-08
const CORR_MATRIX_1 = [
    [1.00, 0.25, 0.11, 0.11], // BTC
    [0.25, 1.00, 0.11, 0.052], // Stock
    [0.11, 0.11, 1.00, 0.34], // Bond
    [0.11, 0.052, 0.34, 1.00]  // Gold
];

// Correlation Matrix (Asset Order: BTC, Stock, Bond, Gold) 5Y
// Source: https://www.trefis.com/stock/spy/articles2/586966/stocks-bonds-gold-crypto-market-update-1-7-2026/2026-01-08
const CORR_MATRIX_2 = [
    [1.00, 0.38, 0.071, 0.083], // BTC
    [0.38, 1.00, 0.20, 0.13], // Stock
    [0.071, 0.20, 1.00, 0.33], // Bond
    [0.083, 0.13, 0.33, 1.00]  // Gold
];

// Correlation Matrix (Asset Order: BTC, Stock, Bond, Gold) 1Y
// Source: https://www.trefis.com/stock/spy/articles2/586966/stocks-bonds-gold-crypto-market-update-1-7-2026/2026-01-08
const CORR_MATRIX_3 = [
    [1.00, 0.40, -0.033, 0.091], // BTC
    [0.40, 1.00, 0.098, 0.04], // Stock
    [-0.033, 0.098, 1.00, 0.096], // Bond
    [0.091, 0.04, 0.096, 1.00]  // Gold
];

const ADV_ASSET_ORDER = ['BITCOIN', 'STOCK', 'BOND', 'GOLD'];

/**
 * Array of all correlation matrices for dynamic selection during Monte Carlo simulation
 * 
 * This array enables simulation of realistic market behavior evolution by randomly
 * selecting between different correlation regimes observed across different time horizons:
 * 
 * - CORR_MATRIX (Index 0): Base correlation model from comprehensive analysis
 * - CORR_MATRIX_1 (Index 1): 10-year historical correlations (long-term regime)
 * - CORR_MATRIX_2 (Index 2): 5-year historical correlations (medium-term regime) 
 * - CORR_MATRIX_3 (Index 3): 1-year historical correlations (short-term regime)
 * 
 * By randomly selecting a matrix for each simulation run, we capture:
 * 1. Non-stationarity of asset correlations over time
 * 2. Correlation regime changes during market cycles
 * 3. Uncertainty in long-term correlation structure
 * 4. More realistic risk assessment for retirement planning
 * 
 * Source: https://www.trefis.com/stock/spy/articles2/586966/stocks-bonds-gold-crypto-market-update-1-7-2026/2026-01-08
 */
const CORR_MATRICES = [
    CORR_MATRIX,    // Base model (balanced regime)
    CORR_MATRIX_1,  // 10Y correlations (long-term stable regime)
    CORR_MATRIX_2,  // 5Y correlations (medium-term regime)
    CORR_MATRIX_3   // 1Y correlations (short-term volatile regime)
];

// Labels for each correlation matrix variant (for debugging and transparency)
const CORR_MATRIX_LABELS = [
    'Base Model',
    '10-Year Regime',
    '5-Year Regime',
    '1-Year Regime'
];

/**
 * Perform Cholesky Decomposition
 * Returns Lower Triangular Matrix L such that L * L^T = Matrix
 */
function choleskyDecomposition(matrix) {
    const n = matrix.length;
    const L = Array.from({ length: n }, () => new Array(n).fill(0));

    for (let i = 0; i < n; i++) {
        for (let j = 0; j <= i; j++) {
            let sum = 0;
            for (let k = 0; k < j; k++) {
                sum += L[i][k] * L[j][k];
            }

            if (i === j) {
                L[i][j] = Math.sqrt(matrix[i][i] - sum);
            } else {
                L[i][j] = (matrix[i][j] - sum) / L[j][j];
            }
        }
    }
    return L;
}

/**
 * Generate Correlated Random Shocks (Standard Normal)
 * Uses Cholesky Lower Matrix L
 */
function getCorrelatedShocks(L) {
    const n = L.length;
    const z = Array.from({ length: n }, () => randn_bm()); // Uncorrelated standard normals
    const correlatedZ = new Array(n).fill(0);

    for (let i = 0; i < n; i++) {
        for (let j = 0; j <= i; j++) {
            correlatedZ[i] += L[i][j] * z[j];
        }
    }
    return correlatedZ;
}

function renderCorrelationMatrixTable() {
    const tbody = document.getElementById('adv-correlation-body');
    if (!tbody) return;

    const labels = ['BTC', 'Stock', 'Bond', 'Gold'];
    const colors = ['#f59e0b', '#16a34a', '#2563eb', '#d97706']; // Matches headers
    let html = '';

    for (let i = 0; i < 4; i++) {
        html += `<tr>`;
        html += `<td style="font-weight:bold; color:${colors[i]}; border:1px solid #e2e8f0;">${labels[i]}</td>`;
        for (let j = 0; j < 4; j++) {
            const val = CORR_MATRIX[i][j].toFixed(2);
            let bg = '#fff';
            if (i === j) bg = '#f0f9ff';
            else if (Math.abs(CORR_MATRIX[i][j]) > 0.3) bg = '#fffbeb';
            else if (CORR_MATRIX[i][j] < 0) bg = '#fef2f2';

            html += `<td style="background:${bg}; border:1px solid #e2e8f0;">${val}</td>`;
        }
        html += `</tr>`;
    }
    tbody.innerHTML = html;
}

// Global variables (declared at top of file): advSimResults, currentAdvScenario, advancedChartInstance, advancedChartPathWiseInstance

// Update Advanced Portfolio allocation total in real-time
function updateAdvAllocTotal() {
    const btc = parseFloat(document.getElementById('adv-bitcoin').value) || 0;
    const stock = parseFloat(document.getElementById('adv-stock').value) || 0;
    const bond = parseFloat(document.getElementById('adv-obligation').value) || 0;
    const gold = parseFloat(document.getElementById('adv-gold').value) || 0;

    const total = btc + stock + bond + gold;
    const el = document.getElementById('adv-total');
    if (!el) return false;

    el.innerText = `Total: ${total}% `;

    if (Math.abs(total - 100) < 0.1) {
        el.classList.add('total-valid');
        el.classList.remove('total-invalid');
        return true;
    } else {
        el.classList.add('total-invalid');
        el.classList.remove('total-valid');
        return false;
    }
}

// Add listeners to Advanced Portfolio inputs (executed after DOM loads)
document.addEventListener('DOMContentLoaded', () => {
    const advInputIds = ['adv-bitcoin', 'adv-stock', 'adv-obligation', 'adv-gold'];
    advInputIds.forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', updateAdvAllocTotal);
        }
    });
    // Initialize display
    updateAdvAllocTotal();
});

function runAdvancedPortfolioSimulation() {
    // 1. Get Inputs
    const age = parseInt(document.getElementById('adv-age').value);
    const lifeExpectancy = parseInt(document.getElementById('adv-life').value);
    const initial = parseLocaleNumber(document.getElementById('adv-initial').value);
    const monthlySpending = parseLocaleNumber(document.getElementById('adv-withdrawal').value);
    const inflation = parseFloat(document.getElementById('adv-inflation').value) / 100;
    const numRuns = parseInt(document.getElementById('adv-runs').value);

    // Allocations
    const wBtc = parseFloat(document.getElementById('adv-bitcoin').value) / 100;
    const wStock = parseFloat(document.getElementById('adv-stock').value) / 100;
    const wBond = parseFloat(document.getElementById('adv-obligation').value) / 100;
    const wGold = parseFloat(document.getElementById('adv-gold').value) / 100;

    // Check sum
    const totalAlloc = wBtc + wStock + wBond + wGold;
    document.getElementById('adv-total').innerText = `Total: ${(totalAlloc * 100).toFixed(0)}%`;
    if (Math.abs(totalAlloc - 1.0) > 0.01) {
        alert("Allocation must sum to 100%");
        return;
    }

    // 2. Setup Simulation
    const years = lifeExpectancy - age + 1;
    const annualWithdrawal = monthlySpending * 12;

    // Data containers
    let successCount = 0;
    const trajectories = []; // Stores total portfolio value path
    const inflationTrajectories = []; // NEW: Track inflation for each simulation

    // Track correlation matrix usage for transparency
    const matrixUsageCount = [0, 0, 0, 0]; // Counts how many times each matrix is selected

    // Asset Params (Mean/Vol)
    const assetParams = ADV_ASSET_ORDER.map(key => ({
        mu: ASSETS[key].return / 100,
        sigma: ASSETS[key].vol / 100
    }));

    // 3. Monte Carlo Loop
    for (let run = 0; run < numRuns; run++) {
        // === DYNAMIC CORRELATION MATRIX SELECTION ===
        // Randomly select a correlation matrix for this simulation run
        // This simulates different market correlation regimes that may occur
        // over the retirement horizon (e.g., crisis periods, bull markets, etc.)
        const matrixIndex = Math.floor(Math.random() * CORR_MATRICES.length);
        const selectedMatrix = CORR_MATRICES[matrixIndex];
        matrixUsageCount[matrixIndex]++; // Track usage

        // Perform Cholesky decomposition on the selected correlation matrix
        // This must be done per-run since we're using different matrices
        const L = choleskyDecomposition(selectedMatrix);

        let path = [initial];
        let inflationPath = [inflation];  // NEW: Track inflation for this simulation
        // Initialize asset values based on allocation
        // Assumption: Rebalanced ANNUALLY to target weights
        // So at start of each year, we have TotalBalance and we split it.

        let currentBalance = initial;
        let currentWithdrawal = annualWithdrawal;

        for (let y = 1; y <= years; y++) {
            if (currentBalance <= 0) {
                path.push(0);
                continue;
            }

            // === GEOMETRIC BROWNIAN MOTION (GBM) IMPLEMENTATION ===
            // This uses the industry-standard GBM model for asset price evolution
            // Formula: S(t+1) = S(t) × exp((μ - 0.5σ²)Δt + σ√Δt×Z)
            // 
            // Key Components:
            // 1. Drift term: (μ - 0.5σ²)Δt
            //    - μ: Expected return of the asset
            //    - -0.5σ²: Itô correction (Jensen's inequality adjustment)
            //    - The correction ensures E[S(t+1)] = S(t) × exp(μΔt)
            //
            // 2. Diffusion term: σ√Δt×Z
            //    - σ: Volatility (standard deviation of returns)
            //    - √Δt: Time scaling (Δt = 1 year for annual steps)
            //    - Z: Correlated random shock from Cholesky decomposition
            //
            // Why GBM vs Simple Monte Carlo?
            // - GBM produces log-normal distribution (realistic for prices)
            // - Prevents negative asset prices (mathematically impossible)
            // - Properly models volatility drag (high vol → lower median growth)
            // - Industry standard for pension planning and option pricing

            // Step 1: Allocate current balance to each asset
            let assetValues = [
                currentBalance * wBtc,    // Bitcoin allocation
                currentBalance * wStock,  // Stock allocation
                currentBalance * wBond,   // Bond allocation
                currentBalance * wGold    // Gold allocation
            ];

            // Step 2: Generate correlated random shocks using Cholesky decomposition
            // This ensures asset returns move together according to correlation matrix
            const Z = getCorrelatedShocks(L);

            // Step 3: Evolve each asset using GBM formula
            const dt = 1; // Time step: 1 year (annual rebalancing)
            const sqrtDt = Math.sqrt(dt); // = 1 for annual steps, but kept for clarity

            let nextAssetValues = assetValues.map((val, idx) => {
                const { mu, sigma } = assetParams[idx];

                // Drift component with Itô correction
                // The -0.5σ² term accounts for the convexity of exp()
                // Without it, we'd overestimate expected returns
                const drift = (mu - 0.5 * sigma * sigma) * dt;

                // Diffusion component (random shock scaled by volatility)
                // Z[idx] is the correlated standard normal random variable
                const diffusion = sigma * sqrtDt * Z[idx];

                // Apply GBM formula: multiply by exponential of total return
                // exp() ensures prices stay positive and creates log-normal distribution
                return val * Math.exp(drift + diffusion);
            });

            // Step 4: Sum all asset values to get new portfolio balance
            let newBalance = nextAssetValues.reduce((a, b) => a + b, 0);

            // Step 5: Subtract annual withdrawal (adjusted for inflation)
            newBalance -= currentWithdrawal;

            // Step 6: Update withdrawal amount for next year (stochastic inflation)
            const inflVol = parseFloat(document.getElementById('adv-inflation-vol').value) / 100;
            const infShock = randn_bm();
            const yearInf = inflation + (infShock * inflVol);
            currentWithdrawal *= (1 + yearInf);

            // NEW: Store the actual inflation rate used this year
            inflationPath.push(yearInf);

            // Step 7: Prevent negative balances
            if (newBalance < 0) newBalance = 0;

            // Step 8: Update state for next iteration
            currentBalance = newBalance;
            path.push(currentBalance);
        }

        if (currentBalance > 0) successCount++; // Survived

        // NEW: Fill remaining inflation years with last actual rate (not base rate)
        // This prevents all padded years from showing the same inflation value
        const lastInflation = inflationPath.length > 0 ? inflationPath[inflationPath.length - 1] : inflation;
        while (inflationPath.length <= years) {
            inflationPath.push(lastInflation);
        }

        trajectories.push(path);
        inflationTrajectories.push(inflationPath);  // NEW: Store inflation trajectory
    }

    // 4. Analysis
    const finalLabels = Array.from({ length: years + 1 }, (_, i) => age + i);
    const bestCase = [];
    const medianCase = [];
    const worstCase = [];
    const var99Case = [];  // 99% VaR (most conservative)


    // NEW: Calculate inflation percentiles
    const inflationBest = [];
    const inflationMedian = [];
    const inflationWorst = [];

    for (let t = 0; t <= years; t++) {
        const slice = trajectories.map(p => p[t]).sort((a, b) => a - b);
        var99Case.push(slice[Math.floor(numRuns * 0.01)]);   // 1st percentile (99% VaR)
        worstCase.push(slice[Math.floor(numRuns * 0.05)]);   // 5th percentile (95% VaR)
        medianCase.push(slice[Math.floor(numRuns * 0.50)]);
        bestCase.push(slice[Math.floor(numRuns * 0.95)]);

        // NEW: Calculate inflation percentiles
        const yearInflations = inflationTrajectories.map(traj => traj[t]).sort((a, b) => a - b);
        inflationWorst.push(yearInflations[Math.floor(numRuns * 0.05)]);   // 5th percentile
        inflationMedian.push(yearInflations[Math.floor(numRuns * 0.50)]);  // 50th percentile  
        inflationBest.push(yearInflations[Math.floor(numRuns * 0.95)]);    // 95th percentile
    }

    const successRate = (successCount / numRuns) * 100;

    // Safety Metrics
    let yearsSafe = 0;
    for (let i = 0; i < medianCase.length; i++) {
        if (medianCase[i] > 0) yearsSafe = i;
        else break;
    }

    // Calculate Portfolio Expected Return (Theoretical) for display
    // E(Rp) = sum(wi * E(Ri))
    const expRet = (wBtc * ASSETS.BITCOIN.return + wStock * ASSETS.STOCK.return + wBond * ASSETS.BOND.return + wGold * ASSETS.GOLD.return);

    // Calculate Portfolio Expected Volatility using the helper function
    const weights = { btc: wBtc, stock: wStock, bond: wBond, gold: wGold };
    const expVol = calculatePortfolioVolatility(weights, ASSETS);

    // ====================================================================
    // NEW: Path-Wise Selection with Composite Scoring
    // Same logic as basic Monte Carlo for consistency
    // ====================================================================

    const trajectoryScores = [];
    for (let simIdx = 0; simIdx < numRuns; simIdx++) {
        const trajectory = trajectories[simIdx];

        // Find when fund depletes
        let yearsSurvived = years;
        let balanceAtPoint = trajectory[years];

        for (let y = 0; y <= years; y++) {
            if (trajectory[y] <= 0) {
                yearsSurvived = y;
                balanceAtPoint = 0;
                break;
            }
        }

        if (yearsSurvived === years) {
            balanceAtPoint = trajectory[years];
        }

        trajectoryScores.push({
            simIdx,
            yearsSurvived,
            balanceAtPoint,
            compositeScore: (yearsSurvived * 1e15) + balanceAtPoint
        });
    }

    trajectoryScores.sort((a, b) => a.compositeScore - b.compositeScore);

    const pathWiseWorstIdx = trajectoryScores[Math.floor(numRuns * 0.05)].simIdx;
    const pathWiseMedianIdx = trajectoryScores[Math.floor(numRuns * 0.50)].simIdx;
    const pathWiseBestIdx = trajectoryScores[Math.floor(numRuns * 0.95)].simIdx;

    const pathWise = {
        bestPath: trajectories[pathWiseBestIdx],
        medianPath: trajectories[pathWiseMedianIdx],
        worstPath: trajectories[pathWiseWorstIdx],
        inflationBest: inflationTrajectories[pathWiseBestIdx],
        inflationMedian: inflationTrajectories[pathWiseMedianIdx],
        inflationWorst: inflationTrajectories[pathWiseWorstIdx]
    };

    // Save Results for Toggling
    advSimResults = {
        age,
        yearsToSimulate: years,
        annualWithdrawal,
        initial,
        inflation,
        simulations: numRuns,
        // Cross-Sectional Model
        bestCase,
        medianCase,
        worstCase,
        var99Case,  // Store VaR trajectory
        yearsSafe,
        successRate,
        expRet,
        expVol,
        var95Initial: worstCase[0],  // 95% VaR at start
        var99Initial: var99Case[0],   // 99% VaR at start
        // Cross-Sectional Inflation
        inflationBest,
        inflationMedian,
        inflationWorst,
        // NEW: Path-Wise Model
        pathWise
    };

    // Update UI Metrics
    document.getElementById('adv-success-rate').innerText = successRate.toFixed(1) + '%';
    document.getElementById('adv-exp-return').innerText = expRet.toFixed(1) + '%';
    document.getElementById('adv-exp-vol').innerText = expVol.toFixed(1) + '%';

    // Show model comparison container instead of single toggle
    document.getElementById('adv-model-comparison').style.display = 'grid';

    // Log correlation matrix usage statistics for transparency
    console.log('=== Dynamic Correlation Matrix Usage Statistics ===');
    console.log(`Total Simulations: ${numRuns}`);
    matrixUsageCount.forEach((count, idx) => {
        const percentage = ((count / numRuns) * 100).toFixed(1);
        console.log(`  ${CORR_MATRIX_LABELS[idx]}: ${count} runs (${percentage}%)`);
    });
    console.log('This dynamic selection simulates realistic market correlation regime changes over time.');
    console.log('==================================================');

    // Update Summary
    renderAdvancedSummary();
    renderAdvancedProjectionPanel('median');
    renderAdvancedDeviationTable('median');
    renderAdvancedAnalysis('median');

    // Render Path-Wise chart
    renderAdvancedChartPathWise();


    // 5. Render Cross-Sectional Chart
    const ctx = document.getElementById('adv-sim-chart').getContext('2d');
    if (advancedChartInstance) advancedChartInstance.destroy();

    advancedChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: finalLabels,
            datasets: [
                { label: 'Best (95%)', data: bestCase, borderColor: '#22c55e', backgroundColor: 'rgba(34,197,94,0.1)', fill: false, pointRadius: 0 },
                { label: 'Median (50%)', data: medianCase, borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.1)', fill: false, pointRadius: 0 },
                { label: 'Worst (5%)', data: worstCase, borderColor: '#ef4444', backgroundColor: 'rgba(239,68,68,0.1)', fill: false, pointRadius: 0 }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Advanced Portfolio (GBM + Dynamic Correlation Regimes)',
                    font: {
                        size: 14,
                        weight: 'bold'
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    callbacks: {
                        label: function (context) {
                            let label = context.dataset.label || '';
                            let val = context.parsed.y;
                            // Dynamic formatting: use Miliar for values >= 1 billion, Jt for millions
                            if (val >= 1000000000) {
                                return label + ': Rp ' + (val / 1000000000).toFixed(2) + ' Miliar';
                            } else if (val >= 1000000) {
                                return label + ': Rp ' + (val / 1000000).toFixed(2) + ' Jt';
                            } else {
                                return label + ': Rp ' + val.toFixed(0);
                            }
                        }
                    }
                }
            },
            scales: {
                y: {
                    ticks: {
                        callback: function (value) {
                            // Dynamic formatting for y-axis: use Miliar for values >= 1 billion
                            if (value >= 1000000000) {
                                return (value / 1000000000).toFixed(1) + ' Miliar';
                            } else {
                                return (value / 1000000).toFixed(0) + ' Jt';
                            }
                        }
                    }
                }
            }
        }
    });
}


function renderAdvancedSummary() {
    if (!advSimResults) return;
    const { successRate, yearsSafe, yearsToSimulate, age, annualWithdrawal, initial, var95Initial, var99Initial, simulations, inflation } = advSimResults;
    const summaryContainer = document.getElementById('adv-summary-container');

    const isSafe = yearsSafe >= yearsToSimulate;
    const projectedEndAge = age + yearsSafe;
    const fireNumber = annualWithdrawal * 25;

    // Calculate asset allocation percentages
    const wBtc = parseFloat(document.getElementById('adv-bitcoin').value) || 0;
    const wStock = parseFloat(document.getElementById('adv-stock').value) || 0;
    const wBond = parseFloat(document.getElementById('adv-obligation').value) || 0;
    const wGold = parseFloat(document.getElementById('adv-gold').value) || 0;

    let statusHtml = '';

    if (isSafe) {
        statusHtml = `
            <div class="result-status-card status-success">
                <span class="status-icon">🎉</span>
                <div class="status-title">Portfolio Aman! (GBM Validated)</div>
                <div class="status-desc">Dana portfolio diproyeksikan bertahan hingga tahun ke-<b>${yearsSafe >= yearsToSimulate ? yearsToSimulate + '+' : yearsSafe}</b></div>
                <div style="margin-top:0.5rem; font-size:0.9rem; font-weight:600; color:var(--success);">Success Rate: ${successRate.toFixed(1)}%</div>
            </div>

            <div class="total-fund-box">
                <div class="tf-label">Total Portfolio Value</div>
                <div class="tf-value">${formatCurrency(initial)}</div>
            </div>

            <div class="metrics-grid-4">
                <div class="metric-box-new blue">
                    <div class="mb-label">FIRE Number (25x)</div>
                    <div class="mb-value">${formatCurrency(fireNumber)}</div>
                </div>
                <div class="metric-box-new green">
                    <div class="mb-label">Penarikan 4%/Tahun</div>
                    <div class="mb-value">${formatCurrency(annualWithdrawal)}</div>
                </div>
                <div class="metric-box-new purple">
                    <div class="mb-label">Dana Bertahan</div>
                    <div class="mb-value">${yearsSafe >= yearsToSimulate ? yearsToSimulate + '+' : yearsSafe} tahun</div>
                </div>
                <div class="metric-box-new orange">
                    <div class="mb-label">Usia Saat Dana Habis</div>
                    <div class="mb-value">${projectedEndAge >= 100 ? '100+' : projectedEndAge} tahun</div>
                </div>
            </div>

            <div class="metrics-grid-2" style="margin-top: 1rem;">
                <div class="metric-box-new red">
                    <div class="mb-label">Value at Risk (95%)</div>
                    <div class="mb-value">${formatCurrency(var95Initial)}</div>
                    <div style="font-size:0.75rem; opacity:0.9; margin-top:0.3rem;">Worst case (5th percentile)</div>
                </div>
                <div class="metric-box-new orange">
                    <div class="mb-label">Value at Risk (99%)</div>
                    <div class="mb-value">${formatCurrency(var99Initial)}</div>
                    <div style="font-size:0.75rem; opacity:0.9; margin-top:0.3rem;">Most conservative (1st %ile)</div>
                </div>
            </div>

            <div class="assumptions-bar">
                Portfolio: <b>BTC ${wBtc}%</b>, <b>Stock ${wStock}%</b>, <b>Bond ${wBond}%</b>, <b>Gold ${wGold}%</b> | 
                Inflasi <b>${(inflation * 100).toFixed(1)}%</b>/thn
            </div>

            <div class="info-box var-explanation" style="margin-top: 1rem; padding: 1rem; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px;">
                <div style="font-weight:600; color:#1e40af; margin-bottom:0.5rem; font-size:0.95rem;">📊 Value at Risk (VaR) with GBM + Cholesky</div>
                <ul style="margin:0; padding-left:1.5rem; font-size:0.85rem; color:#1e3a8a; line-height:1.6;">
                    <li><b>Advanced Modeling</b>: Uses Geometric Brownian Motion with Cholesky Decomposition for correlated assets</li>
                    <li><b>95% VaR = ${formatCurrency(var95Initial)}</b>: From initial ${formatCurrency(initial)}, worst 5% of ${simulations.toLocaleString()} scenarios still maintain this value</li>
                    <li><b>99% VaR = ${formatCurrency(var99Initial)}</b>: Ultra-conservative downside - only 1% of scenarios worse than this</li>
                    <li><b>VaR & Portfolio Size</b>: VaR is directly proportional to initial portfolio. Double your portfolio to ${formatCurrency(initial * 2)}, and VaR approximately doubles</li>
                    <li><b>GBM Advantage</b>: Prevents negative prices, accounts for volatility drag, and models realistic asset correlations</li>
                    <li><b>Key Insight</b>: Higher initial portfolio = Higher absolute VaR (better downside protection in absolute terms)</li>
                </ul>
            </div>
        `;
    } else {
        statusHtml = `
            <div class="result-status-card status-danger">
                <span class="status-icon">⚠️</span>
                <div class="status-title">Portfolio KURANG (GBM Analysis)</div>
                <div class="status-desc">Dana habis pada tahun ke-<b>${yearsSafe}</b> (Usia ${projectedEndAge} tahun)</div>
                <div style="margin-top:0.5rem; font-size:0.9rem; font-weight:600; color:var(--danger);">Success Rate: ${successRate.toFixed(1)}%</div>
            </div>

            <div class="total-fund-box" style="background-color:#ef4444; box-shadow: 0 4px 6px -1px rgba(239, 68, 68, 0.3);">
                <div class="tf-label">Total Portfolio Value</div>
                <div class="tf-value">${formatCurrency(initial)}</div>
            </div>

            <div class="metrics-grid-4">
                <div class="metric-box-new blue">
                    <div class="mb-label">FIRE Number (25x)</div>
                    <div class="mb-value">${formatCurrency(fireNumber)}</div>
                </div>
                <div class="metric-box-new red">
                    <div class="mb-label">Penarikan 4%/Tahun</div>
                    <div class="mb-value">${formatCurrency(annualWithdrawal)}</div>
                </div>
                <div class="metric-box-new purple">
                    <div class="mb-label">Dana Bertahan</div>
                    <div class="mb-value">${yearsSafe} tahun</div>
                    <div style="font-size:0.75rem; opacity:0.9; margin-top:0.3rem;">Target: ${yearsToSimulate} tahun</div>
                </div>
                <div class="metric-box-new orange">
                    <div class="mb-label">Usia Saat Dana Habis</div>
                    <div class="mb-value">${projectedEndAge} tahun</div>
                </div>
            </div>

            <div class="metrics-grid-2" style="margin-top: 1rem;">
                <div class="metric-box-new red">
                    <div class="mb-label">Value at Risk (95%)</div>
                    <div class="mb-value">${formatCurrency(var95Initial)}</div>
                    <div style="font-size:0.75rem; opacity:0.9; margin-top:0.3rem;">Worst case (5th percentile)</div>
                </div>
                <div class="metric-box-new orange">
                    <div class="mb-label">Value at Risk (99%)</div>
                    <div class="mb-value">${formatCurrency(var99Initial)}</div>
                    <div style="font-size:0.75rem; opacity:0.9; margin-top:0.3rem;">Most conservative (1st %ile)</div>
                </div>
            </div>

            <div class="assumptions-bar">
                Portfolio: <b>BTC ${wBtc}%</b>, <b>Stock ${wStock}%</b>, <b>Bond ${wBond}%</b>, <b>Gold ${wGold}%</b> | 
                Inflasi <b>${(inflation * 100).toFixed(1)}%</b>/thn
            </div>

            <div class="info-box var-explanation" style="margin-top: 1rem; padding: 1rem; background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px;">
                <div style="font-weight:600; color:#991b1b; margin-bottom:0.5rem; font-size:0.95rem;">⚠️ VaR Analysis - Action Required</div>
                <ul style="margin:0; padding-left:1.5rem; font-size:0.85rem; color:#7f1d1d; line-height:1.6;">
                    <li><b>Current VaR</b>: 95% VaR = ${formatCurrency(var95Initial)}, 99% VaR = ${formatCurrency(var99Initial)}</li>
                    <li><b>Portfolio Gap</b>: Initial ${formatCurrency(initial)} vs FIRE Number ${formatCurrency(fireNumber)} - need ${formatCurrency(fireNumber - initial)} more</li>
                    <li><b>VaR Insight</b>: Low VaR indicates insufficient starting capital for sustainable withdrawals</li>
                    <li><b>Action Plan</b>: (1) Increase initial portfolio to ${formatCurrency(fireNumber)}, OR (2) Reduce annual withdrawal to ${formatCurrency(initial * 0.04)}, OR (3) Optimize allocation for lower volatility</li>
                    <li><b>GBM Reality Check</b>: Advanced modeling accounts for volatility drag and realistic correlations - results are more conservative but trustworthy</li>
                </ul>
            </div>
        `;
    }

    summaryContainer.innerHTML = statusHtml;
}


function renderAdvancedProjectionPanel(scenario) {
    if (!advSimResults) return;
    const { bestCase, medianCase, worstCase, yearsToSimulate, age, annualWithdrawal, inflation } = advSimResults;
    const selectedCase = scenario === 'best' ? bestCase : (scenario === 'worst' ? worstCase : medianCase);

    let projectionHtml = `
        <div class="projection-panel">
            <div class="proj-header-row">
                <div class="proj-title-area">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#10b981"><line x1="12" y1="20" x2="12" y2="10"></line><line x1="18" y1="20" x2="18" y2="4"></line><line x1="6" y1="20" x2="6" y2="16"></line></svg>
                    <span>5-Year Portfolio Projection (${scenario.charAt(0).toUpperCase() + scenario.slice(1)} Case)</span>
                </div>
            </div>
            
            <div id="adv-proj-tooltip" class="proj-floating-tooltip"></div>
    `;

    const get5YearNeed = (startYearIdx) => {
        let need = 0;
        let w = annualWithdrawal * Math.pow(1 + inflation, startYearIdx);
        for (let k = 0; k < 5; k++) {
            need += w;
            w *= (1 + inflation);
        }
        return need;
    };

    for (let i = 0; i < yearsToSimulate; i += 5) {
        if (i >= selectedCase.length) break;

        const currentBalance = selectedCase[i];
        const ageAtPoint = age + i;
        const fiveYearNeed = get5YearNeed(i);

        let pct = (currentBalance / fiveYearNeed) * 100;
        if (pct > 100) pct = 100;
        if (pct < 0) pct = 0;

        let barColor = '#10b981';
        if (currentBalance <= 0) {
            barColor = '#ef4444';
            pct = 0;
        } else if (pct < 10) {
            barColor = '#ef4444';
        } else if (currentBalance < fiveYearNeed) {
            barColor = '#f59e0b';
        }

        const balStr = formatCurrency(currentBalance);
        const needStr = formatCurrency(fiveYearNeed);
        const withdrawStr = formatCurrency(annualWithdrawal * Math.pow(1 + inflation, i));

        projectionHtml += `
            <div class="proj-row">
                <div class="proj-label">Age ${ageAtPoint}</div>
                <div class="proj-bar-container">
                    <div class="proj-bar" 
                         style="width: ${pct}%; background-color: ${barColor};"
                         onmousemove="showProjTooltip(event, '${ageAtPoint}', '${balStr}', '${withdrawStr}', '${needStr}')"
                         onmouseleave="hideProjTooltip()">
                    </div>
                </div>
                <div class="proj-value ${currentBalance <= 0 ? 'danger' : ''}">${balStr}</div>
            </div>
        `;

        if (currentBalance <= 0) break;
    }

    projectionHtml += `
            <div class="proj-legend">
                <div class="legend-item"><div class="legend-dot dot-green"></div> Safe (>5 yrs coverage)</div>
                <div class="legend-item"><div class="legend-dot dot-orange"></div> Risk (<5 yrs coverage)</div>
                <div class="legend-item"><div class="legend-dot dot-red"></div> Fund below 25% </div>
            </div>
        </div>
    `;

    document.getElementById('adv-projection-panel-container').innerHTML = projectionHtml;
}

function renderAdvancedDeviationTable(scenario) {
    if (!advSimResults) return;
    const { bestCase, medianCase, worstCase, yearsToSimulate, age, annualWithdrawal, inflation, simulations, inflationBest, inflationMedian, inflationWorst } = advSimResults;
    let selectedCase;
    if (scenario === 'best') selectedCase = bestCase;
    else if (scenario === 'worst') selectedCase = worstCase;
    else selectedCase = medianCase;

    // NEW: Select corresponding inflation trajectory
    let selectedInflation;
    if (scenario === 'best') selectedInflation = inflationBest;
    else if (scenario === 'worst') selectedInflation = inflationWorst;
    else selectedInflation = inflationMedian;

    const container = document.getElementById('adv-deviation-table-container');

    let deviationTableHtml = '';
    for (let y = 1; y <= yearsToSimulate; y++) {
        const idx = y;
        if (idx >= selectedCase.length) break;

        const fundBalance = selectedCase[idx];
        const prevBalance = selectedCase[idx - 1];
        const currentWithdrawalVal = annualWithdrawal * Math.pow(1 + inflation, y - 1);
        const netChange = fundBalance - prevBalance;
        // FIX: When fund is depleted (balance = 0), returns should be 0
        const portfolioReturn = fundBalance <= 0 ? 0 : (netChange + currentWithdrawalVal);
        const returnPct = (fundBalance <= 0 || prevBalance <= 0) ? 0 : (portfolioReturn / prevBalance) * 100;
        const yearsRemaining = fundBalance / currentWithdrawalVal;
        const currentAge = age + y;
        // NEW: Use actual simulated inflation rate for this year
        const yearInflationRate = selectedInflation[idx] * 100;

        let rowClass = '';
        if (fundBalance <= 0) {
            rowClass = 'deviation-row-danger';
        } else if (yearsRemaining < 5) {
            rowClass = 'deviation-row-warning';
        } else {
            rowClass = 'deviation-row-safe';
        }

        deviationTableHtml += `
            <tr class="${rowClass}">
            <td>${y}</td>
            <td>${currentAge}</td>
            <td>${formatCurrency(fundBalance)}</td>
            <td>${formatCurrency(currentWithdrawalVal)}</td>
            <td style="text-align: center;">${yearInflationRate.toFixed(2)}%</td>
            <td style="color: ${portfolioReturn >= 0 ? 'var(--success)' : 'var(--danger)'}">${formatCurrency(portfolioReturn)}</td>
            <td style="color: ${returnPct >= 0 ? 'var(--success)' : 'var(--danger)'}; font-weight: 600;">${returnPct.toFixed(2)}%</td>
            <td style="color: ${netChange >= 0 ? 'var(--success)' : 'var(--danger)'}">${formatCurrency(netChange)}</td>
            <td>${fundBalance > 0 ? yearsRemaining.toFixed(1) : '0.0'}</td>
        </tr>
        `;

        if (fundBalance <= 0) break;
    }

    const deviationTableFullHtml = `
        <div class="deviation-table-container">
            <div class="deviation-header">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#3b82f6"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line><line x1="15" y1="3" x2="15" y2="21"></line><line x1="3" y1="9" x2="21" y2="9"></line><line x1="3" y1="15" x2="21" y2="15"></line></svg>
                Rincian Tahun-per-Tahun Portfolio (${scenario.charAt(0).toUpperCase() + scenario.slice(1)} Case)
            </div>
            <div class="deviation-table-wrapper">
                <table class="deviation-table">
                    <thead>
                        <tr>
                            <th>Tahun</th>
                            <th>Usia</th>
                            <th>Saldo Portfolio</th>
                            <th>Penarikan Tahunan</th>
                            <th>Inflasi Tahunan (%)</th>
                            <th>Return (Rp)</th>
                            <th>Return (%)</th>
                            <th>Perubahan Bersih</th>
                            <th>Tahun Tersisa</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${deviationTableHtml}
                    </tbody>
                </table>
            </div>
            <div class="deviation-note">
                <strong>Catatan:</strong> 
                <ul>
                    <li>"Saldo Portfolio" menggunakan <b>Geometric Brownian Motion (GBM)</b> dari ${simulations} simulasi</li>
                    <li>"Penarikan Tahunan" disesuaikan dengan inflasi ${(inflation * 100).toFixed(1)}% per tahun</li>
                    <li>"Inflasi Tahunan (%)" adalah tingkat inflasi ekspektasi yang digunakan dalam simulasi</li>
                    <li>"Return (Rp)" adalah hasil investasi sebelum penarikan (gross return dengan GBM)</li>
                    <li>"Return (%)" adalah persentase return terhadap saldo tahun sebelumnya</li>
                    <li>"Perubahan Bersih" = (Return Portfolio) - (Penarikan Tahunan)</li>
                    <li>"Tahun Tersisa" = Saldo ÷ Penarikan Tahunan (estimasi sederhana)</li>
                </ul>
            </div>
        </div>
    `;

    container.innerHTML = deviationTableFullHtml;
}

function renderAdvancedAnalysis(scenario) {
    if (!advSimResults) return;
    const { successRate, yearsSafe, yearsToSimulate, initial, expRet, var95Initial, var99Initial, simulations, annualWithdrawal } = advSimResults;
    const container = document.getElementById('adv-analysis-container');

    const isSafe = yearsSafe >= yearsToSimulate;
    const fireNumber = annualWithdrawal * 25;

    let html = `
        <div class="analysis-container">
            <div class="analysis-section-title">Analysis & Recommendations (Advanced)</div>
    `;

    if (isSafe) {
        html += `
            <div class="status-alert-box alert-success">
                <div class="alert-title">✅ Portfolio Optimal (GBM Validated)</div>
                 <ul class="alert-list">
                    <li>Advanced simulation confirms positive outlook.</li>
                    <li>Median Expected Return: ~${expRet.toFixed(1)}%</li>
                    <li>Success Rate: ${successRate.toFixed(1)}%</li>
                </ul>
            </div>

            <div class="info-box var-explanation" style="margin-top: 1rem; padding: 1rem; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px;">
                <div style="font-weight:600; color:#1e40af; margin-bottom:0.5rem; font-size:0.95rem;">📊 Value at Risk (VaR) with GBM + Cholesky</div>
                <ul style="margin:0; padding-left:1.5rem; font-size:0.85rem; color:#1e3a8a; line-height:1.6;">
                    <li><b>Advanced Modeling</b>: Uses Geometric Brownian Motion with Cholesky Decomposition for correlated assets</li>
                    <li><b>95% VaR = ${formatCurrency(var95Initial)}</b>: From initial ${formatCurrency(initial)}, worst 5% of ${simulations.toLocaleString()} scenarios still maintain this value</li>
                    <li><b>99% VaR = ${formatCurrency(var99Initial)}</b>: Ultra-conservative downside - only 1% of scenarios worse than this</li>
                    <li><b>VaR & Portfolio Size</b>: VaR is directly proportional to initial portfolio. Double your portfolio to ${formatCurrency(initial * 2)}, and VaR approximately doubles</li>
                    <li><b>GBM Advantage</b>: Prevents negative prices, accounts for volatility drag, and models realistic asset correlations</li>
                    <li><b>Key Insight</b>: Higher initial portfolio = Higher absolute VaR (better downside protection in absolute terms)</li>
                </ul>
            </div>
        `;
    } else {
        html += `
            <div class="status-alert-box alert-danger">
                <div class="alert-title">⚠️ Risk Detected</div>
                 <ul class="alert-list">
                    <li>Funds depleted at year ${yearsSafe} (Target: ${yearsToSimulate}).</li>
                    <li>Diversification helps, but withdrawal rate may be too high.</li>
                    <li>Consider reducing withdrawal or increasing bond allocation.</li>
                </ul>
            </div>

            <div class="info-box var-explanation" style="margin-top: 1rem; padding: 1rem; background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px;">
                <div style="font-weight:600; color:#991b1b; margin-bottom:0.5rem; font-size:0.95rem;">⚠️ VaR Analysis - Action Required</div>
                <ul style="margin:0; padding-left:1.5rem; font-size:0.85rem; color:#7f1d1d; line-height:1.6;">
                    <li><b>Current VaR</b>: 95% VaR = ${formatCurrency(var95Initial)}, 99% VaR = ${formatCurrency(var99Initial)}</li>
                    <li><b>Portfolio Gap</b>: Initial ${formatCurrency(initial)} vs FIRE Number ${formatCurrency(fireNumber)} - need ${formatCurrency(fireNumber - initial)} more</li>
                    <li><b>VaR Insight</b>: Low VaR indicates insufficient starting capital for sustainable withdrawals</li>
                    <li><b>Action Plan</b>: (1) Increase initial portfolio to ${formatCurrency(fireNumber)}, OR (2) Reduce annual withdrawal to ${formatCurrency(initial * 0.04)}, OR (3) Optimize allocation for lower volatility</li>
                    <li><b>GBM Reality Check</b>: Advanced modeling accounts for volatility drag and realistic correlations - results are more conservative but trustworthy</li>
                </ul>
            </div>
        `;
    }
    html += `</div>`;
    container.innerHTML = html;
}

function toggleAdvancedScenario(scenario) {
    if (!advSimResults) return;
    currentAdvScenario = scenario;

    // Update buttons
    document.querySelectorAll('#adv-scenario-toggle .scenario-toggle-btn').forEach(btn => {
        btn.classList.remove('active');
        btn.setAttribute('aria-pressed', 'false');
    });
    const activeBtn = document.querySelector(`#adv-scenario-toggle .scenario-toggle-btn.${scenario}`);
    if (activeBtn) {
        activeBtn.classList.add('active');
        activeBtn.setAttribute('aria-pressed', 'true');
    }

    renderAdvancedProjectionPanel(scenario);
    renderAdvancedDeviationTable(scenario);
    renderAdvancedAnalysis(scenario);
}

/**
 * Render Path-Wise Chart for Advanced Portfolio
 * Shows complete trajectories for best, median, and worst final outcomes
 */
function renderAdvancedChartPathWise() {
    if (!advSimResults || !advSimResults.pathWise) return;

    const { age, yearsToSimulate, pathWise } = advSimResults;

    // Create labels for x-axis
    const labels = [];
    for (let i = 0; i <= yearsToSimulate; i++) {
        labels.push(`Age ${age + i}`);
    }

    const ctxPathWise = document.getElementById('adv-sim-chart-pathwise').getContext('2d');
    if (advancedChartPathWiseInstance) advancedChartPathWiseInstance.destroy();

    const datasetsPathWise = [
        {
            label: 'Best Path (95th %ile final)',
            data: pathWise.bestPath,
            borderColor: '#22c55e',
            backgroundColor: 'rgba(34,197,94,0.1)',
            fill: false,
            pointRadius: 0,
            borderWidth: 2
        },
        {
            label: 'Median Path (50th %ile final)',
            data: pathWise.medianPath,
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59,130,246,0.1)',
            fill: false,
            pointRadius: 0,
            borderWidth: 2
        },
        {
            label: 'Worst Path (5th %ile final)',
            data: pathWise.worstPath,
            borderColor: '#ef4444',
            backgroundColor: 'rgba(239,68,68,0.1)',
            fill: false,
            pointRadius: 0,
            borderWidth: 2
        }
    ];

    advancedChartPathWiseInstance = new Chart(ctxPathWise, {
        type: 'line',
        data: {
            labels: labels,
            datasets: datasetsPathWise
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Advanced Portfolio Balance (Complete Trajectories)',
                    font: { size: 14, weight: 'bold' }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    callbacks: {
                        label: function (context) {
                            let label = context.dataset.label || '';
                            let val = context.parsed.y;
                            if (val >= 1000000000) {
                                return label + ': Rp ' + (val / 1000000000).toFixed(2) + ' Miliar';
                            } else if (val >= 1000000) {
                                return label + ': Rp ' + (val / 1000000).toFixed(2) + ' Jt';
                            } else {
                                return label + ': Rp ' + val.toFixed(0);
                            }
                        }
                    }
                }
            },
            scales: {
                y: {
                    ticks: {
                        callback: function (value) {
                            if (value >= 1000000000) {
                                return (value / 1000000000).toFixed(1) + ' Miliar';
                            } else {
                                return (value / 1000000).toFixed(0) + ' Jt';
                            }
                        }
                    }
                }
            }
        }
    });
}

/**
 * Toggle Advanced Scenario for Path-Wise Model
 * @param {string} scenario - 'best', 'median', or 'worst'
 */
function toggleAdvancedScenarioPathWise(scenario) {
    if (!advSimResults || !advSimResults.pathWise) return;
    currentAdvPathWiseScenario = scenario;

    // Update button states
    document.querySelectorAll('#adv-scenario-toggle-pathwise .scenario-toggle-btn').forEach(btn => {
        btn.classList.remove('active');
        btn.setAttribute('aria-pressed', 'false');
    });
    const activeBtn = document.querySelector(`#adv-scenario-toggle-pathwise .scenario-toggle-btn.${scenario}`);
    if (activeBtn) {
        activeBtn.classList.add('active');
        activeBtn.setAttribute('aria-pressed', 'true');
    }

    // Render projection and deviation with Path-Wise data
    renderAdvancedProjectionPanelPathWise(scenario);
    renderAdvancedDeviationTablePathWise(scenario);
}

/**
 * Render Projection Panel using Path-Wise Data for Advanced Portfolio
 * @param {string} scenario - 'best', 'median', or 'worst'
 */
function renderAdvancedProjectionPanelPathWise(scenario) {
    if (!advSimResults || !advSimResults.pathWise) return;

    const { age, yearsToSimulate, annualWithdrawal, pathWise } = advSimResults;

    // Select the appropriate trajectory
    const balances = scenario === 'best' ? pathWise.bestPath :
        scenario === 'worst' ? pathWise.worstPath :
            pathWise.medianPath;

    const inflations = scenario === 'best' ? pathWise.inflationBest :
        scenario === 'worst' ? pathWise.inflationWorst :
            pathWise.inflationMedian;

    let projectionHtml = `
        <div class="projection-panel">
            <div class="proj-header-row">
                <div class="proj-title-area">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#10b981"><line x1="12" y1="20" x2="12" y2="10"></line><line x1="18" y1="20" x2="18" y2="4"></line><line x1="6" y1="20" x2="6" y2="16"></line></svg>
                    <span>5-Year Projection (🎯 Path-Wise: ${scenario.charAt(0).toUpperCase() + scenario.slice(1)} Path)</span>
                </div>
            </div>
            
            <div id="adv-proj-tooltip" class="proj-floating-tooltip"></div>
    `;

    const get5YearNeed = (startYearIdx) => {
        let need = 0;
        let w = annualWithdrawal;
        for (let k = 0; k < startYearIdx; k++) {
            w *= (1 + (inflations[k] || inflations[0]));
        }
        for (let k = 0; k < 5; k++) {
            need += w;
            w *= (1 + (inflations[startYearIdx + k] || inflations[inflations.length - 1]));
        }
        return need;
    };

    for (let i = 0; i < yearsToSimulate; i += 5) {
        if (i >= balances.length) break;

        const currentBalance = balances[i];
        const ageAtPoint = age + i;
        const fiveYearNeed = get5YearNeed(i);

        let pct = (currentBalance / fiveYearNeed) * 100;
        if (pct > 100) pct = 100;
        if (pct < 0) pct = 0;

        let barColor = '#10b981';
        if (currentBalance <= 0) {
            barColor = '#ef4444';
            pct = 0;
        } else if (pct < 10) {
            barColor = '#ef4444';
        } else if (currentBalance < fiveYearNeed) {
            barColor = '#f59e0b';
        }

        const balStr = formatCurrency(currentBalance);
        const needStr = formatCurrency(fiveYearNeed);
        const withdrawStr = formatCurrency(annualWithdrawal * Math.pow(1 + (inflations[i] || inflations[0]), i));

        projectionHtml += `
            <div class="proj-row">
                <div class="proj-label">Age ${ageAtPoint}</div>
                <div class="proj-bar-container">
                    <div class="proj-bar" 
                         style="width: ${pct}%; background-color: ${barColor};"
                         onmousemove="showAdvTooltip(event, '${ageAtPoint}', '${balStr}', '${withdrawStr}', '${needStr}')"
                         onmouseleave="hideAdvTooltip()">
                    </div>
                </div>
                <div class="proj-value ${currentBalance <= 0 ? 'danger' : ''}">${balStr}</div>
            </div>
        `;

        if (currentBalance <= 0) break;
    }

    projectionHtml += `
            <div class="proj-legend">
                <div class="legend-item"><div class="legend-dot dot-green"></div> Safe (>5 yrs coverage)</div>
                <div class="legend-item"><div class="legend-dot dot-orange"></div> Risk (<5 yrs coverage)</div>
                <div class="legend-item"><div class="legend-dot dot-red"></div> Critical or Depleted</div>
            </div>
        </div>
    `;

    document.getElementById('adv-projection-panel-container').innerHTML = projectionHtml;
}

/**
 * Render Deviation Table using Path-Wise Data for Advanced Portfolio
 * @param {string} scenario - 'best', 'median', or 'worst'
 */
function renderAdvancedDeviationTablePathWise(scenario) {
    if (!advSimResults || !advSimResults.pathWise) return;

    const { age, yearsToSimulate, annualWithdrawal, pathWise, simulations, inflation } = advSimResults;

    // Select the appropriate trajectory
    const balances = scenario === 'best' ? pathWise.bestPath :
        scenario === 'worst' ? pathWise.worstPath :
            pathWise.medianPath;

    const inflations = scenario === 'best' ? pathWise.inflationBest :
        scenario === 'worst' ? pathWise.inflationWorst :
            pathWise.inflationMedian;

    const scenarioLabel = scenario === 'best' ? 'Best Path' :
        scenario === 'worst' ? 'Worst Path' : 'Median Path';

    // Build table rows
    let deviationTableHtml = '';
    const totalYears = Math.min(yearsToSimulate, balances.length - 1);
    let cumWithdrawal = annualWithdrawal;

    for (let y = 0; y <= totalYears; y++) {
        const currentBalance = balances[y];
        const usia = age + y;
        const yearInflation = inflations[y] || inflation;

        let withdrawal = 0;
        let returnRp = 0;
        let returnPct = 0;
        let netChange = 0;
        let previousBalance = y > 0 ? balances[y - 1] : currentBalance;

        if (y > 0) {
            withdrawal = cumWithdrawal;
            returnRp = currentBalance - previousBalance + withdrawal;
            returnPct = previousBalance > 0 ? (returnRp / previousBalance) * 100 : 0;
            netChange = currentBalance - previousBalance;
            cumWithdrawal *= (1 + yearInflation);
        }

        let yearsRemaining = 0;
        for (let future = y; future <= totalYears; future++) {
            if (balances[future] > 0) yearsRemaining = future - y;
            else break;
        }

        // Use correct CSS class names matching Cross-Sectional version
        let rowClass = '';
        if (currentBalance <= 0) {
            rowClass = 'deviation-row-danger';
        } else if (currentBalance < cumWithdrawal * 5) {
            rowClass = 'deviation-row-warning';
        } else {
            rowClass = 'deviation-row-safe';
        }

        deviationTableHtml += `
            <tr class="${rowClass}">
                <td>${y}</td>
                <td>${usia}</td>
                <td>${formatCurrency(currentBalance)}</td>
                <td>${y === 0 ? '-' : formatCurrency(withdrawal)}</td>
                <td style="text-align: center;">${(yearInflation * 100).toFixed(2)}%</td>
                <td style="color: ${returnRp >= 0 ? 'var(--success)' : 'var(--danger)'}">${y === 0 ? '-' : formatCurrency(returnRp)}</td>
                <td style="color: ${returnPct >= 0 ? 'var(--success)' : 'var(--danger)'}; font-weight: 600;">${y === 0 ? '-' : returnPct.toFixed(2) + '%'}</td>
                <td style="color: ${netChange >= 0 ? 'var(--success)' : 'var(--danger)'}">${y === 0 ? '-' : formatCurrency(netChange)}</td>
                <td>${currentBalance > 0 ? yearsRemaining.toFixed(1) : '0.0'}</td>
            </tr>
        `;

        if (currentBalance <= 0) break;
    }

    // Use proper container structure matching Cross-Sectional version
    const deviationTableFullHtml = `
        <div class="deviation-table-container">
            <div class="deviation-header">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#3b82f6"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line><line x1="15" y1="3" x2="15" y2="21"></line><line x1="3" y1="9" x2="21" y2="9"></line><line x1="3" y1="15" x2="21" y2="15"></line></svg>
                Rincian Tahun-per-Tahun Portfolio (Path-Wise: ${scenarioLabel})
            </div>
            <div class="deviation-table-wrapper">
                <table class="deviation-table">
                    <thead>
                        <tr>
                            <th>Tahun</th>
                            <th>Usia</th>
                            <th>Saldo Portfolio</th>
                            <th>Penarikan Tahunan</th>
                            <th>Inflasi Tahunan (%)</th>
                            <th>Return (Rp)</th>
                            <th>Return (%)</th>
                            <th>Perubahan Bersih</th>
                            <th>Tahun Tersisa</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${deviationTableHtml}
                    </tbody>
                </table>
            </div>
            <div class="deviation-note">
                <strong>Catatan:</strong> 
                <ul>
                    <li>"Saldo Portfolio" menggunakan <b>Geometric Brownian Motion (GBM)</b> dari ${simulations} simulasi (Path-Wise: ${scenarioLabel})</li>
                    <li>"Penarikan Tahunan" disesuaikan dengan inflasi simulasi spesifik untuk path ini</li>
                    <li>"Inflasi Tahunan (%)" adalah tingkat inflasi aktual dari trajectory yang dipilih</li>
                    <li>"Return (Rp)" adalah hasil investasi sebelum penarikan (gross return dengan GBM)</li>
                    <li>"Return (%)" adalah persentase return terhadap saldo tahun sebelumnya</li>
                    <li>"Perubahan Bersih" adalah perubahan saldo setelah return dan penarikan</li>
                    <li>"Tahun Tersisa" adalah estimasi berapa lama dana masih dapat memenuhi penarikan</li>
                </ul>
            </div>
        </div>
    `;

    document.getElementById('adv-deviation-table-container').innerHTML = deviationTableFullHtml;
}



// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    setupCurrencyInputs();
    renderCAGRTable();
    renderAdvancedCAGRTable(); // Initialize Advanced Portfolio CAGR table
    renderCorrelationMatrixTable(); // Initialize Matrix
});
