import { Link } from 'react-router-dom';
import { Pencil, Trash2, ArrowUpRight } from 'lucide-react';
import { formatINR } from '../utils/formatMoney';
import { GST_RATES } from '../utils/gst';

export default function ProductTable({ products, onEdit, onDelete }) {
  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-xl border border-[#2b3139] bg-[#1e2329] md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#2b3139] text-xs uppercase tracking-wider text-[#707a8a]">
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 text-right font-medium">Qty / Min</th>
              <th className="px-4 py-3 text-right font-medium">Selling Price</th>
              <th className="px-4 py-3 text-right font-medium">Stock Value</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2b3139]">
            {products.map((p) => {
              const isLow = p.quantity < p.lowStockThreshold;
              return (
                <tr key={p._id} className="hover:bg-[#2b3139]/50">
                  <td className="px-4 py-3.5">
                    <Link
                      to={`/products/${p._id}`}
                      className="font-semibold text-white hover:text-[#FCD535]"
                    >
                      {p.name}
                    </Link>
                    <div className="font-num text-xs text-[#707a8a]">{p.sku}</div>
                  </td>
                  <td className="px-4 py-3.5 text-[#929aa5]">
                    {p.category}{' '}
                    <span className="font-num text-xs text-[#707a8a]">
                      ({GST_RATES[p.category]}%)
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-num">
                    <span className={isLow ? 'font-semibold text-[#f6465d]' : 'text-[#0ecb81]'}>
                      {p.quantity}
                    </span>
                    <span className="text-[#707a8a]"> / {p.lowStockThreshold}</span>
                    {isLow && (
                      <span className="ml-2 inline-block rounded bg-[#f6465d]/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[#f6465d]">
                        Low
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right font-num text-[#eaecef]">
                    {formatINR(p.sellingPrice)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-num font-semibold text-white">
                    {formatINR(p.stockValue)}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        to={`/products/${p._id}`}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded bg-[#FCD535] px-2.5 text-xs font-semibold text-[#181a20] hover:bg-[#f0b90b]"
                      >
                        Stock
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => onEdit(p)}
                        className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded border border-[#2b3139] bg-[#0b0e11] text-[#eaecef] hover:bg-[#2b3139]"
                        aria-label={`Edit ${p.name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(p)}
                        className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded border border-[#2b3139] bg-[#0b0e11] text-[#f6465d] hover:bg-[#f6465d]/15"
                        aria-label={`Delete ${p.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked cards */}
      <div className="space-y-3 md:hidden">
        {products.map((p) => {
          const isLow = p.quantity < p.lowStockThreshold;
          return (
            <div
              key={p._id}
              className="rounded-xl border border-[#2b3139] bg-[#1e2329] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Link
                    to={`/products/${p._id}`}
                    className="font-semibold text-white hover:text-[#FCD535]"
                  >
                    {p.name}
                  </Link>
                  <p className="font-num text-xs text-[#707a8a]">
                    {p.sku} · {p.category} ({GST_RATES[p.category]}%)
                  </p>
                </div>
                {isLow && (
                  <span className="rounded bg-[#f6465d]/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-[#f6465d]">
                    Low Stock
                  </span>
                )}
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#2b3139] pt-3 text-xs">
                <div>
                  <span className="text-[#707a8a]">Qty / Min</span>
                  <p className="font-num mt-0.5 font-semibold">
                    <span className={isLow ? 'text-[#f6465d]' : 'text-[#0ecb81]'}>
                      {p.quantity}
                    </span>{' '}
                    <span className="text-[#707a8a]">/ {p.lowStockThreshold}</span>
                  </p>
                </div>
                <div>
                  <span className="text-[#707a8a]">Price</span>
                  <p className="font-num mt-0.5 text-[#eaecef]">
                    {formatINR(p.sellingPrice)}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[#707a8a]">Value</span>
                  <p className="font-num mt-0.5 font-semibold text-white">
                    {formatINR(p.stockValue)}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2">
                <Link
                  to={`/products/${p._id}`}
                  className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-md bg-[#FCD535] px-3 text-xs font-semibold text-[#181a20]"
                >
                  Record Movement
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => onEdit(p)}
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-[#2b3139] bg-[#0b0e11] text-[#eaecef]"
                  aria-label={`Edit ${p.name}`}
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(p)}
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-[#2b3139] bg-[#0b0e11] text-[#f6465d]"
                  aria-label={`Delete ${p.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
