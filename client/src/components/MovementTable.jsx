import { formatINR } from '../utils/formatMoney';

const formatIstDateTime = (iso) => {
  const d = new Date(iso);
  const ist = new Date(d.getTime() + 330 * 60 * 1000);
  const ymd = ist.toISOString().slice(0, 10);
  const hm = ist.toISOString().slice(11, 16);
  return `${ymd} ${hm} IST`;
};

const TYPE_STYLES = {
  in: 'bg-[#0ecb81]/15 text-[#0ecb81]',
  sale: 'bg-[#FCD535]/15 text-[#FCD535]',
  adjustment: 'bg-[#2b3139] text-[#eaecef]',
};

export default function MovementTable({ movements, typeFilter, onTypeFilterChange }) {
  return (
    <div className="rounded-xl border border-[#2b3139] bg-[#1e2329] p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-base font-semibold text-white">Movement History</h2>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: '', label: 'All' },
            { id: 'in', label: 'Stock In' },
            { id: 'sale', label: 'Sale' },
            { id: 'adjustment', label: 'Adjustment' },
          ].map((opt) => (
            <button
              key={opt.id || 'all'}
              type="button"
              onClick={() => onTypeFilterChange(opt.id)}
              className={`min-h-[34px] rounded-md px-3 text-xs font-medium ${
                typeFilter === opt.id
                  ? 'bg-[#FCD535] font-semibold text-[#181a20]'
                  : 'border border-[#2b3139] bg-[#0b0e11] text-[#929aa5] hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {movements.length === 0 ? (
        <p className="mt-6 rounded-lg border border-dashed border-[#2b3139] p-6 text-center text-sm text-[#707a8a]">
          No movements recorded yet.
        </p>
      ) : (
        <>
          <div className="mt-4 hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#2b3139] text-xs uppercase tracking-wider text-[#707a8a]">
                  <th className="py-2.5 pr-3 font-medium">Date</th>
                  <th className="px-3 py-2.5 font-medium">Type</th>
                  <th className="px-3 py-2.5 text-right font-medium">Qty</th>
                  <th className="px-3 py-2.5 text-right font-medium">Details</th>
                  <th className="px-3 py-2.5 text-right font-medium">Value Change</th>
                  <th className="py-2.5 pl-3 font-medium">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2b3139]">
                {movements.map((m) => (
                  <tr key={m._id} className="hover:bg-[#2b3139]/40">
                    <td className="whitespace-nowrap py-3 pr-3 font-num text-xs text-[#929aa5]">
                      {formatIstDateTime(m.createdAt)}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`inline-block rounded px-2 py-0.5 text-xs font-semibold uppercase ${
                          TYPE_STYLES[m.type] || TYPE_STYLES.adjustment
                        }`}
                      >
                        {m.type}
                      </span>
                    </td>
                    <td
                      className={`px-3 py-3 text-right font-num font-semibold ${
                        m.quantity > 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'
                      }`}
                    >
                      {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                    </td>
                    <td className="px-3 py-3 text-right font-num text-xs text-[#929aa5]">
                      {m.type === 'in' && m.unitCost !== undefined && (
                        <span>Cost {formatINR(m.unitCost)}/u</span>
                      )}
                      {m.type === 'sale' && (
                        <div>
                          <div>
                            Tax {formatINR(m.taxable)} · GST {formatINR(m.gst)}
                          </div>
                          <div
                            className={
                              m.profit >= 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'
                            }
                          >
                            Profit {formatINR(m.profit)}
                          </div>
                        </div>
                      )}
                      {m.type === 'adjustment' && <span>—</span>}
                    </td>
                    <td
                      className={`px-3 py-3 text-right font-num font-semibold ${
                        m.valueChange >= 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'
                      }`}
                    >
                      {m.valueChange > 0 ? `+${formatINR(m.valueChange)}` : formatINR(m.valueChange)}
                    </td>
                    <td className="py-3 pl-3 text-xs text-[#929aa5]">{m.note || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 space-y-2.5 md:hidden">
            {movements.map((m) => (
              <div
                key={m._id}
                className="rounded-lg border border-[#2b3139] bg-[#0b0e11] p-3 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`rounded px-2 py-0.5 font-semibold uppercase ${
                      TYPE_STYLES[m.type] || TYPE_STYLES.adjustment
                    }`}
                  >
                    {m.type}
                  </span>
                  <span className="font-num text-[#707a8a]">
                    {formatIstDateTime(m.createdAt)}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span
                    className={`font-num text-sm font-semibold ${
                      m.quantity > 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'
                    }`}
                  >
                    Qty: {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                  </span>
                  <span
                    className={`font-num text-sm font-semibold ${
                      m.valueChange >= 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'
                    }`}
                  >
                    {m.valueChange > 0 ? `+${formatINR(m.valueChange)}` : formatINR(m.valueChange)}
                  </span>
                </div>
                {m.type === 'sale' && (
                  <p className="font-num mt-1 text-[#929aa5]">
                    Taxable {formatINR(m.taxable)} · GST {formatINR(m.gst)} · Profit{' '}
                    <span className={m.profit >= 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'}>
                      {formatINR(m.profit)}
                    </span>
                  </p>
                )}
                {m.note && <p className="mt-1 text-[#707a8a]">{m.note}</p>}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
