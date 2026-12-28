import { memo, useId, type ReactNode } from "react";
import { seeded } from "@/game/capybaras";
import type { DecorId } from "@/game/shop";
import type { SceneId } from "@/game/songs";
import { cn } from "@/lib/utils";

interface Dot {
  x: number;
  y: number;
  size: number;
  delay: number;
}

function scatter(count: number, seed: number, area: [number, number, number, number]): Dot[] {
  const random = seeded(seed);
  const [x0, y0, x1, y1] = area;
  return Array.from({ length: count }, () => ({
    x: Math.round(x0 + random() * (x1 - x0)),
    y: Math.round(y0 + random() * (y1 - y0)),
    size: Math.round((0.5 + random()) * 100) / 100,
    delay: -Math.round(random() * 120) / 10,
  }));
}

const late = (seconds: number) => ({ animationDelay: `${seconds}s` });

function Sky({ id, stops }: { id: string; stops: readonly (readonly [string, string])[] }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          {stops.map(([offset, color]) => (
            <stop key={offset} offset={offset} stopColor={color} />
          ))}
        </linearGradient>
      </defs>
      <rect width={1200} height={800} fill={`url(#${id}sky)`} />
    </>
  );
}

function Cloud({ x, y, scale = 1, fill = "#fff", delay = 0 }: { x: number; y: number; scale?: number; fill?: string; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path className="scene-drift" style={late(delay)} d="M0 40 a26 26 0 0 1 8 -50 a40 40 0 0 1 74 -12 a32 32 0 0 1 52 18 a23 23 0 0 1 4 44Z" fill={fill} opacity={0.85} />
    </g>
  );
}

function LilyPad({ x, y, scale = 1, flower = false }: { x: number; y: number; scale?: number; flower?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className="scene-bob" style={late(-x / 90)}>
        <ellipse cx={3} cy={7} rx={58} ry={18} fill="#0f5e63" opacity={0.3} />
        <path d="M0 0 L52 -9 A58 18 0 1 0 56 5Z" fill="#5fb457" />
        <path d="M0 0 L-46 -6 M0 0 L-30 11 M0 0 L10 15 M0 0 L-16 -14" stroke="#8bd37a" strokeWidth={2.5} strokeLinecap="round" />
        {flower && (
          <g transform="translate(-12 -8)">
            {[-60, -30, 0, 30, 60].map((angle) => (
              <ellipse key={angle} cy={-14} rx={7} ry={15} fill={angle % 60 ? "#ffd5e5" : "#ff9fc0"} transform={`rotate(${angle})`} />
            ))}
            <circle cy={-4} r={6} fill="#ffcf4a" />
          </g>
        )}
      </g>
    </g>
  );
}

function Reeds({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {[
        [-34, -150, -8],
        [-12, -196, 0],
        [12, -170, 5],
        [36, -132, 10],
      ].map(([dx, h, tilt], i) => (
        <g key={dx} className="scene-sway" style={late(-i * 0.7)}>
          <path d={`M${dx} 0 Q${dx + tilt} ${h / 2} ${dx + tilt} ${h}`} fill="none" stroke="#3f8a4a" strokeWidth={6} strokeLinecap="round" />
          <rect x={dx + tilt - 7} y={h - 34} width={14} height={44} rx={7} fill="#8b5a34" />
        </g>
      ))}
      <path className="scene-sway" d="M-52 0 Q-70 -70 -92 -96 Q-58 -60 -38 0Z M46 0 Q60 -60 90 -88 Q70 -40 62 0Z" fill="#59a65a" />
    </g>
  );
}

function Dragonfly({ x, y, color, delay }: { x: number; y: number; color: string; delay: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="scene-roam" style={late(delay)}>
        <g className="scene-flutter" fill="#fff" opacity={0.75}>
          <ellipse cx={-3} cy={-11} rx={6} ry={15} transform="rotate(-20)" />
          <ellipse cx={9} cy={-11} rx={6} ry={15} transform="rotate(20)" />
        </g>
        <path d="M-26 3 H14" stroke={color} strokeWidth={6} strokeLinecap="round" />
        <circle cx={17} cy={2} r={6.5} fill={color} />
      </g>
    </g>
  );
}

