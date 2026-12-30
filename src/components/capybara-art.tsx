import { useId, type ReactNode } from "react";
import { capybaraById, type Feature, type Fur, type Mood } from "@/game/capybaras";
import type { Look } from "@/game/progress";
import type { GlassesId, HatId } from "@/game/shop";
import { cn } from "@/lib/utils";

export type Pose = "idle" | "wave" | "play" | "cheer";

const INK = "#3a2114";

function Eye({ x, mood, side }: { x: number; mood: Mood; side: "left" | "right" }) {
  if (mood === "scary") {
    return (
      <g>
        <ellipse cx={x} cy={80} rx={14} ry={15} fill="#ffe66b" stroke={INK} strokeWidth={3} />
        <ellipse cx={x} cy={81} rx={4} ry={11} fill={INK} />
        <circle cx={x - 5} cy={74} r={3} fill="#fff" />
      </g>
    );
  }
  if (mood === "silly") {
    const big = side === "left";
    return (
      <g>
        <circle cx={x} cy={79} r={big ? 16 : 11.5} fill="#fff" stroke={INK} strokeWidth={3} />
        <circle cx={big ? x + 5 : x - 3} cy={big ? 83 : 76} r={big ? 7.5 : 6} fill={INK} />
        <circle cx={big ? x + 7.5 : x - 1} cy={big ? 80 : 74} r={2.4} fill="#fff" />
      </g>
    );
  }
  const size = mood === "angry" ? 15.5 : 18;
  return (
    <g>
      <ellipse cx={x} cy={80} rx={size - 1} ry={size} fill={INK} />
      <ellipse cx={x} cy={88} rx={size - 5.5} ry={6.5} fill="#8a5a34" opacity={0.8} />
      <circle cx={x - 5} cy={73} r={6.4} fill="#fff" />
      <circle cx={x + 6} cy={85} r={3.2} fill="#fff" />
      {mood === "cute" && <circle cx={x + 5.5} cy={74} r={1.8} fill="#fff" />}
      {mood === "angry" && (
        <path
          d={side === "left" ? `M${x - 19} 60 L${x + 17} 74 L${x + 17} 60 Z` : `M${x + 19} 60 L${x - 17} 74 L${x - 17} 60 Z`}
          fill="var(--capy-base)"
        />
      )}
    </g>
  );
}

function Brows({ mood, dark }: { mood: Mood; dark: string }) {
  const paths: Record<Mood, string> = {
    happy: "M52 55 Q60 49 68 52 M132 52 Q140 49 148 55",
    cute: "M54 55 Q61 51 68 54 M132 54 Q139 51 146 55",
    silly: "M46 54 Q60 44 74 54 M130 62 Q140 60 150 64",
    angry: "M42 61 L77 74 M158 61 L123 74",
    scary: "M44 58 Q60 58 76 67 M156 58 Q140 58 124 67",
  };
  return (
    <path d={paths[mood]} fill="none" stroke={dark} strokeWidth={mood === "angry" ? 6.5 : 4.5} strokeLinecap="round" />
  );
}

function Mouth({ mood }: { mood: Mood }) {
  switch (mood) {
    case "happy":
      return (
        <g transform="translate(100 113) scale(1.24 1.12) translate(-100 -113)">
          <path d="M80 113 Q100 118 120 113 Q118 137 100 137 Q82 137 80 113 Z" fill="#7a2b2b" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M88 131 Q100 121 112 131 Q107 136 100 136 Q93 136 88 131 Z" fill="#ff8d8d" />
          <path d="M94 116 h12 v6 a2 2 0 0 1 -2 2 h-3 v-6 v6 h-5 a2 2 0 0 1 -2 -2 Z" fill="#fff" />
        </g>
      );
    case "cute":
      return (
        <path d="M86 114 Q93 123 100 114 Q107 123 114 114" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      );
    case "silly":
      return (
        <g>
          <path d="M78 113 Q100 128 122 111" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <path d="M100 120 Q101 139 111 139 Q121 137 117 115 Z" fill="#ff7f93" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M108 121 L111 132" stroke="#d8546c" strokeWidth={2.5} strokeLinecap="round" />
        </g>
      );
    case "angry":
      return (
        <path d="M82 124 Q91 112 100 118 Q109 112 118 124" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
      );
    case "scary":
      return (
        <g>
          <path d="M72 111 Q100 126 128 111 Q122 136 100 136 Q78 136 72 111 Z" fill="#4b1a2b" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M80 116 L85 128 L91 119 Z M120 116 L115 128 L109 119 Z" fill="#fff" />
        </g>
      );
  }
}

