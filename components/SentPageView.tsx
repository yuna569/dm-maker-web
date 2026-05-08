"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import DatasetSelector, { type Dataset } from "@/components/DatasetSelector";
import DetailCard from "@/components/DetailCard";
import PageSelector from "@/components/PageSelector";
import ReadStatusToggle from "@/components/ReadStatusToggle";
import ResponseButtons from "@/components/ResponseButtons";
import SearchBar from "@/components/SearchBar";
import StatCards from "@/components/StatCards";
import StatusButtons from "@/components/StatusButtons";
import TopAppBar from "@/components/TopAppBar";
import { fetchJson } from "@/lib/client-api";
import { copyText } from "@/lib/copyText";
import type { ReadStatus, SendStatus, SentProfileListItem, Stats } from "@/lib/types";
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

interface SentPageViewProps {
  emptyMessage: string;
  pageTitle: string;
  readStatusFilter: ReadStatus | ReadStatus[];
}

export default function SentPageView({ emptyMessage, pageTitle, readStatusFilter }: SentPageViewProps) {
  const readStatusFilters = useMemo(
    () => (Array.isArray(readStatusFilter) ? readStatusFilter : [readStatusFilter]),
    [readStatusFilter]
  );
  const readStatusFilterParam = useMemo(() => readStatusFilters.join(","), [readStatusFilters]);
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [selectedDataset, setSelectedDataset] = useState<string | null>(null);
  const selectedDatasetRef = useRef<string | null>(null);
  const [queue, setQueue] = useState<SentProfileListItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [followupMessage, setFollowupMessage] = useState("");
  const [followupOpen, setFollowupOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const loadQueue = useCallback(async (searchValue: string, sourceFile: string | null, signal?: AbortSignal) => {
    const query = new URLSearchParams({ status: "전송", read_status: readStatusFilterParam });
    if (searchValue.trim()) {
      query.set("search", searchValue.trim());
    }
    if (sourceFile) {
      query.set("source_file", sourceFile);
    }
    const statsQuery = sourceFile ? `?source_file=${encodeURIComponent(sourceFile)}` : "";

    const [profilesData, statsData] = await Promise.all([
      fetchJson<SentProfileListItem[]>(`/api/profiles?${query.toString()}`, { signal }),
      fetchJson<Stats>(`/api/stats${statsQuery}`, { signal }),
    ]);

    fetchJson<Dataset[]>("/api/datasets", { signal })
      .then(setDatasets)
      .catch(() => {});

    setQueue(profilesData);
    setStats(statsData);
    setCurrentIndex(0);
    return profilesData;
  }, [readStatusFilterParam]);

  const loadProfile = useCallback(async (username: string, signal?: AbortSignal) => {
    const [profileData, followupData] = await Promise.all([
      fetchJson<Profile>(`/api/profiles/${encodeURIComponent(username)}`, { signal }),
      fetchJson<{ message: string }>(
        `/api/profiles/${encodeURIComponent(username)}/followup-message`,
        { signal }
      ),
    ]);

    setProfile(profileData);
    setFollowupMessage(followupData.message || "");
    setFollowupOpen(false);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function init() {
      setLoading(true);
      setError(null);

      const profilesData = await loadQueue(search, selectedDataset, controller.signal);
      if (profilesData.length > 0) {
        await loadProfile(profilesData[0].username, controller.signal);
      } else {
        setProfile(null);
        setFollowupMessage("");
      }
      setLoading(false);
    }

    init().catch((err: unknown) => {
      if (err instanceof Error && err.name === "AbortError") return;
      setError(err instanceof Error ? err.message : "데이터를 불러오지 못했습니다.");
      setLoading(false);
    });

    return () => controller.abort();
  }, [search, selectedDataset, loadQueue, loadProfile]);

  const advanceTo = useCallback(
    async (index: number) => {
      if (index < 0 || index >= queue.length) return;
      setCurrentIndex(index);
      try {
        await loadProfile(queue[index].username);
      } catch {
        setError("프로필을 불러오지 못했습니다.");
      }
    },
    [queue, loadProfile]
  );

  const removeAndAdvance = useCallback(
    async (q: SentProfileListItem[], idx: number) => {
      const newQueue = q.filter((_, i) => i !== idx);
      setQueue(newQueue);
      if (newQueue.length === 0) {
        setProfile(null);
        setFollowupMessage("");
      } else {
        const nextIndex = idx >= newQueue.length ? newQueue.length - 1 : idx;
        setCurrentIndex(nextIndex);
        await loadProfile(newQueue[nextIndex].username);
      }

      const sf = selectedDatasetRef.current;
      const statsQuery = sf ? `?source_file=${encodeURIComponent(sf)}` : "";
      fetchJson<Stats>(`/api/stats${statsQuery}`).then(setStats).catch(() => {});
      fetchJson<Dataset[]>("/api/datasets").then(setDatasets).catch(() => {});
    },
    [loadProfile]
  );

  const handleDatasetChange = (sourceFile: string | null) => {
    setSelectedDataset(sourceFile);
    selectedDatasetRef.current = sourceFile;
  };

  const readStatus = useMemo(
    () => toToggleStatus(profile?.read_status || null),
    [profile?.read_status]
  );
  const responseValue = useMemo(
    () => toResponseValue(profile?.read_status || null),
    [profile?.read_status]
  );

  const updateReadStatus = async (nextReadStatus: ReadStatus) => {
    if (!profile) return;

    try {
      const updatedProfile = await fetchJson<Profile>(
        `/api/profiles/${encodeURIComponent(profile.username)}/read-status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ read_status: nextReadStatus }),
        }
      );
      toast.show(`${nextReadStatus}(으)로 변경되었습니다`);

      if (!readStatusFilters.includes(nextReadStatus)) {
        await removeAndAdvance(queue, currentIndex);
      } else {
        setProfile(updatedProfile);
        const followupData = await fetchJson<{ message: string }>(
          `/api/profiles/${encodeURIComponent(profile.username)}/followup-message`
        );
        setFollowupMessage(followupData.message || "");
      }
    } catch {
      toast.show("상태 변경에 실패했습니다");
    }
  };

  const handleStatusChange = async (label: string) => {
    if (!profile) return;

    const sendStatus =
      label === "미전송으로 변경"
        ? "미전송"
        : label === "사업자"
          ? "사장님"
          : "미전송";

    try {
      await fetchJson<Profile>(
        `/api/profiles/${encodeURIComponent(profile.username)}/send-status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ send_status: sendStatus }),
        }
      );
      toast.show(`${sendStatus}(으)로 변경되었습니다`);
      await removeAndAdvance(queue, currentIndex);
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

  const handleOpenInstagram = () => {
    if (profile?.username) {
      window.open(
        `https://instagram.com/${profile.username.replace(/^@/, "")}`,
        "_blank"
      );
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

        <SearchBar onChange={setSearch} value={search} />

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
            {emptyMessage}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold tracking-tight">{pageTitle}</h2>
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
              biography={profile.biography || "소개글이 없습니다."}
              followersCount={formatCount(profile.followers_count)}
              fullName={profile.full_name || profile.username}
              postsCount={formatCount(profile.posts_count)}
              username={`@${profile.username.replace(/^@/, "")}`}
            />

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
                  <span className="font-medium">{profile.sent_at ? formatDate(profile.sent_at) : "-"}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-[#747878]">읽음 확인</span>
                  <span className="font-medium">{profile.read_at ? formatDate(profile.read_at) : "-"}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-[#747878]">답장 확인</span>
                  <span className="font-medium">{profile.replied_at ? formatDate(profile.replied_at) : "-"}</span>
                </div>
              </div>
            </section>

            <StatusButtons
              onSelect={handleStatusChange}
              pendingLabel={profile.send_status}
              labels={["미전송으로 변경", "사업자"]}
            />
          </>
        )}
      </main>

      {profile ? (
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
