import Link from "next/link";

interface InfluencerCardProps {
  name: string;
  username: string;
  followers: string;
  category: string;
  href: string;
}

export default function InfluencerCard({
  name,
  username,
  followers,
  category,
  href,
}: InfluencerCardProps) {
  return (
    <Link
      href={href}
      className="bg-white border border-[#d9d7cf] p-4 rounded-xl flex items-center gap-4 hover:border-[#111111]/20 transition-all cursor-pointer"
    >
      <div className="flex-grow min-w-0">
        <div className="flex justify-between items-start mb-1">
          <h3 className="text-lg font-semibold truncate">{name}</h3>
          <span className="bg-[#f1f1ee] text-[#747878] border border-[#d9d7cf] text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
            Pending
          </span>
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          <span className="text-xs font-semibold text-[#747878]">
            {username}
          </span>
          <span className="text-xs font-semibold text-[#747878] flex items-center gap-1">
            <span className="material-symbols-outlined text-xs">group</span>
            {followers}
          </span>
          <span className="text-xs font-bold text-[#056c48]">{category}</span>
        </div>
      </div>
      <div className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-[#f1edec] transition-colors">
        <span className="material-symbols-outlined">chevron_right</span>
      </div>
    </Link>
  );
}
