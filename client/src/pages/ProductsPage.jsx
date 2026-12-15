import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, PackageOpen } from 'lucide-react';
import api from '../api/client';
import { useToast } from '../context/toastContextValue';
import FilterBar from '../components/FilterBar';
import ProductTable from '../components/ProductTable';
import ProductForm from '../components/ProductForm';
import ConfirmDialog from '../components/ConfirmDialog';
import Spinner from '../components/Spinner';

export default function ProductsPage() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [lowStock, setLowStock] = useState(searchParams.get('lowStock') === 'true');
  const [page, setPage] = useState(1);

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (category) params.category = category;
      if (lowStock) params.lowStock = 'true';

      const res = await api.get('/products', { params });
      setProducts(res.data.products || []);
      setTotal(res.data.total ?? 0);
      setPages(res.data.pages ?? 1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, lowStock, page, toast]);

  useEffect(() => {
    let active = true;
    const params = { page, limit: 20 };
    if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
    if (category) params.category = category;
    if (lowStock) params.lowStock = 'true';

    api
      .get('/products', { params })
      .then((res) => {
        if (!active) return;
        setProducts(res.data.products || []);
        setTotal(res.data.total ?? 0);
        setPages(res.data.pages ?? 1);
      })
      .catch((err) => {
        if (active) {
          toast.error(err.response?.data?.message || 'Failed to load products');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedSearch, category, lowStock, page, toast]);

  const handleLowStockToggle = (next) => {
    setLowStock(next);
    setPage(1);
    const nextParams = new URLSearchParams(searchParams);
    if (next) nextParams.set('lowStock', 'true');
    else nextParams.delete('lowStock');
    setSearchParams(nextParams, { replace: true });
  };

  const handleCategoryChange = (nextCat) => {
    setCategory(nextCat);
    setPage(1);
  };

  const handleSaveProduct = async (payload) => {
    setSubmitting(true);
    try {
      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, payload);
        toast.success('Product updated');
      } else {
        await api.post('/products', payload);
        toast.success('Product created');
      }
      setFormOpen(false);
      setEditingProduct(null);
      await fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${deleteTarget._id}`);
      toast.success(`Deleted ${deleteTarget.name}`);
      setDeleteTarget(null);
      await fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete product');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Products</h1>
          <p className="text-sm text-[#929aa5]">
            <span className="font-num">{total}</span> item{total === 1 ? '' : 's'} matching filters
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingProduct(null);
            setFormOpen(true);
          }}
          className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-md bg-[#FCD535] px-4 text-sm font-semibold text-[#181a20] hover:bg-[#f0b90b]"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={handleCategoryChange}
        lowStock={lowStock}
        onLowStockChange={handleLowStockToggle}
      />

      {loading ? (
        <div className="flex min-h-[30vh] items-center justify-center">
          <Spinner size="lg" label="Loading products..." />
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#2b3139] bg-[#1e2329] px-6 py-12 text-center">
          <PackageOpen className="h-10 w-10 text-[#707a8a]" />
          <h2 className="mt-3 text-base font-semibold text-white">No products found</h2>
          <p className="mt-1 max-w-sm text-sm text-[#929aa5]">
            {search || category || lowStock
              ? 'Try clearing your search or filter settings.'
              : 'Add your first product to start tracking stock and sales.'}
          </p>
          {!search && !category && !lowStock && (
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setFormOpen(true);
              }}
              className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#FCD535] px-4 text-sm font-semibold text-[#181a20]"
            >
              <Plus className="h-4 w-4" />
              Add First Product
            </button>
          )}
        </div>
      ) : (
        <>
          <ProductTable
            products={products}
            onEdit={(p) => {
              setEditingProduct(p);
              setFormOpen(true);
            }}
            onDelete={(p) => setDeleteTarget(p)}
          />

          {pages > 1 && (
            <div className="flex items-center justify-between rounded-xl border border-[#2b3139] bg-[#1e2329] px-4 py-3 text-sm">
              <span className="font-num text-xs text-[#929aa5]">
                Page {page} of {pages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="min-h-[36px] rounded border border-[#2b3139] bg-[#0b0e11] px-3 text-xs font-medium text-[#eaecef] disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= pages}
                  onClick={() => setPage((p) => p + 1)}
                  className="min-h-[36px] rounded border border-[#2b3139] bg-[#0b0e11] px-3 text-xs font-medium text-[#eaecef] disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {formOpen && (
        <ProductForm
          key={editingProduct?._id || 'new'}
          initialProduct={editingProduct}
          onSubmit={handleSaveProduct}
          onClose={() => {
            setFormOpen(false);
            setEditingProduct(null);
          }}
          submitting={submitting}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Product"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.name}" (${deleteTarget.sku})? All movement history for this product will also be permanently removed.`
            : ''
        }
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
