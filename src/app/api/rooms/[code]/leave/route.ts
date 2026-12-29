import { handleRoom } from "@/lib/room-api";
import { cleanCode, leaveRoom } from "@/lib/rooms";

export async function POST(request: Request, ctx: RouteContext<"/api/rooms/[code]/leave">) {
  const { code } = await ctx.params;
  return handleRoom(request, { action: "leave", perMinute: 60 }, async (body) => {
    await leaveRoom(cleanCode(code), body);
    return { left: true };
  });
}
