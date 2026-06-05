"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Dashboard", icon: "◈" },
  { href: "/tasks", label: "Tasks", icon: "⚡" },
  { href: "/calendar", label: "Calendar", icon: "◷" },
  { href: "/projects", label: "Projects", icon: "◇" },
  { href: "/health", label: "Health", icon: "♥" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 h-screen fixed left-0 top-0 border-r border-border/50 bg-[#0c1220] flex flex-col">
      {/* Brand Block */}
      <div className="p-5 border-b border-border/30">
        <div className="rounded-lg border border-cyan-500/20 bg-cyan-500/5 px-4 py-3 text-center">
          <div className="text-[10px] font-bold tracking-[0.2em] text-cyan-400/80 uppercase">
            Nexus
          </div>
          <div className="text-xs font-bold tracking-widest text-foreground uppercase mt-0.5">
            Mission Control
          </div>
        </div>
        <div className="flex items-center justify-center gap-2 mt-3">
          <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_rgba(52,211,153,0.6)]" />
          <span className="text-[10px] tracking-wider text-emerald-400/80 uppercase">Nexus Online</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        {NAV.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                isActive
                  ? "bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.1)]"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
              }`}
            >
              <span className="text-base">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
              {isActive && (
                <div className="ml-auto h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_4px_rgba(6,182,212,0.8)]" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Status */}
      <div className="p-4 border-t border-border/30">
        <div className="text-[10px] text-muted-foreground/60 text-center tracking-wider uppercase">
          OpenClaw Runtime
        </div>
        <div className="text-[10px] text-muted-foreground/40 text-center mt-1 font-mono">
          v2.6.0 · 65 sessions
        </div>
      </div>
    </aside>
  );
}
