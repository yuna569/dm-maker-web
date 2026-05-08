import "server-only";

type QueryValue = string | number | boolean;

type RequestOptions = {
  headers?: Record<string, string>;
  method?: "GET" | "POST" | "PATCH";
  body?: unknown;
  query?: Record<string, QueryValue | QueryValue[] | undefined>;
  prefer?: string;
};

export type SupabaseErrorPayload = {
  code?: string;
  details?: string;
  hint?: string;
  message?: string;
};

export class SupabaseRequestError extends Error {
  status: number;
  payload: SupabaseErrorPayload | null;

  constructor(status: number, payload: SupabaseErrorPayload | null) {
    super(payload?.message || "Supabase request failed");
    this.status = status;
    this.payload = payload;
  }
}

function getEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set`);
  }
  return value;
}

function getSupabaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    getEnv("NEXT_PUBLIC_SUPABASE_URL")
  );
}

function buildUrl(path: string, query?: RequestOptions["query"]): string {
  const baseUrl = `${getSupabaseUrl().replace(/\/$/, "")}/rest/v1/${path}`;
  const url = new URL(baseUrl);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined) continue;
      if (Array.isArray(value)) {
        for (const item of value) {
          url.searchParams.append(key, String(item));
        }
        continue;
      }
      url.searchParams.set(key, String(value));
    }
  }

  return url.toString();
}

function getServiceRoleKey(): string {
  return (
    process.env.NEXT_SUPABASE_SERVICE_ROLE_KEY ||
    getEnv("NEXT_SUPABASE_SERVICE_ROLE_KEY")
  );
}

async function parseResponse(response: Response) {
  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

export async function supabaseRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<{ data: T; headers: Headers }> {
  const response = await fetch(buildUrl(path, options.query), {
    method: options.method || "GET",
    headers: {
      "Content-Type": "application/json",
      apikey: getServiceRoleKey(),
      Authorization: `Bearer ${getServiceRoleKey()}`,
      ...(options.prefer ? { Prefer: options.prefer } : {}),
      ...options.headers,
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store",
  });

  const payload = await parseResponse(response);

  if (!response.ok) {
    throw new SupabaseRequestError(
      response.status,
      typeof payload === "object" && payload !== null
        ? (payload as SupabaseErrorPayload)
        : null
    );
  }

  return {
    data: payload as T,
    headers: response.headers,
  };
}

export async function supabaseCount(
  table: string,
  query?: RequestOptions["query"]
): Promise<number> {
  const { headers } = await supabaseRequest<unknown[]>(table, {
    query: {
      select: "username",
      ...query,
    },
    prefer: "count=exact",
  });

  const contentRange = headers.get("content-range");
  if (!contentRange) {
    return 0;
  }

  const total = contentRange.split("/")[1];
  return total ? Number(total) || 0 : 0;
}

export function isMissingRelationError(error: unknown): boolean {
  if (!(error instanceof SupabaseRequestError)) {
    return false;
  }

  return (
    error.status === 404 ||
    error.payload?.code === "42P01" ||
    error.payload?.message?.includes("relation") === true
  );
}