function HeadFeature({ feature, fur }: { feature: Feature; fur: Fur }) {
  switch (feature) {
    case "orange":
      return (
        <g className="capy-topper">
          <circle cx={100} cy={20} r={18} fill="#ff9a2e" />
          <path d="M84 27 A18 18 0 0 0 116 28 A20 20 0 0 1 84 27Z" fill="#e87a12" opacity={0.6} />
          <circle cx={93} cy={13} r={4} fill="#ffd08a" />
          <path d="M101 4 Q108 -8 122 -4 Q117 8 101 4 Z" fill="#4faa4f" />
          <path d="M100 5 V0" stroke="#6b4a24" strokeWidth={3} strokeLinecap="round" />
        </g>
      );
    case "storm":
      return (
        <g className="capy-topper">
          <path d="M72 22 a13 13 0 0 1 14 -18 a17 17 0 0 1 30 2 a12 12 0 0 1 12 18 Z" fill="#6b7690" />
          <path d="M102 20 L92 36 H101 L96 47 L113 31 H103 L110 20 Z" fill="#ffd84a" stroke="#e0a400" strokeWidth={1.5} />
        </g>
      );
    case "noodle":
      return (
        <g className="capy-topper">
          <path d="M60 22 H140 Q138 46 100 46 Q62 46 60 22Z" fill="#e8504d" transform="rotate(180 100 27)" />
          <path d="M66 34 q-6 16 2 24 M80 36 q6 12 -1 22 M122 36 q-5 12 2 20 M134 34 q6 14 -1 26" fill="none" stroke="#ffe08a" strokeWidth={6} strokeLinecap="round" />
          <path d="M66 25 h68" stroke="#fff" strokeWidth={4} strokeDasharray="8 6" />
        </g>
      );
    case "ice":
      return (
        <path d="M70 38 L76 12 L86 32 L98 0 L110 31 L122 10 L130 38 Q100 26 70 38Z" fill="#dff6ff" stroke="#7fc4e6" strokeWidth={3} strokeLinejoin="round" />
      );
    case "candy":
      return (
        <g className="capy-topper">
          <path d="M66 38 Q62 18 82 20 Q84 0 102 4 Q122 2 120 20 Q138 20 134 38 Q100 28 66 38Z" fill="#fff4fb" stroke="#f3b3d1" strokeWidth={2.5} />
          <circle cx={102} cy={-1} r={8} fill="#f0364f" />
          <path d="M80 28 l6 3 M97 18 l6 -3 M114 28 l6 1 M92 30 l5 2" stroke="#46b8d8" strokeWidth={4} strokeLinecap="round" />
          <path d="M88 14 l4 4 M110 15 l5 3 M106 27 l4 -2" stroke="#ffb52e" strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    case "pirate":
      return (
        <g>
          <path d="M46 52 Q58 22 100 24 Q142 22 154 52 Q100 32 46 52Z" fill="#d83b3b" />
          <path d="M150 48 q18 0 22 14 q-14 2 -20 -6Z" fill="#b92c2c" />
          {[70, 95, 122].map((x) => (
            <circle key={x} cx={x} cy={x === 95 ? 33 : 37} r={3.4} fill="#fff" />
          ))}
          <path d="M46 50 L156 58" stroke={INK} strokeWidth={4} />
          <path d="M121 53 h35 q0 28 -17.5 28 q-17.5 0 -17.5 -28Z" fill={INK} />
        </g>
      );
    case "sun":
      return (
        <g className="capy-spin" style={{ transformOrigin: "100px 88px" }}>
          {Array.from({ length: 16 }, (_, i) => (
            <path key={i} d="M88 14 Q100 -16 112 14Z" fill={i % 2 ? "#ffd84a" : "#ff9d2e"} transform={`rotate(${(i * 360) / 16} 100 88)`} />
          ))}
        </g>
      );
    case "vampire":
      return <path d="M47 58 Q54 26 100 26 Q146 26 153 58 Q128 36 100 54 Q72 36 47 58Z" fill="#2a2036" />;
    case "rocker":
      return (
        <path d="M80 40 L74 6 L90 22 L98 -8 L108 20 L124 2 L122 40 Q100 30 80 40Z" fill="#ff3f7f" stroke="#a81550" strokeWidth={3} strokeLinejoin="round" />
      );
    case "gold":
      return (
        <g className="capy-twinkle" fill="#fff">
          <path d="M44 24 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4Z" />
          <path d="M160 14 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3Z" />
        </g>
      );
    case "leaf":
      return (
        <g className="capy-topper">
          <path d="M100 36 Q98 20 100 14" stroke="#4a8a3c" strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d="M100 18 Q84 -4 68 10 Q80 26 100 18Z M100 18 Q114 -6 132 8 Q120 26 100 18Z" fill="#6cc04f" />
        </g>
      );
    case "bow":
      return (
        <g fill="#ff5f8f" stroke="#c43062" strokeWidth={2.5} strokeLinejoin="round">
          <path d="M136 36 L112 20 V50 Z M136 36 L160 20 V50 Z" />
          <circle cx={136} cy={36} r={7} />
        </g>
      );
    case "horns":
      return (
        <g fill="#fff1d0" stroke={fur.dark} strokeWidth={3} strokeLinejoin="round">
          <path d="M70 42 Q56 24 64 6 Q74 20 86 34Z" />
          <path d="M130 42 Q144 24 136 6 Q126 20 114 34Z" />
        </g>
      );
    case "blossom":
      return (
        <g className="capy-topper">
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse key={deg} cx={100} cy={8} rx={7} ry={12} fill="#ffb7c8" stroke="#e57f9a" strokeWidth={1.5} transform={`rotate(${deg} 100 20)`} />
          ))}
          <circle cx={100} cy={20} r={5} fill="#ffe066" />
        </g>
      );
    case "flake":
      return (
        <g className="capy-topper" stroke="#8ec4e6" strokeWidth={3} strokeLinecap="round">
          <path d="M100 -2 V38 M82 8 L118 28 M118 8 L82 28" />
          <circle cx={100} cy={18} r={4} fill="#f4fbff" stroke="none" />
        </g>
      );
    case "ears":
      return (
        <g className="capy-topper">
          <ellipse cx={78} cy={2} rx={9} ry={26} fill={fur.base} stroke={fur.dark} strokeWidth={3} transform="rotate(-12 78 16)" />
          <ellipse cx={122} cy={2} rx={9} ry={26} fill={fur.base} stroke={fur.dark} strokeWidth={3} transform="rotate(12 122 16)" />
          <ellipse cx={78} cy={4} rx={4} ry={16} fill="#f4a9a0" transform="rotate(-12 78 16)" />
          <ellipse cx={122} cy={4} rx={4} ry={16} fill="#f4a9a0" transform="rotate(12 122 16)" />
        </g>
      );
    case "firefly":
      return (
        <g className="capy-twinkle">
          <circle cx={100} cy={8} r={9} fill="#f6ff8a" />
          <circle cx={100} cy={8} r={4} fill="#fff" />
          <path d="M78 18 Q70 4 84 2 M122 18 Q130 4 116 2" fill="none" stroke="#d7ef7a" strokeWidth={3} strokeLinecap="round" />
        </g>
      );
    case "mask":
      return (
        <g>
          <path d="M62 48 Q100 28 138 48 Q132 78 100 82 Q68 78 62 48Z" fill="#fff6ea" stroke="#c45c2a" strokeWidth={3} />
          <path d="M74 52 L86 46 L84 60Z M126 52 L114 46 L116 60Z" fill="#c45c2a" />
          <circle cx={86} cy={58} r={3} fill="#3a2114" />
          <circle cx={114} cy={58} r={3} fill="#3a2114" />
          <path d="M94 70 Q100 76 106 70" fill="none" stroke="#c45c2a" strokeWidth={2.5} strokeLinecap="round" />
        </g>
      );
    case "band":
      return (
        <g>
          <path d="M48 52 Q100 40 152 52 L150 64 Q100 52 50 64Z" fill="#2c3138" />
          <path d="M148 54 Q176 48 168 78 Q158 66 146 62Z" fill="#2c3138" />
          <circle cx={100} cy={54} r={5} fill="#e8eef5" />
        </g>
      );
    case "lantern":
      return (
        <g className="capy-topper">
          <path d="M100 -6 V6" stroke="#8e2c28" strokeWidth={3} />
          <rect x={84} y={4} width={32} height={28} rx={10} fill="#ff6b4a" stroke="#8e2c28" strokeWidth={2.5} />
          <path d="M90 12 H110 M90 20 H110" stroke="#ffd27a" strokeWidth={2.5} />
          <path d="M92 32 V40 M108 32 V40" stroke="#8e2c28" strokeWidth={2.5} />
        </g>
      );
    case "star":
      return <path className="capy-topper" d="M100 -4 L106 12 L124 12 L110 22 L116 38 L100 28 L84 38 L90 22 L76 12 L94 12 Z" fill="#ffe066" stroke="#e0a400" strokeWidth={2} />;
    case "moon":
      return <path className="capy-topper" d="M118 -8 A26 26 0 1 0 118 40 A18 18 0 1 1 118 -8Z" fill="#ffe27a" stroke="#c49212" strokeWidth={2.5} />;
    case "fish":
      return (
        <g className="capy-topper">
          <ellipse cx={98} cy={16} rx={20} ry={11} fill="#ff8a4a" stroke="#c45a22" strokeWidth={2} />
          <path d="M116 16 L132 6 V26 Z" fill="#ff8a4a" stroke="#c45a22" strokeWidth={2} />
          <circle cx={90} cy={14} r={2.4} fill="#3a2114" />
        </g>
      );
    case "cloud":
      return <path className="capy-topper" d="M74 28 a12 12 0 0 1 10 -18 a16 16 0 0 1 30 2 a12 12 0 0 1 12 16 Z" fill="#f7fbff" stroke="#b7c6d6" strokeWidth={2.5} />;
    case "bell":
      return (
        <g className="capy-topper">
          <path d="M84 28 Q84 6 100 4 Q116 6 116 28 Z" fill="#ffd24a" stroke="#c49212" strokeWidth={2.5} />
          <circle cx={100} cy={32} r={4} fill="#c49212" />
          <path d="M100 4 V-4" stroke="#c49212" strokeWidth={3} />
        </g>
      );
    case "fan":
      return (
        <g className="capy-topper">
          <path d="M100 34 L72 8 Q100 -8 128 8 Z" fill="#7ad0e0" stroke="#2a7f90" strokeWidth={2.5} />
          <path d="M100 34 L86 10 M100 34 L100 2 M100 34 L114 10" stroke="#2a7f90" strokeWidth={2} />
        </g>
      );
    default:
      return null;
  }
}

