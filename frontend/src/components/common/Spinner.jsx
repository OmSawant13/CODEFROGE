import { Loader2 } from 'lucide-react';

export default function Spinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-content-secondary">
      <Loader2 className="h-6 w-6 animate-spin text-emerald-500" aria-hidden="true" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
