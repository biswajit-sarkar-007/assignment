import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react';
import { useAuth } from '../context/authContextValue';

const LEDGER_ROWS = [
  {
    name: 'Power Bank 10000mAh',
    sku: 'ELE-0042-3',
    category: 'Electronics · 18% GST',
    qty: 12,
    threshold: 5,
    value: '₹1,356.00',
    avgCost: '₹113.00',
    low: false,
  },
  {
    name: 'A4 Spiral Notebook',
    sku: 'STA-1907-2',
    category: 'Stationery · 12% GST',
    qty: 3,
    threshold: 5,
    value: '₹144.00',
    avgCost: '₹48.00',
    low: true,
  },
  {
    name: 'USB-C Braided Cable',
    sku: 'ACC-0008-3',
    category: 'Accessories · 18% GST',
    qty: 24,
    threshold: 8,
    value: '₹3,120.00',
    avgCost: '₹130.00',
    low: false,
  },
  {
    name: 'Thermal Paper Roll',
    sku: 'OTH-0104-1',
    category: 'Other · 5% GST',
    qty: 2,
    threshold: 10,
    value: '₹90.00',
    avgCost: '₹45.00',
    low: true,
  },
];

const FAQS = [
  {
    q: 'How is inventory cost calculated when stock arrives at different prices?',
    a: 'StockSmart uses weighted-average costing stored in integer paise. Buying 10 units at ₹100.00 and 5 units at ₹130.00 gives 15 units worth ₹1,650.00 (₹110.00 average). A sale of 6 units removes ₹660.00 in cost using BigInt half-up rounding.',
  },
  {
    q: 'How is GST separated on sales?',
    a: 'Selling prices are GST-inclusive by category: Electronics 18%, Accessories 18%, Stationery 12%, and Other 5%. At sale time, taxable value is computed as round(lineTotal × 100 / (100 + rate)), and GST is lineTotal − taxable. The result is saved on the movement so later edits never alter past reports.',
  },
  {
    q: 'When does a product appear as Low Stock?',
    a: 'A product is flagged strictly when quantity is below its threshold (quantity < lowStockThreshold). For example, 5 units remaining on a threshold of 5 is not low; 4 units is low.',
  },
  {
    q: 'What prevents overselling if two people record a sale at the same time?',
    a: 'Sales run as a conditional atomic update pinned to the exact quantity and stockValue read before the calculation. If another request updates the product first, the second request retries against the new balance and returns a 400 error if stock is insufficient.',
  },
  {
    q: 'How are dates handled in the Sales Report?',
    a: 'All day boundaries and 7-day dashboard metrics use pure UTC+05:30 (IST) arithmetic. A sale recorded at 19:00 UTC on 8 Dec is 00:30 IST on 9 Dec and appears under 9 Dec in your report.',
  },
];

function SkuStepSvg() {
  return (
    <svg viewBox="0 0 240 120" className="h-28 w-full" fill="none" aria-hidden="true">
      <rect x="4" y="8" width="232" height="104" rx="8" fill="#0B0E11" stroke="#2B3139" />
      <rect x="20" y="24" width="200" height="32" rx="6" fill="#1E2329" stroke="#2B3139" />
      <text x="32" y="45" fill="#EAECEF" fontFamily="monospace" fontSize="14" fontWeight="600">
        ELE-0042-
      </text>
      <rect x="116" y="29" width="22" height="22" rx="4" fill="#FCD535" />
      <text x="123" y="45" fill="#181A20" fontFamily="monospace" fontSize="14" fontWeight="700">
        3
      </text>
      <text x="150" y="44" fill="#0ECB81" fontFamily="sans-serif" fontSize="11" fontWeight="500">
        Valid mod-11
      </text>
      <line x1="20" y1="74" x2="220" y2="74" stroke="#2B3139" />
      <rect x="20" y="84" width="56" height="16" rx="4" fill="#1E2329" />
      <text x="28" y="95" fill="#929AA5" fontFamily="monospace" fontSize="10">
        ELE · 18%
      </text>
      <rect x="84" y="84" width="56" height="16" rx="4" fill="#1E2329" />
      <text x="92" y="95" fill="#929AA5" fontFamily="monospace" fontSize="10">
        STA · 12%
      </text>
      <rect x="148" y="84" width="56" height="16" rx="4" fill="#1E2329" />
      <text x="156" y="95" fill="#929AA5" fontFamily="monospace" fontSize="10">
        OTH · 5%
      </text>
    </svg>
  );
}

