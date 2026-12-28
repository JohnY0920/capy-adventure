"use client";

import { useEffect, useRef } from "react";
import { CapybaraArt } from "@/components/capybara-art";
import { keyColor, NotePainter } from "@/components/note-canvas";
import { Money, ScreenHeader } from "@/components/parts";
import { Button } from "@/components/ui/button";
import { World } from "@/components/worlds/world";
import { sounds, wakeAudio } from "@/game/audio";
import { capybaraById } from "@/game/capybaras";
import { DAILY_PAY, buy, equip, isEquipped, lookOf, pondDecor, type Save } from "@/game/progress";
import { SHOP, itemKey, type NoteStyle, type ShopItem } from "@/game/shop";
import { updateSave } from "@/game/store";

const SECTIONS: readonly { slot: ShopItem["slot"]; title: string }[] = [
  { slot: "hat", title: "Hats" },
  { slot: "glasses", title: "Glasses" },
  { slot: "notes", title: "Piano notes" },
  { slot: "pond", title: "Pond decorations" },
];

function NotePreview({ style }: { style: NoteStyle }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const painter = new NotePainter(ref.current, [{ midi: 67, name: "G", black: false, hotkey: "", x: 0, width: 1 }], style, 1);
    painter.draw([{ id: 0, midi: 67, time: 0.32, duration: 0.5, hold: false, state: "waiting" }], 0, 0);
  }, [style]);
  return <canvas ref={ref} className="h-28 w-24 rounded-2xl" style={{ background: "#14506b" }} aria-hidden data-color={keyColor(67)} />;
}

function Preview({ item, save }: { item: ShopItem; save: Save }) {
  if (item.slot === "notes") return <NotePreview style={item.id} />;
  if (item.slot === "pond") {
    return (
      <span className="h-28 w-full overflow-hidden rounded-2xl">
        <World scene="pond" decor={[item.id]} still />
      </span>
    );
  }
  return <CapybaraArt look={{ id: save.selected, level: 1, outfit: { [item.slot]: item.id } }} className="h-28 pt-3" />;
}

export function ShopScreen({ save, onBack }: { save: Save; onBack: () => void }) {
  return (
    <main className="relative min-h-dvh">
      <div className="fixed inset-0">
        <World scene="pond" decor={pondDecor(save)} />
      </div>
      <div className="relative mx-auto grid max-w-6xl gap-5 p-3 sm:p-5">
        <ScreenHeader title="Pond Shop" save={save} onBack={onBack} />
        <p className="flex items-center gap-3 justify-self-start rounded-3xl bg-card py-2 pl-3 pr-5 text-base font-bold">
          <CapybaraArt look={lookOf(save)} className="size-12 shrink-0" />
          Finish all 5 jobs each day to earn ${DAILY_PAY}. Hats and glasses go on {capybaraById(save.selected).name}.
        </p>
        {SECTIONS.map(({ slot, title }) => (
          <section key={slot} aria-labelledby={`shop-${slot}`}>
            <h2 id={`shop-${slot}`} className="title-text mb-2 text-3xl font-extrabold leading-none">
              {title}
            </h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {SHOP.filter((i) => i.slot === slot).map((item) => {
                const owned = save.items.includes(itemKey(item));
                const on = isEquipped(save, item);
                const short = item.price - save.money;
                return (
                  <li key={item.id} className="flex flex-col items-center gap-2 rounded-3xl bg-card p-3 text-center">
                    <Preview item={item} save={save} />
                    <div className="flex-1 leading-tight">
                      <p className="text-lg font-extrabold leading-tight">{item.name}</p>
                      <p className="text-sm font-medium text-muted-foreground">{item.about}</p>
                    </div>
                    {!owned ? (
                      <Button
                        className="w-full"
                        disabled={short > 0}
                        aria-label={`Buy ${item.name} for $${item.price}`}
                        onClick={() => {
                          wakeAudio();
                          sounds.coins();
                          updateSave((s) => buy(s, item));
                        }}
                      >
                        {short > 0 ? `Need $${short} more` : <Money amount={item.price} />}
                      </Button>
                    ) : item.slot === "pond" ? (
                      <p className="flex h-11 items-center font-bold text-[#14707b]">At your pond</p>
                    ) : (
                      <Button
                        className="w-full"
                        variant={on ? "secondary" : "outline"}
                        aria-pressed={on}
                        aria-label={`${on ? "Take off" : "Use"} ${item.name}`}
                        onClick={() => {
                          sounds.tap();
                          updateSave((s) => equip(s, item, !on));
                        }}
                      >
                        {on ? "Using it" : "Use it"}
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
