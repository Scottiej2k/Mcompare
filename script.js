// Dual Mortgage Calculator JavaScript

class DualMortgageCalculator {
    constructor() {
        // Scenario A defaults (already formatted in HTML)
        this.scenarioA = {
            mortgageAmount: 2000000,
            downPayment: 1000000,
            loanTerm: 30,
            interestRate: 6,
            hoaFees: 2000
        };

        // Scenario B defaults (already formatted in HTML)
        this.scenarioB = {
            mortgageAmount: 2000000,
            downPayment: 1000000,
            loanTerm: 30,
            interestRate: 6,
            hoaFees: 2000
        };

        this.init();
    }

    init() {
        this.bindEvents();
        this.calculateBoth(); // Calculate with default values
        this.formatTimeouts = {}; // Initialize formatting timeout storage
        this.updateTimeouts = {}; // Initialize calculation timeout storage
    }

    bindEvents() {
        // Scenario A events
        const scenarioAInputs = ['mortgage-amount-a', 'down-payment-a', 'loan-term-a', 'interest-rate-a', 'hoa-fees-a'];
        scenarioAInputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            input.addEventListener('input', (e) => this.handleInputChange(e, 'a'));
            input.addEventListener('change', () => this.calculateBoth());
        });

        document.getElementById('calculate-btn-a').addEventListener('click', () => this.calculateBoth());

        // Scenario B events
        const scenarioBInputs = ['mortgage-amount-b', 'down-payment-b', 'loan-term-b', 'interest-rate-b', 'hoa-fees-b'];
        scenarioBInputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            input.addEventListener('input', (e) => this.handleInputChange(e, 'b'));
            input.addEventListener('change', () => this.calculateBoth());
        });

        document.getElementById('calculate-btn-b').addEventListener('click', () => this.calculateBoth());
    }

    // Simplified input handler that works like the test version
    handleInputChange(event, scenario) {
        const input = event.target;
        const inputId = input.id;
        const rawValue = input.value;

        // Handle formatting for monetary fields
        const monetaryFields = ['mortgage-amount', 'down-payment', 'hoa-fees'];
        const isMonetaryField = monetaryFields.some(field => input.id.includes(field));

        if (isMonetaryField) {
            const formattedValue = this.formatInput(inputId, rawValue);

            if (formattedValue !== rawValue) {
                input.value = formattedValue;
            }
        }

        // Update scenario values for calculations (immediate, not debounced)
        this.updateScenarioValues(scenario);
    }

    // Simplified formatting logic that works
    formatInput(inputId, value) {
        // Don't format if field is blank or has only zeros
        if (value === '' || value === '0' || value === '00' || value === '000') {
            return value;
        }

        // Strip any user-entered commas
        const digitsOnly = value.replace(/,/g, '');

        // Only format if we have 4+ digits
        if (digitsOnly.length >= 4) {
            return this.formatNumberWithCommas(digitsOnly);
        }

        return value;
    }

    // Format number with appropriate comma placement
    formatNumberWithCommas(value) {
        // Handle decimal numbers (for potential future use)
        const hasDecimal = value.includes('.');
        let integerPart, decimalPart = '';

        if (hasDecimal) {
            [integerPart, decimalPart] = value.split('.');
        } else {
            integerPart = value;
        }

        // Add commas to integer part
        const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

        // Return formatted number
        return hasDecimal ? `${formattedInteger}.${decimalPart}` : formattedInteger;
    }

    // Update scenario values for calculations
    updateScenarioValues(scenario) {
        if (scenario === 'a') {
            this.scenarioA.mortgageAmount = this.parseNumber(document.getElementById('mortgage-amount-a').value) || 0;
            this.scenarioA.downPayment = this.parseNumber(document.getElementById('down-payment-a').value) || 0;
            this.scenarioA.loanTerm = parseInt(document.getElementById('loan-term-a').value) || 0;
            this.scenarioA.interestRate = this.parseNumber(document.getElementById('interest-rate-a').value) || 0;
            this.scenarioA.hoaFees = this.parseNumber(document.getElementById('hoa-fees-a').value) || 0;
        } else {
            this.scenarioB.mortgageAmount = this.parseNumber(document.getElementById('mortgage-amount-b').value) || 0;
            this.scenarioB.downPayment = this.parseNumber(document.getElementById('down-payment-b').value) || 0;
            this.scenarioB.loanTerm = parseInt(document.getElementById('loan-term-b').value) || 0;
            this.scenarioB.interestRate = this.parseNumber(document.getElementById('interest-rate-b').value) || 0;
            this.scenarioB.hoaFees = this.parseNumber(document.getElementById('hoa-fees-b').value) || 0;
        }
    }

    // Helper method to parse numbers with comma support
    parseNumber(value) {
        if (typeof value !== 'string') return parseFloat(value) || 0;

        // Remove commas and parse as float
        const cleanedValue = value.replace(/,/g, '');
        return parseFloat(cleanedValue) || 0;
    }

    // Format input value with commas
    formatInputValue(input) {
        const rawValue = input.value.replace(/,/g, '');
        const numValue = parseFloat(rawValue);

        if (isNaN(numValue) || rawValue === '') {
            input.value = rawValue;
            return;
        }

        // Format with commas for better readability
        input.value = new Intl.NumberFormat('en-US').format(numValue);
    }

    calculateBoth() {
        this.updateScenarioValues('a');
        this.updateScenarioValues('b');

        const resultsA = this.calculateScenario(this.scenarioA);
        const resultsB = this.calculateScenario(this.scenarioB);

        this.updateResults('a', resultsA);
        this.updateResults('b', resultsB);
        this.updateComparison(resultsA, resultsB);
    }

    calculateScenario(scenario) {
        // Calculate loan principal (mortgage amount - down payment)
        const loanPrincipal = scenario.mortgageAmount - scenario.downPayment;

        // Calculate monthly mortgage payment
        const monthlyRate = scenario.interestRate / 100 / 12;
        const numberOfPayments = scenario.loanTerm * 12;

        let monthlyPrincipalInterest = 0;
        if (monthlyRate > 0) {
            monthlyPrincipalInterest = loanPrincipal * (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) /
                                     (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
        } else {
            // If interest rate is 0, payment is just principal divided by number of payments
            monthlyPrincipalInterest = loanPrincipal / numberOfPayments;
        }

        // Calculate total payments
        const totalPrincipalInterest = monthlyPrincipalInterest * numberOfPayments;
        const totalInterest = totalPrincipalInterest - loanPrincipal;
        const totalHOA = scenario.hoaFees * numberOfPayments;
        const totalCost = totalPrincipalInterest + totalHOA;

        return {
            loanPrincipal,
            monthlyPrincipalInterest,
            totalInterest,
            totalHOA,
            totalCost,
            monthlyTotal: monthlyPrincipalInterest + scenario.hoaFees
        };
    }

    updateResults(scenario, results) {
        const formatCurrency = (amount) => {
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }).format(amount);
        };

        // Update monthly payment section
        document.getElementById(`principal-interest-${scenario}`).textContent = formatCurrency(results.monthlyPrincipalInterest);
        document.getElementById(`hoa-display-${scenario}`).textContent = formatCurrency(this[`scenario${scenario.toUpperCase()}`].hoaFees);
        document.getElementById(`total-payment-${scenario}`).textContent = formatCurrency(results.monthlyTotal);

        // Update lifetime cost breakdown
        document.getElementById(`loan-principal-${scenario}`).textContent = formatCurrency(results.loanPrincipal);
        document.getElementById(`total-interest-${scenario}`).textContent = formatCurrency(results.totalInterest);
        document.getElementById(`total-hoa-${scenario}`).textContent = formatCurrency(results.totalHOA);
        document.getElementById(`total-cost-${scenario}`).textContent = formatCurrency(results.totalCost);
    }

    updateComparison(resultsA, resultsB) {
        const formatCurrency = (amount) => {
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }).format(amount);
        };

        // Calculate differences
        const monthlyDiff = resultsB.monthlyTotal - resultsA.monthlyTotal;
        const interestDiff = resultsB.totalInterest - resultsA.totalInterest;
        const totalCostDiff = resultsB.totalCost - resultsA.totalCost;

        // Calculate percentages
        const monthlyPercent = resultsA.monthlyTotal !== 0 ? (monthlyDiff / resultsA.monthlyTotal) * 100 : 0;
        const interestPercent = resultsA.totalInterest !== 0 ? (interestDiff / resultsA.totalInterest) * 100 : 0;
        const totalCostPercent = resultsA.totalCost !== 0 ? (totalCostDiff / resultsA.totalCost) * 100 : 0;

        // Update comparison display
        this.updateComparisonItem('monthly', monthlyDiff, monthlyPercent);
        this.updateComparisonItem('interest', interestDiff, interestPercent);
        this.updateComparisonItem('total-cost', totalCostDiff, totalCostPercent);

        // Update summary
        this.updateSummary(resultsA, resultsB, totalCostDiff);
    }

    updateComparisonItem(type, diff, percent) {
        const valueEl = document.getElementById(`${type}-diff`);
        const percentEl = document.getElementById(`${type}-diff-percent`);
        const itemEl = valueEl.closest('.comparison-item');

        const formatCurrency = (amount) => {
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }).format(Math.abs(amount));
        };

        // Update values
        valueEl.textContent = diff >= 0 ? `+${formatCurrency(diff)}` : `-${formatCurrency(diff)}`;
        percentEl.textContent = `${diff >= 0 ? '+' : '-'}${Math.abs(percent).toFixed(1)}%`;

        // Update colors
        if (diff < 0) {
            valueEl.classList.add('positive');
            valueEl.classList.remove('negative');
            percentEl.classList.add('positive');
            percentEl.classList.remove('negative');
            itemEl.classList.add('positive-bg');
            itemEl.classList.remove('negative-bg');
        } else {
            valueEl.classList.add('negative');
            valueEl.classList.remove('positive');
            percentEl.classList.add('negative');
            percentEl.classList.remove('positive');
            itemEl.classList.add('negative-bg');
            itemEl.classList.remove('positive-bg');
        }
    }

    updateSummary(resultsA, resultsB, totalCostDiff) {
        const summaryValueEl = document.getElementById('summary-value');
        const summaryLabelEl = document.getElementById('summary-label');
        const summaryBoxEl = document.getElementById('summary-box');

        const formatCurrency = (amount) => {
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }).format(Math.abs(amount));
        };

        if (totalCostDiff <= 0) {
            // Scenario A is cheaper
            summaryLabelEl.textContent = 'Scenario A saves:';
            summaryValueEl.textContent = formatCurrency(Math.abs(totalCostDiff));
            summaryBoxEl.classList.add('positive-bg');
            summaryBoxEl.classList.remove('negative-bg');
        } else {
            // Scenario B is cheaper
            summaryLabelEl.textContent = 'Scenario B saves:';
            summaryValueEl.textContent = formatCurrency(totalCostDiff);
            summaryBoxEl.classList.add('negative-bg');
            summaryBoxEl.classList.remove('positive-bg');
        }
    }
}

// Initialize the calculator when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new DualMortgageCalculator();
});

// Add input validation and user feedback
document.addEventListener('DOMContentLoaded', () => {
    const inputs = document.querySelectorAll('input[type="number"]');

    inputs.forEach(input => {
        input.addEventListener('invalid', (e) => {
            e.preventDefault();
            input.classList.add('error');
        });

        input.addEventListener('input', () => {
            input.classList.remove('error');
        });
    });
});
