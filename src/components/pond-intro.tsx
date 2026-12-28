"use client";

import { Play, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { CapybaraArt } from "@/components/capybara-art";
import { Button } from "@/components/ui/button";
import { World } from "@/components/worlds/world";
import { HELPER_ID } from "@/game/capybaras";
import { lookOf, pondDecor, type Save } from "@/game/progress";

const GREETING = "Hi, I am your helper!";

function Greeting() {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => {
      setShown((n) => {
        if (n >= GREETING.length) window.clearInterval(timer);
        return Math.min(GREETING.length, n + 1);
      });
    }, 48);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <p className="relative rounded-[2rem] bg-card px-6 py-3 text-center text-2xl font-extrabold sm:text-3xl" aria-label={GREETING}>
      <span aria-hidden className="invisible">
        {GREETING}
      </span>
      <span aria-hidden className="absolute inset-0 px-6 py-3 text-left">
        {GREETING.slice(0, shown)}
      </span>
      <svg viewBox="0 0 40 24" className="absolute left-1/2 top-[calc(100%-2px)] w-9 -translate-x-1/2 text-card" aria-hidden>
        <path d="M4 0 H36 Q24 6 20 24 Q14 8 4 0Z" fill="currentColor" />
      </svg>
    </p>
  );
}

export function PondIntro({
  save,
  invited,
  onStart,
  onFriends,
}: {
  save: Save | null;
  invited: boolean;
  onStart: () => void;
  onFriends: () => void;
}) {
  const [arrived, setArrived] = useState(false);
  return (
    <main className="fixed inset-0 overflow-hidden">
      <div className="absolute inset-0">
        <World scene="pond" decor={save ? pondDecor(save) : []} />
      </div>
      <div className="relative flex size-full flex-col items-center justify-between gap-2 p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] short:grid short:grid-cols-[1fr_auto] short:grid-rows-[auto_minmax(0,1fr)] short:gap-x-6 short:px-12">
        <h1 className="title-text pt-[3dvh] text-center text-[clamp(3rem,min(13vw,15dvh),7.5rem)] font-extrabold leading-[0.88] short:col-span-2 short:pt-0 short:text-5xl">
          Capybara <br className="short:hidden" />
          Adventure
        </h1>

        {save && (
          <div className="flex min-h-0 flex-1 flex-col items-center justify-end short:h-full">
            <div className="grid h-16 place-items-center sm:h-20">
              {arrived && (
                <div className="anim-pop">
                  <Greeting />
                </div>
              )}
            </div>
            <div className="relative mt-3 min-h-0 flex-1" style={{ maxHeight: "24rem" }}>
              <div className="anim-climb h-full" onAnimationEnd={(e) => e.animationName === "climb" && setArrived(true)}>
                <CapybaraArt look={lookOf(save, HELPER_ID)} mood="happy" pose="wave" className="h-full max-w-[86vw]" label="Mochi, your helper, waving" />
              </div>
              <div className="scene-ripple pointer-events-none absolute -bottom-2 left-1/2 h-5 w-64 max-w-[80vw] -translate-x-1/2 rounded-[50%] bg-[#d8fbf4]/70" />
            </div>
          </div>
        )}

        <div className="flex h-32 flex-col items-center justify-center gap-3 short:h-full">
          {save && (
            <>
              <Button size="lg" onClick={invited ? onFriends : onStart}>
                {invited ? <Users /> : <Play />}
                {invited ? "Join your friend" : save.introDone ? "Keep playing" : "Let's play"}
              </Button>
              {!invited && save.introDone && (
                <Button variant="outline" onClick={onFriends}>
                  <Users /> Play with a friend
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