/** A small capybara soaking far away, drawn simply so the main character stands out. */
function Soaker({ x, y, scale = 1, orange = false }: { x: number; y: number; scale?: number; orange?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className="scene-bob" style={late(-x / 70)}>
        <ellipse cx={-24} cy={-54} rx={6} ry={7.5} fill="#7d5130" />
        <ellipse cx={24} cy={-54} rx={6} ry={7.5} fill="#7d5130" />
        <path d="M-46 8 Q-52 -14 -36 -30 Q-34 -57 0 -57 Q34 -57 36 -30 Q52 -14 46 8Z" fill="#b97e4b" />
        <path d="M-38 8 Q-42 -24 0 -26 Q42 -24 38 8Z" fill="#e0b988" />
        <path d="M-27 -36 q6 -6 12 0 M15 -36 q6 -6 12 0 M-9 -3 q9 8 18 0" fill="none" stroke="#3a2114" strokeWidth={3.5} strokeLinecap="round" />
        <rect x={-15} y={-25} width={30} height={14} rx={7} fill="#7d5130" />
        <circle cx={-7} cy={-18} r={2.6} fill="#3a2114" />
        <circle cx={7} cy={-18} r={2.6} fill="#3a2114" />
        <circle cx={-31} cy={-11} r={5} fill="#ff8f86" opacity={0.7} />
        <circle cx={31} cy={-11} r={5} fill="#ff8f86" opacity={0.7} />
        {orange && <circle cy={-67} r={12} fill="#ff9a2e" />}
      </g>
      <ellipse cy={9} rx={58} ry={9} fill="#d8fbf4" opacity={0.75} className="scene-ripple" />
    </g>
  );
}

function PondDecor({ items }: { items: readonly DecorId[] }) {
  const art: Record<DecorId, ReactNode> = {
    "rainbow-arch": (
      <g fill="none" strokeWidth={16} opacity={0.75}>
        {["#ff7a7a", "#ffb35c", "#ffe66b", "#7fdc8a", "#6fc2ff", "#b79bff"].map((color, i) => (
          <path key={color} d={`M${160 + i * 16} 400 A${440 - i * 16} ${330 - i * 16} 0 0 1 ${1040 - i * 16} 400`} stroke={color} />
        ))}
      </g>
    ),
    lanterns: (
      <g>
        <path d="M0 96 Q300 190 600 110 T1200 100" fill="none" stroke="#6b4a34" strokeWidth={4} />
        {[
          [110, 122],
          [290, 148],
          [470, 136],
          [730, 98],
          [910, 88],
          [1090, 92],
        ].map(([x, y], i) => (
          <g key={x} className="scene-sway-top" style={late(-i * 0.8)}>
            <ellipse cx={x} cy={y + 36} rx={46} ry={48} fill="#ffcf6b" opacity={0.25} />
            <path d={`M${x} ${y} v10`} stroke="#6b4a34" strokeWidth={4} />
            <ellipse cx={x} cy={y + 34} rx={25} ry={27} fill={i % 2 ? "#ff8a5c" : "#ffb93f"} />
            <path d={`M${x} ${y + 8} v52`} stroke="#fff3c4" strokeWidth={3} opacity={0.7} />
          </g>
        ))}
      </g>
    ),
    boat: (
      <g transform="translate(905 452)">
        <g className="scene-bob">
          <path d="M-4 -104 V0" stroke="#7a4e2c" strokeWidth={6} />
          <path d="M2 -100 Q62 -60 58 -14 H2Z" fill="#fff" />
          <path d="M-10 -84 Q-46 -50 -44 -14 H-10Z" fill="#ff7f6b" />
          <path d="M-70 0 H72 Q58 34 30 34 H-34 Q-60 34 -70 0Z" fill="#b8683a" />
        </g>
        <ellipse cy={36} rx={82} ry={9} fill="#d8fbf4" opacity={0.6} className="scene-ripple" />
      </g>
    ),
    frogs: (
      <g>
        {[
          [250, 640, 1],
          [322, 664, 0.8],
          [184, 668, 0.8],
        ].map(([x, y, scale], i) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
            <ellipse cy={18} rx={52} ry={14} fill="#4c9f4c" />
            <g className="scene-hop" style={late(-i * 0.45)}>
              <ellipse rx={32} ry={23} fill="#8ad450" />
              <circle cx={-16} cy={-21} r={11} fill="#8ad450" />
              <circle cx={16} cy={-21} r={11} fill="#8ad450" />
              <circle cx={-16} cy={-22} r={5.5} fill="#1f3a22" />
              <circle cx={16} cy={-22} r={5.5} fill="#1f3a22" />
              <path d="M-15 1 Q0 14 15 1" fill="none" stroke="#1f3a22" strokeWidth={3.5} strokeLinecap="round" />
            </g>
          </g>
        ))}
      </g>
    ),
    duck: (
      <g transform="translate(985 622)">
        <g className="scene-bob">
          <path d="M-52 0 Q-58 -26 -30 -24 Q-10 -24 0 -30 H26 Q52 -20 44 10 Q36 32 0 32 Q-42 32 -52 0Z" fill="#ffd93b" />
          <circle cx={24} cy={-46} r={27} fill="#ffd93b" />
          <path d="M46 -50 Q72 -50 68 -38 Q58 -32 46 -36Z" fill="#ff8a2e" />
          <circle cx={31} cy={-53} r={5} fill="#3a2114" />
          <path d="M-26 -4 Q-8 14 12 -4" fill="none" stroke="#e8b417" strokeWidth={5} strokeLinecap="round" />
        </g>
        <ellipse cy={30} rx={66} ry={9} fill="#d8fbf4" opacity={0.7} className="scene-ripple" />
      </g>
    ),
  };
  const order: DecorId[] = ["rainbow-arch", "lanterns", "boat", "frogs", "duck"];
  return order.filter((d) => items.includes(d)).map((d) => <g key={d}>{art[d]}</g>);
}