const HATS: Record<HatId, ReactNode> = {
  flowers: (
    <g>
      <path d="M46 48 Q100 14 154 48" fill="none" stroke="#5caa4c" strokeWidth={8} strokeLinecap="round" />
      {[
        [52, 44, "#ff7fa8"],
        [75, 33, "#ffd84a"],
        [100, 28, "#ffffff"],
        [125, 33, "#a58bff"],
        [148, 44, "#ff9a5a"],
      ].map(([x, y, color]) => (
        <g key={x} transform={`translate(${x} ${y})`} fill={color as string}>
          {[0, 72, 144, 216, 288].map((angle) => (
            <circle key={angle} cy={-7} r={6} transform={`rotate(${angle})`} />
          ))}
          <circle r={4.5} fill="#ffb52e" />
        </g>
      ))}
    </g>
  ),
  party: (
    <g className="capy-topper">
      <path d="M72 40 L100 -20 L128 40 Q100 28 72 40Z" fill="#34b6c9" />
      <path d="M80 23 Q100 12 118 19 M90 2 Q100 -4 108 -3" stroke="#ffe066" strokeWidth={7} fill="none" />
      <circle cx={100} cy={-20} r={9} fill="#ff5f8f" />
    </g>
  ),
  beanie: (
    <g className="capy-topper">
      <path d="M50 46 Q54 4 100 4 Q146 4 150 46Z" fill="#4c7fe0" />
      <path d="M70 12 Q64 26 64 40 M100 4 V40 M130 12 Q136 26 136 40" stroke="#7fa6f2" strokeWidth={6} fill="none" />
      <rect x={44} y={36} width={112} height={17} rx={8.5} fill="#fff4df" />
      <circle cx={100} cy={-1} r={12} fill="#fff4df" />
    </g>
  ),
  wizard: (
    <g className="capy-topper">
      <path d="M62 38 Q84 6 94 -26 Q118 -30 128 -14 Q112 -14 116 2 Q122 24 138 38Z" fill="#5a3fb0" />
      <ellipse cx={100} cy={39} rx={62} ry={11} fill="#472f94" />
      <path d="M96 4 l3 7 7 1 -5 5 1 7 -6 -4 -6 4 1 -7 -5 -5 7 -1Z M116 20 l2 5 5 1 -4 3 1 5 -4 -3 -4 3 1 -5 -4 -3 5 -1Z" fill="#ffe066" />
    </g>
  ),
  crown: (
    <g className="capy-topper">
      <path d="M62 40 L56 0 L80 20 L100 -10 L120 20 L144 0 L138 40 Q100 30 62 40Z" fill="#ffc93d" stroke="#c88a0a" strokeWidth={3} strokeLinejoin="round" />
      <circle cx={100} cy={22} r={6} fill="#e9385a" />
      <circle cx={78} cy={28} r={4.5} fill="#3aa7e0" />
      <circle cx={122} cy={28} r={4.5} fill="#3aa7e0" />
    </g>
  ),
};

