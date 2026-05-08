import Link from "next/link";

type ResponseStatus = "positive" | "read" | "unread" | "negative";

interface SentCardProps {
  id: string;
  name: string;
  category: string;
  followers: string;
  status: ResponseStatus;
  timestamp: string;
  message: string;
}

const statusConfig: Record<
  ResponseStatus,
  { label: string; icon: string; className: string; filled?: boolean }
> = {
  positive: {
    label: "긍정 답변",
    icon: "check_circle",
    className: "text-[#0f714c] bg-[#9bf1c4]",
    filled: true,
  },
  read: {
    label: "읽음",
    icon: "visibility",
    className: "text-[#444748] bg-[#ebe7e6]",
  },
  unread: {
    label: "안읽음",
    icon: "mail",
    className: "text-[#747878] bg-[#f1edec] border border-[#d9d7cf]",
  },
  negative: {
    label: "부정",
    icon: "cancel",
    className: "text-[#ba1a1a] bg-[#ffdad6]",
    filled: true,
  },
};

export default function SentCard({
  id,
  name,
  category,
  followers,
  status,
  timestamp,
  message,
}: SentCardProps) {
  const config = statusConfig[status];
  const isPositive = status === "positive";
  const isUnread = status === "unread";

  return (
    <Link
      href={`/sent/${id}`}
      className={`bg-white border rounded-xl p-4 flex flex-col gap-4 transition-all ${
        isPositive
          ? "border-[#056c48]/30 shadow-sm hover:border-[#056c48]/50"
          : "border-[#d9d7cf] hover:border-[#111111]/20"
      } ${isUnread ? "opacity-80" : ""}`}
    >
      {/* Header */}
      <div className="flex justify-between items-start gap-2">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold text-[#111111] truncate">{name}</h3>
          <p className="text-xs font-semibold text-[#747878]">
            {category} • {followers}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span
            className={`flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full ${config.className}`}
          >
            <span
              className="material-symbols-outlined text-[14px]"
              style={
                config.filled
                  ? { fontVariationSettings: "'FILL' 1" }
                  : undefined
              }
            >
              {config.icon}
            </span>
            {config.label}
          </span>
          <span className="text-[11px] text-[#747878] uppercase tracking-wider">
            {timestamp}
          </span>
        </div>
      </div>

      {/* Message Preview */}
      <div className="bg-[#f7f3f2] p-2 rounded-lg border border-[#d9d7cf]/50">
        <p
          className={`text-sm text-[#444748] line-clamp-1 ${
            !message.startsWith('"') ? "italic" : ""
          }`}
        >
          {message}
        </p>
      </div>

      {/* Footer */}
      <div className="flex justify-between items-center">
        <div />
        <span className="text-xs font-semibold text-[#111111] flex items-center gap-1">
          대화 보기
          <span className="material-symbols-outlined text-sm">
            chevron_right
          </span>
        </span>
      </div>
    </Link>
  );
}
