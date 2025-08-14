//////////////////////////////////////////// HOME PAGE START ///////////////////////////////////////////////////

///////////////////////// HELPER FUNCTIONS /////////////////////////

// Parse a Rand string into a number
function parseRandValue(randString) {
    if (!randString) return 0;
    return parseFloat(randString.replace(/[^0-9.]/g, '')) || 0;
}

// Format a number as Rands
function formatAsRands(number) {
    return 'R' + number.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// Modified attachCurrencyHandlers function - only applies to currency fields
function attachCurrencyHandlers(inputs, onChange) {
    inputs.forEach((input, index) => {
        // Skip if the input has 'data-text-input' attribute
        if (input.hasAttribute('data-text-input')) {
            return;
        }

        input.addEventListener('input', e => {
            let value = e.target.value.replace(/[^0-9.]/g, '');
            e.target.value = value;
            onChange();
        });

        input.addEventListener('blur', e => {
            let number = parseRandValue(e.target.value);
            e.target.value = formatAsRands(number);
            onChange();
        });

        input.addEventListener('keydown', e => {
            if (e.key === 'Enter') {
                e.preventDefault();
                let number = parseRandValue(e.target.value);
                e.target.value = formatAsRands(number);
                onChange();
                
                const nextIndex = index + 1;
                if (nextIndex < inputs.length) {
                    inputs[nextIndex].focus();
                    inputs[nextIndex].select();
                } else {
                    e.target.blur();
                }
            }
            
            if (!/[0-9.]/.test(e.key) && 
                !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.key)) {
                e.preventDefault();
            }
        });
    });
}

// For text inputs, add simple navigation without currency formatting
function attachTextInputHandlers(inputs) {
    inputs.forEach((input, index) => {
        input.addEventListener('keydown', e => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const nextIndex = index + 1;
                if (nextIndex < inputs.length) {
                    inputs[nextIndex].focus();
                } else {
                    e.target.blur();
                }
            }
        });
    });
}

// Find all text inputs and attach handlers
const textInputs = document.querySelectorAll('[data-text-input]');
attachTextInputHandlers(textInputs);

// Initialize all keyboard functionality
function initializeKeyboardNavigation() {
    // This is now handled within attachCurrencyHandlers
}

///////////////////////////////////////////// INCOME /////////////////////////////////////////////////

const incomeInputs = document.querySelectorAll('.income-input');
const nettIncomeInput = document.getElementById('nettIncome');

function calculateNettIncome() {
    let total = 0;
    incomeInputs.forEach(input => total += parseRandValue(input.value));
    nettIncomeInput.value = formatAsRands(total);
    calculateSurplusShortfall();
}

attachCurrencyHandlers(incomeInputs, calculateNettIncome);

///////////////////////////////////////////// SAVINGS ////////////////////////////////////////////////

const savingsInputs = document.querySelectorAll('.savings-input');
const savingsTotal = document.getElementById('savings');

function calculateSavings() {
    let total = 0;
    savingsInputs.forEach(input => total += parseRandValue(input.value));
    savingsTotal.value = formatAsRands(total);
    calculateFixedExpenses();
}

attachCurrencyHandlers(savingsInputs, calculateSavings);

///////////////////////////////////////////// NORMAL EXPENSES ///////////////////////////////////////

const normalExpensesInputs = document.querySelectorAll('.normal-expenses-input');
const normalExpensesTotal = document.getElementById('normalExpenses');

function calculateNormalExpenses() {
    let total = 0;
    normalExpensesInputs.forEach(input => total += parseRandValue(input.value));
    normalExpensesTotal.value = formatAsRands(total);
    calculateFixedExpenses();
}

attachCurrencyHandlers(normalExpensesInputs, calculateNormalExpenses);

///////////////////////////////////////////// FIXED EXPENSES /////////////////////////////////////////

const fixedExpensesTotal = document.getElementById('fixedExpenses');

function calculateFixedExpenses() {
    const savingsValue = parseRandValue(savingsTotal.value);
    const normalExpensesValue = parseRandValue(normalExpensesTotal.value);
    fixedExpensesTotal.value = formatAsRands(savingsValue + normalExpensesValue);
    calculateTotalExpenses();
}

///////////////////////////////////////////// VARIABLE EXPENSES //////////////////////////////////////

const variableExpensesInputs = document.querySelectorAll('.variable-expenses-input');
const varExpensesTotal = document.getElementById('varExpenses');

function calculateVariableExpenses() {
    let total = 0;
    variableExpensesInputs.forEach(input => total += parseRandValue(input.value));
    varExpensesTotal.value = formatAsRands(total);
    calculateTotalExpenses();
}

attachCurrencyHandlers(variableExpensesInputs, calculateVariableExpenses);

