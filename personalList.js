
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

    // For checklist inputs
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
    
    const clothingInputs = document.querySelectorAll('.clothingInput');
    const clothingTotal = document.getElementById('clothingTotal');
    const totalWishlist = document.getElementById('totalWishlist');

    function calculateClothingTotal() {
        let total = 0;
        clothingInputs.forEach(input => total += parseRandValue(input.value));
        clothingTotal.value = formatAsRands(total);
        calculateTotalWishlist();
    }

    function calculateTotalWishlist() {
        const clothingValue = parseRandValue(clothingTotal.value);
        totalWishlist.value = formatAsRands(clothingValue);
    }

    ///////////////////////// EVENT HANDLERS /////////////////////////

    document.getElementById('clearBtn').addEventListener('click', function() {
        if (confirm('Are you sure you want to clear all data?')) {
            document.querySelectorAll('input').forEach(input => {
                if (input.hasAttribute('data-text-input')) {
                    input.value = '';
                } else if (input.readOnly || input.classList.contains('clothingInput')) {
                    input.value = formatAsRands(0);
                }
                
                // Clear checklist states
                if (input.placeholder === 'Complete' || input.placeholder === 'Pending') {
                    input.classList.remove('complete', 'pending');
                    localStorage.removeItem(input.id);
                }
            });
            calculateClothingTotal();
        }
    });

    document.getElementById('saveBtn').addEventListener('click', function() {
        document.querySelectorAll('input').forEach(input => {
            if (input.hasAttribute('data-text-input')) {
                localStorage.setItem(input.id, input.value);
            } else {
                if (!input.readOnly) {
                    const parsedValue = parseRandValue(input.value);
                    input.value = formatAsRands(parsedValue);
                }
                localStorage.setItem(input.id, input.value);
            }
            
            // Save checklist states
            if (input.classList.contains('complete')) {
                localStorage.setItem(input.id, 'complete');
            } else if (input.classList.contains('pending')) {
                localStorage.setItem(input.id, 'pending');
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
                }
            }
        });

        const textInputs = document.querySelectorAll('[data-text-input]');
        attachTextInputHandlers(textInputs);
        attachCurrencyHandlers(clothingInputs, calculateClothingTotal);
        attachChecklistHandlers();

        // Load saved values
        document.querySelectorAll('input').forEach(input => {
            const savedValue = localStorage.getItem(input.id);
            if (savedValue) {
                if (input.placeholder === 'Complete' && savedValue === 'complete') {
                    input.classList.add('complete');
                } else if (input.placeholder === 'Pending' && savedValue === 'pending') {
                    input.classList.add('pending');
                } else if (input.type !== 'button') {
                    input.value = savedValue;
                }
            } else if (input.hasAttribute('data-text-input')) {
                input.value = '';
            } else if (input.readOnly || input.classList.contains('clothingInput')) {
                input.value = formatAsRands(0);
            }
        });
        
        calculateClothingTotal();
    });