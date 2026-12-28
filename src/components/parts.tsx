"use client";

import { ArrowLeft, CircleDollarSign, Star, Volume2, VolumeX } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { sounds, wakeAudio } from "@/game/audio";
import type { Save } from "@/game/progress";
import { updateSave } from "@/game/store";
import { cn } from "@/lib/utils";

export function Stars({ count, className, size = "size-5" }: { count: number; className?: string; size?: string }) {
  return (
    <span className={cn("inline-flex gap-0.5", className)} role="img" aria-label={`${count} of 3 stars`}>
      {[1, 2, 3].map((n) => (
        <Star key={n} className={cn(size, n <= count ? "fill-[#ffc22e] text-[#b87409]" : "fill-[#eadcc2] text-[#b9a27c]")} strokeWidth={2} />
      ))}
    </span>
  );
}

export function Money({ amount, className }: { amount: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 font-extrabold tabular-nums", className)}>
      <CircleDollarSign className="size-6 fill-[#ffd84a] text-[#9a6a08]" aria-hidden />
      <span>${amount}</span>
    </span>
  );
}

export function Meter({ value, className, label }: { value: number; className?: string; label: string }) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={cn("h-3 overflow-hidden rounded-full bg-[#e9d9bb]", className)}
    >
      <div className="h-full rounded-full bg-[#1f8a96] transition-[width] duration-1000" style={{ width: `${percent}%` }} />
    </div>
  );
}

export function SoundButton({ save }: { save: Save }) {
  return (
    <Button
      variant="outline"
      size="icon"
      aria-label={save.muted ? "Turn sound on" : "Turn sound off"}
      onClick={() => {
        wakeAudio();
        updateSave((s) => ({ ...s, muted: !s.muted }));
      }}
    >
      {save.muted ? <VolumeX /> : <Volume2 />}
    </Button>
  );
}

export function ScreenHeader({ title, save, onBack, children }: { title: string; save: Save; onBack: () => void; children?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-center gap-3">
      <Button
        variant="outline"
        size="icon"
        aria-label="Back to the map"
        onClick={() => {
          sounds.tap();
          onBack();
        }}
      >
        <ArrowLeft />
      </Button>
      <h1 className="title-text flex-1 text-4xl font-extrabold leading-none sm:text-5xl">{title}</h1>
      {children}
      <Money amount={save.money} className="h-11 rounded-full bg-card px-4 text-lg" />
    </header>
  );
}