function Pond({ id, decor }: { id: string; decor: readonly DecorId[] }) {
  return (
    <>
      <Sky id={id} stops={[["0%", "#7fd3e6"], ["34%", "#ffe3b0"], ["52%", "#ffc39a"]]} />
      <circle cx={820} cy={300} r={150} fill="#fff1b8" opacity={0.45} className="scene-glow" />
      <circle cx={820} cy={300} r={82} fill="#fff6d0" />
      <Cloud x={130} y={130} scale={1.3} delay={-4} />
      <Cloud x={560} y={90} scale={0.9} delay={-9} />
      <Cloud x={980} y={170} scale={1.1} delay={-1} />
      <path d="M0 370 Q160 270 330 350 Q500 260 690 350 Q900 270 1040 345 Q1130 310 1200 350 V460 H0Z" fill="#8fcf9a" />
      <path d="M0 410 Q200 340 420 400 Q660 340 860 400 Q1050 350 1200 396 V480 H0Z" fill="#5fae7a" />
      {decor.includes("rainbow-arch") && <PondDecor items={["rainbow-arch"]} />}
      <defs>
        <linearGradient id={`${id}water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8fe3d6" />
          <stop offset="45%" stopColor="#3bb3b8" />
          <stop offset="100%" stopColor="#167a8b" />
        </linearGradient>
      </defs>
      <path d="M0 430 Q300 408 600 430 T1200 426 V800 H0Z" fill={`url(#${id}water)`} />
      <ellipse cx={820} cy={470} rx={110} ry={16} fill="#fff6d0" opacity={0.55} className="scene-ripple" />
      {scatter(16, 11, [40, 460, 1160, 780]).map((d, i) => (
        <path key={i} d={`M${d.x} ${d.y} q${22 * d.size} -8 ${44 * d.size} 0 t${44 * d.size} 0`} fill="none" stroke="#d8fbf4" strokeWidth={4} strokeLinecap="round" opacity={0.5} className="scene-wave" style={late(d.delay)} />
      ))}
      <Soaker x={330} y={490} scale={0.8} orange />
      <Soaker x={450} y={505} scale={0.62} />
      <Soaker x={1070} y={520} scale={0.86} orange />
      <LilyPad x={180} y={570} flower />
      <LilyPad x={700} y={500} scale={0.6} />
      <LilyPad x={1010} y={690} scale={1.25} flower />
      <LilyPad x={840} y={590} scale={0.8} />
      <LilyPad x={330} y={740} scale={1.3} />
      <PondDecor items={decor.filter((d) => d !== "rainbow-arch")} />
      <Reeds x={66} y={640} scale={1.25} />
      <Reeds x={1150} y={650} scale={1.35} />
      <Dragonfly x={420} y={330} color="#2f7fd0" delay={0} />
      <Dragonfly x={960} y={400} color="#e0567f" delay={-5} />
      <Dragonfly x={220} y={440} color="#2aa58a" delay={-9} />
    </>
  );
}

function Spring({ id }: { id: string }) {
  return (
    <>
      <Sky id={id} stops={[["0%", "#ff9a76"], ["45%", "#ffd29a"], ["100%", "#ffe9c9"]]} />
      <circle cx={280} cy={210} r={90} fill="#fff0c4" className="scene-glow" />
      <path d="M0 400 L210 170 L330 300 L520 120 L760 380 L900 260 L1200 430 V800 H0Z" fill="#c97b84" />
      <path d="M455 182 L520 120 L592 198 L556 214 L522 188 L486 216Z M170 214 L210 170 L252 216 L212 232Z" fill="#fff3ea" />
      <path d="M0 460 Q260 380 560 450 T1200 440 V800 H0Z" fill="#8c5a6b" />
      <g transform="translate(900 300)">
        <path d="M-120 40 Q0 -30 120 40 Q80 34 0 32 Q-80 34 -120 40Z M-90 104 Q0 50 90 104Z" fill="#7a2f3e" />
        <rect x={-70} y={40} width={140} height={150} fill="#ffe2b8" />
        <rect x={-50} y={90} width={36} height={100} fill="#ff9d4a" />
        <rect x={14} y={90} width={36} height={100} fill="#ff9d4a" />
        <path d="M-70 60 h140 M0 40 v150" stroke="#7a2f3e" strokeWidth={8} />
      </g>
      {[
        [250, 560, 250, 58],
        [780, 640, 330, 78],
        [240, 740, 300, 66],
      ].map(([x, y, rx, ry]) => (
        <g key={`${x}-${y}`}>
          <ellipse cx={x} cy={y + 10} rx={rx + 28} ry={ry + 18} fill="#6d4456" />
          <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#79dbd3" />
          <ellipse cx={x} cy={y - 8} rx={rx * 0.8} ry={ry * 0.6} fill="#aef0e6" opacity={0.7} className="scene-ripple" />
        </g>
      ))}
      <Soaker x={190} y={556} scale={0.95} orange />
      <Soaker x={310} y={568} scale={0.8} />
      <Soaker x={870} y={630} scale={1.15} orange />
      {scatter(9, 21, [520, 610, 1050, 680]).map((d, i) => (
        <g key={i} className="scene-bob" style={late(d.delay)}>
          <circle cx={d.x} cy={d.y} r={14 * d.size + 6} fill="#ff9a2e" />
          <circle cx={d.x - 5} cy={d.y - 5} r={4} fill="#ffd08a" />
        </g>
      ))}
      {scatter(16, 23, [60, 440, 1140, 720]).map((d, i) => (
        <ellipse key={i} cx={d.x} cy={d.y} rx={34 * d.size} ry={46 * d.size} fill="#fff" opacity={0.3} className="scene-steam" style={late(d.delay)} />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} fill="#5a3a4a">
          <ellipse cx={520 + i * 9} cy={770} rx={60} ry={34} />
          <ellipse cx={1120 + i * 6} cy={760} rx={80} ry={40} />
        </g>
      ))}
    </>
  );
}

function House({ x, y, color, scale = 1 }: { x: number; y: number; color: string; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={-60} y={-90} width={120} height={90} fill={color} />
      <rect x={26} y={-164} width={22} height={50} fill="#8a4b4b" />
      <path d="M-80 -84 L0 -160 L80 -84Z" fill="#7a3b4b" />
      <path d="M-86 -80 L0 -164 L86 -80 Q60 -66 44 -84 Q24 -66 0 -86 Q-24 -66 -44 -84 Q-60 -66 -86 -80Z" fill="#fff" />
      <rect x={-42} y={-62} width={32} height={30} rx={4} fill="#ffe07a" className="scene-twinkle" style={late(-x / 60)} />
      <rect x={12} y={-54} width={28} height={54} rx={12} fill="#6b3f3f" />
      <ellipse cx={37} cy={-186} rx={14} ry={16} fill="#fff" opacity={0.5} className="scene-steam" />
    </g>
  );
}

function Snow({ id }: { id: string }) {
  return (
    <>
      <Sky id={id} stops={[["0%", "#23407f"], ["50%", "#6f8fd6"], ["100%", "#d6e6ff"]]} />
      <path d="M-20 190 Q200 70 460 180 T900 130 T1240 200" fill="none" stroke="#7fffd4" strokeWidth={60} opacity={0.22} className="scene-aurora" />
      <path d="M-20 250 Q260 130 520 230 T1240 150" fill="none" stroke="#c79bff" strokeWidth={46} opacity={0.24} className="scene-aurora" style={late(-4)} />
      <circle cx={980} cy={130} r={52} fill="#fffbe0" />
      <path d="M0 440 L190 250 L330 390 L520 210 L720 420 L930 260 L1200 450 V800 H0Z" fill="#a9c1ee" />
      <path d="M190 250 L250 310 L210 330 L180 306 L140 300Z M520 210 L586 280 L536 300 L506 272 L460 274Z M930 260 L996 306 L944 320 L900 292Z" fill="#fff" />
      <path d="M0 520 Q300 430 620 510 T1200 490 V800 H0Z" fill="#e6f0ff" />
      <House x={170} y={550} color="#e87f6b" />
      <House x={340} y={530} color="#f3b65a" scale={0.8} />
      <House x={880} y={540} color="#6bb0a8" />
      <House x={1070} y={560} color="#b98bd6" scale={1.1} />
      {[
        [40, 610, 1],
        [500, 560, 0.75],
        [720, 560, 0.9],
        [1180, 640, 1.2],
      ].map(([x, y, scale]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
          <rect x={-8} y={-14} width={16} height={24} fill="#7a5236" />
          <path d="M-56 -8 L0 -90 L56 -8Z M-44 -56 L0 -126 L44 -56Z" fill="#2f7d63" />
          <path d="M-26 -88 L0 -128 L26 -88 Q12 -80 0 -92 Q-12 -80 -26 -88Z M-58 -6 Q-40 -26 -22 -10 Q0 -28 22 -10 Q40 -26 58 -6Z" fill="#fff" />
        </g>
      ))}
      <path d="M0 640 Q320 570 700 640 T1200 630 V800 H0Z" fill="#fff" />
      <g className="scene-sled">
        <g transform="translate(0 690)">
          <path d="M-90 26 H70 Q104 24 98 -8" fill="none" stroke="#8a4b2f" strokeWidth={9} strokeLinecap="round" />
          <path d="M-70 26 V6 M40 26 V6" stroke="#8a4b2f" strokeWidth={8} />
          <path d="M-88 6 H64 L54 -26 H-96Z" fill="#e04848" />
          <rect x={-84} y={-70} width={46} height={46} fill="#5cc2a0" />
          <path d="M-61 -70 v46 M-84 -47 h46" stroke="#ffe07a" strokeWidth={7} />
          <Soaker x={14} y={-26} scale={0.9} />
        </g>
      </g>
      {scatter(60, 31, [0, -20, 1200, 60]).map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={5 * d.size} fill="#fff" className="scene-snow" style={{ ...late(d.delay), animationDuration: `${6 + d.size * 5}s` }} />
      ))}
    </>
  );
}

