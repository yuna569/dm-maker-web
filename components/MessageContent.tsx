"use client";

import { useEffect, useState } from "react";

interface MessageContentProps {
  content: string;
}

export default function MessageContent({ content }: MessageContentProps) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    setCollapsed(mq.matches);
  }, []);

  return (
    <div className="bg-white border border-[#d9d7cf] rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setCollapsed(!collapsed)}
        className="w-full bg-[#f7f3f2] px-4 py-2 border-b border-[#c4c7c7] flex items-center justify-between sm:pointer-events-none"
      >
        <span className="text-xs font-semibold text-[#444748]">
          Generated Message Content
        </span>
        <span className="material-symbols-outlined text-sm text-[#747878] sm:hidden">
          {collapsed ? "expand_more" : "expand_less"}
        </span>
      </button>
      <div className={`p-6 bg-white min-h-[200px] ${collapsed ? "hidden sm:block" : ""}`}>
        <p className="text-sm text-[#111111] leading-relaxed whitespace-pre-wrap">
          {content}
        </p>
      </div>
    </div>
  );
}
