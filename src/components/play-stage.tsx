"use client";

import { Pause, Play, Sparkles, Zap } from "lucide-react";
import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { BossArt, CapybaraArt } from "@/components/capybara-art";
import { NotePainter, keyColor } from "@/components/note-canvas";
import { Button } from "@/components/ui/button";
import { World } from "@/components/worlds/world";
import { playBacking, playPiano, sounds, wakeAudio, type Voice } from "@/game/audio";
import { capybaraById } from "@/game/capybaras";
import { Round, createSmoothClock, type Grade, type LiveNote, type MoveKind, type RunSummary } from "@/game/engine";
import type { Look } from "@/game/progress";
import { EMOTES, type Emote, type RoomPlayer } from "@/game/room-types";
import type { NoteStyle } from "@/game/shop";
import { keyboardLayout, type Chart, type Difficulty, type SceneId } from "@/game/songs";
import { cn } from "@/lib/utils";

const COUNT_IN = 3.6;
const LOOKAHEAD = 0.15;

export interface OnlineFight {
  /** performance.now() when the song starts. */
  startsAt: number;
  bossHealth: number;
  friend: RoomPlayer | null;
  myEmote: Emote | null;
  over: boolean;
  onDamage: (damage: number) => void;
  onEmote: (emote: Emote) => void;
}

interface Runtime {
  round: Round;
  painter: NotePainter;
  now: () => number;
  held: Map<number, { voice: Voice; note: LiveNote | null }>;
}

interface Hud {
  score: number;
  combo: number;
  power: number;
  move: MoveKind | null;
}

const GRADE_TEXT: Record<Grade | "miss", { text: string; color: string }> = {
  perfect: { text: "Perfect!", color: "#ffe066" },
  great: { text: "Great!", color: "#9df5c4" },
  ok: { text: "Good!", color: "#bfe6ff" },
  miss: { text: "Oops!", color: "#ffd0c4" },
};

function FriendFace({ look, emote, className }: { look: Look; emote: Emote | null; className?: string }) {
  return (
    <div className={cn("relative", className)}>
      <CapybaraArt look={look} mood={emote ?? undefined} pose={emote ? "cheer" : "play"} className="size-full" />
    </div>
  );
}

