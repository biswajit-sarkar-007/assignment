export const MAX_MONEY_PAISE = 100000000;
export const MAX_MOVEMENT_QTY = 100000;

export const rupeesToPaise = (input) => {
  const trimmed = String(input ?? '').trim();
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    throw new Error('Enter a valid non-negative amount with at most 2 decimals');
  }
  const [rupeesPart, paisePart = ''] = trimmed.split('.');
  const paddedPaise = paisePart.padEnd(2, '0');
  const paise = Number(BigInt(rupeesPart) * 100n + BigInt(paddedPaise));
  if (!Number.isSafeInteger(paise)) {
    throw new Error('Amount exceeds safe limit');
  }
  if (paise > MAX_MONEY_PAISE) {
    throw new Error('Amount cannot exceed ₹10,00,000.00');
  }
  return paise;
};

export const paiseToRupeesInput = (paise) => {
  if (!Number.isInteger(paise)) return '0.00';
  const rupees = Math.floor(paise / 100);
  const rem = String(paise % 100).padStart(2, '0');
  return `${rupees}.${rem}`;
};

export const formatINR = (paise) => {
  if (!Number.isInteger(paise) || !Number.isSafeInteger(paise)) {
    return '₹0.00';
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

export const mulDivRound = (a, b, c) => {
  if (!Number.isInteger(a) || !Number.isInteger(b) || !Number.isInteger(c) || c <= 0) {
    return 0;
  }
  return Number((2n * BigInt(a) * BigInt(b) + BigInt(c)) / (2n * BigInt(c)));
};
