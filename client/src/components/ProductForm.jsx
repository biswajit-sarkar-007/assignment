import { useState } from 'react';
import { X, CheckCircle2, AlertCircle } from 'lucide-react';
import { CATEGORIES, GST_RATES } from '../utils/gst';
import { CATEGORY_PREFIXES, validateSku, computeSkuCheckChar } from '../utils/sku';
import { rupeesToPaise, paiseToRupeesInput } from '../utils/formatMoney';
import Spinner from './Spinner';

export default function ProductForm({ initialProduct, onSubmit, onClose, submitting }) {
  const isEdit = Boolean(initialProduct);

  const [name, setName] = useState(() => initialProduct?.name || '');
  const [category, setCategory] = useState(() => initialProduct?.category || 'Electronics');
  const [sku, setSku] = useState(() => initialProduct?.sku || '');
  const [sellingPrice, setSellingPrice] = useState(() =>
    initialProduct ? paiseToRupeesInput(initialProduct.sellingPrice ?? 0) : ''
  );
  const [lowStockThreshold, setLowStockThreshold] = useState(() =>
    initialProduct ? String(initialProduct.lowStockThreshold ?? 5) : '5'
  );
  const [errors, setErrors] = useState({});

  const skuStatus = sku.trim() ? validateSku(sku, category) : null;
  const prefix = CATEGORY_PREFIXES[category];

  const handleAutoCompleteCheck = () => {
    const cleaned = sku.trim().toUpperCase();
    const m = /^([A-Z]{3})-(\d{4})-?$/.exec(cleaned);
    if (m) {
      const check = computeSkuCheckChar(prefix, m[2]);
      if (check) setSku(`${prefix}-${m[2]}-${check}`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};

    const trimmedName = name.trim();
    if (!trimmedName) nextErrors.name = 'Product name is required';
    else if (trimmedName.length > 150) nextErrors.name = 'Max 150 characters';

    const skuCheck = validateSku(sku, category);
    if (!skuCheck.valid) nextErrors.sku = skuCheck.error;

    let pricePaise = 0;
    try {
      pricePaise = rupeesToPaise(sellingPrice);
    } catch (err) {
      nextErrors.sellingPrice = err.message;
    }

    const thresholdNum = Number(lowStockThreshold);
    if (
      lowStockThreshold === '' ||
      !Number.isInteger(thresholdNum) ||
      thresholdNum < 0
    ) {
      nextErrors.lowStockThreshold = 'Threshold must be a non-negative integer';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    try {
      await onSubmit({
        name: trimmedName,
        category,
        sku: skuCheck.normalized,
        sellingPrice: pricePaise,
        lowStockThreshold: thresholdNum,
      });
    } catch (err) {
      const serverErrors = err.response?.data?.errors;
      if (serverErrors) setErrors(serverErrors);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#2b3139] bg-[#1e2329] p-6">
        <div className="flex items-center justify-between border-b border-[#2b3139] pb-4">
          <h2 className="text-lg font-semibold text-white">
            {isEdit ? 'Edit Product' : 'Add Product'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-[#707a8a] hover:bg-[#2b3139] hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#929aa5]">
              Product Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. USB-C Fast Charger 20W"
              className="min-h-[40px] w-full rounded-md border border-[#2b3139] bg-[#0b0e11] px-3 text-sm text-white focus:border-[#3b82f6] focus:outline-none"
            />
            {errors.name && <p className="mt-1 text-xs text-[#f6465d]">{errors.name}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#929aa5]">
                Category (GST Inclusive)
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="min-h-[40px] w-full rounded-md border border-[#2b3139] bg-[#0b0e11] px-3 text-sm text-white focus:border-[#3b82f6] focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat} ({GST_RATES[cat]}% GST)
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1 text-xs text-[#f6465d]">{errors.category}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#929aa5]">
                Low Stock Threshold
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(e.target.value)}
                className="font-num min-h-[40px] w-full rounded-md border border-[#2b3139] bg-[#0b0e11] px-3 text-sm text-white focus:border-[#3b82f6] focus:outline-none"
              />
              {errors.lowStockThreshold && (
                <p className="mt-1 text-xs text-[#f6465d]">{errors.lowStockThreshold}</p>
              )}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-medium text-[#929aa5]">
                SKU ({prefix}-NNNN-C)
              </label>
              {/^[A-Z]{3}-\d{4}-?$/i.test(sku.trim()) && (
                <button
                  type="button"
                  onClick={handleAutoCompleteCheck}
                  className="text-xs font-medium text-[#FCD535] hover:underline"
                >
                  Compute check char
                </button>
              )}
            </div>
            <input
              type="text"
              value={sku}
              onChange={(e) => setSku(e.target.value.toUpperCase())}
              placeholder={`e.g. ${prefix}-0042-3`}
              className="font-num min-h-[40px] w-full rounded-md border border-[#2b3139] bg-[#0b0e11] px-3 text-sm uppercase text-white focus:border-[#3b82f6] focus:outline-none"
            />
            {skuStatus && (
              <div
                className={`mt-1.5 flex items-center gap-1.5 text-xs ${
                  skuStatus.valid ? 'text-[#0ecb81]' : 'text-[#f6465d]'
                }`}
              >
                {skuStatus.valid ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>Valid SKU ({skuStatus.normalized})</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{skuStatus.error}</span>
                  </>
                )}
              </div>
            )}
            {errors.sku && !skuStatus && (
              <p className="mt-1 text-xs text-[#f6465d]">{errors.sku}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#929aa5]">
              Selling Price (₹, GST inclusive)
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={sellingPrice}
              onChange={(e) => setSellingPrice(e.target.value)}
              placeholder="e.g. 150.00"
              className="font-num min-h-[40px] w-full rounded-md border border-[#2b3139] bg-[#0b0e11] px-3 text-sm text-white focus:border-[#3b82f6] focus:outline-none"
            />
            {errors.sellingPrice && (
              <p className="mt-1 text-xs text-[#f6465d]">{errors.sellingPrice}</p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-[#2b3139] pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="min-h-[40px] rounded-md border border-[#2b3139] bg-[#2b3139] px-4 text-sm font-semibold text-[#eaecef] hover:bg-[#363d47]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-md bg-[#FCD535] px-5 text-sm font-semibold text-[#181a20] hover:bg-[#f0b90b] disabled:bg-[#3a3a1f] disabled:text-[#707a8a]"
            >
              {submitting && <Spinner size="sm" />}
              {isEdit ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
