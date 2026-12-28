import { handleRoom } from "@/lib/room-api";
import { cleanCode, syncRoom } from "@/lib/rooms";

export async function POST(request: Request, ctx: RouteContext<"/api/rooms/[code]/sync">) {
  const { code } = await ctx.params;
  return handleRoom(request, { action: "sync", perMinute: 600 }, (body) => syncRoom(cleanCode(code), body));
}
