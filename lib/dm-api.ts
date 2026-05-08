import "server-only";

import { NextResponse } from "next/server";

import {
  isMissingRelationError,
  supabaseCount,
  SupabaseRequestError,
  supabaseRequest,
} from "@/lib/supabase-admin";

export type Profile = {
  biography: string | null;
  business_category_name: string | null;
  created_at: string | null;
  followers_count: number | null;
  full_name: string | null;
  latest_posts_count: number | null;
  message_type: "A" | "B" | "C" | null;
  posts_count: number | null;
  read_status: "안읽음" | "읽음" | "긍정답변" | "부정답변" | null;
  send_status: "미전송" | "전송" | "사장님";
  sent_at: string | null;
  read_at: string | null;
  replied_at: string | null;
  updated_at: string | null;
  username: string;
  worker_id: string | null;
};

type BusinessRow = {
  category: string | null;
  contacts: unknown[] | null;
  created_at?: string | null;
  id: string;
  location: string | null;
  name: string;
  updated_at?: string | null;
};

class RouteError extends Error {
  response: NextResponse;

  constructor(response: NextResponse) {
    super("Route error");
    this.response = response;
  }
}

export type { MessageType, SendStatus, ReadStatus } from "./types";
import type { MessageType, SendStatus, ReadStatus } from "./types";

const MESSAGE_TEMPLATES: Record<MessageType, string> = {
  A: `안녕하세요 {fullName}님! SNS 마케팅에 관심 있으실 것 같아서 연락드렸습니다.

하이링크는 현재 약 500명의 인플루언서와 200여 명의 개인사업자가 함께하는 프라이빗 협찬 매칭 플랫폼입니다.

이번에 인플루언서 300명과 사업자 100명을 추가 모집 중인데, 잘 맞으실 것 같아 연락드렸어요.
혹시 관심 있으시면 말씀해주세요! 신청 링크 보내드리도록 하겠습니다.`,
  B: `안녕하세요 {fullName}님! SNS 마케팅에 관심 있으실 것 같아서 연락드렸습니다.

하이링크는 현재 약 500명의 인플루언서와 200여 명의 개인사업자가 함께하는 협찬 매칭 플랫폼입니다.

이번에 인플루언서 300명과 사업자 100명을 추가 모집 중인데, 잘 맞으실 것 같아 연락드렸어요.
혹시 관심 있으시면 말씀해주세요! 신청 링크 보내드리도록 하겠습니다.`,
  C: `안녕하세요 {fullName}님! SNS 마케팅에 관심 있으실 것 같아서 연락드렸습니다.

하이링크는 개인사업자와 인플루언서를 연결하는 협찬 매칭 플랫폼입니다.

{fullName}님도 하이링크 매칭 파트너로 잘 맞으실 것 같아 연락드렸어요.
혹시 관심 있으시면 말씀해주세요! 관련 신청 링크 보내드리도록 하겠습니다.`,
};

const FOLLOWUP_MESSAGES = {
  negative: `안녕하세요! 답장 주셔서 감사합니다.

이번에는 진행이 어렵다고 이해했습니다. 시간 내주셔서 감사드리며, 다음에 더 잘 맞는 제안이 있으면 다시 연락드리겠습니다.

좋은 하루 보내세요!`,
  pending: `안녕하세요! 이전에 보내드린 메시지 관련해서 짧게 한 번 더 연락드립니다.

관심 있으시면 편하게 답장 주셔도 되고, 원치 않으시면 부담 없이 넘겨주셔도 괜찮습니다.

감사합니다!`,
  positive: `안녕하세요! 답장 주셔서 감사합니다.
아래 링크에서 크리에이터 가입 신청해주시면 됩니다.

가입 승인 후에는 추천인 코드와 가입 안내가 함께 전달되며, 추천인 코드를 통해 다른 크리에이터분이 가입하시면 수수료 일부를 받으실 수 있다고하니 참고 부탁드립니다.

오늘도 좋은 하루 보내세요!

https://highlink.asia/influencer`,
} as const;

