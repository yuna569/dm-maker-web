"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

const pages = [
  { href: "/unsent", icon: "outbox", label: "미전송" },
  { href: "/not-read", icon: "mark_email_unread", label: "안읽음" },
  { href: "/positive", icon: "thumb_up", label: "긍정" },
  { href: "/negative", icon: "thumb_down", label: "부정" },
  { href: "/business", icon: "storefront", label: "사업자" },
];

export default function PageSelector() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const current = pages.find((p) => pathname.startsWith(p.href)) || pages[0];

  return (
    <div ref={ref} className="relative">
      <h2 className="text-xs font-semibold text-[#444748] uppercase tracking-widest mb-3 px-1">
        페이지
      </h2>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center justify-between px-4 py-2.5 rounded-xl border border-[#c4c7c7] bg-white text-[#111111] text-sm font-medium transition-colors hover:border-[#747878]"
      >
        <span className="flex items-center gap-2">
          <span className="material-symbols-outlined text-base">{current.icon}</span>
          {current.label}
        </span>
        <span
          className={`material-symbols-outlined text-[#747878] text-xl transition-transform ml-2 ${open ? "rotate-180" : ""}`}
        >
          expand_more
        </span>
      </button>

      {open ? (
        <ul className="absolute z-50 mt-1 min-w-full bg-white border border-[#c4c7c7] rounded-xl shadow-lg overflow-hidden">
          {pages.map((page) => {
            const isActive = pathname.startsWith(page.href);
            return (
              <li key={page.href}>
                <button
                  type="button"
                  onClick={() => {
                    router.push(page.href);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-4 py-2 text-sm transition-colors ${
                    isActive
                      ? "bg-[#f0efeb] font-semibold text-[#111111]"
                      : "text-[#444748] active:bg-[#f7f7f4]"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {isActive ? (
                      <span className="material-symbols-outlined text-base text-[#0f714c]">
                        check
                      </span>
                    ) : (
                      <span className="w-5" />
                    )}
                    <span className="material-symbols-outlined text-base">{page.icon}</span>
                    {page.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
