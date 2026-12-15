const assert = require('node:assert/strict');

const suites = [];
let currentSuite = null;

global.describe = (name, fn) => {
  const prev = currentSuite;
  currentSuite = { name, tests: [] };
  suites.push(currentSuite);
  fn();
  currentSuite = prev;
};

global.test = (name, fn) => {
  currentSuite.tests.push({ name, fn });
};

const hooks = { beforeAll: [], afterEach: [], afterAll: [] };
global.beforeAll = (fn) => hooks.beforeAll.push(fn);
global.afterEach = (fn) => hooks.afterEach.push(fn);
global.afterAll = (fn) => hooks.afterAll.push(fn);

global.expect = (actual) => ({
  toBe: (expected) => assert.strictEqual(actual, expected),
  toEqual: (expected) => assert.deepStrictEqual(actual, expected),
  toHaveLength: (len) => assert.strictEqual(actual.length, len),
  toBeNull: () => assert.strictEqual(actual, null),
  toMatch: (re) => assert.match(String(actual), re),
  toThrow: () => assert.throws(actual),
});

require('./acceptance.test.js');

(async () => {
  let passed = 0;
  let failed = 0;
  try {
    for (const fn of hooks.beforeAll) await fn();
    for (const suite of suites) {
      console.log(`\n${suite.name}`);
      for (const t of suite.tests) {
        try {
          await t.fn();
          for (const fn of hooks.afterEach) await fn();
          console.log(`  PASS: ${t.name}`);
          passed += 1;
        } catch (err) {
          console.error(`  FAIL: ${t.name}\n   `, err.stack || err.message);
          failed += 1;
        }
      }
    }
  } finally {
    for (const fn of hooks.afterAll) await fn();
  }
  console.log(`\nSummary: ${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
})();