function escapeFilterValue(value: string): string {
  return value.replaceAll(",", "\\,").replaceAll("(", "\\(").replaceAll(")", "\\)");
}

function getDisplayName(profile: Pick<Profile, "full_name" | "username">): string {
  return profile.full_name || profile.username || "크리에이터";
}

function profileSearchFilter(search: string): string {
  const keyword = `*${escapeFilterValue(search)}*`;
  return [
    `username.ilike.${keyword}`,
    `full_name.ilike.${keyword}`,
    `biography.ilike.${keyword}`,
    `business_category_name.ilike.${keyword}`,
  ].join(",");
}

function businessSearchFilter(search: string): string {
  const keyword = `*${escapeFilterValue(search)}*`;
  return [
    `name.ilike.${keyword}`,
    `category.ilike.${keyword}`,
    `location.ilike.${keyword}`,
  ].join(",");
}

function profileBusinessSearchFilter(search: string): string {
  const keyword = `*${escapeFilterValue(search)}*`;
  return [
    `username.ilike.${keyword}`,
    `full_name.ilike.${keyword}`,
    `business_category_name.ilike.${keyword}`,
  ].join(",");
}

function buildBusinessFromProfile(profile: Profile) {
  return {
    category: profile.business_category_name || "미분류",
    contacts: [],
    id: profile.username,
    location: "",
    name: profile.full_name || profile.username,
    source: "profiles",
    username: profile.username,
  };
}

function jsonError(message: string, status: number) {
  return NextResponse.json({ detail: message }, { status });
}

export function parseMessageType(value: unknown): MessageType | null {
  return value === "A" || value === "B" || value === "C" ? value : null;
}

export function parseSendStatus(value: unknown): SendStatus | null {
  return value === "미전송" || value === "전송" || value === "사장님" ? value : null;
}

export function parseReadStatus(value: unknown): ReadStatus | null {
  return value === "안읽음" ||
    value === "읽음" ||
    value === "긍정답변" ||
    value === "부정답변"
    ? value
    : null;
}

export function parseReadStatuses(value: unknown): ReadStatus[] | null {
  if (typeof value !== "string" || !value) return null;
  const parts = value.split(",").map((v) => parseReadStatus(v.trim())).filter((v): v is ReadStatus => v !== null);
  return parts.length > 0 ? parts : null;
}

export async function getProfileOrThrow(username: string): Promise<Profile> {
  const { data } = await supabaseRequest<Profile[]>("profiles", {
    query: {
      select: "*",
      username: `eq.${username}`,
    },
  });

  const profile = data[0];
  if (!profile) {
    throw new RouteError(
      NextResponse.json(
        { detail: `프로필을 찾을 수 없습니다: ${username}` },
        { status: 404 }
      )
    );
  }

  return profile;
}

export async function listProfiles(options: {
  readStatus?: ReadStatus | ReadStatus[] | null;
  search?: string | null;
  sourceFile?: string | null;
  status?: SendStatus | null;
}) {
  const query: Record<string, string> = {
    order: "created_at.desc",
    select: "*",
  };

  if (options.status) {
    query.send_status = `eq.${options.status}`;
  }

  if (Array.isArray(options.readStatus)) {
    if (options.readStatus.length === 1) {
      query.read_status = `eq.${options.readStatus[0]}`;
    } else if (options.readStatus.length > 1) {
      query.read_status = `in.(${options.readStatus.join(",")})`;
    }
  } else if (options.readStatus) {
    query.read_status = `eq.${options.readStatus}`;
  }

  if (options.sourceFile) {
    query.source_file = `eq.${options.sourceFile}`;
  }

  if (options.search) {
    query.or = `(${profileSearchFilter(options.search)})`;
  }

  const { data } = await supabaseRequest<Profile[]>("profiles", { query });
  return NextResponse.json(data);
}

