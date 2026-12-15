import { useState } from 'react';
import { GST_RATES } from '../utils/gst';
import {
  rupeesToPaise,
  formatINR,
  mulDivRound,
  MAX_MOVEMENT_QTY,
} from '../utils/formatMoney';
import Spinner from './Spinner';

export default function MovementForm({ product, onSubmit, submitting }) {
  const [type, setType] = useState('in');
  const [quantity, setQuantity] = useState('');
  const [unitCost, setUnitCost] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState({});

  const parsedQty = Number(quantity);
  const validPositiveQty = Number.isInteger(parsedQty) && parsedQty >= 1;

  // Live sale preview
  let salePreview = null;
  if (type === 'sale' && validPositiveQty && product.quantity >= parsedQty) {
    const lineTotal = parsedQty * product.sellingPrice;
    const rate = GST_RATES[product.category] ?? 0;
    const taxable = mulDivRound(lineTotal, 100, 100 + rate);
    const gst = lineTotal - taxable;
    const costRemoved = mulDivRound(product.stockValue, parsedQty, product.quantity);
    const profit = taxable - costRemoved;
    salePreview = { lineTotal, taxable, gst, costRemoved, profit };
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};

    const q = Number(quantity);
    if (quantity === '' || !Number.isInteger(q)) {
      nextErrors.quantity = 'Quantity must be a whole number';
    } else if ((type === 'in' || type === 'sale') && q < 1) {
      nextErrors.quantity = 'Quantity must be at least 1';
    } else if (type === 'adjustment' && q === 0) {
      nextErrors.quantity = 'Adjustment quantity cannot be 0';
    } else if (Math.abs(q) > MAX_MOVEMENT_QTY) {
      nextErrors.quantity = `Quantity cannot exceed ${MAX_MOVEMENT_QTY}`;
    }

    let costPaise;
    if (type === 'in') {
      try {
        costPaise = rupeesToPaise(unitCost);
      } catch (err) {
        nextErrors.unitCost = err.message;
      }
    }

    if (note.trim().length > 200) {
      nextErrors.note = 'Note cannot exceed 200 characters';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    try {
      await onSubmit({
        type,
        quantity: q,
        ...(type === 'in' ? { unitCost: costPaise } : {}),
        ...(note.trim() ? { note: note.trim() } : {}),
      });
      setQuantity('');
      setUnitCost('');
      setNote('');
    } catch (err) {
      const serverErrors = err.response?.data?.errors;
      if (serverErrors) setErrors(serverErrors);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-[#2b3139] bg-[#1e2329] p-5"
    >
      <h2 className="text-base font-semibold text-white">Record Movement</h2>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {[
          { id: 'in', label: 'Stock In' },
          { id: 'sale', label: 'Sale' },
          { id: 'adjustment', label: 'Adjust' },
        ].map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => {
              setType(opt.id);
              setErrors({});
            }}
            className={`min-h-[40px] rounded-md border text-xs font-semibold transition-colors sm:text-sm ${
              type === opt.id
                ? opt.id === 'sale'
                  ? 'border-[#f6465d] bg-[#f6465d]/15 text-[#f6465d]'
                  : opt.id === 'in'
                    ? 'border-[#0ecb81] bg-[#0ecb81]/15 text-[#0ecb81]'
                    : 'border-[#FCD535] bg-[#FCD535]/15 text-[#FCD535]'
                : 'border-[#2b3139] bg-[#0b0e11] text-[#929aa5] hover:text-white'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#929aa5]">
            {type === 'adjustment' ? 'Signed Quantity (e.g. -2 or 3)' : 'Quantity'}
          </label>
          <input
            type="number"
            step="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder={type === 'adjustment' ? 'e.g. -2 or 5' : 'e.g. 10'}
            className="font-num min-h-[40px] w-full rounded-md border border-[#2b3139] bg-[#0b0e11] px-3 text-sm text-white focus:border-[#3b82f6] focus:outline-none"
          />
          {errors.quantity && (
            <p className="mt-1 text-xs text-[#f6465d]">{errors.quantity}</p>
          )}
        </div>

        {type === 'in' && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#929aa5]">
              Unit Cost (₹)
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={unitCost}
              onChange={(e) => setUnitCost(e.target.value)}
              placeholder="e.g. 100.00"
              className="font-num min-h-[40px] w-full rounded-md border border-[#2b3139] bg-[#0b0e11] px-3 text-sm text-white focus:border-[#3b82f6] focus:outline-none"
            />
            {errors.unitCost && (
              <p className="mt-1 text-xs text-[#f6465d]">{errors.unitCost}</p>
            )}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#929aa5]">
            Note (optional, max 200 chars)
          </label>
          <input
            type="text"
            maxLength={200}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Supplier invoice #104"
            className="min-h-[40px] w-full rounded-md border border-[#2b3139] bg-[#0b0e11] px-3 text-sm text-white focus:border-[#3b82f6] focus:outline-none"
          />
          {errors.note && <p className="mt-1 text-xs text-[#f6465d]">{errors.note}</p>}
        </div>

        {salePreview && (
          <div className="rounded-lg border border-[#2b3139] bg-[#0b0e11] p-3 text-xs">
            <div className="flex justify-between text-[#929aa5]">
              <span>Sale Total (incl. {GST_RATES[product.category]}% GST)</span>
              <span className="font-num text-white">{formatINR(salePreview.lineTotal)}</span>
            </div>
            <div className="mt-1 flex justify-between text-[#929aa5]">
              <span>Taxable / GST</span>
              <span className="font-num text-[#eaecef]">
                {formatINR(salePreview.taxable)} / {formatINR(salePreview.gst)}
              </span>
            </div>
            <div className="mt-1 flex justify-between text-[#929aa5]">
              <span>Est. Cost / Profit</span>
              <span
                className={`font-num font-semibold ${
                  salePreview.profit >= 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'
                }`}
              >
                {formatINR(salePreview.costRemoved)} / {formatINR(salePreview.profit)}
              </span>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-md bg-[#FCD535] px-4 text-sm font-semibold text-[#181a20] hover:bg-[#f0b90b] disabled:bg-[#3a3a1f] disabled:text-[#707a8a]"
        >
          {submitting && <Spinner size="sm" />}
          {type === 'in'
            ? 'Add Stock'
            : type === 'sale'
              ? 'Record Sale'
              : 'Apply Adjustment'}
        </button>
      </div>
    </form>
  );
}
