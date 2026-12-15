export default function StatCard({ label, value, subtext, tone = 'default', icon: Icon }) {
  const valueColor =
    tone === 'primary'
      ? 'text-[#FCD535]'
      : tone === 'up'
        ? 'text-[#0ecb81]'
        : tone === 'down'
          ? 'text-[#f6465d]'
          : 'text-white';

  return (
    <div className="rounded-xl border border-[#2b3139] bg-[#1e2329] p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wider text-[#707a8a]">
          {label}
        </span>
        {Icon && <Icon className="h-4 w-4 text-[#707a8a]" />}
      </div>
      <div className={`mt-2 font-num text-2xl font-bold tracking-tight sm:text-[28px] ${valueColor}`}>
        {value}
      </div>
      {subtext && <p className="mt-1 text-xs text-[#929aa5]">{subtext}</p>}
    </div>
  );
}
