"use client";

import { useState } from "react";

interface ReadStatusToggleProps {
  defaultValue?: "읽음" | "안읽음";
  onChange?: (status: "읽음" | "안읽음") => void;
  value?: "읽음" | "안읽음";
}

export default function ReadStatusToggle({
  defaultValue = "읽음",
  onChange,
  value,
}: ReadStatusToggleProps) {
  const [internalStatus, setInternalStatus] = useState(defaultValue);
  const status = value ?? internalStatus;

  const handleChange = (value: "읽음" | "안읽음") => {
    setInternalStatus(value);
    onChange?.(value);
  };

  return (
    <div className="bg-white border border-[#d9d7cf] rounded-xl p-5">
      <label className="text-xs font-semibold text-[#868381] uppercase block mb-4">
        읽음 상태 관리
      </label>
      <div className="flex p-1 bg-[#ebe7e6] rounded-lg gap-1">
        {(["읽음", "안읽음"] as const).map((value) => (
          <button
            key={value}
            onClick={() => handleChange(value)}
            className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${
              status === value
                ? "bg-white text-[#111111] shadow-sm border border-[#d9d7cf]"
                : "text-[#444748] hover:bg-white"
            }`}
          >
            {value}
          </button>
        ))}
      </div>
    </div>
  );
}
