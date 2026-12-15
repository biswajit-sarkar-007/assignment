const IST_OFFSET_MS = 330 * 60 * 1000;
const DAY_MS = 86400000;

const getIstDayStart = (d = new Date()) => {
  const t = d.getTime() + IST_OFFSET_MS;
  return new Date(t - (t % DAY_MS) - IST_OFFSET_MS);
};

const toIstDateString = (d) => {
  return new Date(d.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
};

const getLast7DaysStart = (now = new Date()) => {
  const todayStart = getIstDayStart(now);
  return new Date(todayStart.getTime() - 6 * DAY_MS);
};

const IST_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const parseIstDate = (dateStr, endOfDayExclusive = false) => {
  if (!IST_DATE_RE.test(dateStr)) {
    throw new Error('Date must be in YYYY-MM-DD format');
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const utcCheck = new Date(Date.UTC(y, m - 1, d));
  if (
    utcCheck.getUTCFullYear() !== y ||
    utcCheck.getUTCMonth() !== m - 1 ||
    utcCheck.getUTCDate() !== d
  ) {
    throw new Error('Invalid calendar date');
  }
  const dayOffset = endOfDayExclusive ? 1 : 0;
  return new Date(Date.UTC(y, m - 1, d + dayOffset) - IST_OFFSET_MS);
};

module.exports = {
  IST_OFFSET_MS,
  DAY_MS,
  getIstDayStart,
  toIstDateString,
  getLast7DaysStart,
  parseIstDate,
};
