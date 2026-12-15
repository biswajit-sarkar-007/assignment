import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Boxes,
  Package,
  IndianRupee,
  TrendingUp,
  AlertTriangle,
  ShoppingBag,
  ArrowRight,
} from 'lucide-react';
import api from '../api/client';
import { useToast } from '../context/toastContextValue';
import { formatINR } from '../utils/formatMoney';
import StatCard from '../components/StatCard';
import Spinner from '../components/Spinner';

export default function DashboardPage() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/dashboard/stats')
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch((err) => {
        if (active) {
          toast.error(err.response?.data?.message || 'Failed to load dashboard stats');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [toast]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner size="lg" label="Loading dashboard..." />
      </div>
    );
  }

  const stats = data?.stats || {
    totalProducts: 0,
    totalUnits: 0,
    totalStockValue: 0,
    totalProfit: 0,
    lowStockCount: 0,
    unitsSoldLast7Days: 0,
  };
  const lowStockProducts = data?.lowStockProducts || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-sm text-[#929aa5]">
            Live inventory valuation, profit, and low-stock alerts.
          </p>
        </div>
        <Link
          to="/products"
          className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-md bg-[#FCD535] px-4 text-sm font-semibold text-[#181a20] hover:bg-[#f0b90b]"
        >
          Manage Products
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total Products" value={stats.totalProducts} icon={Boxes} />
        <StatCard label="Total Units in Stock" value={stats.totalUnits} icon={Package} />
        <StatCard
          label="Total Stock Value"
          value={formatINR(stats.totalStockValue)}
          tone="primary"
          icon={IndianRupee}
          subtext="Weighted average cost"
        />
        <StatCard
          label="Total Profit"
          value={formatINR(stats.totalProfit)}
          tone={stats.totalProfit >= 0 ? 'up' : 'down'}
          icon={TrendingUp}
          subtext="Taxable sales minus cost removed"
        />
        <StatCard
          label="Low Stock Alerts"
          value={stats.lowStockCount}
          tone={stats.lowStockCount > 0 ? 'down' : 'up'}
          icon={AlertTriangle}
          subtext="Quantity strictly below threshold"
        />
        <StatCard
          label="Units Sold (Last 7 Days IST)"
          value={stats.unitsSoldLast7Days}
          icon={ShoppingBag}
          subtext="Includes today (IST)"
        />
      </div>

      <section className="rounded-xl border border-[#2b3139] bg-[#1e2329] p-5">
        <div className="flex items-center justify-between gap-2 border-b border-[#2b3139] pb-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-[#f6465d]" />
            <h2 className="text-base font-semibold text-white">Low Stock Watchlist</h2>
          </div>
          <Link
            to="/products?lowStock=true"
            className="text-xs font-semibold text-[#FCD535] hover:underline"
          >
            View all
          </Link>
        </div>

        {lowStockProducts.length === 0 ? (
          <p className="mt-4 text-sm text-[#929aa5]">
            All products are at or above their low-stock thresholds.
          </p>
        ) : (
          <div className="mt-3 divide-y divide-[#2b3139]">
            {lowStockProducts.map((p) => (
              <Link
                key={p._id}
                to={`/products/${p._id}`}
                className="flex items-center justify-between gap-3 py-3 hover:bg-[#2b3139]/40"
              >
                <div>
                  <p className="text-sm font-semibold text-white">{p.name}</p>
                  <p className="font-num text-xs text-[#707a8a]">
                    {p.sku} · {p.category}
                  </p>
                </div>
                <div className="text-right font-num">
                  <p className="text-sm font-semibold text-[#f6465d]">
                    {p.quantity} <span className="text-xs text-[#707a8a]">/ {p.lowStockThreshold}</span>
                  </p>
                  <p className="text-xs text-[#929aa5]">{formatINR(p.stockValue)}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