function CostingStepSvg() {
  return (
    <svg viewBox="0 0 240 120" className="h-28 w-full" fill="none" aria-hidden="true">
      <rect x="4" y="8" width="232" height="104" rx="8" fill="#0B0E11" stroke="#2B3139" />
      <rect x="20" y="22" width="92" height="36" rx="6" fill="#1E2329" stroke="#2B3139" />
      <text x="28" y="37" fill="#707A8A" fontFamily="sans-serif" fontSize="10">
        Stock value
      </text>
      <text x="28" y="51" fill="#FCD535" fontFamily="monospace" fontSize="12" fontWeight="600">
        ₹1,650.00
      </text>
      <path d="M118 40H134" stroke="#707A8A" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M130 36L134 40L130 44" stroke="#707A8A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="140" y="22" width="80" height="36" rx="6" fill="#1E2329" stroke="#2B3139" />
      <text x="148" y="37" fill="#707A8A" fontFamily="sans-serif" fontSize="10">
        Sale (6u)
      </text>
      <text x="148" y="51" fill="#0ECB81" fontFamily="monospace" fontSize="12" fontWeight="600">
        +₹102.71
      </text>
      <rect x="20" y="70" width="200" height="28" rx="6" fill="#1E2329" />
      <text x="30" y="88" fill="#929AA5" fontFamily="monospace" fontSize="10">
        Taxable ₹762.71 · GST ₹137.29
      </text>
    </svg>
  );
}

function ReportStepSvg() {
  return (
    <svg viewBox="0 0 240 120" className="h-28 w-full" fill="none" aria-hidden="true">
      <rect x="4" y="8" width="232" height="104" rx="8" fill="#0B0E11" stroke="#2B3139" />
      <rect x="20" y="22" width="200" height="22" rx="4" fill="#1E2329" />
      <circle cx="32" cy="33" r="4" fill="#F6465D" />
      <text x="44" y="37" fill="#EAECEF" fontFamily="sans-serif" fontSize="11">
        Notebook · 3 / 5
      </text>
      <text x="168" y="37" fill="#F6465D" fontFamily="monospace" fontSize="10" fontWeight="600">
        Low
      </text>
      <rect x="20" y="52" width="200" height="22" rx="4" fill="#1E2329" />
      <circle cx="32" cy="63" r="4" fill="#0ECB81" />
      <text x="44" y="67" fill="#EAECEF" fontFamily="sans-serif" fontSize="11">
        Charger · 12 / 5
      </text>
      <text x="168" y="67" fill="#0ECB81" fontFamily="monospace" fontSize="10" fontWeight="600">
        OK
      </text>
      <text x="20" y="96" fill="#707A8A" fontFamily="monospace" fontSize="10">
        IST 2026-12-09 · Export CSV
      </text>
    </svg>
  );
}

