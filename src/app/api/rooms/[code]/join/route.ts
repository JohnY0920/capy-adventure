import { handleRoom } from "@/lib/room-api";
import { cleanCode, cleanLook, joinRoom } from "@/lib/rooms";

export async function POST(request: Request, ctx: RouteContext<"/api/rooms/[code]/join">) {
  const { code } = await ctx.params;
  return handleRoom(request, { action: "join", perMinute: 20 }, (body) =>
    joinRoom(cleanCode(code), cleanLook((body as { look?: unknown } | null)?.look)),
  );
}
