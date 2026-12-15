import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import api from '../api/client';
import { useToast } from '../context/toastContextValue';
import { formatINR } from '../utils/formatMoney';
import Spinner from '../components/Spinner';

const getTodayIst = () =>
  new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 10);

export default function SalesReportPage() {
  const toast = useToast();
  const todayIst = getTodayIst();

  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [sales, setSales] = useState([]);
  const [totals, setTotals] = useState({
    count: 0,
    quantity: 0,
    lineTotal: 0,
    taxable: 0,
    gst: 0,
    costRemoved: 0,
    profit: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const params = {};
    if (from) params.from = from;
    if (to) params.to = to;

    api
      .get('/sales', { params })
      .then((res) => {
        if (!active) return;
        setSales(res.data.sales || []);
        setTotals(
          res.data.totals || {
            count: 0,
            quantity: 0,
            lineTotal: 0,
            taxable: 0,
            gst: 0,
            costRemoved: 0,
            profit: 0,
          }
        );
      })
      .catch((err) => {
        if (active) {
          toast.error(err.response?.data?.message || 'Failed to load sales report');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [from, to, toast]);

  const handleExportCsv = () => {
    const header = ['IST Date', 'Product', 'SKU', 'Qty', 'Taxable (INR)', 'GST (INR)', 'Cost (INR)', 'Profit (INR)'];
    const rows = sales.map((s) => [
      s.istDate,
      `"${String(s.productName).replace(/"/g, '""')}"`,
      s.sku,
      s.quantity,
      (s.taxable / 100).toFixed(2),
      (s.gst / 100).toFixed(2),
      (s.costRemoved / 100).toFixed(2),
      (s.profit / 100).toFixed(2),
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stocksmart-sales-${from || 'all'}-to-${to || todayIst}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Sales Report (IST)</h1>
          <p className="text-sm text-[#929aa5]">
            GST-inclusive breakdown grouped by Indian Standard Time (UTC+05:30).
          </p>
        </div>
        {sales.length > 0 && (
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-md border border-[#2b3139] bg-[#1e2329] px-4 text-sm font-semibold text-[#eaecef] hover:bg-[#2b3139]"
          >
            <Download className="h-4 w-4 text-[#FCD535]" />
            Export CSV
          </button>
        )}
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-[#2b3139] bg-[#1e2329] p-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="mb-1.5 block text-xs font-medium text-[#929aa5]">
            From (IST Date)
          </label>
          <input
            type="date"
            value={from}
            max={to || todayIst}
            onChange={(e) => setFrom(e.target.value)}
            className="font-num min-h-[40px] w-full rounded-md border border-[#2b3139] bg-[#0b0e11] px-3 text-sm text-white focus:border-[#3b82f6] focus:outline-none"
          />
        </div>
        <div className="flex-1">
          <label className="mb-1.5 block text-xs font-medium text-[#929aa5]">
            To (IST Date)
          </label>
          <input
            type="date"
            value={to}
            min={from || undefined}
            onChange={(e) => setTo(e.target.value)}
            className="font-num min-h-[40px] w-full rounded-md border border-[#2b3139] bg-[#0b0e11] px-3 text-sm text-white focus:border-[#3b82f6] focus:outline-none"
          />
        </div>
        {(from || to) && (
          <button
            type="button"
            onClick={() => {
              setFrom('');
              setTo('');
            }}
            className="min-h-[40px] rounded-md border border-[#2b3139] bg-[#0b0e11] px-4 text-sm font-medium text-[#eaecef] hover:bg-[#2b3139]"
          >
            Clear Dates
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex min-h-[30vh] items-center justify-center">
          <Spinner size="lg" label="Loading sales report..." />
        </div>
      ) : sales.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#2b3139] bg-[#1e2329] p-10 text-center text-sm text-[#929aa5]">
          No sales found for the selected IST date range.
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-xl border border-[#2b3139] bg-[#1e2329] md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#2b3139] text-xs uppercase tracking-wider text-[#707a8a]">
                  <th className="px-4 py-3 font-medium">Date (IST)</th>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 text-right font-medium">Qty</th>
                  <th className="px-4 py-3 text-right font-medium">Taxable</th>
                  <th className="px-4 py-3 text-right font-medium">GST</th>
                  <th className="px-4 py-3 text-right font-medium">Cost</th>
                  <th className="px-4 py-3 text-right font-medium">Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2b3139]">
                {sales.map((s) => (
                  <tr key={s._id} className="hover:bg-[#2b3139]/40">
                    <td className="whitespace-nowrap px-4 py-3 font-num text-xs text-[#929aa5]">
                      {s.istDate}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-white">{s.productName}</p>
                      {s.sku && <p className="font-num text-xs text-[#707a8a]">{s.sku}</p>}
                    </td>
                    <td className="px-4 py-3 text-right font-num text-[#eaecef]">
                      {s.quantity}
                    </td>
                    <td className="px-4 py-3 text-right font-num text-[#eaecef]">
                      {formatINR(s.taxable)}
                    </td>
                    <td className="px-4 py-3 text-right font-num text-[#929aa5]">
                      {formatINR(s.gst)}
                    </td>
                    <td className="px-4 py-3 text-right font-num text-[#929aa5]">
                      {formatINR(s.costRemoved)}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-num font-semibold ${
                        s.profit >= 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'
                      }`}
                    >
                      {formatINR(s.profit)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-[#2b3139] bg-[#0b0e11] font-semibold">
                  <td className="px-4 py-3.5 text-white" colSpan={2}>
                    Totals ({totals.count} sale{totals.count === 1 ? '' : 's'})
                  </td>
                  <td className="px-4 py-3.5 text-right font-num text-white">
                    {totals.quantity}
                  </td>
                  <td className="px-4 py-3.5 text-right font-num text-white">
                    {formatINR(totals.taxable)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-num text-[#FCD535]">
                    {formatINR(totals.gst)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-num text-[#929aa5]">
                    {formatINR(totals.costRemoved)}
                  </td>
                  <td
                    className={`px-4 py-3.5 text-right font-num ${
                      totals.profit >= 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'
                    }`}
                  >
                    {formatINR(totals.profit)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            <div className="rounded-xl border border-[#FCD535]/30 bg-[#1e2329] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#FCD535]">
                Totals ({totals.count} sales · {totals.quantity} units)
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[#707a8a]">Taxable</span>
                  <p className="font-num font-semibold text-white">
                    {formatINR(totals.taxable)}
                  </p>
                </div>
                <div>
                  <span className="text-[#707a8a]">GST</span>
                  <p className="font-num font-semibold text-[#FCD535]">
                    {formatINR(totals.gst)}
                  </p>
                </div>
                <div>
                  <span className="text-[#707a8a]">Cost</span>
                  <p className="font-num text-[#929aa5]">{formatINR(totals.costRemoved)}</p>
                </div>
                <div>
                  <span className="text-[#707a8a]">Profit</span>
                  <p
                    className={`font-num font-semibold ${
                      totals.profit >= 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'
                    }`}
                  >
                    {formatINR(totals.profit)}
                  </p>
                </div>
              </div>
            </div>

            {sales.map((s) => (
              <div
                key={s._id}
                className="rounded-xl border border-[#2b3139] bg-[#1e2329] p-4 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">{s.productName}</span>
                  <span className="font-num text-[#707a8a]">{s.istDate}</span>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 border-t border-[#2b3139] pt-2">
                  <div>
                    <span className="text-[#707a8a]">Qty: </span>
                    <span className="font-num text-white">{s.quantity}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[#707a8a]">Profit: </span>
                    <span
                      className={`font-num font-semibold ${
                        s.profit >= 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'
                      }`}
                    >
                      {formatINR(s.profit)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#707a8a]">Taxable: </span>
                    <span className="font-num text-[#eaecef]">
                      {formatINR(s.taxable)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[#707a8a]">GST: </span>
                    <span className="font-num text-[#929aa5]">{formatINR(s.gst)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
