"use client";

import { ArrowLeft, Copy, LoaderCircle, Play, Plus } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BossArt, CapybaraArt } from "@/components/capybara-art";
import { PlayStage } from "@/components/play-stage";
import { Results, type Finished } from "@/components/results";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { World } from "@/components/worlds/world";
import { sounds, wakeAudio } from "@/game/audio";
import { capybaraById } from "@/game/capybaras";
import type { RunSummary } from "@/game/engine";
import { lookOf, pianoRank, recordRun, type Look, type Save } from "@/game/progress";
import { BOSS_HP, type Emote, type RoomState, type RoomTicket } from "@/game/room-types";
import { getSave, updateSave } from "@/game/store";
import { ONLINE_SPEED, WORLDS, buildChart, difficultyFor, worldById, type WorldId } from "@/game/songs";
import { cn } from "@/lib/utils";

class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function post<T>(path: string, body: unknown, keepalive = false): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    keepalive,
  });
  const data = (await response.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!response.ok || !data) throw new ApiError(response.status, data?.error ?? "The pond is having trouble. Try again.");
  return data;
}

const messageOf = (error: unknown) =>
  error instanceof ApiError ? error.message : "Could not reach the pond. Check your internet and try again.";

/** Keeps the clock difference measured on the fastest reply, which is the most exact one. */
function useServerClock() {
  const best = useRef({ trip: Infinity, offset: 0 });
  return useCallback((sentAt: number, serverNow: number) => {
    const receivedAt = Date.now();
    const trip = receivedAt - sentAt;
    if (trip <= best.current.trip) best.current = { trip, offset: serverNow - (sentAt + receivedAt) / 2 };
    return best.current.offset;
  }, []);
}

function FightStage({
  save,
  room,
  offset,
  emote,
  onDamage,
  onEmote,
  onFinish,
  onLeave,
}: {
  save: Save;
  room: RoomState;
  offset: number;
  emote: Emote | null;
  onDamage: (damage: number) => void;
  onEmote: (emote: Emote) => void;
  onFinish: (summary: RunSummary) => void;
  onLeave: () => void;
}) {
  const [myDamage, setMyDamage] = useState(0);
  const world = worldById(room.world!);
  const [difficulty] = useState(() => difficultyFor(Math.max(world.song.minLevel, pianoRank(save.jobsDone))));
  const [startsAt] = useState(() => performance.now() + (room.startAt! - (Date.now() + offset)));
  const [look] = useState(() => lookOf(save));
  const chart = useMemo(() => buildChart(world.song, difficulty, ONLINE_SPEED), [world, difficulty]);
  const friend = room.players.find((p) => p.slot !== room.you) ?? null;
  const health = room.status === "won" ? 0 : Math.max(0.02, 1 - (myDamage + (friend?.damage ?? 0)) / BOSS_HP);

  return (
    <PlayStage
      chart={chart}
      difficulty={difficulty}
      scene={world.id}
      look={look}
      noteStyle={save.noteStyle}
      online={{
        startsAt,
        bossHealth: health,
        friend,
        myEmote: emote,
        over: room.status !== "playing",
        onDamage: (damage) => {
          setMyDamage(damage);
          onDamage(damage);
        },
        onEmote,
      }}
      onFinish={onFinish}
      onQuit={onLeave}
    />
  );
}

function PlayerSeat({ look, title }: { look: Look | null; title: string }) {
  return (
    <div className="grid justify-items-center gap-1 text-center">
      {look ? (
        <CapybaraArt look={look} pose="wave" className="h-32 pt-3 sm:h-40" />
      ) : (
        <div className="grid h-32 w-28 place-items-center rounded-3xl border-4 border-dashed border-border sm:h-40">
          <LoaderCircle className="size-9 animate-spin text-muted-foreground" aria-hidden />
        </div>
      )}
      <p className="text-lg font-extrabold leading-tight">{look ? capybaraById(look.id).name : "Waiting..."}</p>
      <p className="text-sm font-semibold text-muted-foreground">{title}</p>
    </div>
  );
}

