interface Stat {
  label: string;
  value: string;
  highlight?: boolean;
}

interface StatCardsProps {
  stats: Stat[];
}

export default function StatCards({ stats }: StatCardsProps) {
  return (
    <div className="hidden sm:grid sm:grid-cols-3 gap-4 mb-8">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={`p-5 rounded-xl flex flex-col gap-1 border border-[#d9d7cf] ${
            stat.highlight ? "bg-[#9bf1c4]" : "bg-white"
          }`}
        >
          <span
            className={`text-xs font-semibold uppercase tracking-wider ${
              stat.highlight ? "text-[#0f714c]" : "text-[#747878]"
            }`}
          >
            {stat.label}
          </span>
          <span
            className={`text-[32px] leading-[40px] font-semibold tracking-tight ${
              stat.highlight ? "text-[#0f714c]" : "text-[#111111]"
            }`}
          >
            {stat.value}
          </span>
        </div>
      ))}
    </div>
  );
}
