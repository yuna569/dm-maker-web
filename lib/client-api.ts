"use client";

export class ClientApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function fetchJson<T>(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(input, init);
  const data = (await response.json().catch(() => null)) as
    | { detail?: string; message?: string }
    | T
    | null;

  if (!response.ok) {
    const message =
      (data &&
        typeof data === "object" &&
        ("detail" in data || "message" in data) &&
        (data.detail || data.message)) ||
      "API 요청에 실패했습니다.";
    throw new ClientApiError(message, response.status);
  }

  return data as T;
}
