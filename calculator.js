let newLine = true;
        let value1 = 0;
        let currentOperator = '';
        let shouldReset = false;
        
        // Initialize memory from localStorage or default to 0
        let memoryValue = parseFloat(localStorage.getItem('calculatorMemory')) || 0;

        // Update memory display
        function updateMemoryDisplay() {
            const memoryDisplay = document.getElementById("memoryDisplay");
            memoryDisplay.textContent = memoryValue !== 0 ? `M: ${memoryValue}` : '';
        }

        // Save memory to localStorage
        function saveMemoryToStorage() {
            localStorage.setItem('calculatorMemory', memoryValue.toString());
        }

        // Memory functions
        function memoryAdd() {
            const currentValue = parseFloat(document.getElementById("inputBox").value) || 0;
            memoryValue += currentValue;
            saveMemoryToStorage();
            updateMemoryDisplay();
        }

        function memorySubtract() {
            const currentValue = parseFloat(document.getElementById("inputBox").value) || 0;
            memoryValue -= currentValue;
            saveMemoryToStorage();
            updateMemoryDisplay();
        }

        function memoryClear() {
            memoryValue = 0;
            saveMemoryToStorage();
            updateMemoryDisplay();
        }

        function memoryRecall() {
            document.getElementById("inputBox").value = memoryValue.toString();
            newLine = false;
        }

        // Event Handler for when any digit button is pressed
        function digitBtnPressed(digit) {
            if (newLine || document.getElementById("inputBox").value === '0') {
                document.getElementById("inputBox").value = digit;
                newLine = false;
            } else {
                document.getElementById("inputBox").value += digit;
            }
        }

        // Event Handler for when the AC button is pressed
        function btnACPressed() {
            document.getElementById("inputBox").value = '0';
            newLine = true;
            value1 = 0;
            currentOperator = '';
        }

        // Event Handler for Operator buttons
        function operatorBtnPressed(operator) {
            if (!newLine) {
                value1 = parseFloat(document.getElementById("inputBox").value);
                currentOperator = operator;
                newLine = true;
            } else if (operator !== currentOperator) {
                currentOperator = operator;
            }
        }

        // Event Handler for Equals to button
        function equalsBtnPressed() {
            if (currentOperator && !newLine) {
                const value2 = parseFloat(document.getElementById("inputBox").value);
                let result;
                
                switch(currentOperator) {
                    case '+':
                        result = value1 + value2;
                        break;
                    case '-':
                        result = value1 - value2;
                        break;
                    case '*':
                        result = value1 * value2;
                        break;
                    case '/':
                        result = value1 / value2;
                        break;
                    default:
                        return;
                }
                
                document.getElementById("inputBox").value = result.toString();
                value1 = result;
                newLine = true;
                shouldReset = true;
            }
        }

        // Event Handler for decimal point
        function btnPressed(char) {
            const currentValue = document.getElementById("inputBox").value;
            if (newLine) {
                document.getElementById("inputBox").value = '0' + char;
                newLine = false;
            } else if (!currentValue.includes(char)) {
                document.getElementById("inputBox").value += char;
            }
        }

        // Event Handler for backspace button
        function backBtnPressed() {
            const currentValue = document.getElementById("inputBox").value;
            if (currentValue.length > 1) {
                document.getElementById("inputBox").value = currentValue.slice(0, -1);
            } else {
                document.getElementById("inputBox").value = '0';
                newLine = true;
            }
        }

        // Keyboard support
        document.addEventListener('keydown', function(event) {
            const key = event.key;
            
            if (/[0-9]/.test(key)) {
                digitBtnPressed(parseInt(key));
            } else if (key === '.') {
                btnPressed('.');
            } else if (key === '+' || key === '-' || key === '*' || key === '/') {
                operatorBtnPressed(key);
            } else if (key === 'Enter' || key === '=') {
                equalsBtnPressed();
            } else if (key === 'Backspace') {
                backBtnPressed();
            } else if (key === 'Escape') {
                btnACPressed();
            } else if (key.toLowerCase() === 'm') {
                if (event.shiftKey) {
                    memoryAdd(); // M+
                } else if (event.altKey) {
                    memorySubtract(); // M-
                } else if (event.ctrlKey) {
                    memoryClear(); // MC
                } else {
                    memoryRecall(); // MR
                }
            }
        });

        // Initialize memory display on page load
        window.addEventListener('load', function() {
            updateMemoryDisplay();
        });