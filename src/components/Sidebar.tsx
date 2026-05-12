"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { 
  LayoutDashboard, 
  Kanban, 
  BarChart3, 
  MessageSquare, 
  Subtitles, 
  Settings, 
  Plus,
  Video,
  FileText,
  Image as ImageIcon,
  Link as LinkIcon
} from "lucide-react";

export function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { label: "Dashboard", href: "/", icon: LayoutDashboard },
    { label: "UTM Tracker", href: "/generator", icon: LinkIcon },
    { label: "Analytics", href: "/videos", icon: BarChart3 },
  ];

  return (
    <aside className="bg-[var(--surface)] border-r border-[var(--border)] h-screen w-[220px] fixed left-0 top-0 flex flex-col py-6 z-20">
      {/* Header / Brand */}
      <div className="px-4 mb-8 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-[var(--surface-container-highest)] border border-[var(--border)] overflow-hidden">
          <img 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuA1pmE-sQVdd2NHFSS7AzRWwGpnJbbH5gMZb0CKJKeVPJgvmu5N73rtYwz8UhmsoCIs8P33bP5lAuXKFNINlz4KX9jjy0ccsTNokPfNSWhhmXmHPwLiJXsLjbutdyPxNuNI5vnWKBtf1kHft2stBqAI5imQWyNhC1dUaxckTauz-V_EH9YAh3AgelW0KLuaDlUQSqMX8qqlu7LfpZIax1Z_SSfdA0ISu6tTtjitPFp2Z3MMygnEJLHsALy4UyTTHWDwk8edMS25Kw" 
            alt="Profile" 
            className="w-full h-full object-cover"
          />
        </div>
        <div>
          <h1 className="text-[14px] font-bold text-[var(--primary)] leading-tight">Creator Studio</h1>
          <p className="text-[11px] text-[var(--on-surface-variant)] uppercase font-medium opacity-60">Internal Tool</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 flex flex-col px-2 gap-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded text-[13px] font-medium transition-colors duration-150 ${
                isActive 
                  ? "bg-[var(--surface-container-low)] border-l-2 border-[var(--primary)] text-[var(--on-surface)]" 
                  : "text-[var(--on-surface-variant)] hover:bg-[var(--surface-container-lowest)] hover:text-[var(--on-surface)]"
              }`}
            >
              <span>{item.label}</span>
            </Link>
          );
        })}

        <Link
          href="/settings"
          className="flex items-center gap-3 px-3 py-2 rounded text-[13px] font-medium transition-colors duration-150 text-[var(--on-surface-variant)] hover:bg-[var(--surface-container-lowest)] mt-auto"
        >
          <span>Settings</span>
        </Link>
      </nav>

    </aside>
  );
}
