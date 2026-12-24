"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ChevronDown, FileText } from "lucide-react";
import type { NavItem } from "@/lib/editorial/navigation";

export interface DesktopNavDropdownProps {
  item: NavItem;
  isOpen: boolean;
  isActive: boolean;
  isChildActive: (href: string) => boolean;
  onToggle: () => void;
  onClose: () => void;
  onSelectLink: (destinationId: string, href: string) => void;
}

export default function DesktopNavDropdown({
  item,
  isOpen,
  isActive,
  isChildActive,
  onToggle,
  onClose,
  onSelectLink,
}: DesktopNavDropdownProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelId = `desktop-nav-panel-${item.id}`;
  const subItems = item.subItems ?? [];

  const primaryItems = subItems.filter((sub) => sub.group !== "archive");
  const archiveItems = subItems.filter((sub) => sub.group === "archive");
  const isServicesGroup = item.id === "servicos";
  const isGuidesGroup = item.id === "guias";

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className={`relative inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
          isActive || isOpen
            ? "text-white after:absolute after:bottom-1 after:left-3 after:right-3 after:h-0.5 after:bg-white/90"
            : "text-white/85 hover:text-white"
        }`}
      >
        <span>{item.label}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
            isOpen ? "rotate-180 text-white" : "text-white/70"
          }`}
          aria-hidden="true"
        />
      </button>

      {/* Links permanecem presentes no HTML para SEO/crawlers e são controlados via visibilidade + inert */}
      <div
        id={panelId}
        aria-hidden={!isOpen}
        inert={!isOpen ? true : undefined}
        className={`absolute left-0 top-full z-50 mt-2 origin-top-left rounded-xl border border-slate-200/90 bg-white text-[#0A2540] shadow-xl transition-all duration-150 ${
          isGuidesGroup
            ? "w-[420px]"
            : isServicesGroup
              ? "w-[320px]"
              : "w-[320px]"
        } ${
          isOpen
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-1 opacity-0 invisible"
        }`}
      >
        <div className="p-2.5">
          <ul
            className={
              isGuidesGroup ? "grid grid-cols-2 gap-1" : "space-y-1"
            }
          >
            {primaryItems.map((sub) => {
              const active = isChildActive(sub.href);
              return (
                <li key={sub.id}>
                  <Link
                    href={sub.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => {
                      onSelectLink(sub.id, sub.href);
                      onClose();
                    }}
                    className={`flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2540]/40 ${
                      active
                        ? "bg-slate-100 text-[#0A2540]"
                        : "hover:bg-slate-50 text-[#0A2540]"
                    }`}
                  >
                    {isServicesGroup && (
                      <span
                        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#0A2540]"
                        aria-hidden="true"
                      >
                        <FileText className="h-4 w-4" />
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold leading-snug text-[#0A2540]">
                        {sub.label}
                      </span>
                      {sub.description && (
                        <span className="mt-0.5 block text-xs leading-snug text-slate-600">
                          {sub.description}
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {archiveItems.length > 0 && (
          <div className="border-t border-slate-100 bg-slate-50/80 px-2.5 py-2 rounded-b-xl">
            <ul className="flex flex-wrap items-center gap-1">
              {archiveItems.map((sub) => {
                const active = isChildActive(sub.href);
                return (
                  <li key={sub.id}>
                    <Link
                      href={sub.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => {
                        onSelectLink(sub.id, sub.href);
                        onClose();
                      }}
                      className={`inline-flex min-h-[36px] items-center rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2540]/40 ${
                        active
                          ? "bg-[#0A2540] text-white"
                          : "text-slate-700 hover:bg-slate-200/70 hover:text-[#0A2540]"
                      }`}
                    >
                      {sub.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
