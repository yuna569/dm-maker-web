interface StatusOption {
  icon: string;
  label: string;
  hoverClass: string;
}

const options: StatusOption[] = [
  {
    icon: "done_all",
    label: "전송 완료",
    hoverClass:
      "group-hover:bg-[#9bf1c4] group-hover:border-[#0f714c] [&>.material-symbols-outlined]:group-hover:text-[#0f714c]",
  },
  {
    icon: "business_center",
    label: "사업자",
    hoverClass:
      "group-hover:bg-[#e5e2e1] group-hover:border-[#111111] [&>.material-symbols-outlined]:group-hover:text-[#111111]",
  },
];

interface StatusButtonsProps {
  onSelect?: (label: string) => void;
  pendingLabel?: string | null;
  labels?: [string, string];
}

export default function StatusButtons({
  onSelect,
  pendingLabel = null,
  labels,
}: StatusButtonsProps) {
  const displayOptions = labels
    ? options.map((opt, i) => ({ ...opt, label: labels[i] }))
    : options;

  return (
    <section className="mt-8">
      <h2 className="text-xs font-semibold text-[#444748] uppercase tracking-widest mb-3 px-1 text-center">
        상태 변경
      </h2>
      <div className="flex justify-center gap-3">
        {displayOptions.map((opt) => (
          <button
            key={opt.label}
            className="flex flex-col items-center gap-1 group"
            onClick={() => onSelect?.(opt.label)}
          >
            <div
              className={`w-14 h-14 rounded-full border border-[#c4c7c7] bg-white flex items-center justify-center transition-all ${opt.hoverClass}`}
            >
              <span className="material-symbols-outlined text-[#111111]">
                {opt.icon}
              </span>
            </div>
            <span className="text-xs font-semibold text-[#444748]">
              {opt.label}
            </span>
          </button>
        ))}
      </div>
      {pendingLabel ? (
        <p className="mt-4 text-center text-xs font-medium text-[#747878]">
          현재 상태: {pendingLabel}
        </p>
      ) : null}
    </section>
  );
}
