import { handleRoom } from "@/lib/room-api";
import { cleanCode, startRound } from "@/lib/rooms";

export async function POST(request: Request, ctx: RouteContext<"/api/rooms/[code]/start">) {
  const { code } = await ctx.params;
  return handleRoom(request, { action: "start", perMinute: 30 }, (body) => startRound(cleanCode(code), body));
}
