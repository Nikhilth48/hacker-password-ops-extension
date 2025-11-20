// DOM elements
const passwordInput = document.getElementById("password");
const generateBtn = document.getElementById("generate");
const copyBtn = document.getElementById("copy");
const lengthSlider = document.getElementById("lengthSlider");
const lengthValue = document.getElementById("lengthValue");

const optLower = document.getElementById("optLower");
const optUpper = document.getElementById("optUpper");
const optDigits = document.getElementById("optDigits");
const optSymbols = document.getElementById("optSymbols");

const strengthFill = document.getElementById("strengthFill");
const strengthText = document.getElementById("strengthText");
const logPanel = document.getElementById("logPanel");

// ---------- Utility: logging like a terminal ----------
function log(message) {
    const line = document.createElement("div");
    line.className = "log-line";
    const prefix = document.createElement("span");
    prefix.className = "log-prefix";
    const time = new Date();
    const hh = String(time.getHours()).padStart(2, "0");
    const mm = String(time.getMinutes()).padStart(2, "0");
    const ss = String(time.getSeconds()).padStart(2, "0");
    prefix.textContent = `[${hh}:${mm}:${ss}] `;
    const text = document.createTextNode(message);
    line.appendChild(prefix);
    line.appendChild(text);
    logPanel.appendChild(line);
    logPanel.scrollTop = logPanel.scrollHeight;
}

// ---------- Password generation ----------
function getCharset() {
    let chars = "";
    if (optLower.checked) chars += "abcdefghijklmnopqrstuvwxyz";
    if (optUpper.checked) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (optDigits.checked) chars += "0123456789";
    if (optSymbols.checked) chars += "!@#$%^&*()-_=+[]{};:,.?/|~";

    if (!chars) {
        // fallback if user unchecks everything
        chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        log("WARN :: no charset selected, using fallback [a-zA-Z0-9]");
    }

    return chars;
}

function generatePassword(length) {
    const chars = getCharset();
    let password = "";
    const array = new Uint32Array(length);
    // Use cryptographically stronger randomness where available
    if (window.crypto && window.crypto.getRandomValues) {
        window.crypto.getRandomValues(array);
        for (let i = 0; i < length; i++) {
            password += chars[array[i] % chars.length];
        }
    } else {
        for (let i = 0; i < length; i++) {
            password += chars.charAt(Math.floor(Math.random() * chars.length));
        }
    }
    return password;
}

// ---------- Strength estimation ----------
function estimateStrength(password) {
    if (!password) return { label: "IDLE", score: 0 };

    const length = password.length;
    const set = new Set(password.split(""));
    const unique = Math.max(set.size, 1);

    // Rough entropy bits ~ length * log2(uniqueChars)
    const entropy = length * Math.log2(unique);

    let label, score;
    if (entropy < 40) {
        label = "WEAK";
        score = 25;
    } else if (entropy < 70) {
        label = "OK";
        score = 55;
    } else if (entropy < 100) {
        label = "STRONG";
        score = 80;
    } else {
        label = "ULTRA";
        score = 100;
    }

    return { label, score };
}

function updateStrengthUI(password) {
    const { label, score } = estimateStrength(password);
    strengthFill.style.width = score + "%";
    strengthText.textContent = label;
}

// ---------- Events ----------
lengthSlider.addEventListener("input", () => {
    lengthValue.textContent = lengthSlider.value;
});

generateBtn.addEventListener("click", () => {
    const len = parseInt(lengthSlider.value, 10) || 16;
    const pwd = generatePassword(len);
    passwordInput.value = pwd;
    updateStrengthUI(pwd);
    log(`GEN :: generated password [len=${len}]`);
});

copyBtn.addEventListener("click", () => {
    const value = passwordInput.value.trim();
    if (!value) {
        log("ERR :: nothing to copy, generate first");
        return;
    }

    navigator.clipboard
        .writeText(value)
        .then(() => {
            log("OK  :: password copied to clipboard");
        })
        .catch(() => {
            log("ERR :: clipboard write failed");
        });
});

// initial state
lengthValue.textContent = lengthSlider.value;
updateStrengthUI("");
log("READY :: waiting for user command [GENERATE]");
