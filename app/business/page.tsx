"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import DatasetSelector, { type Dataset } from "@/components/DatasetSelector";
import DetailCard from "@/components/DetailCard";
import PageSelector from "@/components/PageSelector";
import SearchBar from "@/components/SearchBar";
import StatCards from "@/components/StatCards";
import TopAppBar from "@/components/TopAppBar";
import { fetchJson } from "@/lib/client-api";
import type { MessageType, SendStatus, Stats } from "@/lib/types";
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

export default function BusinessPage() {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [selectedDataset, setSelectedDataset] = useState<string | null>(null);
  const selectedDatasetRef = useRef<string | null>(null);
  const [queue, setQueue] = useState<Business[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [business, setBusiness] = useState<Business | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [search, setSearch] = useState("");
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const loadQueue = useCallback(async (searchValue: string, sourceFile: string | null, signal?: AbortSignal) => {
    const query = new URLSearchParams();
    if (searchValue.trim()) {
      query.set("search", searchValue.trim());
    }

    const statsQuery = sourceFile ? `?source_file=${encodeURIComponent(sourceFile)}` : "";

    const [businessesData, statsData] = await Promise.all([
      fetchJson<Business[]>(
        `/api/businesses${query.toString() ? `?${query.toString()}` : ""}`,
        { signal }
      ),
      fetchJson<Stats>(`/api/stats${statsQuery}`, { signal }),
    ]);

    fetchJson<Dataset[]>("/api/datasets", { signal })
      .then(setDatasets)
      .catch(() => {});

    setQueue(businessesData);
    setStats(statsData);
    setCurrentIndex(0);
    return businessesData;
  }, []);

  const loadDetail = useCallback(async (biz: Business, signal?: AbortSignal) => {
    setBusiness(biz);

    const profileUsername = getProfileUsername(biz, biz.id);
    if (!profileUsername) {
      setProfile({
        biography: biz.location
          ? `${biz.name}의 위치는 ${biz.location} 입니다.`
          : "사업자 프로필 정보가 아직 등록되지 않았습니다.",
        followers_count: null,
        full_name: biz.name,
        message_type: "A",
        posts_count: null,
        send_status: "사장님",
        username: biz.name,
      });
      return;
    }

    const profileData = await fetchJson<Profile>(
      `/api/profiles/${encodeURIComponent(profileUsername)}`,
      { signal }
    );
    setProfile(profileData);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function init() {
      setLoading(true);
      setError(null);

      const businessesData = await loadQueue(search, selectedDataset, controller.signal);
      if (businessesData.length > 0) {
        await loadDetail(businessesData[0], controller.signal);
      } else {
        setBusiness(null);
        setProfile(null);
      }
      setLoading(false);
    }

    init().catch((err: unknown) => {
      if (err instanceof Error && err.name === "AbortError") return;
      setError(err instanceof Error ? err.message : "데이터를 불러오지 못했습니다.");
      setLoading(false);
    });

    return () => controller.abort();
  }, [search, selectedDataset, loadQueue, loadDetail]);

  const advanceTo = useCallback(
    async (index: number) => {
      if (index < 0 || index >= queue.length) return;
      setCurrentIndex(index);
      try {
        await loadDetail(queue[index]);
      } catch {
        setError("사업자 정보를 불러오지 못했습니다.");
      }
    },
    [queue, loadDetail]
  );

  const handleDatasetChange = (sourceFile: string | null) => {
    setSelectedDataset(sourceFile);
    selectedDatasetRef.current = sourceFile;
  };

  const instagramUsername =
    profile?.username && profile.username !== business?.name
      ? profile.username
      : business?.username || (business ? getProfileUsername(business, business.id) : "") || "";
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

      const sf = selectedDatasetRef.current;
      const statsQuery = sf ? `?source_file=${encodeURIComponent(sf)}` : "";
      fetchJson<Stats>(`/api/stats${statsQuery}`).then(setStats).catch(() => {});
      fetchJson<Dataset[]>("/api/datasets").then(setDatasets).catch(() => {});
    } catch {
      toast.show("상태 변경에 실패했습니다");
    }
  };

  const handleOpenInstagram = () => {
    if (instagramUrl) {
      window.open(instagramUrl, "_blank");
    }
  };

  const statCards = stats
    ? [
        { label: "전체 리스트", value: stats.total_profiles.toLocaleString("ko-KR") },
        { label: "전송 완료", value: stats.sent_profiles.toLocaleString("ko-KR") },
        {
          highlight: true,
          label: "긍정 응답",
          value: stats.positive_replies.toLocaleString("ko-KR"),
        },
      ]
    : [];

  return (
    <div className="min-h-dvh bg-[#f7f7f4] text-[#111111]">
      <TopAppBar />

      <main className="max-w-2xl mx-auto px-4 pt-20 pb-24 space-y-6">
        <StatCards stats={statCards} />

        <div className="flex items-end gap-3">
          {datasets.length > 0 ? (
            <DatasetSelector
              datasets={datasets}
              onChange={handleDatasetChange}
              value={selectedDataset}
            />
          ) : null}
          <PageSelector />
        </div>

        <SearchBar
          onChange={setSearch}
          placeholder="사업자 명칭 또는 카테고리 검색"
          value={search}
        />

        {error ? (
          <div className="mb-6 rounded-xl border border-[#ffdad6] bg-white p-4 text-sm text-[#ba1a1a]">
            {error}
          </div>
        ) : null}

        {loading ? (
          <div className="rounded-xl border border-[#d9d7cf] bg-white p-6 text-sm text-[#747878] text-center">
            불러오는 중...
          </div>
        ) : !profile ? (
          <div className="rounded-xl border border-[#d9d7cf] bg-white p-6 text-sm text-[#747878] text-center">
            사업자가 없습니다.
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold tracking-tight">사업자</h2>
              <div className="flex items-center gap-2">
                <button
                  disabled={currentIndex <= 0}
                  onClick={() => advanceTo(currentIndex - 1)}
                  className="p-1 rounded-lg text-[#747878] disabled:opacity-30 active:bg-[#f0efeb] transition-colors"
                >
                  <span className="material-symbols-outlined text-xl">chevron_left</span>
                </button>
                <span className="text-sm font-medium text-[#747878]">
                  {currentIndex + 1} / {queue.length}명
                </span>
                <button
                  disabled={currentIndex >= queue.length - 1}
                  onClick={() => advanceTo(currentIndex + 1)}
                  className="p-1 rounded-lg text-[#747878] disabled:opacity-30 active:bg-[#f0efeb] transition-colors"
                >
                  <span className="material-symbols-outlined text-xl">chevron_right</span>
                </button>
              </div>
            </div>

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

            {business?.contacts && business.contacts.length > 0 ? (
              <section className="bg-white border border-[#d9d7cf] rounded-xl p-5 space-y-3">
                <h3 className="text-sm font-semibold text-[#444748]">연락처</h3>
                <div className="space-y-2">
                  {business.contacts.map((c, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <span className="material-symbols-outlined text-base text-[#747878]">{c.icon}</span>
                      <span>{c.value}</span>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            <button
              onClick={handleResetToUnsent}
              className="w-full bg-white border border-[#747878] text-[#111111] py-3 rounded-xl text-sm font-medium active:scale-[0.98] transition-all"
            >
              미전송으로 변경
            </button>
          </>
        )}
      </main>

      {profile && instagramUrl ? (
        <div className="fixed bottom-0 left-0 w-full px-4 pb-4 pointer-events-none z-40">
          <div className="max-w-2xl mx-auto flex gap-2 sm:gap-3 pointer-events-auto">
            <button
              onClick={handleOpenInstagram}
              className="flex-1 bg-white border border-[#747878] text-[#111111] py-4 rounded-xl text-sm font-medium flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-all"
            >
              <span className="material-symbols-outlined">open_in_new</span>
              인스타 열기
            </button>
          </div>
        </div>
      ) : null}

      {toast.message ? (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#111111]/80 text-white px-6 py-3 rounded-xl text-sm font-medium z-50">
          {toast.message}
        </div>
      ) : null}

    </div>
  );
}