///////////////////////////////////////////// DISCRETIONARY EXPENSES /////////////////////////////////

const discretionaryExpensesInputs = document.querySelectorAll('.discretionary-expenses-input');
const discrExpensesTotal = document.getElementById('discrExpenses');

function calculateDiscretionaryExpenses() {
    let total = 0;
    discretionaryExpensesInputs.forEach(input => total += parseRandValue(input.value));
    discrExpensesTotal.value = formatAsRands(total);
    calculateTotalExpenses();
}

attachCurrencyHandlers(discretionaryExpensesInputs, calculateDiscretionaryExpenses);

///////////////////////////////////////////// TOTAL EXPENSES /////////////////////////////////////////

const totalExpensesField = document.getElementById('totalExpenses');

function calculateTotalExpenses() {
    const fixedExpenses = parseRandValue(fixedExpensesTotal.value);
    const variableExpenses = parseRandValue(varExpensesTotal.value);
    const discretionaryExpenses = parseRandValue(discrExpensesTotal.value);
    totalExpensesField.value = formatAsRands(fixedExpenses + variableExpenses + discretionaryExpenses);
    calculateSurplusShortfall();
}

///////////////////////////////////////////// SURPLUS/SHORTFALL //////////////////////////////////////

const surplusOrShortField = document.getElementById('surplusOrShort');

function calculateSurplusShortfall() {
    const nettIncome = parseRandValue(nettIncomeInput.value);
    const totalExpenses = parseRandValue(totalExpensesField.value);
    const difference = nettIncome - totalExpenses;

    surplusOrShortField.value = formatAsRands(difference);
    surplusOrShortField.style.color = difference < 0 ? 'red' : 'green';
    surplusOrShortField.style.fontWeight = 'bold';
}

///////////////////////////////////////////// SAVE/LOAD/CLEAR - UPDATED ////////////////////////////////////////

document.getElementById('clearBtn').addEventListener('click', function() {
    if (confirm('Are you sure you want to clear all data?')) {
        document.querySelectorAll('input').forEach(input => {
            if (input.hasAttribute('data-text-input')) {
                input.value = ''; // Clear text inputs
            } else if (input.readOnly || 
                      input.classList.contains('income-input') || 
                      input.classList.contains('savings-input') ||
                      input.classList.contains('normal-expenses-input') || 
                      input.classList.contains('variable-expenses-input') ||
                      input.classList.contains('discretionary-expenses-input')) {
                input.value = formatAsRands(0); // Reset currency inputs
            }
        });
        // Recalculate all values
        calculateNettIncome();
        calculateSavings();
        calculateNormalExpenses();
        calculateVariableExpenses();
        calculateDiscretionaryExpenses();
    }
});

document.getElementById('saveBtn').addEventListener('click', function() {
    document.querySelectorAll('input').forEach(input => {
        if (input.hasAttribute('data-text-input')) {
            // Save text inputs as-is
            localStorage.setItem(input.id, input.value);
        } else {
            // Handle currency inputs
            if (!input.readOnly) {
                const parsedValue = parseRandValue(input.value);
                input.value = formatAsRands(parsedValue);
            }
            localStorage.setItem(input.id, input.value);
        }
    });

    // Visual feedback
    const saveBtn = this;
    const originalText = saveBtn.textContent;
    saveBtn.textContent = '✓ Saved!';
    saveBtn.style.backgroundColor = '#4CAF50';
    
    setTimeout(() => {
        saveBtn.textContent = originalText;
        saveBtn.style.backgroundColor = '';
    }, 2000);
});

window.addEventListener('load', function() {
    // Initialize text inputs first
    const textInputs = document.querySelectorAll('[data-text-input]');
    attachTextInputHandlers(textInputs);

    // Load saved values or initialize defaults
    document.querySelectorAll('input').forEach(input => {
        const savedValue = localStorage.getItem(input.id);
        if (savedValue) {
            input.value = savedValue;
        } else if (input.hasAttribute('data-text-input')) {
            input.value = ''; // Initialize text fields as empty
        } else if (input.readOnly || 
                  input.classList.contains('income-input') || 
                  input.classList.contains('savings-input') ||
                  input.classList.contains('normal-expenses-input') || 
                  input.classList.contains('variable-expenses-input') ||
                  input.classList.contains('discretionary-expenses-input')) {
            input.value = formatAsRands(0); // Initialize currency fields
        }
    });
    
    // Initialize all calculations
    calculateNettIncome();
    calculateSavings();
    calculateNormalExpenses();
    calculateVariableExpenses();
    calculateDiscretionaryExpenses();
});

/////////////////////////////////////////////////// HOME PAGE END ////////////////////////////////////////////////