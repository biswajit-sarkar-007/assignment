const CATEGORY_PREFIXES = {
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

const normalizeSku = (sku) => String(sku ?? '').trim().toUpperCase();

const validateSku = (sku, category) => {
  const normalized = normalizeSku(sku);
  const match = SKU_REGEX.exec(normalized);
  if (!match) {
    return {
      valid: false,
      normalized,
      error: 'SKU must match format CAT-NNNN-C (e.g. ELE-0042-3)',
    };
  }

  const [, cat, digits, checkChar] = match;
  const k = PREFIX_TO_K[cat];
  if (!k) {
    return {
      valid: false,
      normalized,
      error: 'SKU prefix must be one of ELE, STA, ACC, OTH',
    };
  }

  if (category && CATEGORY_PREFIXES[category] !== cat) {
    return {
      valid: false,
      normalized,
      error: `SKU prefix ${cat} does not match category ${category} (expected ${CATEGORY_PREFIXES[category]})`,
    };
  }

  const d1 = Number(digits[0]);
  const d2 = Number(digits[1]);
  const d3 = Number(digits[2]);
  const d4 = Number(digits[3]);
  const sum = 1 * d1 + 2 * d2 + 3 * d3 + 4 * d4 + 5 * k;
  const mod = sum % 11;
  const expectedChar = mod === 10 ? 'X' : String(mod);

  if (checkChar !== expectedChar) {
    return {
      valid: false,
      normalized,
      error: `Invalid SKU check character: expected ${expectedChar}, got ${checkChar}`,
    };
  }

  return { valid: true, normalized };
};

module.exports = {
  CATEGORY_PREFIXES,
  PREFIX_TO_K,
  normalizeSku,
  validateSku,
};
