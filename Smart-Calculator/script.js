//select html elements

const currentDisplay = document.getElementById("currentDisplay");
const previousDisplay = document.getElementById("previousDisplay");

//Calculator variables
let currentInput = "0";
let previousInput = "";
let operator = null;
let shouldResetScreen = false;

//Update calculator display
function updateDisplay() {
  currentDisplay.textContent = currentInput;

  if (operator !== null) {
    previousDisplay.textContent = `${previousInput} ${operator}`;
  } else {
    previousDisplay.textContent = "";
  }
}

// add numbers to display
function appendNumber(number) {
  if (currentInput === "Error") {
    currentInput = "0";
  }

  if (shouldResetScreen) {
    currentInput = number;
    shouldResetScreen = false;
  } else {
    if (currentInput === "0") {
      currentInput = number;
    } else {
      currentInput += number;
    }
  }

  updateDisplay();
}

// Add decimal point
function addDecimal() {
  if (currentInput === "Error") {
    currentInput = "0";
  }

  if (shouldResetScreen) {
    currentInput = "0";
    shouldResetScreen = false;
  }

  if (!currentInput.includes(".")) {
    currentInput += ".";
  }

  updateDisplay();
}

//select operator

function chooseOperator(selectedOperator) {
  if (currentInput === "Error") return;

  if (operator !== null && !shouldResetScreen) {
    calculate();
  }

  previousInput = currentInput;
  operator = selectedOperator;
  shouldResetScreen = true;

  updateDisplay();
}

//perform calculation
function calculate() {
  if (operator === null || shouldResetScreen) return;

  const firstNumber = parseFloat(previousInput);
  const secondNumber = parseFloat(currentInput);

  let result;

  switch (operator) {
    case "+":
      result = firstNumber + secondNumber;
      break;
    case "-":
      result = firstNumber - secondNumber;
      break;

    case "*":
      result = firstNumber * secondNumber;
      break;

    case "/":
      if (secondNumber === 0) {
        currentInput = "Error";
        previousInput = "";
        operator = null;
        shouldResetScreen = true;
        updateDisplay();
        return;
      }

      result = firstNumber / secondNumber;
      break;

    default:
      return;
  }

  //avoid long decimal

  currentInput = String(parseFloat(result.toPrecision(12)));

  previousInput = "";
  operator = null;
  shouldResetScreen = true;

  updateDisplay();
}

// Percentage calculation
function calculatePercentage() {
  if (currentInput === "Error") return;

  const number = parseFloat(currentInput);
  currentInput = String(number / 100);
  shouldResetScreen = true;

  updateDisplay();
}

// Delete last digit
function deleteLastDigit() {
  if (currentInput === "Error") {
    currentInput = "0";
  } else if (shouldResetScreen) {
    return;
  } else {
    currentInput = currentInput.slice(0, -1);

    if (currentInput === "" || currentInput === "-") {
      currentInput = "0";
    }
  }

  updateDisplay();
}

// Clear calculator
function clearCalculator() {
  currentInput = "0";
  previousInput = "";
  operator = null;
  shouldResetScreen = false;

  updateDisplay();
}

//handle all calculator btn clicks

document
  .querySelector(".calculator-buttons")
  .addEventListener("click", function (event) {
    const button = event.target.closest("button");

    if (!button) return;

    // Number buttons
    if (button.dataset.number !== undefined) {
      appendNumber(button.dataset.number);
    }

    // Operator buttons
    else if (button.dataset.operator) {
      chooseOperator(button.dataset.operator);
    }

    // Other buttons
    else {
      switch (button.dataset.action) {
        case "clear":
          clearCalculator();
          break;

        case "delete":
          deleteLastDigit();
          break;

        case "decimal":
          addDecimal();
          break;

        case "percent":
          calculatePercentage();
          break;

        case "calculate":
          calculate();
          break;
      }
    }
  });

// Initial display
updateDisplay();
