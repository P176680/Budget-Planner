///////////////////////// HELPER FUNCTIONS /////////////////////////

function parseRandValue(randString) {
    if (!randString) return 0;
    return parseFloat(randString.replace(/[^0-9.]/g, '')) || 0;
}

function formatAsRands(number) {
    return 'R' + number.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function attachCurrencyHandlers(inputs, onChange) {
    inputs.forEach((input, index) => {
        // Skip if the input is a checklist input
        if (input.placeholder === 'Complete' || input.placeholder === 'Pending') {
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

// For checklist inputs (original style)
function attachChecklistHandlers() {
    document.querySelectorAll('input[placeholder="Complete"], input[placeholder="Pending"]').forEach(input => {
        // Add click handler
        input.addEventListener('click', function() {
            const row = this.closest('tr');
            const completeInput = row.querySelector('input[placeholder="Complete"]');
            const pendingInput = row.querySelector('input[placeholder="Pending"]');
            
            if (this === completeInput) {
                completeInput.classList.add('complete');
                completeInput.classList.remove('pending');
                pendingInput.classList.remove('pending');
                pendingInput.classList.remove('complete');
                localStorage.setItem(completeInput.id, 'complete');
                localStorage.setItem(pendingInput.id, '');
            } else {
                pendingInput.classList.add('pending');
                pendingInput.classList.remove('complete');
                completeInput.classList.remove('complete');
                completeInput.classList.remove('pending');
                localStorage.setItem(pendingInput.id, 'pending');
                localStorage.setItem(completeInput.id, '');
            }
        });
        
        // Load saved state
        const savedState = localStorage.getItem(input.id);
        if (savedState === 'complete' && input.placeholder === 'Complete') {
            input.classList.add('complete');
        } else if (savedState === 'pending' && input.placeholder === 'Pending') {
            input.classList.add('pending');
        }
    });
}

// For text inputs
function attachTextInputHandlers(inputs) {
    inputs.forEach((input, index) => {
        input.addEventListener('keydown', e => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const allInputs = document.querySelectorAll('input:not([readonly])');
                const currentIndex = Array.from(allInputs).indexOf(e.target);
                
                if (currentIndex < allInputs.length - 1) {
                    allInputs[currentIndex + 1].focus();
                } else {
                    e.target.blur();
                }
            }
        });
    });
}

///////////////////////// CALCULATION FUNCTIONS /////////////////////////

const foodInputs = document.querySelectorAll('.foodInput');
const foodTotal = document.getElementById('foodTotal');
const toiletriesInputs = document.querySelectorAll('.toiletriesInput');
const toiletriesTotal = document.getElementById('toiletriesTotal');
const totalGroceries = document.getElementById('totalGroceries');

function calculateFoodTotal() {
    let total = 0;
    foodInputs.forEach(input => total += parseRandValue(input.value));
    foodTotal.value = formatAsRands(total);
    calculateTotalGroceries();
}

function calculateToiletriesTotal() {
    let total = 0;
    toiletriesInputs.forEach(input => total += parseRandValue(input.value));
    toiletriesTotal.value = formatAsRands(total);
    calculateTotalGroceries();
}

function calculateTotalGroceries() {
    const foodValue = parseRandValue(foodTotal.value);
    const toiletriesValue = parseRandValue(toiletriesTotal.value);
    totalGroceries.value = formatAsRands(foodValue + toiletriesValue);
}

///////////////////////// EVENT HANDLERS /////////////////////////

document.getElementById('clearBtn').addEventListener('click', function() {
    if (confirm('Are you sure you want to clear all data?')) {
        document.querySelectorAll('input').forEach(input => {
            if (input.classList.contains('itemInput')) {
                input.value = '';
            } else if (input.readOnly || input.classList.contains('foodInput') || input.classList.contains('toiletriesInput')) {
                input.value = formatAsRands(0);
            } else if (input.placeholder === 'Complete' || input.placeholder === 'Pending') {
                input.classList.remove('complete', 'pending');
            }
            localStorage.removeItem(input.id);
        });
        calculateFoodTotal();
        calculateToiletriesTotal();
    }
});

document.getElementById('saveBtn').addEventListener('click', function() {
    document.querySelectorAll('input').forEach(input => {
        if (input.classList.contains('itemInput')) {
            localStorage.setItem(input.id, input.value);
        } else if (input.placeholder === 'Complete' || input.placeholder === 'Pending') {
            // Only save the state for checklist items
            if (input.classList.contains('complete')) {
                localStorage.setItem(input.id, 'complete');
            } else if (input.classList.contains('pending')) {
                localStorage.setItem(input.id, 'pending');
            }
        } else {
            if (!input.readOnly) {
                const parsedValue = parseRandValue(input.value);
                input.value = formatAsRands(parsedValue);
            }
            localStorage.setItem(input.id, input.value);
        }
    });

    const saveBtn = this;
    const originalText = saveBtn.textContent;
    saveBtn.textContent = '✓ Saved!';
    saveBtn.style.backgroundColor = '#4CAF50';
    
    setTimeout(() => {
        saveBtn.textContent = originalText;
        saveBtn.style.backgroundColor = '';
    }, 2000);
});

///////////////////////// INITIALIZATION /////////////////////////

window.addEventListener('load', function() {
    // Add IDs to all inputs if they don't have them
    document.querySelectorAll('input').forEach((input, index) => {
        if (!input.id) {
            if (input.placeholder === 'Complete') {
                input.id = `complete_${index}`;
            } else if (input.placeholder === 'Pending') {
                input.id = `pending_${index}`;
            } else if (input.classList.contains('itemInput')) {
                input.id = `item_${index}`;
            } else if (input.classList.contains('foodInput')) {
                input.id = `food_${index}`;
            } else if (input.classList.contains('toiletriesInput')) {
                input.id = `toiletries_${index}`;
            }
        }
    });

    const textInputs = document.querySelectorAll('.itemInput');
    attachTextInputHandlers(textInputs);
    attachCurrencyHandlers(document.querySelectorAll('.foodInput'), calculateFoodTotal);
    attachCurrencyHandlers(document.querySelectorAll('.toiletriesInput'), calculateToiletriesTotal);
    attachChecklistHandlers();

    // Load saved values
    document.querySelectorAll('input').forEach(input => {
        const savedValue = localStorage.getItem(input.id);
        if (savedValue) {
            if (input.placeholder === 'Complete' && savedValue === 'complete') {
                input.classList.add('complete');
            } else if (input.placeholder === 'Pending' && savedValue === 'pending') {
                input.classList.add('pending');
            } else {
                input.value = savedValue;
            }
        } else if (input.classList.contains('itemInput')) {
            input.value = '';
        } else if (input.readOnly || input.classList.contains('foodInput') || input.classList.contains('toiletriesInput')) {
            input.value = formatAsRands(0);
        }
    });
    
    calculateFoodTotal();
    calculateToiletriesTotal();
});