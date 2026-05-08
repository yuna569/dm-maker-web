 "use client";

interface SearchBarProps {
  onChange?: (value: string) => void;
  placeholder?: string;
  value?: string;
}

export default function SearchBar({
  onChange,
  placeholder = "인플루언서 검색...",
  value,
}: SearchBarProps) {
  return (
    <div className="mt-6 mb-8">
      <div className="relative group">
        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[#747878] group-focus-within:text-[#111111] transition-colors">
          search
        </span>
        <input
          className="w-full bg-white border border-[#d9d7cf] rounded-xl py-4 pl-12 pr-4 focus:ring-0 focus:border-[#111111] text-base outline-none transition-all placeholder:text-[#747878]/50"
          onChange={(event) => onChange?.(event.target.value)}
          placeholder={placeholder}
          type="text"
          value={value}
        />
      </div>
    </div>
  );
}