function Glasses({ id }: { id: GlassesId }) {
  if (id === "round") {
    return (
      <g fill="#e9fbff" fillOpacity={0.25} stroke="#39424f" strokeWidth={4.5}>
        <circle cx={60} cy={80} r={21} />
        <circle cx={140} cy={80} r={21} />
        <path d="M81 78 Q100 70 119 78" fill="none" />
      </g>
    );
  }
  const shape =
    id === "hearts"
      ? "M0 18 C-26 2 -20 -18 -8 -17 C-3 -17 0 -13 0 -10 C0 -13 3 -17 8 -17 C20 -18 26 2 0 18Z"
      : "M0 -23 L6.5 -8 L23 -7 L10 4 L14 20 L0 11 L-14 20 L-10 4 L-23 -7 L-6.5 -8Z";
  const color = id === "hearts" ? "#ff4774" : "#ffb52e";
  return (
    <g>
      <path d="M78 76 Q100 68 122 76" fill="none" stroke={INK} strokeWidth={5} />
      {[60, 140].map((x) => (
        <g key={x} transform={`translate(${x} 81) scale(1.12)`}>
          <path d={shape} fill={color} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M-10 -8 L-3 -3" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
        </g>
      ))}
    </g>
  );
}

function Arm({ side, pose, fur }: { side: "left" | "right"; pose: Pose; fur: Fur }) {
  const left = side === "left";
  const shoulder = left ? 52 : 148;
  const motion = pose === "play" ? (left ? "capy-play-left" : "capy-play-right") : "";
  return (
    <g className={motion} style={{ transformOrigin: `${shoulder}px 152px`, transformBox: "view-box" }}>
      <path
        d={left ? "M52 150 Q38 166 44 186" : "M148 150 Q162 166 156 186"}
        fill="none"
        stroke={fur.dark}
        strokeWidth={25}
        strokeLinecap="round"
        opacity={0.28}
      />
      <path
        d={left ? "M52 150 Q38 166 44 186" : "M148 150 Q162 166 156 186"}
        fill="none"
        stroke={fur.base}
        strokeWidth={21}
        strokeLinecap="round"
      />
      <ellipse cx={left ? 44 : 156} cy={189} rx={10} ry={8} fill={fur.dark} opacity={0.55} />
    </g>
  );
}

