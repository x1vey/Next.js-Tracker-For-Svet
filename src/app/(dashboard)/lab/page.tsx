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
          The Thumbnail Lab is currently undergoing a visual overhaul. Check back soon!
        </p>
      </div>
    </div>
  );
}
