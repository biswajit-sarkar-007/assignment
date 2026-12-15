import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import api from '../api/client';
import { useToast } from '../context/toastContextValue';
import { formatINR, mulDivRound } from '../utils/formatMoney';
import { GST_RATES } from '../utils/gst';
import StatCard from '../components/StatCard';
import MovementForm from '../components/MovementForm';
import MovementTable from '../components/MovementTable';
import Spinner from '../components/Spinner';

export default function ProductDetailPage() {
  const { id } = useParams();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [movements, setMovements] = useState([]);
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadMovements = useCallback(
    async (filterType) => {
      const params = filterType ? { type: filterType } : {};
      const res = await api.get(`/products/${id}/movements`, { params });
      setMovements(res.data.movements || []);
    },
    [id]
  );

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get(`/products/${id}`),
      api.get(`/products/${id}/movements`, {
        params: typeFilter ? { type: typeFilter } : {},
      }),
    ])
      .then(([prodRes, movRes]) => {
        if (!active) return;
        setProduct(prodRes.data.product);
        setMovements(movRes.data.movements || []);
      })
      .catch((err) => {
        if (active) {
          toast.error(err.response?.data?.message || 'Product not found');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, typeFilter, toast]);

  const handleRecordMovement = async (payload) => {
    setSubmitting(true);
    try {
      const res = await api.post(`/products/${id}/movements`, payload);
      setProduct(res.data.product);
      await loadMovements(typeFilter);
      toast.success('Movement recorded');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to record movement');
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner size="lg" label="Loading product details..." />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="rounded-xl border border-[#2b3139] bg-[#1e2329] p-8 text-center">
        <h1 className="text-xl font-bold text-white">Product Not Found</h1>
        <Link
          to="/products"
          className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#FCD535] px-4 text-sm font-semibold text-[#181a20]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Products
        </Link>
      </div>
    );
  }

  const isLow = product.quantity < product.lowStockThreshold;
  const avgCost =
    product.quantity > 0 ? mulDivRound(product.stockValue, 1, product.quantity) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#929aa5] hover:text-[#FCD535]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Products
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-white">{product.name}</h1>
            {isLow && (
              <span className="inline-flex items-center gap-1 rounded bg-[#f6465d]/15 px-2.5 py-1 text-xs font-semibold uppercase text-[#f6465d]">
                <AlertTriangle className="h-3.5 w-3.5" />
                Low Stock
              </span>
            )}
          </div>
          <p className="font-num mt-1 text-xs text-[#707a8a]">
            {product.sku} · {product.category} ({GST_RATES[product.category]}% GST inclusive) ·
            Threshold {product.lowStockThreshold}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Quantity"
          value={product.quantity}
          tone={isLow ? 'down' : 'up'}
          subtext={`Threshold: ${product.lowStockThreshold}`}
        />
        <StatCard
          label="Stock Value"
          value={formatINR(product.stockValue)}
          tone="primary"
        />
        <StatCard
          label="Average Cost"
          value={formatINR(avgCost)}
          subtext="Weighted average"
        />
        <StatCard label="Selling Price" value={formatINR(product.sellingPrice)} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <MovementForm
            product={product}
            onSubmit={handleRecordMovement}
            submitting={submitting}
          />
        </div>
        <div className="lg:col-span-8">
          <MovementTable
            movements={movements}
            typeFilter={typeFilter}
            onTypeFilterChange={setTypeFilter}
          />
        </div>
      </div>
    </div>
  );
}
