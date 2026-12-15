import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useToast } from '../context/toastContextValue';

export default function ToastContainer() {
  const { toasts, dismiss } = useToast();
  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2">
      {toasts.map((t) => {
        const isSuccess = t.type === 'success';
        const isError = t.type === 'error';
        const borderClass = isSuccess
          ? 'border-[#0ecb81]/40'
          : isError
            ? 'border-[#f6465d]/40'
            : 'border-[#FCD535]/40';
        const Icon = isSuccess ? CheckCircle2 : isError ? AlertCircle : Info;
        const iconColor = isSuccess
          ? 'text-[#0ecb81]'
          : isError
            ? 'text-[#f6465d]'
            : 'text-[#FCD535]';

        return (
          <div
            key={t.id}
            role="alert"
            className={`flex items-start gap-3 rounded-lg border ${borderClass} bg-[#1e2329] p-3.5 text-sm text-[#eaecef]`}
          >
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} />
            <p className="flex-1 leading-snug">{t.message}</p>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              className="text-[#707a8a] hover:text-[#eaecef]"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
