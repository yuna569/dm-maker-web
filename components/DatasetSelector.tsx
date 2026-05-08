"use client";

import { useEffect, useRef, useState } from "react";

export type Dataset = {
  name: string | null;
  sent: number;
  total: number;
  unsent: number;
};

interface DatasetSelectorProps {
  datasets: Dataset[];
  onChange: (sourceFile: string | null) => void;
  value: string | null;
}

export default function DatasetSelector({
  datasets,
  onChange,
  value,
}: DatasetSelectorProps) {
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

  if (datasets.length === 0) return null;

  const selected = value
    ? datasets.find((ds) => ds.name === value)
    : null;
  const selectedLabel = selected ? selected.name || "분류없음" : "전체";

  const allOption = { name: null, label: "전체", unsent: 0, total: 0 } as const;
  const items = [
    allOption,
    ...datasets.map((ds) => ({
      name: ds.name,
      label: ds.name || "분류없음",
      unsent: ds.unsent,
      total: ds.total,
    })),
  ];

  return (
    <div ref={ref} className="relative">
      <h2 className="text-xs font-semibold text-[#444748] uppercase tracking-widest mb-3 px-1">
        데이터셋
      </h2>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center justify-between px-4 py-2.5 rounded-xl border border-[#c4c7c7] bg-white text-[#111111] text-sm font-medium transition-colors hover:border-[#747878]"
      >
        <span>{selectedLabel}</span>
        <span
          className={`material-symbols-outlined text-[#747878] text-xl transition-transform ${open ? "rotate-180" : ""}`}
        >
          expand_more
        </span>
      </button>

      {open ? (
        <ul className="absolute z-50 mt-1 min-w-full bg-white border border-[#c4c7c7] rounded-xl shadow-lg overflow-hidden max-h-48 overflow-y-auto">
          {items.map((item) => {
            const isActive = item.name === value;
            return (
              <li key={item.name ?? "__all__"}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(item.name);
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
                    {item.label}
                  </span>
                  {item.name !== null ? (
                    <span className="text-xs text-[#747878]">
                      {item.unsent}/{item.total}
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
