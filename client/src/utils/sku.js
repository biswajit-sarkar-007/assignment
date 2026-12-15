export const CATEGORY_PREFIXES = {
  Electronics: 'ELE',
  Stationery: 'STA',
  Accessories: 'ACC',
  Other: 'OTH',
};

const PREFIX_TO_K = {
  ELE: 1,
  STA: 2,
  ACC: 3,
  OTH: 4,
};

const SKU_REGEX = /^([A-Z]{3})-(\d{4})-([0-9X])$/;

export const normalizeSku = (sku) => String(sku ?? '').trim().toUpperCase();

export const computeSkuCheckChar = (prefix, digits) => {
  const k = PREFIX_TO_K[prefix];
  if (!k || !/^\d{4}$/.test(digits)) return null;
  const sum =
    1 * Number(digits[0]) +
    2 * Number(digits[1]) +
    3 * Number(digits[2]) +
    4 * Number(digits[3]) +
    5 * k;
  const mod = sum % 11;
  return mod === 10 ? 'X' : String(mod);
};

export const validateSku = (sku, category) => {
  const normalized = normalizeSku(sku);
  if (!normalized) {
    return { valid: false, normalized, error: 'SKU is required' };
  }
  const match = SKU_REGEX.exec(normalized);
  if (!match) {
    return {
      valid: false,
      normalized,
      error: 'Format must be CAT-NNNN-C (e.g. ELE-0042-3)',
    };
  }

  const [, cat, digits, checkChar] = match;
  const k = PREFIX_TO_K[cat];
  if (!k) {
    return { valid: false, normalized, error: 'Prefix must be ELE, STA, ACC, or OTH' };
  }

  if (category && CATEGORY_PREFIXES[category] !== cat) {
    return {
      valid: false,
      normalized,
      error: `Prefix ${cat} does not match ${category} (expected ${CATEGORY_PREFIXES[category]})`,
    };
  }

  const expectedChar = computeSkuCheckChar(cat, digits);
  if (checkChar !== expectedChar) {
    return {
      valid: false,
      normalized,
      error: `Invalid check character: expected ${expectedChar}, got ${checkChar}`,
    };
  }

  return { valid: true, normalized };
};
