import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Boxes,
} from 'lucide-react';
import { useAuth } from '../context/authContextValue';

const SAMPLE_ITEMS = [
  { name: 'Power Bank 10000mAh', sku: 'ELE-0042-3', qty: '12 / 5', price: '₹1,499.00', status: 'In Stock', up: true },
  { name: 'A4 Spiral Notebook', sku: 'STA-1907-2', qty: '3 / 5', price: '₹120.00', status: 'Low Stock', up: false },
  { name: 'USB-C Braided Cable', sku: 'ACC-0008-3', qty: '24 / 8', price: '₹299.00', status: 'In Stock', up: true },
  { name: 'Thermal Paper Roll', sku: 'OTH-0104-1', qty: '2 / 10', price: '₹85.00', status: 'Low Stock', up: false },
];

export default function HomePage() {
  const { user, token } = useAuth();
  const isLoggedIn = Boolean(user && token);

  return (
    <div className="flex min-h-screen flex-col bg-[#0b0e11] text-[#eaecef]">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#2b3139] bg-[#0b0e11]">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/logo.svg" alt="StockSmart logo" className="h-8 w-8" />
            <span className="text-base font-bold tracking-tight text-[#FCD535]">
              STOCKSMART
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            {isLoggedIn ? (
              <Link
                to="/dashboard"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#FCD535] px-5 text-sm font-semibold text-[#181a20] hover:bg-[#f0b90b]"
              >
                Go to Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex min-h-[40px] items-center rounded-md px-3.5 text-sm font-medium text-[#eaecef] hover:text-[#FCD535]"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex min-h-[40px] items-center rounded-full bg-[#FCD535] px-5 text-sm font-semibold text-[#181a20] hover:bg-[#f0b90b]"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Band */}
      <main className="flex-1">
        <section className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-md border border-[#2b3139] bg-[#1e2329] px-3 py-1 text-xs font-semibold text-[#FCD535]">
              <Boxes className="h-3.5 w-3.5" />
              Built for Electronics &amp; Stationery Shops
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[56px]">
              Precision Stock,{' '}
              <span className="text-[#FCD535]">Zero Guesswork.</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#929aa5]">
              Track every SKU with weighted-average costing, integer-paise GST
              breakdowns, atomic oversell protection, and IST-aligned sales
              reports — all from one fast dashboard.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to={isLoggedIn ? '/dashboard' : '/register'}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#FCD535] px-7 text-sm font-semibold text-[#181a20] hover:bg-[#f0b90b]"
              >
                {isLoggedIn ? 'Open Dashboard' : 'Start Free Shop Account'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              {!isLoggedIn && (
                <Link
                  to="/login"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#2b3139] bg-[#1e2329] px-6 text-sm font-semibold text-white hover:bg-[#2b3139]"
                >
                  Log In to Existing Shop
                </Link>
              )}
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-[#2b3139] pt-6">
              <div>
                <p className="font-num text-xl font-bold text-[#FCD535] sm:text-2xl">
                  100%
                </p>
                <p className="mt-0.5 text-xs text-[#707a8a]">Integer Paise Math</p>
              </div>
              <div>
                <p className="font-num text-xl font-bold text-[#0ecb81] sm:text-2xl">
                  Atomic
                </p>
                <p className="mt-0.5 text-xs text-[#707a8a]">Oversell Protection</p>
              </div>
              <div>
                <p className="font-num text-xl font-bold text-white sm:text-2xl">
                  IST
                </p>
                <p className="mt-0.5 text-xs text-[#707a8a]">UTC+05:30 Reports</p>
              </div>
            </div>
          </div>

          {/* Markets-style Live Inventory Preview Card */}
          <div className="lg:col-span-6">
            <div className="rounded-xl border border-[#2b3139] bg-[#1e2329] p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-[#2b3139] pb-3">
                <div>
                  <p className="text-sm font-semibold text-white">
                    Live Inventory Snapshot
                  </p>
                  <p className="text-xs text-[#707a8a]">
                    Sample shop ledger · Indian Rupee grouping
                  </p>
                </div>
                <span className="rounded bg-[#0ecb81]/15 px-2.5 py-1 font-num text-xs font-semibold text-[#0ecb81]">
                  ₹12,34,567.50
                </span>
              </div>

              <div className="mt-3 divide-y divide-[#2b3139]">
                {SAMPLE_ITEMS.map((item) => (
                  <div
                    key={item.sku}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-white">{item.name}</p>
                      <p className="font-num text-xs text-[#707a8a]">{item.sku}</p>
                    </div>
                    <div className="text-right font-num">
                      <p className="text-white">{item.price}</p>
                      <p
                        className={`text-xs font-semibold ${
                          item.up ? 'text-[#0ecb81]' : 'text-[#f6465d]'
                        }`}
                      >
                        {item.qty} · {item.status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Feature Grid */}
        <section className="border-t border-[#2b3139] bg-[#0b0e11] py-14">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Built Around Real Shop Accounting Rules
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#929aa5]">
              Every calculation is verified against strict accounting invariants so
              your stock value and movement history never drift.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-[#2b3139] bg-[#1e2329] p-5">
                <ShieldCheck className="h-5 w-5 text-[#FCD535]" />
                <h3 className="mt-3 text-base font-semibold text-white">
                  Check-Digit SKUs
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#929aa5]">
                  Enforces <span className="font-num text-[#eaecef]">CAT-NNNN-C</span>{' '}
                  format with category prefix matching and mod-11 check characters.
                </p>
              </div>

              <div className="rounded-xl border border-[#2b3139] bg-[#1e2329] p-5">
                <TrendingUp className="h-5 w-5 text-[#0ecb81]" />
                <h3 className="mt-3 text-base font-semibold text-white">
                  Weighted Average &amp; GST
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#929aa5]">
                  Uses BigInt half-up rounding in integer paise for taxable value,
                  GST (5%–18%), cost removed, and net profit.
                </p>
              </div>

              <div className="rounded-xl border border-[#2b3139] bg-[#1e2329] p-5">
                <AlertTriangle className="h-5 w-5 text-[#f6465d]" />
                <h3 className="mt-3 text-base font-semibold text-white">
                  Low-Stock Alerts
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#929aa5]">
                  Flags items strictly below threshold (
                  <span className="font-num text-[#eaecef]">qty &lt; min</span>) on
                  your dashboard watchlist and filter bar.
                </p>
              </div>

              <div className="rounded-xl border border-[#2b3139] bg-[#1e2329] p-5">
                <Clock className="h-5 w-5 text-[#FCD535]" />
                <h3 className="mt-3 text-base font-semibold text-white">
                  IST Date Reports
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#929aa5]">
                  Sales reports and 7-day metrics use pure UTC+05:30 arithmetic and
                  export to CSV in one click.
                </p>
              </div>
            </div>

            <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-xl border border-[#2b3139] bg-[#1e2329] p-6 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0ecb81]" />
                <div>
                  <p className="text-base font-semibold text-white">
                    Ready to track your shop inventory?
                  </p>
                  <p className="text-xs text-[#929aa5]">
                    Owner-isolated accounts with JWT authentication and mobile-first
                    responsive tables.
                  </p>
                </div>
              </div>
              <Link
                to={isLoggedIn ? '/dashboard' : '/register'}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-md bg-[#FCD535] px-5 text-sm font-semibold text-[#181a20] hover:bg-[#f0b90b]"
              >
                {isLoggedIn ? 'Go to Dashboard' : 'Get Started'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Light Footer */}
      <footer className="border-t border-[#eaecef] bg-[#fafafa] text-[#181a20]">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-2 px-4 py-6 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2 font-semibold">
            <img src="/logo.svg" alt="StockSmart" className="h-5 w-5" />
            <span>StockSmart Inventory &amp; Sales Tracker</span>
          </div>
          <p className="text-[#707a8a]">
            MERN Stack · Integer Paise Accounting · IST (UTC+05:30)
          </p>
        </div>
      </footer>
    </div>
  );
}
