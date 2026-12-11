export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5080";
const TOKEN_KEY = "ncd.token";
export const AUTH_EXPIRED_EVENT = "ncd:auth-expired";

export class ApiError extends Error {
  constructor(public status: number, message: string, public code?: string) {
    super(message);
  }
}

export const tokenStore = {
  get: () => (typeof window === "undefined" ? null : window.localStorage.getItem(TOKEN_KEY)),
  set: (t: string) => window.localStorage.setItem(TOKEN_KEY, t),
  clear: () => window.localStorage.removeItem(TOKEN_KEY),
};

type Options = { method?: string; body?: unknown; form?: FormData; signal?: AbortSignal };

/** Calls the NCD API with the stored bearer token and turns ProblemDetails into readable errors. */
export async function api<T = void>(path: string, opts: Options = {}): Promise<T> {
  const headers: Record<string, string> = {};
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  let body: BodyInit | undefined;
  if (opts.form) body = opts.form;
  else if (opts.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(opts.body);
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { method: opts.method ?? (body ? "POST" : "GET"), headers, body, signal: opts.signal });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new ApiError(0, "Can't reach the server. Check your connection and try again.");
  }

  if (res.status === 401 && token) {
    tokenStore.clear();
    window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
  }
  if (!res.ok) {
    let message = res.status === 403 ? "You don't have permission to do that." : `Request failed (${res.status}).`;
    let code: string | undefined;
    try {
      const p = await res.json();
      code = p.title;
      if (p.detail) message = p.detail;
      else if (p.errors) message = (Object.values(p.errors).flat() as string[])[0] ?? message;
      else if (p.title && res.status !== 403) message = p.title;
    } catch { /* not JSON */ }
    throw new ApiError(res.status, message, code);
  }
  if (res.status === 204) return undefined as T;
  const type = res.headers.get("content-type") ?? "";
  return (type.includes("json") ? await res.json() : await res.blob()) as T;
}

export function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong.";
}

export function qs(params: Record<string, string | number | boolean | null | undefined>) {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== "") s.set(k, String(v));
  const out = s.toString();
  return out ? `?${out}` : "";
}

export function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("");
}

export function formatDate(iso: string | null | undefined, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString(undefined, opts);
}

export const STATUS_LABEL: Record<string, string> = {
  PendingBranchApproval: "Awaiting branch president",
  PendingDistrictApproval: "Awaiting district approval",
  Active: "Active",
  Rejected: "Not approved",
  Suspended: "Suspended",
  PendingApproval: "Awaiting review",
  Listed: "Listed",
  Fulfilled: "Fulfilled",
  Withdrawn: "Withdrawn",
  Available: "Available",
  Reserved: "Reserved",
  Given: "Given",
  Pending: "Pending",
  Approved: "Approved",
  Revoked: "Revoked",
};

export const ROLE_LABEL: Record<string, string> = {
  Member: "Member",
  BranchPresident: "Branch President",
  BranchAdmin: "Branch Admin",
  DistrictAdmin: "District Admin",
  DistrictPresident: "District President",
  SuperAdmin: "Super Admin",
};
