import "server-only";

/** Client IP from the platform's proxy headers. */
export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

const windows = new Map<string, number[]>();

/**
 * Simple sliding-window rate limit, kept in memory per server instance.
 * Enough to blunt scripted abuse of a wedding site; nothing is persisted.
 */
export function rateLimit(opts: { key: string; limit: number; windowSeconds: number; weight?: number }): boolean {
  const now = Date.now();
  const since = now - opts.windowSeconds * 1000;
  const hits = (windows.get(opts.key) ?? []).filter((t) => t > since);
  const weight = opts.weight ?? 1;
  if (hits.length + weight > opts.limit) {
    windows.set(opts.key, hits);
    return false;
  }
  for (let i = 0; i < weight; i++) hits.push(now);
  windows.set(opts.key, hits);
  if (windows.size > 5000) {
    for (const [k, v] of windows) if (!v.some((t) => t > since)) windows.delete(k);
  }
  return true;
}

/** Rejects cross-site state-changing requests. */
export function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function json(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}
