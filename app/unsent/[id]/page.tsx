"use client";

import { use, useEffect, useState } from "react";

import DetailCard from "@/components/DetailCard";
import MessageContent from "@/components/MessageContent";
import MessageTemplateSelector from "@/components/MessageTemplateSelector";
import StatusButtons from "@/components/StatusButtons";
import TopAppBar from "@/components/TopAppBar";
import { fetchJson } from "@/lib/client-api";
import { copyText } from "@/lib/copyText";
import type { MessageType, SendStatus } from "@/lib/types";
import { useToast } from "@/lib/useToast";

type Profile = {
  biography: string | null;
  followers_count: number | null;
  full_name: string | null;
  message_type: MessageType | null;
  posts_count: number | null;
  send_status: SendStatus;
  username: string;
};

function formatCount(value: number | null) {
  return value === null ? "-" : value.toLocaleString("ko-KR");
}

export default function UnsentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [message, setMessage] = useState("");
  const [template, setTemplate] = useState<MessageType>("A");
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();
  const { id: username } = use(params);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setError(null);
      const [profileData, messageData] = await Promise.all([
        fetchJson<Profile>(`/api/profiles/${encodeURIComponent(username)}`, {
          signal: controller.signal,
        }),
        fetchJson<{ message: string; template_id: MessageType }>(
          `/api/profiles/${encodeURIComponent(username)}/message`,
          {
            signal: controller.signal,
          }
        ),
      ]);

      setProfile(profileData);
      setTemplate(profileData.message_type || messageData.template_id || "A");
      setMessage(messageData.message || "");
    }

    load().catch((error: unknown) => {
      if (error instanceof Error && error.name === "AbortError") {
        return;
      }
      setError(error instanceof Error ? error.message : "상세 정보를 불러오지 못했습니다.");
    });

    return () => controller.abort();
  }, [username]);

  const instagramUrl = profile?.username
    ? `https://instagram.com/${profile.username.replace(/^@/, "")}`
    : "";

  const handleTemplateChange = async (nextTemplate: MessageType) => {
    if (!username) return;

    setTemplate(nextTemplate);

    try {
      await fetchJson(`/api/profiles/${encodeURIComponent(username)}/message-type`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message_type: nextTemplate }),
      });

      const data = await fetchJson<{ message: string }>(
        `/api/profiles/${encodeURIComponent(username)}/message?template_id=${nextTemplate}`
      );
      setMessage(data.message || "");
    } catch {
      toast.show("템플릿 변경에 실패했습니다");
    }
  };

  const handleStatusChange = async (label: string) => {
    if (!username) return;

    const sendStatus =
      label === "전송 완료"
        ? "전송"
        : label === "사업자"
          ? "사장님"
          : "미전송";

    try {
      const data = await fetchJson<Profile>(
        `/api/profiles/${encodeURIComponent(username)}/send-status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ send_status: sendStatus }),
        }
      );
      setProfile(data);
      toast.show(`${sendStatus}(으)로 변경되었습니다`);
    } catch {
      toast.show("상태 변경에 실패했습니다");
    }
  };

  const handleCopyMessage = async () => {
    if (message) {
      await copyText(message);
      toast.show("메시지가 복사되었습니다");
    }
  };

  const handleOpenInstagram = () => {
    if (instagramUrl) {
      window.open(instagramUrl, "_blank");
    }
  };

  return (
    <div className="min-h-dvh bg-[#f7f7f4] text-[#111111]">
      <TopAppBar />

      <main className="max-w-2xl mx-auto px-4 pt-20 pb-20">
        {profile ? (
          <DetailCard
            biography={profile.biography || "소개글이 없습니다."}
            followersCount={formatCount(profile.followers_count)}
            fullName={profile.full_name || profile.username}
            postsCount={formatCount(profile.posts_count)}
            username={`@${profile.username.replace(/^@/, "")}`}
          />
        ) : null}
        {error ? (
          <div className="mb-6 rounded-xl border border-[#ffdad6] bg-white p-4 text-sm text-[#ba1a1a]">
            {error}
          </div>
        ) : null}

        <section className="mb-6">
          <MessageTemplateSelector onSelect={handleTemplateChange} value={template} />
          <div className="mt-4">
            <MessageContent content={message} />
          </div>
        </section>

        <StatusButtons
          onSelect={handleStatusChange}
          pendingLabel={profile?.send_status || null}
        />
      </main>

      <div className="fixed bottom-0 left-0 w-full px-4 pb-4 pointer-events-none z-40">
        <div className="max-w-2xl mx-auto flex gap-2 sm:gap-3 pointer-events-auto">
          <button
            onClick={handleCopyMessage}
            className="flex-1 bg-[#111111] text-white py-4 rounded-xl text-sm font-medium flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition-all"
          >
            <span className="material-symbols-outlined">content_copy</span>
            메시지 복사
          </button>
          <button
            onClick={handleOpenInstagram}
            className="flex-1 bg-white border border-[#747878] text-[#111111] py-4 rounded-xl text-sm font-medium flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-all"
          >
            <span className="material-symbols-outlined">open_in_new</span>
            인스타 열기
          </button>
        </div>
      </div>

      {toast.message ? (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#111111]/80 text-white px-6 py-3 rounded-xl text-sm font-medium z-50">
          {toast.message}
        </div>
      ) : null}

    </div>
  );
}
