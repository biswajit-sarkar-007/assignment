export default function Spinner({ size = 'md', label = 'Loading...' }) {
  const dims = size === 'sm' ? 'h-4 w-4 border-2' : size === 'lg' ? 'h-8 w-8 border-2' : 'h-6 w-6 border-2';
  return (
    <div className="inline-flex items-center gap-2 text-[#929aa5]" role="status" aria-label={label}>
      <span
        className={`${dims} animate-spin rounded-full border-[#2b3139] border-t-[#FCD535]`}
      />
      {size !== 'sm' && <span className="text-sm">{label}</span>}
    </div>
  );
}