export default function HomePage() {
  const { user, token } = useAuth();
  const isLoggedIn = Boolean(user && token);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="flex min-h-screen flex-col bg-[#0b0e11] text-[#eaecef]">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#2b3139] bg-[#0b0e11]">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5">
              <img src="/logo.svg" alt="StockSmart logo" className="h-8 w-8" />
              <span className="text-base font-semibold tracking-tight text-[#FCD535]">
                StockSmart
              </span>
            </Link>

            <nav className="hidden items-center gap-6 md:flex" aria-label="Page sections">
              <a href="#about" className="text-sm font-medium text-[#eaecef] transition-colors hover:text-[#FCD535]">
                About
              </a>
              <a href="#how-it-works" className="text-sm font-medium text-[#eaecef] transition-colors hover:text-[#FCD535]">
                How it works
              </a>
              <a href="#faq" className="text-sm font-medium text-[#eaecef] transition-colors hover:text-[#FCD535]">
                FAQ
              </a>
            </nav>
          </div>

          <div className="hidden items-center gap-4 md:flex">
            {isLoggedIn ? (
              <Link
                to="/dashboard"
                className="inline-flex h-10 items-center gap-2 rounded-md bg-[#FCD535] px-4 text-sm font-semibold text-[#181a20] transition-colors hover:bg-[#f0b90b]"
              >
                Go to dashboard
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-[#eaecef] transition-colors hover:text-[#FCD535]"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="inline-flex h-10 items-center rounded-md bg-[#FCD535] px-4 text-sm font-semibold text-[#181a20] transition-colors hover:bg-[#f0b90b]"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#2b3139] bg-[#1e2329] text-[#eaecef] md:hidden"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" strokeWidth={1.5} /> : <Menu className="h-5 w-5" strokeWidth={1.5} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-[#2b3139] bg-[#0b0e11] px-4 py-4 md:hidden">
            <nav className="flex flex-col gap-2" aria-label="Mobile page sections">
              <a
                href="#about"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-10 items-center rounded-md px-2 text-sm font-medium text-[#eaecef] hover:bg-[#1e2329]"
              >
                About
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-10 items-center rounded-md px-2 text-sm font-medium text-[#eaecef] hover:bg-[#1e2329]"
              >
                How it works
              </a>
              <a
                href="#faq"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-10 items-center rounded-md px-2 text-sm font-medium text-[#eaecef] hover:bg-[#1e2329]"
              >
                FAQ
              </a>
            </nav>
            <div className="mt-3 flex flex-col gap-2 border-t border-[#2b3139] pt-3">
              {isLoggedIn ? (
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-md bg-[#FCD535] px-4 text-sm font-semibold text-[#181a20]"
                >
                  Go to dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex h-10 items-center justify-center rounded-md border border-[#2b3139] bg-[#1e2329] px-4 text-sm font-semibold text-white"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex h-10 items-center justify-center rounded-md bg-[#FCD535] px-4 text-sm font-semibold text-[#181a20]"
                  >
                    Sign up
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-6">
            <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight text-white sm:text-5xl">
              Inventory and GST ledger for electronics and stationery shops
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#929aa5]">
              Replace paper stock notebooks with weighted-average costing in integer
              paise, atomic oversell protection, and IST-dated sales reports.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to={isLoggedIn ? '/dashboard' : '/register'}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#FCD535] px-6 text-sm font-semibold text-[#181a20] transition-colors hover:bg-[#f0b90b]"
              >
                {isLoggedIn ? 'Open dashboard' : 'Create shop account'}
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </Link>
              {!isLoggedIn && (
                <Link
                  to="/login"
                  className="inline-flex h-11 items-center justify-center rounded-md border border-[#2b3139] bg-[#1e2329] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#2b3139]"
                >
                  Log in
                </Link>
              )}
            </div>

            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-[#2b3139] pt-6">
              <div>
                <p className="font-num text-xl font-semibold text-[#FCD535] sm:text-2xl">
                  1 paise
                </p>
                <p className="mt-1 text-xs text-[#707a8a]">Integer precision</p>
              </div>
              <div>
                <p className="font-num text-xl font-semibold text-[#0ecb81] sm:text-2xl">
                  5–18%
                </p>
                <p className="mt-1 text-xs text-[#707a8a]">Inclusive GST split</p>
              </div>
              <div>
                <p className="font-num text-xl font-semibold text-white sm:text-2xl">
                  UTC+05:30
                </p>
                <p className="mt-1 text-xs text-[#707a8a]">IST report dates</p>
              </div>
            </div>
          </div>

          {/* Real Product Preview Card */}
          <div className="lg:col-span-6">
            <div className="rounded-xl border border-[#2b3139] bg-[#1e2329] p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-[#2b3139] pb-4">
                <div>
                  <p className="text-sm font-semibold text-white">Shop Stock Ledger</p>
                  <p className="text-xs text-[#707a8a]">
                    Weighted-average valuation · Sample owner view
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[#707a8a]">Total stock value</p>
                  <p className="font-num text-base font-semibold text-[#FCD535]">
                    ₹4,710.00
                  </p>
                </div>
              </div>

              <div className="mt-2 divide-y divide-[#2b3139]">
                {LEDGER_ROWS.map((row) => (
                  <div
                    key={row.sku}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-white">{row.name}</p>
                      <p className="font-num text-xs text-[#707a8a]">
                        {row.sku} · {row.category}
                      </p>
                    </div>
                    <div className="text-right font-num">
                      <p className="text-white">{row.value}</p>
                      <p
                        className={`text-xs font-medium ${
                          row.low ? 'text-[#f6465d]' : 'text-[#0ecb81]'
                        }`}
                      >
                        {row.qty} / {row.threshold} · {row.low ? 'Low' : `Avg ${row.avgCost}`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="border-t border-[#2b3139] py-16">
          <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="text-2xl font-semibold text-white sm:text-3xl">
                Built to keep stock counts and rupee totals exact
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#929aa5]">
                Small shops often lose track of fast-moving cables or stationery
                notebooks while over-ordering slow items. StockSmart keeps every
                product’s quantity and stock value tied directly to its movement
                ledger.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              <div className="rounded-xl border border-[#2b3139] bg-[#1e2329] p-5">
                <p className="text-sm font-semibold text-white">
                  No floating-point drift
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#929aa5]">
                  Rupee inputs parse as strings into integer paise. Cost removal and
                  taxable splits use BigInt half-up rounding so totals never drift by
                  a paise.
                </p>
              </div>
              <div className="rounded-xl border border-[#2b3139] bg-[#1e2329] p-5">
                <p className="text-sm font-semibold text-white">
                  Owner-isolated workspaces
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#929aa5]">
                  Every product, movement, and dashboard query is scoped to the
                  signed-in shop owner via JWT authentication.
                </p>
              </div>
              <div className="rounded-xl border border-[#2b3139] bg-[#1e2329] p-5">
                <p className="text-sm font-semibold text-white">
                  Atomic oversell protection
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#929aa5]">
                  Concurrent sales use conditional updates pinned to the read state so
                  simultaneous checkouts can never push stock below zero.
                </p>
              </div>
              <div className="rounded-xl border border-[#2b3139] bg-[#1e2329] p-5">
                <p className="text-sm font-semibold text-white">
                  Ledger invariants
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#929aa5]">
                  Every product’s quantity equals the sum of its signed movements, and
                  its stock value equals the sum of recorded value changes.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="border-t border-[#2b3139] py-16">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
            <h2 className="text-2xl font-semibold text-white sm:text-3xl">
              How it works
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#929aa5]">
              Three steps from catalog setup to daily profit tracking.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="rounded-xl border border-[#2b3139] bg-[#1e2329] p-5">
                <SkuStepSvg />
                <p className="font-num mt-4 text-xs font-medium text-[#FCD535]">
                  Step 01
                </p>
                <h3 className="mt-1 text-base font-semibold text-white">
                  Add products with check-digit SKUs
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#929aa5]">
                  Choose a category, set your selling price in rupees, and validate
                  the CAT-NNNN-C SKU prefix and mod-11 check character before saving.
                </p>
              </div>

              <div className="rounded-xl border border-[#2b3139] bg-[#1e2329] p-5">
                <CostingStepSvg />
                <p className="font-num mt-4 text-xs font-medium text-[#FCD535]">
                  Step 02
                </p>
                <h3 className="mt-1 text-base font-semibold text-white">
                  Record stock in, sales, and adjustments
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#929aa5]">
                  Purchases add cost to the weighted-average pool. Sales compute
                  inclusive GST, cost removed, and net profit in one atomic update.
                </p>
              </div>

              <div className="rounded-xl border border-[#2b3139] bg-[#1e2329] p-5">
                <ReportStepSvg />
                <p className="font-num mt-4 text-xs font-medium text-[#FCD535]">
                  Step 03
                </p>
                <h3 className="mt-1 text-base font-semibold text-white">
                  Track low stock and export IST reports
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#929aa5]">
                  Review items below threshold on your dashboard watchlist, filter
                  sales by IST calendar dates, and download CSV reports.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="border-t border-[#2b3139] py-16">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
            <h2 className="text-2xl font-semibold text-white sm:text-3xl">
              Frequently asked questions
            </h2>
            <div className="mt-6 divide-y divide-[#2b3139] rounded-xl border border-[#2b3139] bg-[#1e2329]">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="px-5">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left"
                    >
                      <span className="text-sm font-semibold text-white sm:text-base">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#929aa5] transition-transform ${
                          isOpen ? 'rotate-180 text-[#FCD535]' : ''
                        }`}
                        strokeWidth={1.5}
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-5 text-sm leading-relaxed text-[#929aa5]">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#eaecef] bg-[#fafafa] text-[#181a20]">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <div className="flex items-center gap-2 font-semibold">
              <img src="/logo.svg" alt="StockSmart" className="h-5 w-5" />
              <span>StockSmart</span>
            </div>
            <p className="mt-1 text-xs text-[#707a8a]">
              Integer paise accounting · Weighted-average cost · IST (UTC+05:30)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#181a20]">
            <a href="#about" className="hover:underline">
              About
            </a>
            <a href="#how-it-works" className="hover:underline">
              How it works
            </a>
            <a href="#faq" className="hover:underline">
              FAQ
            </a>
            <Link to={isLoggedIn ? '/dashboard' : '/login'} className="hover:underline">
              {isLoggedIn ? 'Dashboard' : 'Log in'}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