const armIsUp = (side: "left" | "right", pose: Pose) => pose === "cheer" || (pose === "wave" && side === "right");

function RaisedArm({ side, fur }: { side: "left" | "right"; fur: Fur }) {
  return (
    <g transform={side === "left" ? "translate(200 0) scale(-1 1)" : undefined}>
      <g className="capy-wave" style={{ transformOrigin: "152px 156px", transformBox: "view-box" }}>
        <path d="M150 160 Q184 146 186 104" fill="none" stroke={fur.dark} strokeWidth={26} strokeLinecap="round" opacity={0.3} />
        <path d="M150 160 Q184 146 186 104" fill="none" stroke={fur.base} strokeWidth={22} strokeLinecap="round" />
        <ellipse cx={186} cy={104} rx={6.5} ry={5.5} fill="#f4a9a0" />
        <g fill="#f4a9a0">
          <circle cx={178.5} cy={96} r={2.8} />
          <circle cx={186} cy={93.5} r={2.8} />
          <circle cx={193.5} cy={96} r={2.8} />
        </g>
      </g>
    </g>
  );
}

export function CapybaraArt({
  look,
  pose = "idle",
  mood: moodOverride,
  secret = false,
  className,
  label,
}: {
  look: Look;
  pose?: Pose;
  mood?: Mood;
  secret?: boolean;
  className?: string;
  label?: string;
}) {
  const id = useId();
  const capybara = capybaraById(look.id);
  const { fur, feature } = capybara;
  const mood = moodOverride ?? capybara.mood;
  const { hat, glasses } = look.outfit;
  const ghost = feature === "ghost";
  const cape = look.level >= 5 || feature === "vampire";
  const scarf = look.level >= 3;
  const bubble = feature === "space";

  return (
    <svg
      viewBox="-10 -34 220 252"
      className={cn("overflow-visible", secret && "brightness-0 opacity-70", className)}
      style={{ "--capy-base": fur.base } as React.CSSProperties}
      role="img"
      aria-label={label ?? (secret ? "Secret capybara" : `${capybara.name} the capybara`)}
    >
      <defs>
        <radialGradient id={`${id}head`} cx="42%" cy="28%" r="80%">
          <stop offset="0%" stopColor={fur.light} stopOpacity={0.75} />
          <stop offset="45%" stopColor={fur.base} />
          <stop offset="100%" stopColor={fur.dark} stopOpacity={0.9} />
        </radialGradient>
        <linearGradient id={`${id}body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={fur.base} />
          <stop offset="100%" stopColor={fur.dark} />
        </linearGradient>
      </defs>

      {look.level >= 8 && !secret && (
        <g className="capy-twinkle" fill="#fff3a8">
          <path d="M8 60 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4Z" />
          <path d="M194 100 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4Z" />
          <path d="M20 140 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3Z" />
        </g>
      )}
      {!ghost && <ellipse cx={100} cy={210} rx={66} ry={7} fill="#0b2b33" opacity={0.18} />}

      <g className={pose === "cheer" ? "capy-hop" : ghost ? "capy-float" : "capy-breathe"} opacity={ghost && !secret ? 0.92 : 1}>
        {cape && (
          <path d="M58 136 Q100 126 142 136 Q176 178 168 208 Q100 192 32 208 Q24 178 58 136Z" fill={feature === "vampire" ? "#7a1230" : "#e04848"} />
        )}
        {ghost ? (
          <path d="M44 150 Q44 126 100 126 Q156 126 156 150 V200 Q146 214 136 200 Q124 188 112 202 Q100 214 88 202 Q76 188 64 200 Q54 214 44 200Z" fill={`url(#${id}body)`} />
        ) : (
          <>
            <ellipse cx={70} cy={204} rx={21} ry={11} fill={fur.dark} />
            <ellipse cx={130} cy={204} rx={21} ry={11} fill={fur.dark} />
            <path d="M100 122 C146 122 162 158 160 180 C158 202 134 208 100 208 C66 208 42 202 40 180 C38 158 54 122 100 122Z" fill={`url(#${id}body)`} />
          </>
        )}
        <ellipse cx={100} cy={176} rx={35} ry={27} fill={fur.light} opacity={0.85} />
        {(["left", "right"] as const).map((side) =>
          armIsUp(side, pose) ? <RaisedArm key={side} side={side} fur={fur} /> : <Arm key={side} side={side} pose={pose} fur={fur} />,
        )}
        {scarf && (
          <g>
            <path d="M54 138 Q100 160 146 138 L144 152 Q100 172 56 152Z" fill="#2f9fb8" />
            <path d="M120 152 L132 182 L117 184 L108 157Z" fill="#247f95" />
          </g>
        )}

        <g className={pose === "play" ? "capy-nod" : ""} style={{ transformOrigin: "100px 140px", transformBox: "view-box" }}>
          {feature === "sun" && !hat && <HeadFeature feature="sun" fur={fur} />}
          {[
            { x: 57, tilt: -24, motion: "capy-ear-left" },
            { x: 143, tilt: 24, motion: "capy-ear-right" },
          ].map(({ x, tilt, motion }) => (
            <g key={x} className={motion} style={{ transformOrigin: `${x}px 44px`, transformBox: "view-box" }}>
              <ellipse cx={x} cy={33} rx={10.5} ry={13} fill={fur.dark} transform={`rotate(${tilt} ${x} 33)`} />
              <ellipse cx={x} cy={35} rx={5} ry={7} fill="#f4a9a0" transform={`rotate(${tilt} ${x} 35)`} />
            </g>
          ))}
          <path d="M100 30 C134 30 150 42 155 68 C158 84 171 96 171 118 C171 143 143 152 100 152 C57 152 29 143 29 118 C29 96 42 84 45 68 C50 42 66 30 100 30Z" fill={`url(#${id}head)`} />
          <path d="M100 79 C140 79 160 95 160 118 C160 139 136 147 100 147 C64 147 40 139 40 118 C40 95 60 79 100 79Z" fill={fur.light} opacity={0.72} />
          <ellipse cx={48} cy={111} rx={13} ry={9} fill="#ff7474" opacity={0.62} />
          <ellipse cx={152} cy={111} rx={13} ry={9} fill="#ff7474" opacity={0.62} />
          <g transform="translate(0 -14)">
            <g className="capy-blink" style={{ transformOrigin: "100px 82px", transformBox: "view-box" }}>
              <Eye x={63} mood={mood} side="left" />
              <Eye x={137} mood={mood} side="right" />
            </g>
            <Brows mood={mood} dark={fur.dark} />
          </g>
          <path d="M72 93 Q73 82 100 82 Q127 82 128 93 Q127 106 100 107 Q73 106 72 93Z" fill={fur.dark} />
          <path d="M80 88 Q100 82 120 88" fill="none" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" opacity={0.35} />
          <ellipse cx={85} cy={96} rx={4.2} ry={6} fill={INK} transform="rotate(28 85 96)" />
          <ellipse cx={115} cy={96} rx={4.2} ry={6} fill={INK} transform="rotate(-28 115 96)" />
          <path d="M100 107 V114" stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <Mouth mood={mood} />
          <g fill={fur.dark} opacity={0.5}>
            {[60, 69, 131, 140].map((x, i) => (
              <circle key={x} cx={x} cy={i === 0 || i === 3 ? 124 : 130} r={2.2} />
            ))}
          </g>
          {mood === "angry" && <path d="M166 42 q10 -4 8 -14 M172 52 q12 -2 14 -12" fill="none" stroke="#e8504d" strokeWidth={4} strokeLinecap="round" />}
          {feature === "pirate" && (hat ? null : <HeadFeature feature="pirate" fur={fur} />)}
          {!hat && feature !== "sun" && feature !== "pirate" && <HeadFeature feature={feature} fur={fur} />}
          {glasses && (
            <g transform="translate(0 -14)">
              <Glasses id={glasses} />
            </g>
          )}
          {hat && HATS[hat]}
          {bubble && (
            <g>
              <circle cx={100} cy={80} r={86} fill="#d9f0ff" fillOpacity={0.2} stroke="#eef8ff" strokeWidth={5} />
              <path d="M38 48 Q52 20 80 10" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.85} />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}

export function BossArt({ health, className }: { health: number; className?: string }) {
  const id = useId();
  const tired = health < 0.35;
  const beaten = health <= 0;
  return (
    <svg viewBox="0 0 260 240" className={cn("overflow-visible", className)} role="img" aria-label="King Croc, the drum boss">
      <defs>
        <linearGradient id={`${id}skin`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8fd65b" />
          <stop offset="100%" stopColor="#2f8a4d" />
        </linearGradient>
      </defs>
      <ellipse cx={130} cy={230} rx={92} ry={8} fill="#0b2b33" opacity={0.2} />
      <g className={beaten ? "capy-dizzy" : "capy-stomp"}>
        <path d="M52 220 Q34 138 84 112 H176 Q226 138 208 220Z" fill={`url(#${id}skin)`} />
        <ellipse cx={130} cy={186} rx={52} ry={42} fill="#eaf5b4" />
        <path d="M92 172 h76 M88 188 h84 M92 204 h76" stroke="#c4d886" strokeWidth={4} strokeLinecap="round" />
        <path d="M66 98 Q62 48 130 46 Q198 48 194 98 Q196 128 130 130 Q64 128 66 98Z" fill={`url(#${id}skin)`} />
        <circle cx={92} cy={50} r={24} fill="#7fc84f" />
        <circle cx={168} cy={50} r={24} fill="#7fc84f" />
        {beaten ? (
          <path d="M82 40 l20 20 M102 40 l-20 20 M158 40 l20 20 M178 40 l-20 20" stroke="#1d3a2a" strokeWidth={6} strokeLinecap="round" />
        ) : (
          <>
            <circle cx={92} cy={50} r={16} fill="#fff" />
            <circle cx={168} cy={50} r={16} fill="#fff" />
            <circle cx={96} cy={54} r={7.5} fill="#1d3a2a" />
            <circle cx={164} cy={54} r={7.5} fill="#1d3a2a" />
            <path d={tired ? "M74 40 L108 34 M186 40 L152 34" : "M70 28 L112 46 M190 28 L148 46"} stroke="#1f6b3a" strokeWidth={9} strokeLinecap="round" />
          </>
        )}
        <circle cx={114} cy={80} r={4} fill="#1f6b3a" />
        <circle cx={146} cy={80} r={4} fill="#1f6b3a" />
        <path d={beaten ? "M84 112 Q130 92 176 112" : "M78 98 Q130 116 182 98 Q178 122 130 122 Q82 122 78 98Z"} fill={beaten ? "none" : "#5b1f33"} stroke="#1d3a2a" strokeWidth={4} strokeLinejoin="round" />
        {!beaten && <path d="M88 101 l6 11 7 -8 M112 105 l6 10 7 -9 M136 106 l6 9 7 -10 M160 104 l5 9 7 -11" fill="#fff" />}
        <path d="M92 24 L86 -10 L108 8 L130 -18 L152 8 L174 -10 L168 24 Q130 12 92 24Z" fill="#ffc93d" stroke="#c88a0a" strokeWidth={3} strokeLinejoin="round" />
      </g>
    </svg>
  );
}
