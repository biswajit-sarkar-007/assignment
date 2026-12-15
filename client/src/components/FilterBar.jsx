import { Search, AlertTriangle } from 'lucide-react';
import { CATEGORIES } from '../utils/gst';

export default function FilterBar({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  lowStock,
  onLowStockChange,
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[#2b3139] bg-[#1e2329] p-4 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#707a8a]" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by product name or SKU..."
          className="min-h-[40px] w-full rounded-lg border border-[#2b3139] bg-[#0b0e11] pl-9 pr-3 text-sm text-[#eaecef] placeholder-[#707a8a] focus:border-[#3b82f6] focus:outline-none"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <select
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          aria-label="Filter by category"
          className="min-h-[40px] rounded-md border border-[#2b3139] bg-[#0b0e11] px-3 text-sm text-[#eaecef] focus:border-[#3b82f6] focus:outline-none"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => onLowStockChange(!lowStock)}
          aria-pressed={lowStock}
          className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-md border px-3.5 text-sm font-medium transition-colors ${
            lowStock
              ? 'border-[#f6465d] bg-[#f6465d]/15 text-[#f6465d]'
              : 'border-[#2b3139] bg-[#0b0e11] text-[#eaecef] hover:bg-[#2b3139]'
          }`}
        >
          <AlertTriangle className="h-4 w-4" />
          Low stock only
        </button>
      </div>
    </div>
  );
}
