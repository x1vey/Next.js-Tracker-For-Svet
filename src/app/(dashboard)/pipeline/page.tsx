import { Construction } from "lucide-react";

export default function UnderConstruction() {
  return (
    <div className="h-[60vh] flex flex-col items-center justify-center space-y-6 animate-in fade-in duration-700">
      <div className="w-20 h-20 rounded-2xl bg-[var(--surface-container-high)] flex items-center justify-center text-[var(--primary)] shadow-sm border border-[var(--border)]">
        <Construction size={40} className="opacity-80" />
      </div>
      <div className="text-center space-y-2">
        <h2 className="text-[24px] font-bold text-[var(--on-surface)] tracking-tight">Under Construction</h2>
        <p className="text-[14px] text-[var(--on-surface-variant)] opacity-60 max-w-[300px]">
          We're building something special here. This module will be available in the next update.
        </p>
      </div>
      <div className="pt-4">
        <div className="px-4 py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[11px] font-bold uppercase tracking-widest text-[var(--on-surface-variant)] opacity-40">
          Coming Q3 2026
        </div>
      </div>
    </div>
  );
}
