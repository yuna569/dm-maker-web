"use client";

import { use, useEffect, useMemo, useState } from "react";

import DetailCard from "@/components/DetailCard";
import ReadStatusToggle from "@/components/ReadStatusToggle";
import ResponseButtons from "@/components/ResponseButtons";
import StatusButtons from "@/components/StatusButtons";
import TopAppBar from "@/components/TopAppBar";
import { fetchJson } from "@/lib/client-api";
import { copyText } from "@/lib/copyText";
import type { ReadStatus, SendStatus } from "@/lib/types";
import { useToast } from "@/lib/useToast";

type Profile = {
  biography: string | null;
  followers_count: number | null;
  full_name: string | null;
  posts_count: number | null;
  read_status: ReadStatus | null;
  replied_at: string | null;
  read_at: string | null;
  send_status: SendStatus;
  sent_at: string | null;
  username: string;
};


function formatCount(value: number | null) {
  return value === null ? "-" : value.toLocaleString("ko-KR");
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function toToggleStatus(readStatus: ReadStatus | null): "읽음" | "안읽음" {
  return readStatus === "안읽음" ? "안읽음" : "읽음";
}

function toResponseValue(readStatus: ReadStatus | null): "긍정" | "부정" | null {
  if (readStatus === "긍정답변") return "긍정";
  if (readStatus === "부정답변") return "부정";
  return null;
}

function responseToReadStatus(response: "긍정" | "부정"): ReadStatus {
  return response === "긍정" ? "긍정답변" : "부정답변";
}

export default function SentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: username } = use(params);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [followupMessage, setFollowupMessage] = useState("");
  const [followupOpen, setFollowupOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setError(null);
      const [profileData, followupData] = await Promise.all([
        fetchJson<Profile>(`/api/profiles/${encodeURIComponent(username)}`, {
          signal: controller.signal,
        }),
        fetchJson<{ message: string }>(
          `/api/profiles/${encodeURIComponent(username)}/followup-message`,
          {
            signal: controller.signal,
          }
        ),
      ]);

      setProfile(profileData);
      setFollowupMessage(followupData.message || "");
    }

    load().catch((error: unknown) => {
      if (error instanceof Error && error.name === "AbortError") {
        return;
      }
      setError(error instanceof Error ? error.message : "상세 정보를 불러오지 못했습니다.");
    });

    return () => controller.abort();
  }, [username]);

  const readStatus = useMemo(
    () => toToggleStatus(profile?.read_status || null),
    [profile?.read_status]
  );
  const responseValue = useMemo(
    () => toResponseValue(profile?.read_status || null),
    [profile?.read_status]
  );

  const updateReadStatus = async (nextReadStatus: ReadStatus) => {
    if (!username) return;

    try {
      const updatedProfile = await fetchJson<Profile>(
        `/api/profiles/${encodeURIComponent(username)}/read-status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ read_status: nextReadStatus }),
        }
      );
      setProfile(updatedProfile);
      toast.show(`${nextReadStatus}(으)로 변경되었습니다`);

      const followupData = await fetchJson<{ message: string }>(
        `/api/profiles/${encodeURIComponent(username)}/followup-message`
      );
      setFollowupMessage(followupData.message || "");
    } catch {
      toast.show("상태 변경에 실패했습니다");
    }
  };

  const handleStatusChange = async (label: string) => {
    if (!username) return;

    const sendStatus =
      label === "미전송으로 변경"
        ? "미전송"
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

  const handleCopyFollowUp = async () => {
    if (followupMessage) {
      await copyText(followupMessage);
      toast.show("메시지가 복사되었습니다");
    }
  };

  return (
    <div className="min-h-dvh bg-[#f7f7f4] text-[#111111]">
      <TopAppBar />

      <main className="max-w-2xl mx-auto px-4 pt-20 pb-24 space-y-6">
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
          <div className="rounded-xl border border-[#ffdad6] bg-white p-4 text-sm text-[#ba1a1a]">
            {error}
          </div>
        ) : null}

        <ReadStatusToggle
          onChange={(value) => void updateReadStatus(value)}
          value={readStatus}
        />

        {readStatus === "읽음" ? (
          <ResponseButtons
            onChange={(response) => void updateReadStatus(responseToReadStatus(response))}
            value={responseValue}
          />
        ) : null}

        <section className={`bg-white border border-[#d9d7cf] rounded-xl ${followupOpen ? "p-6 space-y-4" : "px-5 py-4 sm:p-6 sm:space-y-4"}`}>
          <div
            className="flex justify-between items-center cursor-pointer sm:cursor-default"
            onClick={() => setFollowupOpen((v) => !v)}
          >
            <div className="flex items-center gap-2 text-[#0f714c]">
              <span
                className="material-symbols-outlined"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                auto_awesome
              </span>
              <h3 className="text-lg font-semibold">추천 후속 메시지</h3>
            </div>
            <span
              className={`material-symbols-outlined text-[#747878] sm:hidden transition-transform ${followupOpen ? "rotate-180" : ""}`}
            >
              expand_more
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleCopyFollowUp();
              }}
              className="hidden sm:flex items-center gap-2 border border-[#d9d7cf] px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-zinc-50 transition-colors"
            >
              <span className="material-symbols-outlined text-sm">
                content_copy
              </span>
              복사하기
            </button>
          </div>
          <div className={`space-y-4 ${followupOpen ? "mt-4" : "hidden sm:block"}`}>
            <div className="bg-[#fcfcfb] border border-[#d9d7cf] rounded-lg p-5">
              <p className="text-sm text-[#111111] leading-relaxed whitespace-pre-wrap">
                {followupMessage}
              </p>
            </div>
            <button
              onClick={handleCopyFollowUp}
              className="sm:hidden w-full flex items-center justify-center gap-2 border border-[#d9d7cf] px-3 py-2.5 rounded-lg text-xs font-bold active:bg-zinc-50 transition-colors"
            >
              <span className="material-symbols-outlined text-sm">
                content_copy
              </span>
              복사하기
            </button>
            <div className="flex items-center gap-2 p-3 bg-[#9bf1c4]/20 rounded-lg">
              <span className="material-symbols-outlined text-[#0f714c]">
                info
              </span>
              <p className="text-xs font-semibold text-[#0f714c]">
                현재 응답 상태에 맞춰 후속 문구를 표시합니다.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-white border border-[#d9d7cf] rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[#444748]">연락 이력</h3>
          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm">
              <span className="text-[#747878]">전송 완료</span>
              <span className="font-medium">{profile?.sent_at ? formatDate(profile.sent_at) : "-"}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-[#747878]">읽음 확인</span>
              <span className="font-medium">{profile?.read_at ? formatDate(profile.read_at) : "-"}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-[#747878]">답장 확인</span>
              <span className="font-medium">{profile?.replied_at ? formatDate(profile.replied_at) : "-"}</span>
            </div>
          </div>
        </section>

        <StatusButtons
          onSelect={handleStatusChange}
          pendingLabel={profile?.send_status || null}
          labels={["미전송으로 변경", "사업자"]}
        />
      </main>

      <div className="fixed bottom-0 left-0 w-full px-4 pb-4 pointer-events-none z-40">
        <div className="max-w-2xl mx-auto flex gap-2 sm:gap-3 pointer-events-auto">
          <button
            onClick={() => {
              const u = username.replace(/^@/, "");
              window.open(`https://instagram.com/${u}`, "_blank");
            }}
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
