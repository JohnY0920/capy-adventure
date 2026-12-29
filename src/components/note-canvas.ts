import { fallProgress, type LiveNote } from "@/game/engine";
import type { NoteStyle } from "@/game/shop";
import type { PianoKey } from "@/game/songs";

const KEY_COLORS: Record<number, string> = {
  60: "#ff6b6b",
  62: "#ff9a3d",
  64: "#ffcf33",
  65: "#5ccc6a",
  67: "#35bfe6",
  69: "#6d88ff",
  71: "#b077ff",
  72: "#ff72c0",
};

export const keyColor = (midi: number) => KEY_COLORS[midi] ?? "#4a3a94";

const HIT_LINE_GAP = 18;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  age: number;
  life: number;
  color: string;
}

interface Ripple {
  x: number;
  age: number;
  color: string;
  size: number;
}

function shapePath(ctx: CanvasRenderingContext2D, style: NoteStyle, r: number) {
  ctx.beginPath();
  switch (style) {
    case "heart":
      ctx.moveTo(0, r);
      ctx.bezierCurveTo(-r * 1.6, -r * 0.05, -r * 0.95, -r * 1.15, 0, -r * 0.42);
      ctx.bezierCurveTo(r * 0.95, -r * 1.15, r * 1.6, -r * 0.05, 0, r);
      break;
    case "star":
      for (let i = 0; i < 10; i++) {
        const radius = i % 2 ? r * 0.62 : r * 1.12;
        const angle = -Math.PI / 2 + (i * Math.PI) / 5;
        ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
      }
      break;
    case "drop":
    case "rainbow":
      ctx.moveTo(0, -r * 1.45);
      ctx.bezierCurveTo(r * 0.45, -r * 0.8, r, -r * 0.4, r, r * 0.05);
      ctx.arc(0, r * 0.05, r, 0, Math.PI);
      ctx.bezierCurveTo(-r, -r * 0.4, -r * 0.45, -r * 0.8, 0, -r * 1.45);
      break;
    case "bubble":
      ctx.arc(0, 0, r, 0, Math.PI * 2);
  }
  ctx.closePath();
}

