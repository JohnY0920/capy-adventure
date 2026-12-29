"use client";

import { Check, Lock, Play, ShoppingBag, Users } from "lucide-react";
import { useState } from "react";
import { CapybaraArt } from "@/components/capybara-art";
import { Meter, Money, SoundButton, Stars } from "@/components/parts";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { World } from "@/components/worlds/world";
import { sounds, wakeAudio } from "@/game/audio";
import { MOVE_TEXT, capybaraById } from "@/game/capybaras";
import { DAILY_PAY, JOBS_PER_DAY, goalText, jobsToNextRank, levelFromXp, lookOf, pianoRank, pondDecor, type Save } from "@/game/progress";
import { updateSave } from "@/game/store";
import { DIFFICULTIES, WORLDS, difficultyFor, worldById, type WorldId } from "@/game/songs";
import { cn } from "@/lib/utils";

export interface JobChoice {
  world: WorldId;
  level: number;
  dailyIndex?: number;
}

function DailyJobs({ save, onPick }: { save: Save; onPick: (world: WorldId, index: number) => void }) {
  const { jobs, paid } = save.daily;
  const done = jobs.filter((j) => j.done).length;
  return (
    <section aria-labelledby="daily-title" className="rounded-3xl bg-card p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 id="daily-title" className="text-2xl font-extrabold leading-tight">
          Today&apos;s jobs
        </h2>
        <Money amount={DAILY_PAY} className={cn("rounded-full bg-accent px-3 py-1", paid && "opacity-60")} />
      </div>
      <p className="mb-3 text-sm font-medium text-muted-foreground">
        {paid ? "All done! You got paid. New jobs come tomorrow." : `${done} of ${JOBS_PER_DAY} done. Finish them all to get paid $${DAILY_PAY}.`}
      </p>
      <ol className="grid gap-1.5">
        {jobs.map((job, i) => {
          const world = worldById(job.world);
          return (
            <li key={i}>
              <button
                type="button"
                disabled={job.done}
                onClick={() => onPick(job.world, i)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl p-1.5 pr-3 text-left outline-none transition-colors focus-visible:ring-4 focus-visible:ring-ring",
                  job.done ? "bg-secondary/60" : "cursor-pointer bg-muted hover:bg-accent",
                )}
              >
                <span className="size-12 shrink-0 overflow-hidden rounded-xl">
                  <World scene={job.world} still />
                </span>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className={cn("block font-extrabold", job.done && "line-through decoration-2")}>{goalText(job)}</span>
                  <span className="block truncate text-sm font-medium text-muted-foreground">{world.job}</span>
                </span>
                {job.done ? <Check className="size-6 shrink-0 text-[#14707b]" strokeWidth={3.5} aria-label="Done" /> : <Play className="size-5 shrink-0" aria-hidden />}
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function JobDialog({ save, pick, onClose, onPlay }: { save: Save; pick: { world: WorldId; dailyIndex?: number }; onClose: () => void; onPlay: (choice: JobChoice) => void }) {
  const world = worldById(pick.world);
  const rank = pianoRank(save.jobsDone);
  const choices = DIFFICULTIES.filter((d) => d.level >= world.song.minLevel && d.level <= rank);
  const [level, setLevel] = useState(choices[choices.length - 1].level);
  const capybara = capybaraById(save.selected);
  const daily = pick.dailyIndex === undefined ? undefined : save.daily.jobs[pick.dailyIndex];
  const chosen = difficultyFor(level);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <div className="-mx-5 -mt-5 h-40 overflow-hidden rounded-t-3xl">
          <World scene={pick.world} />
        </div>
        <DialogHeader className="gap-1">
          <DialogTitle>{world.job}</DialogTitle>
          <DialogDescription className="text-base text-muted-foreground">{world.story}</DialogDescription>
        </DialogHeader>
        <p className="text-base font-semibold">Song: {world.song.title}</p>
        {daily && <p className="rounded-2xl bg-accent px-4 py-2 text-base font-bold">Today&apos;s goal: {goalText(daily)}</p>}

        <fieldset>
          <legend className="mb-1.5 text-base font-bold">How hard?</legend>
          <div className="flex flex-wrap gap-2">
            {choices.map((d) => (
              <Button key={d.level} type="button" size="sm" variant={d.level === level ? "default" : "outline"} aria-pressed={d.level === level} onClick={() => setLevel(d.level)}>
                {d.name}
              </Button>
            ))}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{chosen.keys} piano keys{chosen.level >= 4 ? ", very fast" : chosen.level === 1 ? ", slow drops" : ""}</p>
        </fieldset>

        <div className="flex items-center gap-3 rounded-2xl bg-muted p-3">
          <CapybaraArt look={lookOf(save)} className="size-16 shrink-0" />
          <p className="text-sm leading-snug">
            <strong className="block text-base font-extrabold">{capybara.name} is ready</strong>
            {capybara.moveName}: {MOVE_TEXT[capybara.move]}
          </p>
        </div>
        <Button size="lg" onClick={() => onPlay({ world: pick.world, level, dailyIndex: pick.dailyIndex })}>
          <Play /> Start the job
        </Button>
      </DialogContent>
    </Dialog>
  );
}

export function MapScreen({
  save,
  onPlay,
  onCapybaras,
  onShop,
  onFriends,
}: {
  save: Save;
  onPlay: (choice: JobChoice) => void;
  onCapybaras: () => void;
  onShop: () => void;
  onFriends: () => void;
}) {
  const [pick, setPick] = useState<{ world: WorldId; dailyIndex?: number } | null>(null);
  const rank = pianoRank(save.jobsDone);
  const nextRank = jobsToNextRank(save.jobsDone);
  const hero = capybaraById(save.selected);
  const level = levelFromXp(save.xp[save.selected] ?? 0);

  const tap = (action: () => void) => () => {
    wakeAudio();
    sounds.tap();
    action();
  };

  return (
    <main className="relative min-h-dvh">
      <div className="fixed inset-0">
        <World scene="pond" decor={pondDecor(save)} />
      </div>
      <div className="relative mx-auto grid max-w-6xl gap-4 p-3 sm:p-5">
        <header className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={tap(onCapybaras)}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-full bg-card py-1.5 pl-3 pr-6 text-left outline-none transition-colors hover:bg-accent focus-visible:ring-4 focus-visible:ring-ring sm:flex-none"
          >
            <CapybaraArt look={lookOf(save)} className="size-14 shrink-0" />
            <span className="min-w-0 flex-1 sm:w-44">
              <span className="flex justify-between gap-3 font-extrabold leading-tight">
                <span className="truncate">{hero.name}</span>
                <span className="shrink-0">Level {level.level}</span>
              </span>
              <Meter value={level.into / level.needed} label="Experience" className="mt-1" />
              <span className="text-sm font-semibold text-muted-foreground">See all capybaras</span>
            </span>
          </button>
          <Money amount={save.money} className="h-11 rounded-full bg-card px-4 text-lg" />
          <div className="flex flex-1 justify-end gap-2">
            <Button variant="outline" onClick={tap(onShop)}>
              <ShoppingBag /> Shop
            </Button>
            <Button onClick={tap(onFriends)}>
              <Users /> Friends
            </Button>
            <SoundButton save={save} />
          </div>
        </header>

        <div className="grid items-start gap-4 lg:grid-cols-[22rem_1fr]">
          <DailyJobs
            save={save}
            onPick={(world, dailyIndex) => {
              wakeAudio();
              sounds.tap();
              setPick({ world, dailyIndex });
            }}
          />

          <section aria-labelledby="map-title">
            <div className="mb-2 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
              <h2 id="map-title" className="title-text text-4xl font-extrabold leading-none">
                Adventure map
              </h2>
              <p className="rounded-full bg-card px-4 py-1 text-sm font-bold">
                Piano Rank {rank}
                {nextRank !== null && ` · ${nextRank} more ${nextRank === 1 ? "job" : "jobs"} to Rank ${rank + 1}`}
              </p>
            </div>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3 sm:gap-x-6">
              {WORLDS.map((world, i) => {
                const open = world.song.minLevel <= rank;
                const record = save.worlds[world.id];
                return (
                  <li key={world.id} className={cn(i % 2 === 1 && "sm:translate-y-6")}>
                    <button
                      type="button"
                      disabled={!open}
                      onClick={tap(() => setPick({ world: world.id }))}
                      className="group grid w-full justify-items-center text-center outline-none enabled:cursor-pointer"
                    >
                      <span className="relative aspect-square w-full max-w-52 overflow-hidden rounded-full border-[6px] border-card transition-transform duration-300 group-focus-visible:ring-4 group-focus-visible:ring-ring group-enabled:group-hover:-translate-y-1.5 group-enabled:group-hover:rotate-2">
                        <World scene={world.id} still className={cn(!open && "brightness-50 grayscale-[0.7]")} />
                        {!open && (
                          <span className="absolute inset-0 grid place-items-center text-white">
                            <Lock className="size-12" strokeWidth={2.5} aria-hidden />
                          </span>
                        )}
                      </span>
                      <span className="relative -mt-7 rounded-2xl bg-card px-3 py-1.5 leading-tight">
                        <span className="block font-extrabold">{world.job}</span>
                        {open ? (
                          <Stars count={record?.bestStars ?? 0} />
                        ) : (
                          <span className="block text-sm font-semibold text-muted-foreground">Opens at Rank {world.song.minLevel}</span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="hidden h-6 sm:block" />
          </section>
        </div>
      </div>
      {pick && (
        <JobDialog
          save={save}
          pick={pick}
          onClose={() => setPick(null)}
          onPlay={(choice) => {
            wakeAudio();
            updateSave((s) => ({ ...s, introDone: true }));
            onPlay(choice);
          }}
        />
      )}
    </main>
  );
}
