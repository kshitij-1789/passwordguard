'use strict';

const passwordInput = document.getElementById('passwordInput');
const strengthLabel = document.getElementById('strengthLabel');
const meterFill = document.getElementById('meterFill');
const strengthMeter = document.getElementById('strengthMeter');
const scoreText = document.getElementById('scoreText');
const scoreNumber = document.getElementById('scoreNumber');
const feedbackText = document.getElementById('feedbackText');
const strengthenButton = document.getElementById('strengthenButton');
const generateButton = document.getElementById('generateButton');
const resultArea = document.getElementById('resultArea');
const generatedPassword = document.getElementById('generatedPassword');
const toast = document.getElementById('toast');
let lastGeneratedMode = 'random';
let toastTimer;

// A small local blocklist catches very common passwords; it is not an exhaustive database.
const commonPasswords = new Set([
  'password','password1','password123','123456','12345678','123456789','1234567890',
  'qwerty','qwerty123','admin','admin123','letmein','welcome','iloveyou','monkey',
  'dragon','football','abc123',' sunshine','master','login','passw0rd','111111','000000'
]);

function hasObviousPattern(value) {
  const lower = value.toLowerCase();
  if (/(.)\1{2,}/.test(lower)) return true;
  if (/1234|2345|3456|4567|5678|6789|9876|8765|7654|6543|5432|4321|abcd|bcde|cdef|qwer|asdf|zxcv/.test(lower)) return true;
  if (/^(password|admin|welcome|letmein|qwerty|iloveyou)/.test(lower)) return true;
  return false;
}

function analyzePassword(value) {
  const checks = {
    length: value.length >= 12,
    upper: /[A-Z]/.test(value),
    lower: /[a-z]/.test(value),
    number: /\d/.test(value),
    symbol: /[^A-Za-z0-9]/.test(value),
    pattern: value.length > 0 && !hasObviousPattern(value) && !commonPasswords.has(value.toLowerCase())
  };
  if (!value) return { score: 0, label: 'WAITING', checks, tips: ['Enter a password to begin analysis.'] };

  const variety = [checks.upper, checks.lower, checks.number, checks.symbol].filter(Boolean).length;
  let score = 0;
  if (value.length >= 8) score++;
  if (value.length >= 12) score++;
  if (value.length >= 16) score++;
  if (variety >= 2) score++;
  if (variety >= 3) score++;
  if (variety === 4) score++;
  if (!checks.pattern || commonPasswords.has(value.toLowerCase())) score = Math.min(score, 1);
  if (value.length < 8) score = Math.min(score, 1);
  if (value.length >= 20 && variety >= 3 && checks.pattern) score = Math.max(score, 4);
  score = Math.min(4, score);

  const labels = ['WEAK', 'WEAK', 'FAIR', 'STRONG', 'VERY STRONG'];
  const tips = [];
  if (!checks.length) tips.push('Use at least 12 characters; longer is generally better.');
  if (!checks.upper) tips.push('Add an uppercase letter.');
  if (!checks.lower) tips.push('Add a lowercase letter.');
  if (!checks.number) tips.push('Include a number.');
  if (!checks.symbol) tips.push('Include a special character.');
  if (!checks.pattern) tips.push('Avoid common words, repeated characters and predictable sequences.');
  if (commonPasswords.has(value.toLowerCase())) tips.push('This password is commonly used. Replace it with a unique one.');
  if (tips.length === 0) tips.push('Good mix. Use this password for one account only and store it safely.');
  return { score, label: labels[score], checks, tips };
}

function renderAnalysis() {
  const result = analyzePassword(passwordInput.value);
  strengthLabel.textContent = result.label;
  strengthLabel.className = `strength-value ${result.label.toLowerCase().replace(' ', '-')}`;
  meterFill.style.width = `${result.score * 25}%`;
  meterFill.style.background = result.score <= 1 ? 'var(--red)' : result.score === 2 ? 'var(--yellow)' : 'var(--green)';
  strengthMeter.setAttribute('aria-valuenow', String(result.score));
  scoreNumber.textContent = `${result.score} / 4`;
  scoreText.textContent = passwordInput.value ? (result.score <= 1 ? 'This password needs improvement.' : result.score === 2 ? 'Some good elements, but it can be stronger.' : 'Looking good. Keep it unique.') : 'Enter a password to begin analysis.';
  document.querySelectorAll('[data-check]').forEach(item => {
    const passed = result.checks[item.dataset.check];
    item.classList.toggle('pass', passed);
    item.querySelector('.check-icon').textContent = passed ? '✓' : '○';
  });
  feedbackText.textContent = result.tips.join(' ');
  strengthenButton.disabled = !passwordInput.value;
  if (!passwordInput.value) resultArea.hidden = true;
}

function randomIndex(max) {
  const range = 0x100000000;
  const limit = range - (range % max);
  const data = new Uint32Array(1);
  let value;
  do { crypto.getRandomValues(data); value = data[0]; } while (value >= limit);
  return value % max;
}
function randomChar(chars) { return chars[randomIndex(chars.length)]; }
function shuffleSecure(chars) {
  const array = [...chars];
  for (let i = array.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array.join('');
}
const CHARSETS = {
  lower: 'abcdefghijkmnopqrstuvwxyz',
  upper: 'ABCDEFGHJKLMNPQRSTUVWXYZ',
  number: '23456789',
  symbol: '!@#$%^&*()-_=+[]{}?'
};
const ALL_CHARS = Object.values(CHARSETS).join('');
function generateRandomPassword(length = 20) {
  const required = Object.values(CHARSETS).map(set => randomChar(set));
  while (required.length < length) required.push(randomChar(ALL_CHARS));
  return shuffleSecure(required);
}

function strengthenOriginal(original) {
  // Keep a short recognizable fragment, but do not simply append a predictable suffix.
  const clean = [...original].filter(char => /[A-Za-z0-9]/.test(char));
  const fragment = clean.slice(0, Math.min(4, clean.length)).join('') || 'My';
  const securePart = generateRandomPassword(18);
  return fragment + '-' + securePart;
}

function showGenerated(value, mode) {
  generatedPassword.textContent = value;
  resultArea.hidden = false;
  lastGeneratedMode = mode;
  const analysis = analyzePassword(value);
  document.getElementById('resultStrength').textContent = analysis.label;
  resultArea.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

passwordInput.addEventListener('input', renderAnalysis);
document.getElementById('toggleVisibility').addEventListener('click', () => {
  const reveal = passwordInput.type === 'password';
  passwordInput.type = reveal ? 'text' : 'password';
  document.getElementById('toggleVisibility').setAttribute('aria-label', reveal ? 'Hide password' : 'Show password');
});
strengthenButton.addEventListener('click', () => {
  if (!passwordInput.value) return;
  showGenerated(strengthenOriginal(passwordInput.value), 'based');
});
generateButton.addEventListener('click', () => showGenerated(generateRandomPassword(), 'random'));
document.getElementById('regenerateButton').addEventListener('click', () => {
  const next = lastGeneratedMode === 'based' && passwordInput.value ? strengthenOriginal(passwordInput.value) : generateRandomPassword();
  showGenerated(next, lastGeneratedMode);
});
document.getElementById('copyButton').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(generatedPassword.textContent);
    showToast('Password copied to clipboard.');
  } catch {
    showToast('Clipboard access unavailable. Select and copy the password manually.');
  }
});

renderAnalysis();