export function FriendsScreen({ save, invite, onBack }: { save: Save; invite: string; onBack: () => void }) {
  const [ticket, setTicket] = useState<{ code: string; token: string } | null>(null);
  const [room, setRoom] = useState<RoomState | null>(null);
  const [offset, setOffset] = useState(0);
  const [code, setCode] = useState(invite);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unstable, setUnstable] = useState(false);
  const [copied, setCopied] = useState(false);
  const [world, setWorld] = useState<WorldId>("spring");
  const [emote, setEmote] = useState<Emote | null>(null);
  const [playedRound, setPlayedRound] = useState(0);
  const [result, setResult] = useState<{ round: number; finished: Finished } | null>(null);
  const [closedRound, setClosedRound] = useState(0);
  const damage = useRef({ round: 0, value: 0 });
  const nextEmote = useRef<Emote | null>(null);
  const emoteTimer = useRef(0);
  const recorded = useRef(0);
  const latestRoom = useRef<RoomState | null>(null);
  const latestRun = useRef<{ round: number; world: WorldId; summary: RunSummary } | null>(null);
  const measure = useServerClock();

  const leave = useCallback(() => {
    if (ticket) void post(`/api/rooms/${ticket.code}/leave`, { token: ticket.token }, true).catch(() => {});
  }, [ticket]);

  /** The song and the server can finish in either order, so results wait for both. */
  const settle = useCallback(() => {
    const state = latestRoom.current;
    const mine = latestRun.current;
    if (!state || !mine || state.round !== mine.round || recorded.current === mine.round) return;
    if (state.status !== "won" && state.status !== "lost") return;
    recorded.current = mine.round;
    const { save: next, report } = recordRun(getSave(), {
      world: mine.world,
      summary: mine.summary,
      bossBeaten: state.status === "won",
    });
    updateSave(() => next);
    setResult({ round: mine.round, finished: { world: mine.world, summary: mine.summary, report, boss: state.status } });
  }, []);

  const apply = useCallback(
    (state: RoomState, sentAt: number) => {
      setOffset(measure(sentAt, state.serverNow));
      latestRoom.current = state;
      setRoom(state);
      settle();
    },
    [measure, settle],
  );

  const enter = async (path: string) => {
    wakeAudio();
    sounds.tap();
    setBusy(true);
    setError(null);
    try {
      const sentAt = Date.now();
      const joined = await post<RoomTicket>(path, { look: lookOf(getSave()) });
      recorded.current = 0;
      latestRun.current = null;
      damage.current = { round: 0, value: 0 };
      setPlayedRound(0);
      setClosedRound(joined.state.status === "playing" ? 0 : joined.state.round);
      setResult(null);
      setTicket({ code: joined.code, token: joined.token });
      apply(joined.state, sentAt);
    } catch (problem) {
      setError(messageOf(problem));
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!ticket) return;
    let stopped = false;
    let timer = 0;
    let failures = 0;
    const poll = async () => {
      try {
        const sentAt = Date.now();
        const sending = nextEmote.current;
        nextEmote.current = null;
        const state = await post<RoomState>(`/api/rooms/${ticket.code}/sync`, {
          token: ticket.token,
          round: damage.current.round,
          damage: damage.current.value,
          emote: sending,
        });
        if (stopped) return;
        failures = 0;
        setUnstable(false);
        apply(state, sentAt);
      } catch (problem) {
        if (stopped) return;
        if (problem instanceof ApiError && (problem.status === 401 || problem.status === 404)) {
          setTicket(null);
          setRoom(null);
          setError("Your friend closed the room. You can make a new one.");
          return;
        }
        failures++;
        if (failures >= 3) setUnstable(true);
      }
      timer = window.setTimeout(poll, 900);
    };
    timer = window.setTimeout(poll, 500);
    const onPageHide = () => void post(`/api/rooms/${ticket.code}/leave`, { token: ticket.token }, true).catch(() => {});
    window.addEventListener("pagehide", onPageHide);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [ticket, apply]);

  const start = async () => {
    if (!ticket) return;
    wakeAudio();
    sounds.tap();
    setBusy(true);
    setError(null);
    try {
      const sentAt = Date.now();
      apply(await post<RoomState>(`/api/rooms/${ticket.code}/start`, { token: ticket.token, world }), sentAt);
    } catch (problem) {
      setError(messageOf(problem));
    } finally {
      setBusy(false);
    }
  };

  const exit = () => {
    leave();
    onBack();
  };

  const makeFace = (mood: Emote) => {
    nextEmote.current = mood;
    setEmote(mood);
    window.clearTimeout(emoteTimer.current);
    emoteTimer.current = window.setTimeout(() => setEmote(null), 2500);
  };

  const fighting = room && room.round > 0 && room.round !== closedRound && result?.round !== room.round;
  if (room && fighting && playedRound !== room.round) {
    return (
      <FightStage
        key={room.round}
        save={save}
        room={room}
        offset={offset}
        emote={emote}
        onDamage={(value) => {
          damage.current = { round: room.round, value };
        }}
        onEmote={makeFace}
        onFinish={(summary) => {
          latestRun.current = { round: room.round, world: room.world!, summary };
          setPlayedRound(room.round);
          settle();
        }}
        onLeave={exit}
      />
    );
  }

  if (result && result.round === room?.round && result.round !== closedRound) {
    return (
      <Results key={result.round} save={save} finished={result.finished}>
        <div className="grid gap-2 sm:grid-cols-2">
          <Button size="lg" onClick={() => setClosedRound(result.round)}>
            <Play /> Play again
          </Button>
          <Button size="lg" variant="outline" onClick={exit}>
            Go to the map
          </Button>
        </div>
      </Results>
    );
  }

  const me = room?.players.find((p) => p.slot === room.you);
  const friend = room?.players.find((p) => p.slot !== room.you && p.connected);
  const isHost = room?.you === 1;
  const rank = pianoRank(save.jobsDone);

  return (
    <main className="relative grid min-h-dvh grid-rows-[auto_1fr]">
      <div className="fixed inset-0">
        <World scene="river" />
      </div>
      <header className="relative flex items-center gap-3 p-3 sm:p-5">
        <Button variant="outline" size="icon" aria-label="Back to the map" onClick={exit}>
          <ArrowLeft />
        </Button>
        <h1 className="title-text text-4xl font-extrabold leading-none sm:text-5xl">Play with a friend</h1>
      </header>

      <div className="relative grid place-items-center p-3 sm:p-6">
        <div className="w-full max-w-xl rounded-[2rem] bg-card p-5 sm:p-7">
          {fighting ? (
            <div className="grid justify-items-center gap-3 py-8 text-center">
              <CapybaraArt look={lookOf(save)} pose="cheer" className="h-36" />
              <p className="text-2xl font-extrabold">Adding up the splashes...</p>
            </div>
          ) : !room ? (
            <div className="grid gap-5">
              <div className="flex items-end justify-center gap-3">
                <CapybaraArt look={lookOf(save)} pose="play" className="h-28" />
                <BossArt health={1} className="h-32" />
              </div>
              <p className="text-center text-lg font-semibold leading-snug">
                Play the same song on two devices and beat King Croc together. If you win, you both unlock a secret capybara.
              </p>
              <Button size="lg" disabled={busy} onClick={() => enter("/api/rooms")}>
                {busy ? <LoaderCircle className="animate-spin" /> : <Plus />} Make a room
              </Button>
              <form
                className="grid gap-2 border-t-2 border-border pt-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (code.length === 4) void enter(`/api/rooms/${code}/join`);
                }}
              >
                <label htmlFor="room-code" className="text-lg font-extrabold">
                  Got a code from a friend?
                </label>
                <div className="flex gap-2">
                  <Input
                    id="room-code"
                    value={code}
                    onChange={(event) => setCode(event.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4))}
                    placeholder="4 letters"
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    className="h-14 flex-1 rounded-2xl border-2 bg-white text-center text-2xl font-extrabold tracking-[0.25em] placeholder:text-lg placeholder:tracking-normal md:text-2xl"
                  />
                  <Button type="submit" size="lg" variant="secondary" disabled={busy || code.length !== 4}>
                    Join
                  </Button>
                </div>
              </form>
            </div>
          ) : (
            <div className="grid gap-5">
              <div className="grid justify-items-center gap-1 text-center">
                <p className="text-lg font-bold">{friend ? "Room code" : "Tell your friend this code"}</p>
                <p className={cn("font-extrabold leading-none tracking-[0.18em]", friend ? "text-3xl" : "text-7xl")} data-testid="room-code">
                  {room.code}
                </p>
                {!friend && (
                  <Button
                    variant="outline"
                    className="mt-2"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}?room=${room.code}`);
                        setCopied(true);
                      } catch {
                        setError("Could not copy the link. Read the code to your friend instead.");
                      }
                    }}
                  >
                    <Copy /> {copied ? "Link copied" : "Copy invite link"}
                  </Button>
                )}
              </div>
              <div className="flex items-center justify-around">
                <PlayerSeat look={me?.look ?? lookOf(save)} title="You" />
                <PlayerSeat look={friend?.look ?? null} title="Friend" />
              </div>
              {friend && isHost && (
                <fieldset>
                  <legend className="mb-2 text-lg font-extrabold">Where will you fight King Croc?</legend>
                  <div className="grid grid-cols-3 gap-2">
                    {WORLDS.filter((w) => w.song.minLevel <= rank).map((w) => (
                      <button
                        key={w.id}
                        type="button"
                        aria-pressed={w.id === world}
                        onClick={() => {
                          sounds.tap();
                          setWorld(w.id);
                        }}
                        className={cn(
                          "cursor-pointer overflow-hidden rounded-2xl border-4 outline-none focus-visible:ring-4 focus-visible:ring-ring",
                          w.id === world ? "border-primary" : "border-border",
                        )}
                      >
                        <span className="block h-16">
                          <World scene={w.id} still />
                        </span>
                        <span className="block px-1 py-1 text-sm font-bold leading-tight">{w.place}</span>
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}
              {friend && isHost && (
                <Button size="lg" disabled={busy} onClick={start}>
                  <Play /> Start the boss fight
                </Button>
              )}
              {friend && !isHost && <p className="text-center text-lg font-bold">Your friend is picking a place. Get ready!</p>}
              {!friend && !isHost && <p className="text-center text-lg font-bold">Your friend left. Wait here or go back to the map.</p>}
            </div>
          )}
          {error && (
            <p role="alert" className="mt-4 rounded-2xl bg-[#ffe1d6] px-4 py-2 text-center text-base font-bold text-[#8a2415]">
              {error}
            </p>
          )}
          {unstable && <p className="mt-4 text-center text-base font-bold">Reconnecting...</p>}
        </div>
      </div>
    </main>
  );
}
