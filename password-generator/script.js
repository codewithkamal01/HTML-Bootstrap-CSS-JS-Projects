const passwordInput = document.getElementById("password");
const lengthInput = document.getElementById("length");
const lengthValue = document.getElementById("lengthValue");

const uppercaseCheckbox = document.getElementById("uppercase");
const lowercaseCheckbox = document.getElementById("lowercase");
const numbersCheckbox = document.getElementById("numbers");
const symbolsCheckbox = document.getElementById("symbols");

const generateBtn = document.getElementById("generateBtn");
const copyBtn = document.getElementById("copyBtn");

const strengthText = document.getElementById("strength");
const strengthBar = document.getElementById("strengthBar");
const message = document.getElementById("message");

const characterSets = {
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()_+-=[]{}?",
};

function randomIndex(max) {
  const range = 256;
  const limit = Math.floor(range / max) * max;

  const randomByte = new Uint8Array(1);

  let value;

  do {
    crypto.getRandomValues(randomByte);
    value = randomByte[0];
  } while (value >= limit);

  return value % max;
}

function shufflePassword(passwordArray) {
  for (let i = passwordArray.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);

    [passwordArray[i], passwordArray[j]] = [passwordArray[j], passwordArray[i]];
  }

  return passwordArray;
}

function generatePassword() {
  // Get password length
  const length = Number(lengthInput.value);

  // Store selected character sets
  let selectedSets = [];

  if (uppercaseCheckbox.checked) {
    selectedSets.push(characterSets.uppercase);
  }

  if (lowercaseCheckbox.checked) {
    selectedSets.push(characterSets.lowercase);
  }

  if (numbersCheckbox.checked) {
    selectedSets.push(characterSets.numbers);
  }

  if (symbolsCheckbox.checked) {
    selectedSets.push(characterSets.symbols);
  }

  // Check if at least one option is selected
  if (selectedSets.length === 0) {
    passwordInput.value = "";

    message.textContent = "Please select at least one option!";

    message.style.color = "red";

    strengthText.textContent = "Not Generated";
    strengthBar.style.width = "0%";

    return;
  }

  // Create a combined character pool
  const allCharacters = selectedSets.join("");

  // Generate at least one character from each selected set
  let passwordArray = [];

  selectedSets.forEach(function (set) {
    const randomPosition = randomIndex(set.length);

    passwordArray.push(set[randomPosition]);
  });

  // Fill remaining password positions
  while (passwordArray.length < length) {
    const randomPosition = randomIndex(allCharacters.length);

    const randomCharacter = allCharacters[randomPosition];

    passwordArray.push(randomCharacter);
  }

  // Shuffle the password characters
  passwordArray = shufflePassword(passwordArray);

  // Convert array into a string
  const finalPassword = passwordArray.join("");

  // Display password
  passwordInput.value = finalPassword;

  // Clear previous message
  message.textContent = "";

  // Calculate password strength
  calculateStrength(length, selectedSets.length);
}

function calculateStrength(length, selectedTypes) {
  let strength = 0;

  if (length >= 8) {
    strength++;
  }

  if (length >= 12) {
    strength++;
  }

  if (length >= 16) {
    strength++;
  }

  if (selectedTypes >= 3) {
    strength++;
  }

  // Remove previous Bootstrap colors
  strengthBar.classList.remove(
    "bg-danger",
    "bg-warning",
    "bg-info",
    "bg-success",
  );

  if (strength <= 1) {
    strengthText.textContent = "Weak";
    strengthBar.style.width = "25%";
    strengthBar.classList.add("bg-danger");
  } else if (strength === 2) {
    strengthText.textContent = "Medium";
    strengthBar.style.width = "50%";
    strengthBar.classList.add("bg-warning");
  } else if (strength === 3) {
    strengthText.textContent = "Good";
    strengthBar.style.width = "75%";
    strengthBar.classList.add("bg-info");
  } else {
    strengthText.textContent = "Strong";
    strengthBar.style.width = "100%";
    strengthBar.classList.add("bg-success");
  }
}

lengthInput.addEventListener("input", function () {
  lengthValue.textContent = lengthInput.value;
});

generateBtn.addEventListener("click", function () {
  generatePassword();
});


copyBtn.addEventListener("click", async function () {
  const password = passwordInput.value;

  if (password === "") {
    message.textContent = "Generate a password first!";
    message.style.color = "red";

    return;
  }

  try {
    await navigator.clipboard.writeText(password);

    message.textContent = "Password copied successfully!";
    message.style.color = "green";
  } catch (error) {
    message.textContent = "Unable to copy password.";
    message.style.color = "red";

    console.error(error);
  }
});
