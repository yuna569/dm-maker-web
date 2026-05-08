"use client";

import { useState } from "react";

type Props = {
  onSubmit: (name: string) => void;
};

export default function WorkerNameInput({ onSubmit }: Props) {
  const [value, setValue] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (trimmed) onSubmit(trimmed);
  };

  return (
    <div className="min-h-dvh bg-[#f7f7f4] flex items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-white rounded-xl border border-[#d9d7cf] p-6 space-y-4"
      >
        <h1 className="text-lg font-semibold text-[#111111] text-center">
          워커 이름 입력
        </h1>
        <p className="text-sm text-[#747878] text-center">
          DM 전송 작업에 사용할 이름을 입력하세요.
        </p>
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="예: 윤아"
          autoFocus
          className="w-full border border-[#d9d7cf] rounded-lg px-4 py-3 text-sm text-[#111111] placeholder-[#747878] focus:outline-none focus:ring-2 focus:ring-[#111111]/20"
        />
        <button
          type="submit"
          disabled={!value.trim()}
          className="w-full bg-[#111111] text-white py-3 rounded-xl text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] transition-all"
        >
          시작하기
        </button>
      </form>
    </div>
  );
}
