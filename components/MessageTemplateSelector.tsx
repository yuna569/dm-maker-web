"use client";

import { useState } from "react";

const templates = [
  { id: "A", label: "템플릿 A (프라이빗)", shortLabel: "A 프라이빗" },
  { id: "B", label: "템플릿 B (일반)", shortLabel: "B 일반" },
  { id: "C", label: "템플릿 C (매칭제안)", shortLabel: "C 매칭" },
] as const;

interface MessageTemplateSelectorProps {
  onSelect?: (templateId: "A" | "B" | "C") => void;
  value?: "A" | "B" | "C";
}

export default function MessageTemplateSelector({
  onSelect,
  value = "A",
}: MessageTemplateSelectorProps) {
  const [internalActive, setInternalActive] = useState<"A" | "B" | "C">(value);
  const active = value ?? internalActive;

  const handleSelect = (id: "A" | "B" | "C") => {
    setInternalActive(id);
    onSelect?.(id);
  };

  return (
    <div>
      <h2 className="text-xs font-semibold text-[#444748] uppercase tracking-widest mb-3 px-1">
        메시지 템플릿
      </h2>
      <div className="grid grid-cols-3 gap-2 bg-[#ebe7e6] p-1 rounded-xl">
        {templates.map((t) => {
          const isActive = active === t.id;
          return (
            <button
              key={t.id}
              onClick={() => handleSelect(t.id)}
              className={`text-xs sm:text-sm font-medium py-1.5 sm:py-2.5 rounded-lg transition-colors ${
                isActive
                  ? "bg-white text-[#111111] shadow-sm border border-[#c4c7c7]"
                  : "text-[#444748] hover:bg-[#f1edec]"
              }`}
            >
              <span className="sm:hidden">{t.shortLabel}</span>
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
