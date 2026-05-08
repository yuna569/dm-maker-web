"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import DatasetSelector, { type Dataset } from "@/components/DatasetSelector";
import PageSelector from "@/components/PageSelector";
import DetailCard from "@/components/DetailCard";
import MessageContent from "@/components/MessageContent";
import MessageTemplateSelector from "@/components/MessageTemplateSelector";
import StatCards from "@/components/StatCards";
import StatusButtons from "@/components/StatusButtons";
import TopAppBar from "@/components/TopAppBar";
import WorkerNameInput from "@/components/WorkerNameInput";
import { fetchJson } from "@/lib/client-api";
import { copyText } from "@/lib/copyText";
import type { MessageType, ProfileListItem, SendStatus, Stats } from "@/lib/types";
import { useToast } from "@/lib/useToast";
import { useWorkerName } from "@/lib/useWorkerName";

const MESSAGE_TYPES: MessageType[] = ["A", "B", "C"];

function randomTemplate(): MessageType {
  return MESSAGE_TYPES[Math.floor(Math.random() * MESSAGE_TYPES.length)];
}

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

export default function UnsentPage() {
  const { workerName, isReady, setWorkerName, clearWorkerName } = useWorkerName();
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [selectedDataset, setSelectedDataset] = useState<string | null>(null);
  const [queue, setQueue] = useState<ProfileListItem[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [message, setMessage] = useState("");
  const [template, setTemplate] = useState<MessageType>("A");
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();
  const selectedDatasetRef = useRef<string | null>(null);

  const loadStats = useCallback(async (sourceFile: string | null, signal?: AbortSignal) => {
    const statsQuery = sourceFile ? `?source_file=${encodeURIComponent(sourceFile)}` : "";

    const [profilesData, statsData] = await Promise.all([
      fetchJson<ProfileListItem[]>(
        `/api/profiles?${new URLSearchParams({ status: "미전송", ...(sourceFile ? { source_file: sourceFile } : {}) }).toString()}`,
        { signal }
      ),
      fetchJson<Stats>(`/api/stats${statsQuery}`, { signal }),
    ]);

    fetchJson<Dataset[]>("/api/datasets", { signal })
      .then(setDatasets)
      .catch(() => {});

    setStats(statsData);
    setQueue(profilesData);
  }, []);

  const claimNext = useCallback(async (wId: string, signal?: AbortSignal) => {
    const claimed = await fetchJson<Profile | null>("/api/profiles/claim-next", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ worker_id: wId }),
      signal,
    });

    if (!claimed) {
      setProfile(null);
      setMessage("");
      return;
    }

    const selectedTemplate = claimed.message_type || randomTemplate();
    const messageData = await fetchJson<{ message: string; template_id: MessageType }>(
      `/api/profiles/${encodeURIComponent(claimed.username)}/message?template_id=${selectedTemplate}`,
      { signal }
    );

    setProfile(claimed);
    setTemplate(selectedTemplate);
    setMessage(messageData.message || "");
  }, []);

  useEffect(() => {
    if (!isReady || !workerName) return;

    const controller = new AbortController();

    const wId = workerName;
    async function init() {
      await Promise.all([
        loadStats(selectedDataset, controller.signal),
        claimNext(wId, controller.signal),
      ]);
      setLoading(false);
    }

    init().catch((err: unknown) => {
      if (err instanceof Error && err.name === "AbortError") return;
      setError(err instanceof Error ? err.message : "데이터를 불러오지 못했습니다.");
      setLoading(false);
    });

    return () => controller.abort();
  }, [loadStats, claimNext, selectedDataset, isReady, workerName]);

  const refreshDatasets = useCallback(() => {
    fetchJson<Dataset[]>("/api/datasets")
      .then(setDatasets)
      .catch(() => {});
  }, []);

  const advanceToNext = useCallback(
    async () => {
      if (!workerName) return;

      try {
        await claimNext(workerName);
      } catch {
        setError("다음 프로필을 불러오지 못했습니다.");
      }

      const sf = selectedDatasetRef.current;
      const statsQuery = sf ? `?source_file=${encodeURIComponent(sf)}` : "";
      fetchJson<Stats>(`/api/stats${statsQuery}`)
        .then(setStats)
        .catch(() => {});
      refreshDatasets();
    },
    [workerName, claimNext, refreshDatasets]
  );

  const handleDatasetChange = (sourceFile: string | null) => {
    setSelectedDataset(sourceFile);
    selectedDatasetRef.current = sourceFile;
  };

  const handleTemplateChange = async (nextTemplate: MessageType) => {
    if (!profile) return;

    setTemplate(nextTemplate);

    try {
      await fetchJson(`/api/profiles/${encodeURIComponent(profile.username)}/message-type`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message_type: nextTemplate }),
      });

      const data = await fetchJson<{ message: string }>(
        `/api/profiles/${encodeURIComponent(profile.username)}/message?template_id=${nextTemplate}`
      );
      setMessage(data.message || "");
    } catch {
      toast.show("템플릿 변경에 실패했습니다");
    }
  };

  const handleStatusChange = async (label: string) => {
    if (!profile) return;

    const sendStatus =
      label === "전송 완료"
        ? "전송"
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

      if (sendStatus !== "미전송") {
        await advanceToNext();
      }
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

  const currentIndex = queue.findIndex((p) => p.username === profile?.username);
  const queuePosition = currentIndex >= 0 ? currentIndex + 1 : 0;

  if (!isReady) {
    return <div className="min-h-dvh bg-[#f7f7f4]" />;
  }

  if (!workerName) {
    return <WorkerNameInput onSubmit={setWorkerName} />;
  }

  return (
    <div className="min-h-dvh bg-[#f7f7f4] text-[#111111]">
      <TopAppBar />

      <main className="max-w-2xl mx-auto px-4 pt-20 pb-24 space-y-6">
        <div className="flex items-center justify-between">
          <span className="text-sm text-[#747878]">
            워커: <span className="font-medium text-[#111111]">{workerName}</span>
          </span>
          <button
            onClick={clearWorkerName}
            className="text-xs text-[#747878] underline underline-offset-2"
          >
            변경
          </button>
        </div>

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
            미전송 프로필이 없습니다.
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold tracking-tight">미전송</h2>
              <span className="text-sm font-medium text-[#747878]">
                {queuePosition} / {queue.length}명
              </span>
            </div>

            <DetailCard
              biography={profile.biography || "소개글이 없습니다."}
              followersCount={formatCount(profile.followers_count)}
              fullName={profile.full_name || profile.username}
              postsCount={formatCount(profile.posts_count)}
              username={`@${profile.username.replace(/^@/, "")}`}
            />

            <section className="mb-6">
              <MessageTemplateSelector onSelect={handleTemplateChange} value={template} />
              <div className="mt-4">
                <MessageContent content={message} />
              </div>
            </section>

            <StatusButtons
              onSelect={handleStatusChange}
              pendingLabel={profile.send_status}
            />
          </>
        )}
      </main>

      {profile ? (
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
      ) : null}

      {toast.message ? (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#111111]/80 text-white px-6 py-3 rounded-xl text-sm font-medium z-50">
          {toast.message}
        </div>
      ) : null}

    </div>
  );
}
