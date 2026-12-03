"use client";

import React, { useEffect, useRef, useState } from "react";
import { Bell, Route } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { usePathname } from "next/navigation";
import Link from "next/link";

const pageLabels: Record<string, string> = {
  "/": "Dashboard",
  "/extraction": "Road extraction",
  "/graph": "Network healing",
  "/simulation": "Disaster simulation",
  "/reports": "Reports",
};

export default function Navbar() {
  const { notifications, markNotificationsRead } = useAppStore();
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationButtonRef = useRef<HTMLButtonElement>(null);
  const notificationPanelRef = useRef<HTMLDivElement>(null);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const pathname = usePathname();
  const pageLabel = pageLabels[pathname] ?? "Workspace";

  useEffect(() => {
    if (!showNotifications) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        notificationPanelRef.current?.contains(target) ||
        notificationButtonRef.current?.contains(target)
      ) {
        return;
      }

      setShowNotifications(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setShowNotifications(false);
      notificationButtonRef.current?.focus();
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showNotifications]);

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-border bg-surface px-4 select-none sm:px-6 print:hidden">
      <div className="flex min-w-0 items-center gap-3">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2"
          aria-label="Route Resilience home"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-on-primary">
            <Route className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[14px] font-semibold tracking-tight text-foreground">
              Route Resilience
            </span>
            <span className="mt-1 hidden text-[11px] text-muted sm:block">
              Geospatial operations
            </span>
          </span>
        </Link>

        <span className="hidden h-5 w-px bg-border lg:block" aria-hidden="true" />
        <nav aria-label="Breadcrumb" className="hidden min-w-0 lg:block">
          <ol className="flex items-center gap-2 text-[12px]">
            <li className="text-muted">Workspace</li>
            <li className="text-border-strong" aria-hidden="true">
              /
            </li>
            <li className="truncate font-medium text-foreground" aria-current="page">
              {pageLabel}
            </li>
          </ol>
        </nav>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <span className="hidden items-center gap-1.5 rounded-sm border border-border bg-surface-subtle px-2 py-1 text-[11px] font-medium text-muted md:inline-flex">
          <span className="status-dot bg-warning" aria-hidden="true" />
          Demo data
        </span>

        <div className="relative">
          <button
            id="notification-bell"
            ref={notificationButtonRef}
            type="button"
            aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
            aria-expanded={showNotifications}
            aria-haspopup="true"
            aria-controls="notification-panel"
            onClick={() => {
              setShowNotifications((open) => !open);
            }}
            className="relative flex h-8 w-8 items-center justify-center rounded-md border border-transparent text-muted transition-colors hover:border-border hover:bg-surface-subtle hover:text-foreground"
          >
            <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
            {unreadCount > 0 && (
              <span
                className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-danger ring-2 ring-surface"
                aria-hidden="true"
              />
            )}
          </button>

          {showNotifications && (
            <div
              id="notification-panel"
              ref={notificationPanelRef}
              role="region"
              aria-label="Notifications"
              className="absolute right-0 z-50 mt-2 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-lg border border-border-strong bg-surface"
            >
              <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2.5">
                <span className="text-[12px] font-semibold text-foreground">Notifications</span>
                {unreadCount > 0 ? (
                  <button
                    type="button"
                    onClick={() => markNotificationsRead()}
                    className="text-[11px] font-medium text-primary hover:text-primary-hover"
                  >
                    Mark all read
                  </button>
                ) : (
                  <span className="text-[11px] text-muted">All read</span>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="px-3 py-6 text-center text-[12px] text-muted">No notifications</p>
                ) : (
                  notifications.map((item) => (
                    <div
                      key={item.id}
                      className="flex gap-2.5 border-b border-border/70 px-3 py-2.5 last:border-0 hover:bg-surface-subtle"
                    >
                      <span
                        className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                          item.read ? "bg-border-strong" : "bg-primary"
                        }`}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="text-[12px] leading-4 text-foreground">{item.text}</p>
                        <p className="mt-1 font-mono text-[10px] text-muted">{item.time}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <span className="hidden h-5 w-px bg-border sm:block" aria-hidden="true" />

        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-surface-subtle font-mono text-[11px] font-semibold text-foreground">
            AB
          </span>
          <span className="hidden flex-col leading-none sm:flex">
            <span className="text-[12px] font-medium text-foreground">A. Bharat</span>
            <span className="mt-1 text-[10px] text-muted">Analyst</span>
          </span>
        </div>
      </div>
    </header>
  );
}