export async function getStats(sourceFile?: string | null) {
  const filter: Record<string, string> = {};
  if (sourceFile) {
    filter.source_file = `eq.${sourceFile}`;
  }

  const [totalProfiles, sentProfiles, positiveReplies] = await Promise.all([
    supabaseCount("profiles", { ...filter }),
    supabaseCount("profiles", { send_status: "eq.전송", ...filter }),
    supabaseCount("profiles", {
      read_status: "eq.긍정답변",
      send_status: "eq.전송",
      ...filter,
    }),
  ]);

  return NextResponse.json({
    positive_replies: positiveReplies,
    sent_profiles: sentProfiles,
    total_profiles: totalProfiles,
  });
}

export async function listDatasets() {
  let data: { source_file: string | null; send_status: string }[];
  try {
    const result = await supabaseRequest<
      { source_file: string | null; send_status: string }[]
    >("profiles", {
      query: {
        select: "source_file,send_status",
      },
    });
    data = result.data;
  } catch (error) {
    if (
      error instanceof SupabaseRequestError &&
      error.payload?.message?.includes("source_file")
    ) {
      return NextResponse.json([]);
    }
    throw error;
  }

  const map = new Map<string, { total: number; unsent: number; sent: number }>();

  for (const row of data) {
    const key = row.source_file || "";
    const entry = map.get(key) || { total: 0, unsent: 0, sent: 0 };
    entry.total++;
    if (row.send_status === "미전송") entry.unsent++;
    else entry.sent++;
    map.set(key, entry);
  }

  const datasets = Array.from(map.entries()).map(([name, counts]) => ({
    name: name || null,
    ...counts,
  }));

  datasets.sort((a, b) => (b.name || "").localeCompare(a.name || ""));

  return NextResponse.json(datasets);
}

export async function getProfile(username: string) {
  return NextResponse.json(await getProfileOrThrow(username));
}

export async function getGeneratedMessage(
  username: string,
  templateId: MessageType | null
) {
  const profile = await getProfileOrThrow(username);
  const selectedTemplate = templateId || profile.message_type || "A";
  const messageTemplate = MESSAGE_TEMPLATES[selectedTemplate];

  return NextResponse.json({
    message: messageTemplate.replaceAll("{fullName}", getDisplayName(profile)),
    template_id: selectedTemplate,
    username,
  });
}

export async function getFollowupMessage(username: string) {
  const profile = await getProfileOrThrow(username);

  const followupType =
    profile.read_status === "긍정답변"
      ? "positive"
      : profile.read_status === "부정답변"
        ? "negative"
        : "pending";

  return NextResponse.json({
    followup_type: followupType,
    message: FOLLOWUP_MESSAGES[followupType],
    username,
  });
}

export async function listBusinesses(search: string | null) {
  try {
    const query: Record<string, string> = {
      order: "name.asc",
      select: "*",
    };

    if (search) {
      query.or = `(${businessSearchFilter(search)})`;
    }

    const { data } = await supabaseRequest<BusinessRow[]>("businesses", { query });
    return NextResponse.json(data);
  } catch (error) {
    if (!isMissingRelationError(error)) {
      throw error;
    }

    const query: Record<string, string> = {
      order: "username.asc",
      select: "*",
      send_status: "eq.사장님",
    };

    if (search) {
      query.or = `(${profileBusinessSearchFilter(search)})`;
    }

    const { data } = await supabaseRequest<Profile[]>("profiles", { query });
    return NextResponse.json(data.map(buildBusinessFromProfile));
  }
}

export async function getBusiness(id: string) {
  try {
    const { data } = await supabaseRequest<BusinessRow[]>("businesses", {
      query: {
        id: `eq.${id}`,
        select: "*",
      },
    });

    if (data[0]) {
      return NextResponse.json(data[0]);
    }
  } catch (error) {
    if (!isMissingRelationError(error)) {
      throw error;
    }
  }

  const { data } = await supabaseRequest<Profile[]>("profiles", {
    query: {
      select: "*",
      send_status: "eq.사장님",
      username: `eq.${id}`,
    },
  });

  if (data[0]) {
    return NextResponse.json(buildBusinessFromProfile(data[0]));
  }

  return jsonError(`사업자를 찾을 수 없습니다: ${id}`, 404);
}