function Lollipop({ x, y, color, scale = 1 }: { x: number; y: number; color: string; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className="scene-sway" style={late(-x / 100)}>
        <rect x={-6} y={-130} width={12} height={134} rx={6} fill="#fff" />
        <circle cy={-170} r={56} fill={color} />
        <path d="M0 -170 m0 -8 a8 8 0 1 1 -8 8 a18 18 0 1 0 18 -18 a28 28 0 1 0 28 28 a40 40 0 1 0 -40 40" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
      </g>
    </g>
  );
}

function Candy({ id }: { id: string }) {
  return (
    <>
      <Sky id={id} stops={[["0%", "#8ee0ea"], ["50%", "#ffd3ea"], ["100%", "#fff0d8"]]} />
      <Cloud x={120} y={150} scale={1.6} fill="#ffc2de" delay={-3} />
      <Cloud x={620} y={90} scale={1.2} fill="#fff" delay={-8} />
      <Cloud x={940} y={190} scale={1.7} fill="#ffc2de" delay={-12} />
      <path d="M0 460 Q170 250 380 430 Q560 230 760 420 Q960 260 1200 440 V800 H0Z" fill="#b8a0ec" />
      <path d="M118 366 q44 -34 90 -14 M520 330 q50 -34 92 0 M930 344 q50 -26 100 6" stroke="#fff" strokeWidth={16} strokeLinecap="round" fill="none" opacity={0.7} />
      <path d="M0 540 Q240 400 540 520 T1200 500 V800 H0Z" fill="#ff9dc4" />
      <path d="M0 540 Q240 400 540 520 T1200 500 V540 q-30 46 -60 0 q-34 56 -70 4 q-30 40 -64 2 q-30 60 -70 6 q-34 44 -70 6 q-36 50 -74 8 q-36 40 -72 -2 q-30 50 -66 4 q-34 46 -70 -4 q-34 40 -66 -8 q-36 50 -72 -2 q-36 40 -70 4 q-34 56 -70 8 q-34 40 -66 6 q-36 40 -66 6 q-30 40 -64 4Z" fill="#fff4fb" />
      <path d="M430 800 Q520 660 640 640 Q820 610 760 540 L800 536 Q900 620 780 668 Q690 700 700 800Z" fill="#8a4f34" />
      <path d="M500 780 Q560 690 660 664" fill="none" stroke="#b97a56" strokeWidth={10} strokeLinecap="round" className="scene-wave" />
      <Lollipop x={120} y={640} color="#ff5f8f" scale={1.1} />
      <Lollipop x={300} y={590} color="#46b8d8" scale={0.8} />
      <Lollipop x={960} y={600} color="#ffb52e" />
      <Lollipop x={1110} y={680} color="#8a6be0" scale={1.25} />
      <g transform="translate(880 700)">
        <path d="M-110 60 L-90 -20 H90 L110 60Z" fill="#5cc2c9" />
        <path d="M-90 -20 L-60 60 M-45 -20 L-28 60 M0 -20 V60 M45 -20 L28 60 M90 -20 L60 60" stroke="#8fe0e3" strokeWidth={8} />
        <path d="M-106 -14 Q-100 -70 -52 -64 Q-40 -110 6 -102 Q52 -108 58 -62 Q108 -66 106 -14Z" fill="#fff4fb" />
        <circle cx={6} cy={-112} r={18} fill="#f0364f" className="scene-bob" />
      </g>
      {scatter(26, 41, [0, -40, 1200, 20]).map((d, i) => (
        <rect key={i} x={d.x} y={d.y} width={8} height={22} rx={4} fill={["#ff5f8f", "#46b8d8", "#ffb52e", "#7fcf6b", "#8a6be0"][i % 5]} className="scene-snow" style={{ ...late(d.delay), animationDuration: `${8 + d.size * 5}s` }} />
      ))}
    </>
  );
}

