interface DetailCardProps {
  fullName: string;
  username: string;
  followersCount: string;
  postsCount: string;
  biography: string;
}

export default function DetailCard({
  fullName,
  username,
  followersCount,
  postsCount,
  biography,
}: DetailCardProps) {
  return (
    <section className="bg-white border border-[#d9d7cf] rounded-xl p-4 sm:p-6 mb-6">
      {/* Mobile: compact single row */}
      <div className="flex items-center gap-3 sm:hidden">
        <div className="min-w-0 flex-1">
          <h1 className="text-base font-semibold tracking-tight text-[#111111] truncate">
            {fullName}
          </h1>
          <p className="text-xs text-[#747878]">{username}</p>
        </div>
        <div className="flex items-center gap-3 shrink-0 text-xs text-[#444748]">
          <div className="text-center">
            <span className="block text-sm font-semibold text-[#111111]">{followersCount}</span>
            followers
          </div>
          <div className="w-px h-6 bg-[#c4c7c7]" />
          <div className="text-center">
            <span className="block text-sm font-semibold text-[#111111]">{postsCount}</span>
            posts
          </div>
        </div>
      </div>

      {/* Desktop: full centered layout */}
      <div className="hidden sm:block">
        <div className="flex flex-col items-center text-center w-full">
          <h1 className="text-2xl font-semibold tracking-tight text-[#111111] mb-0.5">
            {fullName}
          </h1>
          <p className="text-sm font-medium text-[#444748] mb-3">{username}</p>
          <div className="flex gap-4 mb-4 justify-center">
            <div>
              <span className="block text-lg font-semibold">{followersCount}</span>
              <span className="text-xs font-semibold text-[#444748] uppercase tracking-wider">
                Followers
              </span>
            </div>
            <div className="w-px h-8 bg-[#c4c7c7] self-center" />
            <div>
              <span className="block text-lg font-semibold">{postsCount}</span>
              <span className="text-xs font-semibold text-[#444748] uppercase tracking-wider">
                Posts
              </span>
            </div>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-[#c4c7c7]">
          <p className="text-sm text-[#444748] leading-relaxed whitespace-pre-wrap">
            {biography}
          </p>
        </div>
      </div>
    </section>
  );
}