export async function updateMessageType(username: string, messageType: MessageType | null) {
  if (!messageType) {
    return jsonError("message_type은 A, B, C 중 하나여야 합니다.", 400);
  }

  await getProfileOrThrow(username);

  const { data } = await supabaseRequest<Profile[]>("profiles", {
    method: "PATCH",
    body: { message_type: messageType },
    query: {
      select: "*",
      username: `eq.${username}`,
    },
    prefer: "return=representation",
  });


  return NextResponse.json(data[0]);
}

export async function updateSendStatus(username: string, sendStatus: SendStatus | null) {
  if (!sendStatus) {
    return jsonError("send_status는 미전송, 전송, 사장님 중 하나여야 합니다.", 400);
  }

  const profile = await getProfileOrThrow(username);
  const patchData: Partial<Profile> & { send_status: SendStatus } = {
    send_status: sendStatus,
  };

  if (sendStatus === "전송") {
    patchData.read_status = "안읽음";
    patchData.sent_at = new Date().toISOString();
  } else {
    if (profile.read_status !== null) {
      patchData.read_status = null;
    }
    patchData.sent_at = null;
    patchData.read_at = null;
    patchData.replied_at = null;
  }

  if (sendStatus === "미전송") {
    patchData.worker_id = null;
  }

  const { data } = await supabaseRequest<Profile[]>("profiles", {
    method: "PATCH",
    body: patchData,
    query: {
      select: "*",
      username: `eq.${username}`,
    },
    prefer: "return=representation",
  });

  return NextResponse.json(data[0]);
}

export async function claimNextProfile(workerId: string) {
  if (!workerId) {
    return jsonError("worker_id는 필수입니다.", 400);
  }

  const { data } = await supabaseRequest<Profile[]>("rpc/claim_next_profile", {
    method: "POST",
    body: { my_worker_id: workerId },
  });

  if (!data || data.length === 0) {
    return NextResponse.json(null);
  }

  return NextResponse.json(data[0]);
}

export async function updateReadStatus(username: string, readStatus: ReadStatus | null) {
  if (!readStatus) {
    return jsonError("read_status는 안읽음, 읽음, 긍정답변, 부정답변 중 하나여야 합니다.", 400);
  }

  const profile = await getProfileOrThrow(username);

  if (profile.send_status !== "전송") {
    return jsonError("read_status는 send_status가 '전송'일 때만 설정할 수 있습니다.", 400);
  }

  const readBody: Record<string, string | null> = { read_status: readStatus };
  if (readStatus === "읽음" && profile.read_status === "안읽음") {
    readBody.read_at = new Date().toISOString();
  }
  if (readStatus === "긍정답변" || readStatus === "부정답변") {
    readBody.replied_at = new Date().toISOString();
  }
  if (readStatus === "읽음" && (profile.read_status === "긍정답변" || profile.read_status === "부정답변")) {
    readBody.replied_at = null;
  }
  if (readStatus === "안읽음") {
    readBody.read_at = null;
    readBody.replied_at = null;
  }

  const { data } = await supabaseRequest<Profile[]>("profiles", {
    method: "PATCH",
    body: readBody,
    query: {
      select: "*",
      username: `eq.${username}`,
    },
    prefer: "return=representation",
  });

  return NextResponse.json(data[0]);
}

export function handleRouteError(error: unknown) {
  if (error instanceof RouteError) {
    return error.response;
  }

  if (error instanceof SupabaseRequestError) {
    const detail = error.payload?.message || "Supabase 요청에 실패했습니다.";
    return jsonError(detail, error.status);
  }

  if (error instanceof Error) {
    return jsonError(error.message, 500);
  }

  return jsonError("알 수 없는 오류가 발생했습니다.", 500);
}
