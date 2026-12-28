import "server-only";
import { RoomError } from "./rooms";

const MAX_BODY = 4000;
const WINDOW_MS = 60_000;
const attempts = new Map<string, { count: number; resetAt: number }>();

function limit(request: Request, action: string, perMinute: number) {
  const now = Date.now();
  if (attempts.size > 5000) {
    for (const [key, entry] of attempts) if (entry.resetAt < now) attempts.delete(key);
  }
  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const key = `${action}:${visitor}`;
  const entry = attempts.get(key);
  if (!entry || entry.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }
  entry.count++;
  if (entry.count > perMinute) throw new RoomError(429, "Too many tries. Wait a minute and try again.");
}

export async function handleRoom(
  request: Request,
  options: { action: string; perMinute: number },
  run: (body: unknown) => Promise<unknown>,
): Promise<Response> {
  try {
    const site = request.headers.get("sec-fetch-site");
    if (site && site !== "same-origin" && site !== "none") throw new RoomError(403, "Open the game to play.");
    limit(request, options.action, options.perMinute);
    const text = await request.text();
    if (text.length > MAX_BODY) throw new RoomError(413, "That message is too big.");
    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      throw new RoomError(400, "That message could not be read.");
    }
    return Response.json(await run(body));
  } catch (error) {
    if (error instanceof RoomError) return Response.json({ error: error.message }, { status: error.status });
    console.error("room request failed", error instanceof Error ? error.message : "unknown error");
    return Response.json({ error: "The pond is having trouble. Try again in a moment." }, { status: 500 });
  }
}