function Space({ id }: { id: string }) {
  return (
    <>
      <Sky id={id} stops={[["0%", "#120c3a"], ["50%", "#3b1f7a"], ["100%", "#a2478f"]]} />
      <ellipse cx={330} cy={330} rx={420} ry={130} fill="#ff7fd0" opacity={0.14} transform="rotate(-18 330 330)" className="scene-glow" />
      <ellipse cx={860} cy={420} rx={420} ry={120} fill="#62d4ff" opacity={0.14} transform="rotate(14 860 420)" className="scene-glow" style={late(-3)} />
      {scatter(90, 51, [0, 0, 1200, 700]).map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={2.4 * d.size} fill={i % 6 === 0 ? "#ffe88a" : "#fff"} className="scene-twinkle" style={late(d.delay)} />
      ))}
      <g transform="translate(230 220)">
        <g className="scene-bob">
          <circle r={86} fill="#ffb35c" />
          <path d="M-84 -18 Q0 10 84 -18 M-80 26 Q0 54 80 26" stroke="#ff8a4a" strokeWidth={18} fill="none" />
          <ellipse rx={146} ry={30} fill="none" stroke="#ffe3a8" strokeWidth={14} transform="rotate(-16)" strokeDasharray="250 90" strokeDashoffset={-185} />
        </g>
      </g>
      <g transform="translate(970 180)">
        <g className="scene-bob" style={late(-2)}>
          <circle r={60} fill="#6fd6c4" />
          <circle cx={-18} cy={-14} r={14} fill="#4bb3a4" />
          <circle cx={22} cy={18} r={18} fill="#4bb3a4" />
          <circle cx={16} cy={-30} r={8} fill="#4bb3a4" />
        </g>
      </g>
      {[0, 1, 2].map((i) => (
        <g key={i} className="scene-comet" style={late(-i * 3.7)}>
          <path d={`M${300 + i * 330} ${40 + i * 60} l-130 -60`} stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.6} />
          <path transform={`translate(${300 + i * 330} ${40 + i * 60})`} d="M0 -16 L5 -5 L16 -4 L7 3 L10 14 L0 8 L-10 14 L-7 3 L-16 -4 L-5 -5Z" fill="#ffe66b" />
        </g>
      ))}
      <g transform="translate(850 560)">
        <g className="scene-roam">
          <path d="M0 -92 Q42 -40 30 40 H-30 Q-42 -40 0 -92Z" fill="#f4f1ff" />
          <path d="M-30 4 L-58 50 L-28 40Z M30 4 L58 50 L28 40Z M-16 -66 Q0 -90 16 -66Z" fill="#ff5f6d" />
          <circle cy={-20} r={16} fill="#62d4ff" stroke="#8a6be0" strokeWidth={6} />
          <path d="M-18 44 Q0 100 18 44Z" fill="#ffb52e" className="scene-flicker" />
        </g>
      </g>
      <path d="M0 720 Q300 620 620 700 T1200 680 V800 H0Z" fill="#d9c7ff" />
      <g fill="#b39ce6">
        <ellipse cx={190} cy={736} rx={62} ry={18} />
        <ellipse cx={560} cy={760} rx={90} ry={22} />
        <ellipse cx={1000} cy={744} rx={70} ry={18} />
      </g>
    </>
  );
}

