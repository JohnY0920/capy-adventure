import { handleRoom } from "@/lib/room-api";
import { cleanLook, createRoom } from "@/lib/rooms";

export function POST(request: Request) {
  return handleRoom(request, { action: "create", perMinute: 10 }, (body) =>
    createRoom(cleanLook((body as { look?: unknown } | null)?.look)),
  );
}
