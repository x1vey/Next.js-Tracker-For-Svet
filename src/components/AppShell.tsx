"use client";

import { Sidebar } from "./Sidebar";
import { HelpCircle, Bell, Search as SearchIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const topNavItems = [
    { label: "Pipeline", href: "/pipeline" },
    { label: "Vault", href: "/vault" },
    { label: "Lab", href: "/lab" },
    { label: "UTM Tracker", href: "/generator" },
  ];

  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar />
      
      <div className="ml-[220px] flex-1 flex flex-col relative">
        {/* TopAppBar */}
        <header className="bg-[var(--surface)] fixed top-0 right-0 left-[220px] h-14 border-b border-[var(--border)] z-10 flex justify-center items-center px-6">
          <div className="w-full max-w-[860px] flex justify-between items-center">
            <div className="flex items-center gap-8">
              <span className="text-[16px] font-bold text-[var(--primary)]">Studio Alpha</span>
              <nav className="flex items-center gap-6">
                {topNavItems.map(item => {
                  const isActive = pathname === item.href;
                  return (
                    <Link 
                      key={item.label} 
                      href={item.href}
                      className={`text-[13px] font-medium transition-colors duration-150 py-4 ${
                        isActive 
                          ? "text-[var(--primary)] border-b-2 border-[var(--primary)]" 
                          : "text-[var(--on-surface-variant)] hover:text-[var(--primary)]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center gap-4">
              <button className="text-[var(--on-surface-variant)] hover:text-[var(--primary)] transition-colors">
                <Bell size={18} />
              </button>
              <button className="text-[var(--on-surface-variant)] hover:text-[var(--primary)] transition-colors">
                <HelpCircle size={18} />
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="mt-14 w-full flex flex-col items-center flex-1">
          <div className="w-full max-w-[860px] px-6 py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
