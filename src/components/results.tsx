"use client";

import { Check } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { BossArt, CapybaraArt } from "@/components/capybara-art";
import { Meter, Money, Stars } from "@/components/parts";
import { Button } from "@/components/ui/button";
import { World } from "@/components/worlds/world";
import { sounds } from "@/game/audio";
import { MOVE_TEXT, capybaraById } from "@/game/capybaras";
import type { RunSummary } from "@/game/engine";
import { goalText, levelFromXp, lookOf, type RunReport, type Save } from "@/game/progress";
import type { WorldId } from "@/game/songs";

export interface Finished {
  world: WorldId;
  summary: RunSummary;
  report: RunReport;
  boss?: "won" | "lost";
}

function NewCapybara({ id, onNext }: { id: string; onNext: () => void }) {
  const capybara = capybaraById(id);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setOpen(true);
      sounds.fanfare();
    }, 1100);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <div className="grid justify-items-center gap-3 text-center">
      <h1 className="text-3xl font-extrabold leading-tight">{open ? "You unlocked a new capybara!" : "Who is that?"}</h1>
      <div className="relative grid h-56 place-items-center pt-8">
        <CapybaraArt
          key={String(open)}
          look={{ id, level: 1, outfit: {} }}
          secret={!open}
          pose={open ? "cheer" : "idle"}
          className={open ? "anim-pop h-48" : "h-48"}
        />
      </div>
      {open && (
        <div className="anim-pop grid gap-2">
          <h2 className="text-4xl font-extrabold leading-none">{capybara.name}</h2>
          <p className="text-lg">{capybara.about}</p>
          <p className="text-base">
            <strong className="font-extrabold">{capybara.moveName}:</strong> {MOVE_TEXT[capybara.move]}
          </p>
          <Button size="lg" className="mt-2" onClick={onNext}>
            Welcome, {capybara.name.split(" ")[0]}!
          </Button>
        </div>
      )}
    </div>
  );
}

export function Results({ save, finished, children }: { save: Save; finished: Finished; children: ReactNode }) {
  const { summary, report, boss } = finished;
  const [met, setMet] = useState(0);
  const [stars, setStars] = useState(0);
  const waiting = report.unlocked[met];
  const level = levelFromXp(save.xp[save.selected] ?? 0);
  const hero = capybaraById(save.selected);
  const happy = boss ? boss === "won" : report.counted;

  useEffect(() => {
    const timers = Array.from({ length: summary.stars }, (_, i) =>
      window.setTimeout(() => {
        setStars(i + 1);
        sounds.countdown();
      }, 350 + i * 320),
    );
    if (report.moneyEarned > 0) timers.push(window.setTimeout(sounds.coins, 1500));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [summary.stars, report.moneyEarned]);

  const title = boss
    ? boss === "won"
      ? "You beat King Croc together!"
      : "King Croc got away!"
    : report.counted
      ? ["", "Job done!", "Great job!", "Amazing job!"][summary.stars]
      : "Almost! Try again?";

  return (
    <main className="relative grid min-h-dvh place-items-center p-3 sm:p-6">
      <div className="fixed inset-0">
        <World scene={finished.world} />
      </div>
      <div key={met} className="anim-pop relative w-full max-w-lg rounded-[2rem] bg-card p-5 sm:p-7">
        {waiting ? (
          <NewCapybara id={waiting} onNext={() => setMet((n) => n + 1)} />
        ) : (
          <div className="grid gap-4">
            <div className="flex items-end justify-center gap-4 pt-4">
              <CapybaraArt look={lookOf(save)} pose={happy ? "cheer" : "idle"} mood={happy ? "happy" : "cute"} className="h-32" />
              {boss && <BossArt health={boss === "won" ? 0 : 1} className="h-28" />}
            </div>
            <div className="grid justify-items-center gap-1 text-center">
              <h1 className="text-4xl font-extrabold leading-tight">{title}</h1>
              <Stars count={stars} size="size-12" className="gap-1.5" />
            </div>
            <dl className="grid grid-cols-3 gap-2 text-center">
              {[
                ["Score", summary.score.toLocaleString("en")],
                ["Notes hit", `${summary.hits} of ${summary.totalNotes}`],
                ["Best combo", summary.bestCombo],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl bg-muted px-1 py-2">
                  <dd className="text-xl font-extrabold leading-tight tabular-nums">{value}</dd>
                  <dt className="text-sm font-semibold text-muted-foreground">{label}</dt>
                </div>
              ))}
            </dl>

            {report.dailyDone && (
              <p className="flex items-center gap-2 rounded-2xl bg-secondary px-4 py-2 text-base font-bold text-secondary-foreground">
                <Check className="size-5 shrink-0" strokeWidth={4} aria-hidden /> Today&apos;s job done: {goalText(report.dailyDone)}
              </p>
            )}
            {report.moneyEarned > 0 && (
              <p className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-primary px-4 py-3 text-lg font-extrabold">
                All 5 jobs finished! Payday! <Money amount={report.moneyEarned} className="text-2xl" />
              </p>
            )}
            <div>
              <div className="flex justify-between gap-3 text-base font-bold">
                <span>
                  {hero.name}, level {level.level}
                </span>
                <span>+{report.xpGained} points</span>
              </div>
              <Meter value={level.into / level.needed} label="Experience" className="mt-1" />
              {report.levelAfter > report.levelBefore && (
                <p className="mt-1.5 text-base font-extrabold text-[#14707b]">Level up! {capybaraById(save.selected).moveName} is stronger now.</p>
              )}
              {report.rankAfter > report.rankBefore && (
                <p className="mt-1.5 text-base font-extrabold text-[#14707b]">
                  Piano Rank {report.rankAfter}! {report.rankAfter <= 3 ? "New places are open on the map." : "Faster songs are ready."}
                </p>
              )}
              {!report.counted && <p className="mt-1.5 text-base">Hit a few more notes and the job will count.</p>}
            </div>
            {children}
          </div>
        )}
      </div>
    </main>
  );
}
