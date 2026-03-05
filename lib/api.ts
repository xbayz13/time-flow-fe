import type { ApiErrorBody } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public body?: ApiErrorBody
  ) {
    super(message);
    this.name = "ApiError";
  }

  get code() {
    return this.body?.code;
  }

  get retryAfterSeconds() {
    return this.body?.retryAfter;
  }

  get isAIAccessDenied() {
    return this.body?.code === "AI_ACCESS_DENIED";
  }

  get expiresAt() {
    return this.body?.expiresAt;
  }
}

async function fetchAPI<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    referrerPolicy: "no-referrer",
  });
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const errMsg =
      data?.error && data?.message
        ? `${data.error}: ${data.message}`
        : data?.error ?? data?.message ?? `Request failed ${res.status}`;
    throw new ApiError(errMsg, res.status, data);
  }
  return data as T;
}

export const api = {
  auth: {
    register: (body: {
      email: string;
      password: string;
      bufferMinutes?: number;
      timezone?: string;
    }) => fetchAPI<{ id: string; email: string; token: string }>("/auth/register", { method: "POST", body: JSON.stringify(body) }),
    signIn: (body: { email: string; password: string }) =>
      fetchAPI<{ id: string; email: string; token: string }>("/auth/sign-in", { method: "POST", body: JSON.stringify(body) }),
  },
  user: {
    profile: (token?: string) =>
      fetchAPI<import("./types").UserProfile>(
        "/user/profile",
        token ? { headers: { Authorization: `Bearer ${token}` } } : {}
      ),
    settings: (body: { bufferMinutes?: number; timezone?: string; sleepStart?: string }) =>
      fetchAPI<{ bufferMinutes: number; timezone: string; sleepStart: string }>("/user/settings", { method: "PATCH", body: JSON.stringify(body) }),
  },
  schedules: {
    list: (date?: string, analyze?: boolean) => {
      const params = new URLSearchParams();
      if (date) params.set("date", date);
      if (analyze) params.set("analyze", "true");
      return fetchAPI<{ schedules: import("./types").Schedule[]; burnoutWarnings?: import("./types").BurnoutWarning[]; triage?: { isOverload: boolean; suggestion?: string } }>(
        `/schedules?${params.toString()}`
      );
    },
    audit: (limit = 50) =>
      fetchAPI<{ auditLogs: import("./types").AuditLog[]; meta?: { limit: number; count: number } }>(`/schedules/audit?limit=${limit}`),
    create: (body: {
      title: string;
      isFixed?: boolean;
      startTime: string;
      endTime: string;
      priority?: number;
      category?: import("./types").ScheduleCategory;
    }) => fetchAPI<import("./types").Schedule>("/schedules", { method: "POST", body: JSON.stringify(body) }),
    update: (id: string, body: Partial<{
      title: string;
      isFixed: boolean;
      startTime: string;
      endTime: string;
      priority: number;
      category: import("./types").ScheduleCategory;
    }>) => fetchAPI<import("./types").Schedule>(`/schedules/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
    delete: (id: string) => fetchAPI<{ success: true; message?: string }>(`/schedules/${id}`, { method: "DELETE" }),
  },
  ai: {
    prompt: (body: { prompt: string; date?: string }) =>
      fetchAPI<import("./types").AIProposal & { status?: string }>("/ai/prompt", { method: "POST", body: JSON.stringify(body) }),
    confirm: (body: { draftId?: string; activities: Array<{
      title: string;
      startTime?: string;
      endTime?: string;
      start?: string;
      end?: string;
      isFixed?: boolean;
      category?: string;
      priority?: number;
      aiReasoning?: string;
    }> }) =>
      fetchAPI<{ summary: string; created: Array<{ id: string; title: string; startTime: string; endTime: string; category: string }>; message?: string }>("/ai/confirm", { method: "POST", body: JSON.stringify(body) }),
    optimize: (date?: string) =>
      fetchAPI<import("./types").AIProposal & { status?: string }>("/ai/optimize", { method: "POST", body: JSON.stringify(date ? { date } : {}) }),
  },
};
