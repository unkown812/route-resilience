"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ScanLine, Network, ShieldAlert, FileText } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { getDatasetMeta } from "@/lib/datasets";

const items = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Road extraction", href: "/extraction", icon: ScanLine },
  { name: "Network healing", href: "/graph", icon: Network },
  { name: "Disaster simulation", href: "/simulation", icon: ShieldAlert },
  { name: "Reports", href: "/reports", icon: FileText },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { selectedDataset } = useAppStore();
  const dataset = getDatasetMeta(selectedDataset);

  return (
    <>
      <nav
        aria-label="Primary"
        className="shrink-0 overflow-x-auto border-b border-border bg-surface lg:hidden print:hidden"
      >
        <ul className="flex min-w-max">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-[12px] font-medium transition-colors ${
                    isActive
                      ? "border-primary text-primary"
                      : "border-transparent text-muted hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <aside className="hidden w-[232px] shrink-0 flex-col justify-between bg-rail text-rail-muted lg:flex print:hidden">
        <div className="p-3">
          <p className="px-3 pb-2 pt-1 text-[10px] font-medium uppercase tracking-[0.12em] text-rail-muted/70">
            Workspace
          </p>
          <ul className="flex flex-col gap-0.5">
            {items.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative flex h-9 items-center gap-2.5 rounded-md px-3 text-[13px] font-medium transition-colors ${
                      isActive
                        ? "bg-white/[0.08] text-rail-active"
                        : "text-rail-muted hover:bg-white/[0.05] hover:text-rail-active"
                    }`}
                  >
                    {isActive && (
                      <span
                        className="absolute left-0 h-4 w-0.5 rounded-full bg-[#60a5fa]"
                        aria-hidden="true"
                      />
                    )}
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="border-t border-white/10 p-4">
          <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-rail-muted/70">
            Active region
          </p>
          <p className="mt-1.5 text-[12px] font-medium text-rail-active">{dataset.label}</p>
          <p className="mt-1 font-mono text-[10px] text-rail-muted">{dataset.source}</p>
          <div className="mt-3 flex items-center gap-1.5 border-t border-white/10 pt-3 text-[10px] text-rail-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-[#fbbf24]" aria-hidden="true" />
            Mock API · static data
          </div>
        </div>
      </aside>
    </>
  );
}
