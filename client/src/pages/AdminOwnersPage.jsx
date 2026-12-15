import { useEffect, useState } from 'react';
import api from '../api/client';
import { useToast } from '../context/toastContextValue';
import { formatINR } from '../utils/formatMoney';
import Spinner from '../components/Spinner';

export default function AdminOwnersPage() {
  const toast = useToast();
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/admin/owners')
      .then((res) => {
        if (active) setOwners(res.data.owners || []);
      })
      .catch((err) => {
        if (active) {
          toast.error(err.response?.data?.message || 'Unable to load owners');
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
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner size="lg" label="Loading owners..." />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white">Shop Owners (Admin)</h1>
        <p className="text-sm text-[#929aa5]">Overview of registered shop owners and stock value.</p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#2b3139] bg-[#1e2329]">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#2b3139] text-xs uppercase tracking-wider text-[#707a8a]">
              <th className="px-4 py-3 font-medium">Shop</th>
              <th className="px-4 py-3 font-medium">Owner</th>
              <th className="px-4 py-3 text-right font-medium">Products</th>
              <th className="px-4 py-3 text-right font-medium">Units</th>
              <th className="px-4 py-3 text-right font-medium">Stock Value</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2b3139]">
            {owners.map((o) => (
              <tr key={o.id} className="hover:bg-[#2b3139]/40">
                <td className="px-4 py-3 font-semibold text-white">{o.shopName}</td>
                <td className="px-4 py-3">
                  <div className="text-[#eaecef]">{o.name}</div>
                  <div className="text-xs text-[#707a8a]">{o.email}</div>
                </td>
                <td className="px-4 py-3 text-right font-num">{o.totalProducts}</td>
                <td className="px-4 py-3 text-right font-num">{o.totalUnits}</td>
                <td className="px-4 py-3 text-right font-num font-semibold text-[#FCD535]">
                  {formatINR(o.totalStockValue)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
