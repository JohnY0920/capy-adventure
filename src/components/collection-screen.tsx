"use client";

import { Check, Users } from "lucide-react";
import { CapybaraArt } from "@/components/capybara-art";
import { Meter, ScreenHeader } from "@/components/parts";
import { World } from "@/components/worlds/world";
import { sounds } from "@/game/audio";
import { CAPYBARAS, MOVE_TEXT, capybaraById } from "@/game/capybaras";
import { levelFromXp, lookOf, pondDecor, type Save } from "@/game/progress";
import { updateSave } from "@/game/store";
import { cn } from "@/lib/utils";

function nextLevelGift(level: number): string | null {
  if (level < 3) return "Gets a scarf at level 3";
  if (level < 5) return "Gets a cape at level 5";
  if (level < 8) return "Starts to sparkle at level 8";
  return null;
}

export function CollectionScreen({ save, onBack }: { save: Save; onBack: () => void }) {
  const selected = capybaraById(save.selected);
  const level = levelFromXp(save.xp[save.selected] ?? 0);
  const secrets = CAPYBARAS.filter((c) => !save.owned.includes(c.id));
  const gift = nextLevelGift(level.level);

  return (
    <main className="relative min-h-dvh">
      <div className="fixed inset-0">
        <World scene="pond" decor={pondDecor(save)} />
      </div>
      <div className="relative mx-auto grid max-w-6xl gap-5 p-3 sm:p-5">
        <ScreenHeader title="Capybaras" save={save} onBack={onBack} />
        <div className="grid items-start gap-5 lg:grid-cols-[22rem_1fr]">
          <section aria-label={selected.name} className="grid grid-cols-[8rem_1fr] items-center gap-x-4 rounded-3xl bg-card p-5 lg:sticky lg:top-5 lg:grid-cols-1">
            <CapybaraArt key={selected.id} look={lookOf(save)} pose="cheer" className="mx-auto h-32 pt-2 lg:h-64 lg:pt-8" />
            <div className="min-w-0">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-3xl font-extrabold leading-tight">{selected.name}</h2>
                <span className="shrink-0 text-lg font-bold">Level {level.level}</span>
              </div>
              <Meter value={level.into / level.needed} label="Experience" className="my-1.5" />
              <p className="text-sm font-semibold text-muted-foreground">
                {level.needed - level.into} points to the next level{gift && `. ${gift}.`}
              </p>
              <p className="mt-3 text-base">{selected.about}</p>
              <p className="mt-2 text-base">
                <strong className="font-extrabold">{selected.moveName}:</strong> {MOVE_TEXT[selected.move]}
              </p>
            </div>
          </section>

          <div className="grid gap-5">
            <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3">
              {save.owned.map((id) => {
                const capybara = capybaraById(id);
                const active = id === save.selected;
                return (
                  <li key={id}>
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        sounds.tap();
                        updateSave((s) => ({ ...s, selected: id }));
                      }}
                      className={cn(
                        "relative grid w-full cursor-pointer justify-items-center rounded-3xl border-4 px-1 pb-2 pt-3 outline-none transition-colors focus-visible:ring-4 focus-visible:ring-ring",
                        active ? "border-primary bg-card" : "border-transparent bg-card/90 hover:bg-card",
                      )}
                    >
                      <CapybaraArt look={lookOf(save, id)} className="h-20 sm:h-28" />
                      <span className="mt-1 text-center text-base font-extrabold leading-tight">{capybara.name}</span>
                      <span className="text-sm font-semibold text-muted-foreground">Level {levelFromXp(save.xp[id] ?? 0).level}</span>
                      {active && (
                        <span className="absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-primary">
                          <Check className="size-4" strokeWidth={4} aria-label="Playing now" />
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>

            {secrets.length > 0 ? (
              <section aria-labelledby="secret-title">
                <h2 id="secret-title" className="title-text mb-2 text-3xl font-extrabold leading-none">
                  Still a secret
                </h2>
                <ul className="grid gap-2.5 sm:grid-cols-2">
                  {secrets.map(({ id, unlock }) => (
                    <li key={id} className="flex items-center gap-3 rounded-3xl bg-card/90 p-3">
                      <CapybaraArt look={{ id, level: 1, outfit: {} }} secret className="h-16 shrink-0" />
                      <div>
                        <p className="text-lg font-extrabold leading-tight">???</p>
                        <p className="text-sm font-semibold leading-snug">{"clue" in unlock && unlock.clue}</p>
                        {unlock.kind === "friend" && (
                          <p className="mt-0.5 flex items-center gap-1 text-sm font-bold text-[#14707b]">
                            <Users className="size-4" aria-hidden /> Friends only
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ) : (
              <p className="rounded-3xl bg-card p-4 text-lg font-bold">
                You found all the first capybaras! New ones keep moving in. Do {2 - save.sinceNewCapybara} more{" "}
                {2 - save.sinceNewCapybara === 1 ? "job" : "jobs"} to meet the next one.
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
