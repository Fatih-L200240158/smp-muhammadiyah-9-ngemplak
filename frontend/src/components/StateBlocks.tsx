import { AlertCircle, Inbox } from 'lucide-react';

export function LoadingBlock({ label = 'Memuat data...' }: { label?: string }) {
  return (
    <div className="py-16 text-center" role="status" aria-live="polite">
      <div className="inline-block w-6 h-6 border-2 border-[#DED8CD] border-t-[#0B3C78] rounded-full animate-spin mb-3" />
      <p className="text-sm text-[#57534E]">{label}</p>
    </div>
  );
}

export function ErrorBlock({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      className="py-12 px-6 border border-[#DED8CD] bg-white text-center max-w-xl mx-auto"
      role="alert"
    >
      <AlertCircle className="w-6 h-6 text-[#9A3412] mx-auto mb-3 stroke-[1.75]" aria-hidden="true" />
      <p className="text-sm text-[#1C1917] font-medium mb-1">Data belum dapat dimuat</p>
      <p className="text-sm text-[#57534E] mb-5">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-4 py-2 text-xs font-semibold text-white bg-[#0B3C78] hover:bg-[#082D5B] transition-colors whitespace-nowrap"
        >
          Coba Lagi
        </button>
      )}
    </div>
  );
}

export function EmptyBlock({ title, description }: { title: string; description?: string }) {
  return (
    <div className="py-14 px-6 border border-[#DED8CD] bg-white/70 text-center">
      <Inbox className="w-6 h-6 text-[#78716C] mx-auto mb-3 stroke-[1.5]" aria-hidden="true" />
      <p className="text-sm font-medium text-[#1C1917]">{title}</p>
      {description && <p className="text-sm text-[#57534E] mt-1">{description}</p>}
    </div>
  );
}