function Palm({ x, y, scale = 1, flip = false }: { x: number; y: number; scale?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <path d="M-14 0 Q-4 -140 44 -240 L62 -232 Q22 -130 22 0Z" fill="#9a6a3c" />
      <g transform="translate(52 -238)">
        <g className="scene-sway-top" fill="#2f9a52">
          <path d="M0 0 Q-60 -60 -130 -20 Q-70 -26 0 0Z M0 0 Q-20 -90 -80 -110 Q-30 -60 0 0Z M0 0 Q50 -90 110 -84 Q50 -50 0 0Z M0 0 Q80 -30 124 30 Q70 -4 0 0Z M0 0 Q-60 -6 -96 56 Q-50 10 0 0Z" />
        </g>
        <circle cx={-6} cy={10} r={13} fill="#7a4a26" />
        <circle cx={16} cy={14} r={13} fill="#8d5a30" />
      </g>
    </g>
  );
}

function River({ id }: { id: string }) {
  return (
    <>
      <Sky id={id} stops={[["0%", "#5cc8d8"], ["60%", "#d9f5b8"], ["100%", "#fff3b8"]]} />
      <circle cx={330} cy={170} r={80} fill="#fff8c4" className="scene-glow" />
      <path d="M0 430 Q110 230 260 360 Q380 200 540 370 Q700 220 830 360 Q980 210 1200 390 V800 H0Z" fill="#58b368" />
      <path d="M440 500 L470 262 Q500 236 560 246 H650 Q720 232 740 268 L776 500Z" fill="#7d8f7a" />
      <path d="M470 262 Q500 236 560 246 H650 Q720 232 740 268 Q690 284 646 268 H560 Q510 288 470 262Z" fill="#6cc46f" />
      <path d="M496 330 l30 14 M700 350 l-26 18 M486 420 l34 8 M716 440 l-30 6" stroke="#64766a" strokeWidth={8} strokeLinecap="round" />
      <g transform="translate(560 262)">
        <rect x={0} y={0} width={86} height={240} fill="#dffaff" />
        <path d="M14 0 v240 M36 0 v240 M60 0 v240" stroke="#9fe3f0" strokeWidth={7} strokeDasharray="34 22" className="scene-fallwater" />
        <ellipse cx={43} cy={240} rx={76} ry={24} fill="#fff" opacity={0.75} className="scene-ripple" />
      </g>
      <path d="M0 490 Q160 400 400 480 L330 800 H0Z M1200 470 Q1000 400 800 480 L890 800 H1200Z" fill="#2f8f55" />
      <path d="M390 480 Q600 460 810 480 Q880 640 1000 800 H200 Q330 640 390 480Z" fill="#37a9c4" />
      {scatter(14, 61, [360, 520, 800, 790]).map((d, i) => (
        <path key={i} d={`M${d.x} ${d.y} q20 -8 40 0 t40 0`} fill="none" stroke="#c4f3f7" strokeWidth={5} strokeLinecap="round" opacity={0.7} className="scene-wave" style={late(d.delay)} />
      ))}
      <Palm x={110} y={620} scale={1.25} />
      <Palm x={1090} y={640} scale={1.3} flip />
      <Palm x={270} y={520} scale={0.75} />
      <Palm x={930} y={510} scale={0.7} flip />
      <g transform="translate(590 670)">
        <g className="scene-bob">
          <Soaker x={0} y={-8} scale={1.05} />
          <path d="M-128 -22 Q0 22 128 -22 Q104 46 0 48 Q-104 46 -128 -22Z" fill="#a85f32" />
          <path d="M-112 2 Q0 36 112 2" stroke="#d58a52" strokeWidth={7} fill="none" />
          <path d="M60 -50 L138 52" stroke="#6b4426" strokeWidth={9} strokeLinecap="round" />
          <ellipse cx={142} cy={58} rx={14} ry={26} transform="rotate(-37 142 58)" fill="#6b4426" />
        </g>
      </g>
      {[
        [240, 250, "#ff5f5f", 0],
        [880, 190, "#4a8cff", -4],
      ].map(([x, y, color, delay]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <g className="scene-roam" style={late(delay as number)}>
            <path d="M-46 12 Q-10 -18 24 -8 Q40 -22 50 -2 Q44 20 10 22 Q-14 24 -46 12Z" fill={color as string} />
            <path className="scene-flutter" d="M-14 0 Q-26 -52 14 -56 Q22 -24 14 4Z" fill="#ffd84a" />
            <path d="M48 -4 q16 2 10 14 q-8 -2 -10 -14Z" fill="#3a2114" />
            <circle cx={38} cy={-5} r={3} fill="#1b1b1b" />
          </g>
        </g>
      ))}
      <path d="M0 800 Q60 660 170 700 Q240 720 270 800Z M1200 800 Q1130 650 1040 706 Q960 730 940 800Z" fill="#1f6f45" />
    </>
  );
}

