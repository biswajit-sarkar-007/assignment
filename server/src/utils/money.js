const MAX_MONEY_PAISE = 100000000; // ₹10,00,000
const MAX_MOVEMENT_QTY = 100000;

/**
 * Round half up of (a * b / c) for non-negative integers using BigInt.
 */
const mulDivRound = (a, b, c) => {
  if (!Number.isInteger(a) || !Number.isInteger(b) || !Number.isInteger(c)) {
    throw new Error('mulDivRound arguments must be integers');
  }
  if (a < 0 || b < 0 || c <= 0) {
    throw new Error('mulDivRound requires a >= 0, b >= 0, c > 0');
  }
  return Number((2n * BigInt(a) * BigInt(b) + BigInt(c)) / (2n * BigInt(c)));
};

/**
 * Convert a rupee string (e.g. "1356.00", "99.5", "100") to integer paise.
 * Rejects floats, negatives, or > 2 decimal places.
 */
const rupeesToPaise = (input) => {
  if (typeof input === 'number') {
    if (!Number.isFinite(input)) throw new Error('Invalid rupee amount');
    input = String(input);
  }
  if (typeof input !== 'string') {
    throw new Error('Rupee amount must be a string');
  }
  const trimmed = input.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    throw new Error('Invalid rupee format: use non-negative digits with at most 2 decimals');
  }
  const [rupeesPart, paisePart = ''] = trimmed.split('.');
  const paddedPaise = paisePart.padEnd(2, '0');
  const paise = Number(BigInt(rupeesPart) * 100n + BigInt(paddedPaise));
  if (!Number.isSafeInteger(paise)) {
    throw new Error('Amount exceeds safe integer limit');
  }
  return paise;
};

/**
 * Format integer paise using Indian digit grouping (e.g. ₹12,34,567.50).
 */
const formatINR = (paise) => {
  if (!Number.isInteger(paise) || !Number.isSafeInteger(paise)) {
    throw new Error('formatINR requires a safe integer in paise');
  }
  const sign = paise < 0 ? '-' : '';
  const abs = Math.abs(paise);
  const rupees = Math.floor(abs / 100);
  const remPaise = String(abs % 100).padStart(2, '0');

  const rupeeStr = String(rupees);
  let grouped;
  if (rupeeStr.length <= 3) {
    grouped = rupeeStr;
  } else {
    const last3 = rupeeStr.slice(-3);
    const rest = rupeeStr.slice(0, -3);
    const pairs = [];
    for (let i = rest.length; i > 0; i -= 2) {
      pairs.unshift(rest.slice(Math.max(0, i - 2), i));
    }
    grouped = `${pairs.join(',')},${last3}`;
  }

  return `${sign}₹${grouped}.${remPaise}`;
};

module.exports = {
  MAX_MONEY_PAISE,
  MAX_MOVEMENT_QTY,
  mulDivRound,
  rupeesToPaise,
  formatINR,
};
