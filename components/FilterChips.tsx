"use client";

import { useState } from "react";

const filters = [
  { label: "전체", variant: "primary" },
  { label: "읽음", variant: "default" },
  { label: "안읽음", variant: "default" },
  { label: "긍정", variant: "positive" },
  { label: "부정", variant: "default" },
] as const;

interface FilterChipsProps {
  onFilterChange?: (filter: string) => void;
}

export default function FilterChips({ onFilterChange }: FilterChipsProps) {
  const [active, setActive] = useState("전체");

  const handleClick = (label: string) => {
    setActive(label);
    onFilterChange?.(label);
  };

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
      {filters.map((filter) => {
        const isActive = active === filter.label;
        let className =
          "whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-colors";

        if (isActive && filter.variant === "primary") {
          className += " bg-[#111111] text-white";
        } else if (isActive && filter.variant === "positive") {
          className += " bg-[#9bf1c4] text-[#0f714c] border border-[#d9d7cf]";
        } else if (isActive) {
          className += " bg-[#111111] text-white";
        } else {
          className +=
            " bg-[#ebe7e6] text-[#444748] border border-[#d9d7cf] hover:bg-[#e5e2e1]";
        }

        return (
          <button
            key={filter.label}
            className={className}
            onClick={() => handleClick(filter.label)}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
}
