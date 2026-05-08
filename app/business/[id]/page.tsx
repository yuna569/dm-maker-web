"use client";

import { use, useEffect, useState } from "react";

import DetailCard from "@/components/DetailCard";
import TopAppBar from "@/components/TopAppBar";
import { fetchJson } from "@/lib/client-api";
import type { MessageType, SendStatus } from "@/lib/types";
import { useToast } from "@/lib/useToast";

type Business = {
  category: string | null;
  contacts: { icon: string; value: string }[] | null;
  id: string;
  location: string | null;
  name: string;
  username?: string;
};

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

function getProfileUsername(business: Business | null, id: string) {
  if (business?.username) return business.username;
  if (!id.includes("-")) return id;
  return null;
}

export default function BusinessDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [business, setBusiness] = useState<Business | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setError(null);

      const businessData = await fetchJson<Business>(
        `/api/businesses/${encodeURIComponent(id)}`,
        {
          signal: controller.signal,
        }
      );
      setBusiness(businessData);

      const profileUsername = getProfileUsername(businessData, id);
      if (!profileUsername) {
        setProfile({
          biography: businessData.location
            ? `${businessData.name}의 위치는 ${businessData.location} 입니다.`
            : "사업자 프로필 정보가 아직 등록되지 않았습니다.",
          followers_count: null,
          full_name: businessData.name,
          message_type: "A",
          posts_count: null,
          send_status: "사장님",
          username: businessData.name,
        });
        return;
      }

      const profileData = await fetchJson<Profile>(
        `/api/profiles/${encodeURIComponent(profileUsername)}`,
        { signal: controller.signal }
      );
      setProfile(profileData);
    }

    load().catch((error: unknown) => {
      if (error instanceof Error && error.name === "AbortError") {
        return;
      }
      setBusiness(null);
      setProfile(null);
      setError(
        error instanceof Error
          ? error.message
          : "사업자 상세 정보를 불러오지 못했습니다."
      );
    });

    return () => controller.abort();
  }, [id]);

  const instagramUsername =
    profile?.username && profile.username !== business?.name
      ? profile.username
      : business?.username || getProfileUsername(business, id) || "";
  const instagramUrl = instagramUsername
    ? `https://instagram.com/${instagramUsername.replace(/^@/, "")}`
    : "";

  const handleResetToUnsent = async () => {
    const profileUsername =
      business?.username || (profile?.username !== business?.name ? profile?.username : null);
    if (!profileUsername) return;

    try {
      const data = await fetchJson<Profile>(
        `/api/profiles/${encodeURIComponent(profileUsername)}/send-status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ send_status: "미전송" }),
        }
      );
      setProfile(data);
      toast.show("미전송으로 변경되었습니다");
    } catch {
      toast.show("상태 변경에 실패했습니다");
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
            biography={
              profile.biography ||
              (business?.location
                ? `${business.name}의 위치는 ${business.location} 입니다.`
                : "소개글이 없습니다.")
            }
            followersCount={formatCount(profile.followers_count)}
            fullName={profile.full_name || business?.name || profile.username}
            postsCount={formatCount(profile.posts_count)}
            username={
              instagramUsername
                ? `@${instagramUsername.replace(/^@/, "")}`
                : business?.category || "사업자"
            }
          />
        ) : null}

        {error ? (
          <div className="mb-6 rounded-xl border border-[#ffdad6] bg-white p-4 text-sm text-[#ba1a1a]">
            {error}
          </div>
        ) : null}


        <button
          onClick={handleResetToUnsent}
          className="w-full bg-white border border-[#747878] text-[#111111] py-3 rounded-xl text-sm font-medium active:scale-[0.98] transition-all"
        >
          미전송으로 변경
        </button>
      </main>

      <div className="fixed bottom-0 left-0 w-full px-4 pb-4 pointer-events-none z-40">
        <div className="max-w-2xl mx-auto flex gap-2 sm:gap-3 pointer-events-auto">
          <button
            onClick={handleOpenInstagram}
            className="flex-1 bg-white border border-[#747878] text-[#111111] py-4 rounded-xl text-sm font-medium flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-all disabled:opacity-40"
            disabled={!instagramUrl}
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