/** Draws the falling notes. Holds only drawing state; the rules live in Round. */
export class NotePainter {
  private width = 0;
  private height = 0;
  private ratio = 1;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly sprites = new Map<string, HTMLCanvasElement>();
  private particles: Particle[] = [];
  private ripples: Ripple[] = [];
  private readonly lanes: Map<number, PianoKey>;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly keys: readonly PianoKey[],
    private readonly style: NoteStyle,
    private readonly fallSeconds: number,
  ) {
    this.ctx = canvas.getContext("2d")!;
    this.lanes = new Map(keys.map((k) => [k.midi, k]));
    this.resize();
  }

  resize() {
    const box = this.canvas.getBoundingClientRect();
    this.ratio = Math.min(2, window.devicePixelRatio || 1);
    this.width = box.width;
    this.height = box.height;
    this.canvas.width = Math.round(box.width * this.ratio);
    this.canvas.height = Math.round(box.height * this.ratio);
    this.sprites.clear();
  }

  private center(key: PianoKey) {
    return (key.x + key.width / 2) * this.width;
  }

  private radius(key: PianoKey) {
    return Math.min(32, key.width * this.width * (key.black ? 0.5 : 0.38));
  }

  private get hitY() {
    return this.height - HIT_LINE_GAP;
  }

  noteY(noteTime: number, now: number, radius: number) {
    return -radius * 2 + fallProgress(noteTime, now, this.fallSeconds) * (this.hitY - radius * 0.9 + radius * 2);
  }

  private sprite(key: PianoKey, radius: number): HTMLCanvasElement {
    const id = `${key.midi}`;
    const cached = this.sprites.get(id);
    if (cached) return cached;
    const pad = radius * 1.1;
    const size = (radius * 1.6 + pad) * 2;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = Math.ceil(size * this.ratio);
    const ctx = canvas.getContext("2d")!;
    ctx.scale(this.ratio, this.ratio);
    ctx.translate(size / 2, size / 2);
    const color = keyColor(key.midi);

    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = radius * 0.8 * this.ratio;
    ctx.fillStyle = color;
    shapePath(ctx, this.style, radius);
    ctx.globalAlpha = this.style === "bubble" ? 0.62 : 1;
    ctx.fill();
    ctx.restore();

    shapePath(ctx, this.style, radius);
    if (this.style === "rainbow") {
      const rainbow = ctx.createLinearGradient(0, -radius * 1.4, 0, radius);
      ["#ff6b6b", "#ffcf33", "#5ccc6a", "#35bfe6", "#b077ff"].forEach((c, i) => rainbow.addColorStop(i / 4, c));
      ctx.fillStyle = rainbow;
      ctx.fill();
    } else {
      const shine = ctx.createRadialGradient(-radius * 0.35, -radius * 0.45, radius * 0.1, 0, 0, radius * 1.3);
      shine.addColorStop(0, "rgba(255,255,255,0.7)");
      shine.addColorStop(0.5, "rgba(255,255,255,0.08)");
      shine.addColorStop(1, "rgba(20,10,60,0.2)");
      ctx.fillStyle = shine;
      ctx.fill();
    }
    ctx.lineWidth = Math.max(2, radius * 0.11);
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.stroke();

    ctx.fillStyle = "#fff";
    ctx.strokeStyle = "rgba(50,25,20,0.65)";
    ctx.lineWidth = Math.max(2.5, radius * 0.16);
    ctx.lineJoin = "round";
    ctx.font = `800 ${radius * (key.black ? 0.85 : 1.05)}px ${getComputedStyle(document.body).fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.strokeText(key.name, 0, radius * 0.1);
    ctx.fillText(key.name, 0, radius * 0.1);
    this.sprites.set(id, canvas);
    return canvas;
  }

  splash(midi: number, strength: number) {
    const key = this.lanes.get(midi);
    if (!key) return;
    const x = this.center(key);
    const color = keyColor(midi);
    this.ripples.push({ x, age: 0, color, size: key.width * this.width * (0.8 + strength * 0.5) });
    const count = Math.round(5 + strength * 9);
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2;
      const speed = 130 + Math.random() * 230 * (0.6 + strength);
      this.particles.push({
        x,
        y: this.hitY,
        vx: Math.cos(angle) * speed * 0.7,
        vy: Math.sin(angle) * speed,
        size: 2.5 + Math.random() * 5,
        age: 0,
        life: 0.5 + Math.random() * 0.4,
        color: i % 3 === 0 ? "#ffffff" : color,
      });
    }
  }

  bigSplash() {
    for (const key of this.keys) this.splash(key.midi, 1.6);
  }

  draw(notes: readonly LiveNote[], now: number, elapsed: number) {
    const { ctx, width, height, hitY } = this;
    ctx.setTransform(this.ratio, 0, 0, this.ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);

    for (const key of this.keys) {
      if (key.black || key.x === 0) continue;
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      ctx.fillRect(key.x * width - 1, 0, 2, height);
    }

    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width + 12; x += 12) ctx.lineTo(x, hitY + Math.sin(x / 34 + now * 2.4) * 2.5);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fillStyle = "rgba(150,238,232,0.6)";
    ctx.fill();
    ctx.beginPath();
    for (let x = 0; x <= width + 12; x += 12) ctx.lineTo(x, hitY + Math.sin(x / 34 + now * 2.4) * 2.5);
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.stroke();

    for (const note of notes) {
      if (note.time - now > this.fallSeconds * 1.1) break;
      const key = this.lanes.get(note.midi);
      if (!key) continue;
      const radius = this.radius(key);
      const x = this.center(key);
      const y = this.noteY(note.time, now, radius);
      const ringing = note.state === "hit" && note.hold && note.heldUntil === undefined && now < note.time + note.duration;
      if (note.state === "hit" && !ringing) continue;
      if (y > height + radius * 3) continue;
      const alpha = note.state === "missed" ? Math.max(0, 0.45 - (now - note.time) * 0.5) : 1;
      if (alpha <= 0) continue;
      ctx.globalAlpha = alpha;

      if (note.hold) {
        const top = this.noteY(note.time + note.duration, now, radius);
        const bottom = ringing ? hitY : y;
        if (bottom > top) {
          const half = radius * 0.42;
          ctx.fillStyle = keyColor(note.midi);
          ctx.globalAlpha = alpha * (ringing ? 0.95 : 0.6);
          ctx.beginPath();
          ctx.roundRect(x - half, top, half * 2, bottom - top, half);
          ctx.fill();
          ctx.strokeStyle = "rgba(255,255,255,0.8)";
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.globalAlpha = alpha;
        }
      }
      if (!ringing) {
        const image = this.sprite(key, radius);
        const size = image.width / this.ratio;
        ctx.drawImage(image, x - size / 2, y - size / 2, size, size);
      }
    }
    ctx.globalAlpha = 1;

    this.ripples = this.ripples.filter((r) => (r.age += elapsed) < 0.6);
    for (const ripple of this.ripples) {
      const t = ripple.age / 0.6;
      ctx.globalAlpha = 1 - t;
      ctx.strokeStyle = ripple.color;
      for (const scale of [1, 0.6]) {
        ctx.lineWidth = 5 * (1 - t) + 1;
        ctx.beginPath();
        ctx.ellipse(ripple.x, hitY, ripple.size * (0.25 + t) * scale, 13 * (0.3 + t) * scale, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    this.particles = this.particles.filter((p) => (p.age += elapsed) < p.life);
    for (const p of this.particles) {
      p.vy += 620 * elapsed;
      p.x += p.vx * elapsed;
      p.y += p.vy * elapsed;
      ctx.globalAlpha = 1 - p.age / p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