export function PlayStage({
  chart,
  difficulty,
  scene,
  look,
  noteStyle,
  lesson = false,
  online,
  onFinish,
  onQuit,
}: {
  chart: Chart;
  difficulty: Difficulty;
  scene: SceneId;
  look: Look;
  noteStyle: NoteStyle;
  lesson?: boolean;
  online?: OnlineFight;
  onFinish: (summary: RunSummary) => void;
  onQuit: () => void;
}) {
  const keys = useMemo(() => keyboardLayout(difficulty.keys), [difficulty.keys]);
  const capybara = capybaraById(look.id);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const actorRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const keyRefs = useRef(new Map<number, HTMLButtonElement>());
  const runtime = useRef<Runtime | null>(null);
  const pausedRef = useRef(false);
  const [paused, setPaused] = useState(false);
  const [count, setCount] = useState<string | null>(null);
  const [hud, setHud] = useState<Hud>({ score: 0, combo: 0, power: 0, move: null });
  const [feedback, setFeedback] = useState<{ id: number; kind: Grade | "miss" } | null>(null);

  const isOnline = online !== undefined;
  const finish = useEffectEvent(onFinish);
  const isOver = useEffectEvent(() => online?.over ?? false);
  const startsAt = useEffectEvent(() => online?.startsAt);

  const reportDamageRef = useRef<(damage: number) => void>(() => {});
  useEffect(() => {
    reportDamageRef.current = (damage) => online?.onDamage(damage);
  }, [online]);

  const refreshHud = useCallback((round: Round, time: number) => {
    const move = round.activeMove && time < round.activeUntil ? round.activeMove : null;
    setHud({ score: round.score, combo: round.combo, power: round.power, move });
  }, []);

  const flashKey = useCallback((midi: number, down: boolean) => {
    const element = keyRefs.current.get(midi);
    if (element) element.dataset.down = String(down);
  }, []);

  const celebrate = useCallback((note: LiveNote) => {
    const game = runtime.current;
    if (!game || !note.grade) return;
    game.painter.splash(note.midi, note.grade === "perfect" ? 1 : note.grade === "great" ? 0.6 : 0.25);
    setFeedback((old) => ({ id: (old?.id ?? 0) + 1, kind: note.grade! }));
    actorRef.current?.animate(
      [
        { transform: "none" },
        { transform: "translateY(-5%) scale(0.98, 1.04)", offset: 0.35 },
        { transform: "scale(1.03, 0.97)", offset: 0.7 },
        { transform: "none" },
      ],
      { duration: 260, easing: "ease-out" },
    );
  }, []);

  const pressKey = useCallback(
    (midi: number) => {
      const game = runtime.current;
      if (!game || pausedRef.current || game.held.has(midi)) return;
      const time = game.now();
      const note = game.round.press(midi, time);
      const voice = playPiano(midi, { volume: note ? 0.34 : 0.13, ring: note?.hold ? note.duration + 1.4 : 1.9 });
      game.held.set(midi, { voice, note });
      flashKey(midi, true);
      if (note) {
        celebrate(note);
        reportDamageRef.current(game.round.damage);
      }
      refreshHud(game.round, time);
    },
    [celebrate, flashKey, refreshHud],
  );

  const releaseKey = useCallback(
    (midi: number) => {
      const game = runtime.current;
      flashKey(midi, false);
      const held = game?.held.get(midi);
      if (!game || !held) return;
      game.held.delete(midi);
      if (held.note?.hold) {
        const time = game.now();
        game.round.release(held.note, time);
        if (time < held.note.time + held.note.duration - 0.1) held.voice.release();
        refreshHud(game.round, time);
      }
    },
    [flashKey, refreshHud],
  );

  const activatePower = useCallback(() => {
    const game = runtime.current;
    if (!game || pausedRef.current) return;
    const time = game.now();
    if (!game.round.usePower(capybara.move, look.level, time)) return;
    sounds.power();
    if (capybara.move === "burst") sounds.splash();
    game.painter.bigSplash();
    reportDamageRef.current(game.round.damage);
    refreshHud(game.round, time);
  }, [capybara.move, look.level, refreshHud]);

  const setPause = useCallback(
    (value: boolean) => {
      if (isOnline || pausedRef.current === value) return;
      pausedRef.current = value;
      setPaused(value);
    },
    [isOnline],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = wakeAudio();
    const clock = createSmoothClock(
      () => context.currentTime,
      () => performance.now() / 1000,
    );
    const round = new Round(chart, difficulty.windows);
    const painter = new NotePainter(canvas, keys, noteStyle, difficulty.fallSeconds);
    const latency = Math.min(0.25, context.outputLatency || 0);
    const onlineStart = startsAt();
    let songStart =
      onlineStart === undefined ? clock() + (lesson ? 2.2 : COUNT_IN) : clock() + (onlineStart - performance.now()) / 1000;
    let frozenAt: number | null = null;
    let time = clock() - songStart;
    let lastTime = time;
    let nextChord = 0;
    let shownCount: string | null = null;
    let hadMove = false;
    let done = false;
    let frame = 0;
    const held: Runtime["held"] = new Map();
    const songTime = () => (frozenAt === null ? clock() - songStart : frozenAt);
    runtime.current = { round, painter, now: songTime, held };
    if (process.env.NODE_ENV !== "production") {
      Object.assign(window, { __stage: { round, now: () => time, keys, noteY: (t: number) => painter.noteY(t, time, 20) } });
    }

    const tick = (shownAt: number) => {
      frame = requestAnimationFrame(tick);
      if (pausedRef.current) {
        frozenAt ??= time;
        clock();
        return;
      }
      if (frozenAt !== null) {
        // Step back a moment so there is time to find the keys again.
        songStart = clock() - (frozenAt - 1);
        frozenAt = null;
        lastTime = -Infinity;
      }
      // Draw for the moment this frame is shown, not the moment this code happens to run.
      time = clock() - songStart - Math.max(0, performance.now() - shownAt) / 1000;
      if (lesson) {
        const next = round.nextWaiting();
        if (next && time > next.time) {
          songStart += time - next.time;
          time = next.time;
        }
      }
      const elapsed = Number.isFinite(lastTime) ? Math.min(0.1, Math.max(0, time - lastTime)) : 0.016;
      lastTime = time;

      const label = lesson || time > 0.5 ? null : time >= 0 ? "Go!" : time >= -3 ? String(Math.ceil(-time)) : null;
      if (label !== shownCount) {
        shownCount = label;
        setCount(label);
        if (label === "Go!") sounds.go();
        else if (label) sounds.countdown();
      }

      while (nextChord < chart.backing.length && chart.backing[nextChord].time < time + LOOKAHEAD) {
        const chord = chart.backing[nextChord++];
        if (chord.time > time - 0.3) {
          playBacking(chord.pitches, context.currentTime + (chord.time - time) - latency, chord.duration);
        }
      }

      for (const note of round.autoPlay(time)) {
        playPiano(note.midi, { volume: 0.34, ring: note.hold ? note.duration + 1.4 : 1.9 });
        flashKey(note.midi, true);
        window.setTimeout(() => flashKey(note.midi, false), 130);
        celebrate(note);
        reportDamageRef.current(round.damage);
        refreshHud(round, time);
      }
      const missed = round.sweep(time);
      if (missed.length > 0) {
        setFeedback((old) => ({ id: (old?.id ?? 0) + 1, kind: "miss" }));
        refreshHud(round, time);
      }
      const hasMove = round.activeMove !== null && time < round.activeUntil;
      if (hadMove && !hasMove) refreshHud(round, time);
      hadMove = hasMove;

      painter.draw(round.notes, time, Math.max(elapsed, 0.004));
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, time / chart.duration))})`;
      }
      if (!done && (time > chart.duration + 0.9 || isOver())) {
        done = true;
        finish(round.summary());
      }
    };
    frame = requestAnimationFrame(tick);

    const observer = new ResizeObserver(() => painter.resize());
    observer.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      held.forEach(({ voice }) => voice.release());
      runtime.current = null;
    };
  }, [chart, difficulty, keys, lesson, noteStyle, celebrate, flashKey, refreshHud]);

  useEffect(() => {
    const byHotkey = new Map(keys.map((k) => [k.hotkey, k.midi]));
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "Escape") setPause(!pausedRef.current);
      if (event.code === "Space" && !pausedRef.current) {
        event.preventDefault();
        activatePower();
      }
      const midi = byHotkey.get(event.key.toLowerCase());
      if (midi !== undefined) pressKey(midi);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      const midi = byHotkey.get(event.key.toLowerCase());
      if (midi !== undefined) releaseKey(midi);
    };
    const letGo = () => keys.forEach((k) => releaseKey(k.midi));
    const onHide = () => {
      if (document.visibilityState === "hidden") {
        letGo();
        setPause(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", letGo);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", letGo);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [keys, pressKey, releaseKey, setPause, activatePower]);

  const powerReady = hud.power >= 1;
  const mood = online?.myEmote ?? (feedback?.kind === "miss" ? "silly" : undefined);

  return (
    <div className="fixed inset-0 flex select-none flex-col overflow-hidden">
      <div className="absolute inset-0">
        <World scene={scene} />
        <div className="absolute inset-0 bg-[#0c2f45]/15" />
      </div>

      <header className="relative z-10 flex items-center gap-3 p-2 sm:p-3">
        {isOnline ? (
          <Button variant="outline" size="sm" onClick={onQuit}>
            Leave
          </Button>
        ) : lesson ? (
          <Button variant="outline" size="sm" onClick={onQuit}>
            Skip
          </Button>
        ) : (
          <Button variant="outline" size="icon-sm" aria-label="Pause" onClick={() => setPause(true)}>
            <Pause />
          </Button>
        )}
        <div className="min-w-0 flex-1 rounded-full bg-card/95 px-4 py-1.5">
          <div className="flex items-baseline justify-between gap-3 text-sm font-bold">
            <span className="truncate">{chart.title}</span>
            {!lesson && <span className="shrink-0 tabular-nums">{hud.score.toLocaleString("en")}</span>}
          </div>
          <div className="mt-0.5 h-2 overflow-hidden rounded-full bg-muted">
            <div ref={progressRef} className="h-full origin-left rounded-full bg-[#1f8a96]" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>
      </header>

      {online && (
        <div className="relative z-10 mx-auto mb-2 flex w-[calc(100%-1rem)] max-w-[720px] items-center gap-2 rounded-full bg-card/95 px-4 py-1">
          <span className="text-sm font-extrabold">King Croc</span>
          <div className="h-4 flex-1 overflow-hidden rounded-full bg-muted" role="meter" aria-label="Boss health" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(online.bossHealth * 100)}>
            <div className="h-full origin-left rounded-full bg-[#e04848] transition-transform duration-700" style={{ transform: `scaleX(${online.bossHealth})` }} />
          </div>
          {online.friend && (
            <div className="flex items-center gap-1">
              <FriendFace look={online.friend.look} emote={online.friend.emote?.mood ?? null} className={cn("size-10", !online.friend.connected && "opacity-40")} />
              <span className="text-xs font-bold max-sm:hidden">{online.friend.connected ? "Friend" : "Friend left. Keep going!"}</span>
            </div>
          )}
          <div className="flex">
            {EMOTES.slice(0, 4).map((emote) => (
              <button key={emote} type="button" aria-label={`Make a ${emote} face`} onClick={() => online.onEmote(emote)} className="size-9 cursor-pointer rounded-full p-0.5 transition-transform hover:scale-110 max-sm:nth-[n+3]:hidden">
                <CapybaraArt look={{ ...look, level: 1 }} mood={emote} className="size-full" />
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="relative z-10 grid min-h-0 flex-1 grid-rows-[auto_1fr] md:grid-cols-[minmax(150px,1fr)_minmax(0,720px)_minmax(150px,1fr)] md:grid-rows-1">
        <div className="flex items-end justify-between gap-2 px-3 md:flex-col md:items-center md:justify-end md:gap-4 md:pb-6">
          <div ref={actorRef} className="size-24 shrink-0 origin-bottom md:size-[min(15rem,20vw)]">
            <CapybaraArt look={look} pose="play" mood={mood} className="size-full" />
          </div>
          {lesson ? (
            <p className="anim-pop mb-2 max-w-60 rounded-3xl bg-card px-4 py-3 text-center text-base font-bold leading-snug md:order-first">
              When a drop touches the water, press its key!
            </p>
          ) : (
            <button
              type="button"
              disabled={!powerReady}
              onClick={activatePower}
              className={cn(
                "relative mb-2 w-44 overflow-hidden rounded-2xl border-2 bg-card text-left outline-none focus-visible:ring-4 focus-visible:ring-ring",
                powerReady ? "anim-ready cursor-pointer border-primary" : "border-border",
              )}
            >
              <span
                className="absolute inset-0 origin-left bg-primary transition-transform duration-300"
                style={{ transform: `scaleX(${hud.power})` }}
              />
              <span className="relative flex items-center gap-2 px-3 py-2 text-sm font-extrabold leading-tight">
                {hud.move ? <Sparkles className="size-5 shrink-0" /> : <Zap className="size-5 shrink-0" />}
                <span>
                  {capybara.moveName}
                  <span className="block text-xs font-semibold">
                    {hud.move ? "Active!" : powerReady ? "Tap or press Space" : "Hit notes to charge"}
                  </span>
                </span>
              </span>
            </button>
          )}
          {online && (
            <div className="flex items-end gap-1 md:hidden">
              <BossArt health={online.bossHealth} className="size-20" />
            </div>
          )}
        </div>

        <div className="relative min-h-0 overflow-hidden rounded-t-3xl border-x-4 border-t-4 border-white/60 bg-[#0d3a55]/55 max-md:mx-2">
          <canvas ref={canvasRef} className="absolute inset-0 size-full" />
          {hud.combo >= 3 && (
            <div className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 text-center">
              <div key={hud.combo} className="title-text anim-pop text-3xl font-extrabold tabular-nums sm:text-4xl">
                {hud.combo} combo
              </div>
            </div>
          )}
          {feedback && (
            <div className="pointer-events-none absolute inset-x-0 bottom-20 text-center">
              <div
                key={feedback.id}
                className="title-text anim-float-up inline-block text-3xl font-extrabold"
                style={{ color: GRADE_TEXT[feedback.kind].color }}
              >
                {GRADE_TEXT[feedback.kind].text}
              </div>
            </div>
          )}
          {count && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center">
              <div key={count} className="title-text anim-pop text-8xl font-extrabold">
                {count}
              </div>
            </div>
          )}
        </div>

        <aside className="hidden flex-col items-center justify-end gap-3 px-3 pb-6 md:flex">
          {online && <BossArt health={online.bossHealth} className="size-[min(15rem,20vw)]" />}
        </aside>
      </div>

      <div className="relative z-10 mx-auto h-[clamp(120px,25dvh,210px)] w-full max-w-[720px] pb-[env(safe-area-inset-bottom)] max-md:px-2">
        <div className="relative size-full rounded-b-lg border-x-4 border-[#7a3b1d] bg-[#7a3b1d] pb-1">
          <div className="relative size-full">
            {keys.map((key) => (
              <button
                key={key.midi}
                type="button"
                tabIndex={-1}
                ref={(element) => {
                  if (element) keyRefs.current.set(key.midi, element);
                  else keyRefs.current.delete(key.midi);
                }}
                aria-label={`Piano key ${key.name}`}
                onPointerDown={(event) => {
                  event.preventDefault();
                  event.currentTarget.setPointerCapture(event.pointerId);
                  pressKey(key.midi);
                }}
                onPointerUp={() => releaseKey(key.midi)}
                onPointerCancel={() => releaseKey(key.midi)}
                onContextMenu={(event) => event.preventDefault()}
                className={cn(
                  "piano-key absolute top-0 flex cursor-pointer flex-col items-center justify-end gap-1 rounded-b-xl pb-2",
                  key.black
                    ? "z-10 h-[60%] bg-[#33245f] text-white shadow-[inset_0_-8px_0_#21153f]"
                    : "h-full border-x border-[#d9c3a0] bg-[#fffdf6] shadow-[inset_0_-10px_0_#ecdcc0]",
                )}
                style={{ left: `${key.x * 100}%`, width: `${key.width * 100}%` }}
              >
                <span
                  className={cn("grid place-items-center rounded-full font-extrabold text-white", key.black ? "text-xs" : "size-8 text-lg")}
                  style={key.black ? undefined : { background: keyColor(key.midi), textShadow: "0 1px 2px rgb(50 25 20 / 0.7)" }}
                >
                  {key.name}
                </span>
                <span className={cn("mb-1 text-xs font-bold uppercase pointer-coarse:hidden", key.black ? "text-white/80" : "text-muted-foreground")}>
                  {key.hotkey}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {paused && (
        <div className="absolute inset-0 z-30 grid place-items-center bg-[#0c3b44]/55 p-4" role="dialog" aria-label="Paused">
          <div className="anim-pop grid w-full max-w-xs justify-items-center gap-4 rounded-3xl bg-card p-6 text-center">
            <CapybaraArt look={look} mood="cute" className="h-32" />
            <h2 className="text-3xl font-extrabold">Snack break</h2>
            <Button size="lg" className="w-full" onClick={() => setPause(false)}>
              <Play /> Keep playing
            </Button>
            <Button variant="outline" className="w-full" onClick={onQuit}>
              Quit this job
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