function Ghost({ id }: { id: string }) {
  return (
    <>
      <Sky id={id} stops={[["0%", "#1c1446"], ["55%", "#54308a"], ["100%", "#e0745c"]]} />
      <circle cx={890} cy={180} r={130} fill="#ffe9a8" opacity={0.2} className="scene-glow" />
      <circle cx={890} cy={180} r={88} fill="#ffeeb8" />
      <circle cx={862} cy={158} r={16} fill="#f2d68c" />
      <circle cx={914} cy={206} r={22} fill="#f2d68c" />
      <Cloud x={90} y={170} scale={1.5} fill="#6b479c" delay={-3} />
      <Cloud x={960} y={270} scale={1.3} fill="#6b479c" delay={-10} />
      <path d="M0 560 Q340 420 700 540 T1200 520 V800 H0Z" fill="#33205f" />
      <g transform="translate(430 540)">
        <path d="M-190 0 V-190 H-110 V-250 H110 V-190 H190 V0Z" fill="#25174d" />
        <path d="M-210 -184 L-150 -290 L-90 -184Z M90 -184 L150 -290 L210 -184Z M-130 -244 L0 -372 L130 -244Z" fill="#180e38" />
        <path d="M0 -372 V-410 M0 -406 l34 12 l-34 12Z" stroke="#180e38" strokeWidth={5} fill="#e8504d" />
        {[
          [-150, -130],
          [150, -130],
          [-54, -196],
          [54, -196],
          [-54, -96],
          [54, -96],
        ].map(([x, y], i) => (
          <g key={`${x}${y}`}>
            <path d={`M${x - 20} ${y + 28} V${y - 8} a20 20 0 0 1 40 0 V${y + 28}Z`} fill="#ffc53d" className="scene-flicker" style={late(-i * 1.3)} />
            <path d={`M${x} ${y - 28} v56 M${x - 20} ${y + 4} h40`} stroke="#25174d" strokeWidth={5} />
          </g>
        ))}
        <path d="M-30 0 V-50 a30 30 0 0 1 60 0 V0Z" fill="#6b3a2a" />
      </g>
      <path d="M1010 640 Q1040 480 1000 380 Q1060 420 1064 470 Q1110 400 1160 392 Q1090 460 1080 540 Q1080 600 1100 660Z" fill="#170d33" />
      {[
        [170, 330, 1, 0],
        [720, 380, 0.75, -3],
        [960, 480, 1.1, -6],
      ].map(([x, y, scale, delay]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
          <g className="scene-roam" style={late(delay)}>
            <path d="M-42 50 V-10 a42 44 0 0 1 84 0 V50 q-14 18 -28 0 q-14 -16 -28 0 q-14 18 -28 0Z" fill="#f0efff" opacity={0.88} />
            <ellipse cx={-14} cy={-10} rx={6} ry={9} fill="#25174d" />
            <ellipse cx={14} cy={-10} rx={6} ry={9} fill="#25174d" />
            <ellipse cy={14} rx={8} ry={10} fill="#25174d" />
            <circle cx={-26} cy={6} r={6} fill="#ff9fc0" />
            <circle cx={26} cy={6} r={6} fill="#ff9fc0" />
          </g>
        </g>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${300 + i * 200} ${110 + (i % 2) * 90})`}>
          <g className="scene-roam" style={late(-i * 2.4)}>
            <path className="scene-flutter" d="M0 0 Q-18 -26 -48 -12 Q-34 -6 -32 8 Q-20 0 0 12 Q20 0 32 8 Q34 -6 48 -12 Q18 -26 0 0Z" fill="#120a2b" />
          </g>
        </g>
      ))}
      <path d="M0 690 Q340 620 700 690 T1200 670 V800 H0Z" fill="#1d1240" />
      {[
        [110, 720, 1.1],
        [240, 750, 0.8],
        [830, 730, 1],
        [1090, 750, 1.2],
      ].map(([x, y, scale]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
          <path d="M-46 0 Q-54 -50 0 -50 Q54 -50 46 0 Q40 26 0 26 Q-40 26 -46 0Z" fill="#ff8a2e" />
          <path d="M-18 -46 Q-28 -10 -16 24 M18 -46 Q28 -10 16 24" stroke="#d9641a" strokeWidth={5} fill="none" />
          <path d="M-28 -18 l12 -14 8 14Z M28 -18 l-12 -14 -8 14Z M-28 0 Q0 26 28 0 L18 4 L10 -2 L0 6 L-10 -2 L-18 4Z" fill="#ffe66b" className="scene-flicker" />
          <path d="M0 -50 q2 -20 16 -20" stroke="#4a8a3c" strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      ))}
      {scatter(9, 71, [0, 700, 1200, 790]).map((d, i) => (
        <ellipse key={i} cx={d.x} cy={d.y} rx={150 * d.size} ry={20} fill="#b9a2ff" opacity={0.16} className="scene-drift" style={late(d.delay)} />
      ))}
    </>
  );
}

export const World = memo(function World({
  scene,
  decor = [],
  still = false,
  className,
}: {
  scene: SceneId;
  decor?: readonly DecorId[];
  still?: boolean;
  className?: string;
}) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      className={cn("block size-full", still && "scene-still", className)}
    >
      {scene === "pond" && <Pond id={id} decor={decor} />}
      {scene === "spring" && <Spring id={id} />}
      {scene === "snow" && <Snow id={id} />}
      {scene === "candy" && <Candy id={id} />}
      {scene === "space" && <Space id={id} />}
      {scene === "river" && <River id={id} />}
      {scene === "ghost" && <Ghost id={id} />}
    </svg>
  );
});
