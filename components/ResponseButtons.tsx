"use client";

import { useState } from "react";

type ResponseType = "긍정" | "부정";

interface ResponseButtonsProps {
  defaultValue?: ResponseType;
  onChange?: (response: ResponseType) => void;
  value?: ResponseType | null;
}

const options: { value: ResponseType; icon: string; filled?: boolean }[] = [
  { value: "긍정", icon: "check_circle", filled: true },
  { value: "부정", icon: "cancel" },
];

export default function ResponseButtons({
  defaultValue,
  onChange,
  value,
}: ResponseButtonsProps) {
  const [internalActive, setInternalActive] = useState<ResponseType | null>(defaultValue ?? null);
  const active = value !== undefined ? value : internalActive;

  const handleSelect = (value: ResponseType) => {
    setInternalActive(value);
    onChange?.(value);
  };

  return (
    <div className="bg-white border border-[#d9d7cf] rounded-xl p-5">
      <label className="text-xs font-semibold text-[#868381] uppercase block mb-4">
        최종 결과
      </label>
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        {options.map((opt) => {
          const isActive = active === opt.value;
          return (
            <button
              key={opt.value}
              onClick={() => handleSelect(opt.value)}
              className={`py-2.5 rounded-lg text-sm font-medium flex flex-col items-center gap-1 transition-all border ${
                isActive && opt.value === "긍정"
                  ? "bg-[#9bf1c4] text-[#0f714c] border-[#056c48] font-bold"
                  : isActive && opt.value === "부정"
                    ? "bg-[#ffdad6] text-[#ba1a1a] border-[#ba1a1a] font-bold"
                    : isActive
                      ? "bg-[#ebe7e6] text-[#111111] border-[#111111] font-bold"
                      : "bg-white text-[#444748] border-[#d9d7cf] hover:border-zinc-500"
              }`}
            >
              <span
                className="material-symbols-outlined"
                style={
                  isActive && opt.filled
                    ? { fontVariationSettings: "'FILL' 1" }
                    : undefined
                }
              >
                {opt.icon}
              </span>
              {opt.value}
            </button>
          );
        })}
      </div>
    </div>
  );
}
