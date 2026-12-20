import type { Hotsnack } from "@/db/schema";

// 票数は常に最新を見せたいので、ブラウザのキャッシュを使わない
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api/v1${path}`, { cache: "no-store", ...init });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${path}`);
  return res.json() as Promise<T>;
}

export const fetchHotsnacks = () => request<Hotsnack[]>("/hotsnacks");

/** 投票し、保存後の作品を返す。 */
export const vote = (uuid: string, kind: "like" | "dislike") =>
  request<Hotsnack>(`/hotsnack/${encodeURIComponent(uuid)}/${kind}`, { method: "PUT" });
