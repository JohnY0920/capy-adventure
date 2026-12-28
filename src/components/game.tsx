"use client";

import { Map as MapIcon, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CollectionScreen } from "@/components/collection-screen";
import { FriendsScreen } from "@/components/friends-screen";
import { MapScreen, type JobChoice } from "@/components/map-screen";
import { PlayStage } from "@/components/play-stage";
import { PondIntro } from "@/components/pond-intro";
import { Results, type Finished } from "@/components/results";
import { ShopScreen } from "@/components/shop-screen";
import { Button } from "@/components/ui/button";
import { setMuted, sounds, wakeAudio } from "@/game/audio";
import { HELPER_ID } from "@/game/capybaras";
import type { RunSummary } from "@/game/engine";
import { lookOf, recordRun, type Save } from "@/game/progress";
import { getSave, updateSave, useSave } from "@/game/store";
import { buildChart, difficultyFor, lessonChart, worldById } from "@/game/songs";

type Screen =
  | { name: "pond" | "lesson" | "map" | "capybaras" | "shop" | "friends" }
  | { name: "play"; job: JobChoice; attempt: number }
  | { name: "results"; job: JobChoice; finished: Finished };

function Lesson({ save, onDone }: { save: Save; onDone: () => void }) {
  const [chart] = useState(lessonChart);
  const [difficulty] = useState(() => difficultyFor(1));
  const [look] = useState(() => lookOf(save, HELPER_ID));
  return (
    <PlayStage
      lesson
      chart={chart}
      difficulty={difficulty}
      scene="pond"
      look={look}
      noteStyle={save.noteStyle}
      onFinish={() => {
        sounds.fanfare();
        onDone();
      }}
      onQuit={onDone}
    />
  );
}

function SoloJob({ save, job, onFinish, onQuit }: { save: Save; job: JobChoice; onFinish: (summary: RunSummary) => void; onQuit: () => void }) {
  const difficulty = difficultyFor(job.level);
  const chart = useMemo(() => buildChart(worldById(job.world).song, difficulty), [job.world, difficulty]);
  const [look] = useState(() => lookOf(save));
  return (
    <PlayStage chart={chart} difficulty={difficulty} scene={job.world} look={look} noteStyle={save.noteStyle} onFinish={onFinish} onQuit={onQuit} />
  );
}

function readInvite(): string {
  const code = new URLSearchParams(window.location.search).get("room")?.toUpperCase() ?? "";
  return /^[A-Z]{4}$/.test(code) ? code : "";
}

function LoadedGame({ save }: { save: Save }) {
  const [screen, setScreen] = useState<Screen>({ name: "pond" });
  const [invite, setInvite] = useState(readInvite);

  useEffect(() => setMuted(save.muted), [save.muted]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  const toMap = () => setScreen({ name: "map" });

  switch (screen.name) {
    case "pond":
      return (
        <PondIntro
          save={save}
          invited={invite !== ""}
          onStart={() => {
            wakeAudio();
            sounds.splash();
            setScreen({ name: save.introDone ? "map" : "lesson" });
          }}
          onFriends={() => {
            wakeAudio();
            sounds.splash();
            setScreen({ name: "friends" });
          }}
        />
      );
    case "lesson":
      return (
        <Lesson
          save={save}
          onDone={() => {
            updateSave((s) => ({ ...s, introDone: true }));
            toMap();
          }}
        />
      );
    case "map":
      return (
        <MapScreen
          save={save}
          onPlay={(job) => setScreen({ name: "play", job, attempt: 0 })}
          onCapybaras={() => setScreen({ name: "capybaras" })}
          onShop={() => setScreen({ name: "shop" })}
          onFriends={() => setScreen({ name: "friends" })}
        />
      );
    case "capybaras":
      return <CollectionScreen save={save} onBack={toMap} />;
    case "shop":
      return <ShopScreen save={save} onBack={toMap} />;
    case "friends":
      return (
        <FriendsScreen
          save={save}
          invite={invite}
          onBack={() => {
            setInvite("");
            window.history.replaceState(null, "", window.location.pathname);
            updateSave((s) => ({ ...s, introDone: true }));
            toMap();
          }}
        />
      );
    case "play": {
      const { job } = screen;
      return (
        <SoloJob
          key={screen.attempt}
          save={save}
          job={job}
          onQuit={toMap}
          onFinish={(summary) => {
            const { save: next, report } = recordRun(getSave(), { world: job.world, summary, dailyIndex: job.dailyIndex });
            updateSave(() => next);
            setScreen({ name: "results", job, finished: { world: job.world, summary, report } });
          }}
        />
      );
    }
    case "results": {
      const { job, finished } = screen;
      return (
        <Results save={save} finished={finished}>
          <div className="grid gap-2 sm:grid-cols-2">
            <Button size="lg" onClick={toMap}>
              <MapIcon /> Back to the map
            </Button>
            <Button size="lg" variant="outline" onClick={() => setScreen({ name: "play", job, attempt: Date.now() })}>
              <RotateCcw /> Play again
            </Button>
          </div>
        </Results>
      );
    }
  }
}

export function Game() {
  const save = useSave();
  if (!save) return <PondIntro save={null} invited={false} onStart={() => {}} onFriends={() => {}} />;
  return <LoadedGame save={save} />;
}
