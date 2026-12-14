"use client";

import Matter from "matter-js";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import { DROP_TIERS, MAX_MERGE_BONUS, MERGE_SCORE, drawPiece, loadPhotos } from "@/lib/dropItems";
import { playDrop, playGameOver, playHit, playMerge, setMuted, unlockAudio } from "@/lib/sfx";

/* Board size in game units; the canvas is scaled to fit its box. */
const W = 360;
const H = 540;
const WALL = 10;
const FLOOR = H - 12;
const DANGER_Y = 96;
const DROP_Y = 52;
const DT_MS = 1000 / 60;
const COOLDOWN_MS = 450;
/** How long a piece may stay above the line before the game ends. */
const DANGER_MS = 2000;
const LAST = DROP_TIERS.length - 1;

/** Only the five smallest pieces get dropped; small ones more often. */
const SPAWN_WEIGHTS = [3, 3, 3, 2, 1];
function randomSpawn() {
  let n = Math.random() * SPAWN_WEIGHTS.reduce((a, b) => a + b, 0);
  for (let i = 0; i < SPAWN_WEIGHTS.length; i++) {
    n -= SPAWN_WEIGHTS[i];
    if (n < 0) return i;
  }
  return 0;
}

type Piece = { body: Matter.Body; tier: number; born: number; dead?: boolean };
type Spark = { x: number; y: number; vx: number; vy: number; born: number; color: string };

type Game = {
  engine: Matter.Engine;
  pieces: Map<number, Piece>;
  sparks: Spark[];
  aimX: number;
  current: number;
  next: number;
  lastDrop: number;
  dangerSince: number | null;
  score: number;
  over: boolean;
  /** Impacts reported by the physics engine this step, turned into sounds after merging. */
  hits: { a: number; b: number; speed: number }[];
};

const SPARK_COLORS = ["#ff6b9a", "#ffd166", "#b28dff", "#7ec8ff", "#ffffff"];

/* Best score lives in localStorage, read through a tiny external store so SSR and hydration agree. */
const BEST_KEY = "hairdrop-best";
const BEST_EVENT = "hairdrop-best";
const bestStore = {
  get: () => Number(localStorage.getItem(BEST_KEY) ?? 0) || 0,
  subscribe: (cb: () => void) => {
    window.addEventListener("storage", cb);
    window.addEventListener(BEST_EVENT, cb);
    return () => {
      window.removeEventListener("storage", cb);
      window.removeEventListener(BEST_EVENT, cb);
    };
  },
  set: (v: number) => {
    localStorage.setItem(BEST_KEY, String(v));
    window.dispatchEvent(new Event(BEST_EVENT));
  },
};

const PIECE_OPTIONS: Matter.IBodyDefinition = {
  restitution: 0.12,
  friction: 0.35,
  frictionStatic: 0.6,
  frictionAir: 0.01,
  density: 0.0012,
};

function newGame(): Game {
  const engine = Matter.Engine.create({ gravity: { x: 0, y: 1.4 }, positionIterations: 10, velocityIterations: 8 });
  const wall = { isStatic: true, friction: 0.3, restitution: 0.05 };
  Matter.Composite.add(engine.world, [
    Matter.Bodies.rectangle(WALL / 2 - 50, H / 2, WALL + 100, H * 3, wall),
    Matter.Bodies.rectangle(W - WALL / 2 + 50, H / 2, WALL + 100, H * 3, wall),
    Matter.Bodies.rectangle(W / 2, FLOOR + 50, W * 2, 100, wall),
  ]);
  return {
    engine,
    pieces: new Map(),
    sparks: [],
    aimX: W / 2,
    current: randomSpawn(),
    next: randomSpawn(),
    lastDrop: 0,
    dangerSince: null,
    score: 0,
    over: false,
    hits: [],
  };
}

/** Records how hard each new contact hit, for the knock sound. */
function listenForHits(g: Game) {
  Matter.Events.on(g.engine, "collisionStart", (e) => {
    for (const pair of e.pairs) {
      const { bodyA: a, bodyB: b } = pair;
      const n = pair.collision.normal;
      const speed = Math.abs((a.velocity.x - b.velocity.x) * n.x + (a.velocity.y - b.velocity.y) * n.y);
      g.hits.push({ a: a.id, b: b.id, speed });
    }
  });
}

function addPiece(g: Game, tier: number, x: number, y: number, now: number) {
  const body = Matter.Bodies.circle(x, y, DROP_TIERS[tier].r, PIECE_OPTIONS);
  Matter.Composite.add(g.engine.world, body);
  g.pieces.set(body.id, { body, tier, born: now });
  return body;
}

/** A small canvas showing one piece, for the "next" box and the evolution chart. */
function PieceIcon({ tier, size }: { tier: number; size: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cvs = ref.current;
    if (!cvs) return;
    const dpr = window.devicePixelRatio || 1;
    cvs.width = size * dpr;
    cvs.height = size * dpr;
    const c = cvs.getContext("2d");
    if (!c) return;
    let live = true;
    const paint = () => {
      if (!live) return;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, size, size);
      drawPiece(c, tier, size / 2, size / 2, (size / 2 - 1) / DROP_TIERS[tier].r);
    };
    paint();
    loadPhotos().then(paint); // repaint once the photo is in
    return () => {
      live = false;
    };
  }, [tier, size]);
  return <canvas ref={ref} style={{ width: size, height: size }} aria-label={DROP_TIERS[tier].th} />;
}

export default function HairDropGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const game = useRef<Game | null>(null);
  const [score, setScore] = useState(0);
  const [next, setNext] = useState(0);
  const [over, setOver] = useState(false);
  const [sound, setSound] = useState(true);
  const toggleSound = () => {
    unlockAudio();
    setMuted(sound);
    setSound(!sound);
  };
  const best = useSyncExternalStore(bestStore.subscribe, bestStore.get, () => 0);

  const restart = useCallback(() => {
    if (game.current) Matter.Engine.clear(game.current.engine);
    const g = newGame();
    listenForHits(g);
    game.current = g;
    setScore(0);
    setNext(g.next);
    setOver(false);
  }, []);

  useEffect(() => {
    const g = newGame();
    listenForHits(g);
    game.current = g;
    // Sync the HUD with the freshly created game once the browser is ready to paint.
    const init = requestAnimationFrame(() => setNext(g.next));

    loadPhotos();
    const cvs = canvasRef.current;
    const c = cvs?.getContext("2d");
    if (!cvs || !c) return () => cancelAnimationFrame(init);
    const dpr = window.devicePixelRatio || 1;
    cvs.width = W * dpr;
    cvs.height = H * dpr;

    const addScore = (g: Game, n: number) => {
      g.score += n;
      setScore(g.score);
      if (g.score > bestStore.get()) bestStore.set(g.score);
    };

    const step = (g: Game, now: number) => {
      Matter.Engine.update(g.engine, DT_MS);

      // Merge every touching pair of the same piece (each piece merges at most once per step).
      const merges: [Piece, Piece][] = [];
      for (const pair of g.engine.pairs.list) {
        if (!pair.isActive) continue;
        const a = g.pieces.get(pair.bodyA.id);
        const b = g.pieces.get(pair.bodyB.id);
        if (!a || !b || a.dead || b.dead || a.tier !== b.tier) continue;
        a.dead = b.dead = true;
        merges.push([a, b]);
      }
      for (const [a, b] of merges) {
        const x = (a.body.position.x + b.body.position.x) / 2;
        const y = (a.body.position.y + b.body.position.y) / 2;
        const vx = (a.body.velocity.x + b.body.velocity.x) / 2;
        const vy = (a.body.velocity.y + b.body.velocity.y) / 2;
        Matter.Composite.remove(g.engine.world, [a.body, b.body]);
        g.pieces.delete(a.body.id);
        g.pieces.delete(b.body.id);
        for (let k = 0; k < 10; k++) {
          const ang = Math.random() * Math.PI * 2;
          const sp = 60 + Math.random() * 140;
          g.sparks.push({
            x,
            y,
            vx: Math.cos(ang) * sp,
            vy: Math.sin(ang) * sp - 60,
            born: now,
            color: SPARK_COLORS[k % SPARK_COLORS.length],
          });
        }
        if (a.tier < LAST) {
          const tier = a.tier + 1;
          const body = addPiece(g, tier, x, y, now);
          Matter.Body.setVelocity(body, { x: vx, y: Math.min(vy, 0) });
          addScore(g, MERGE_SCORE[tier]);
          playMerge(tier);
        } else {
          addScore(g, MAX_MERGE_BONUS);
          playMerge(LAST + 1);
        }
      }

      // Knock sounds: the hardest new impact this step (skipping pairs that just merged).
      let hardest: { speed: number; size: number } | null = null;
      for (const h of g.hits) {
        const pa = g.pieces.get(h.a);
        const pb = g.pieces.get(h.b);
        if (!pa && !pb) continue; // both merged away
        if (pa && pb && pa.tier === pb.tier) continue;
        const tier = Math.max(pa?.tier ?? 0, pb?.tier ?? 0);
        if (h.speed > 1.2 && (!hardest || h.speed > hardest.speed)) hardest = { speed: h.speed, size: tier / LAST };
      }
      g.hits.length = 0;
      if (hardest) playHit(Math.min(1, (hardest.speed - 1.2) / 8), hardest.size);

      const dt = DT_MS / 1000;
      g.sparks = g.sparks.filter((p) => now - p.born < 650);
      for (const p of g.sparks) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 400 * dt;
      }

      let risky = false;
      for (const p of g.pieces.values()) {
        if (now - p.born > 1200 && p.body.position.y - DROP_TIERS[p.tier].r < DANGER_Y) risky = true;
      }
      if (!risky) g.dangerSince = null;
      else if (g.dangerSince === null) g.dangerSince = now;
      else if (now - g.dangerSince > DANGER_MS) {
        g.over = true;
        setOver(true);
        playGameOver();
      }
    };

    const draw = (g: Game, now: number) => {
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);

      // jar
      c.fillStyle = "#fff7fb";
      c.fillRect(WALL, 0, W - WALL * 2, FLOOR);
      c.fillStyle = "#ffd3e2";
      for (let y = 18; y < FLOOR; y += 24) for (let x = 22; x < W - WALL; x += 24) c.fillRect(x, y, 2, 2);
      c.fillStyle = "#f7c6d8";
      c.fillRect(0, 0, WALL, H);
      c.fillRect(W - WALL, 0, WALL, H);
      c.fillRect(0, FLOOR, W, H - FLOOR);

      // danger line: blinks while something is over it
      const warn = g.dangerSince !== null;
      c.strokeStyle = warn && Math.floor(now / 200) % 2 ? "rgba(255,80,120,0.9)" : "rgba(255,107,154,0.35)";
      c.lineWidth = 2;
      c.setLineDash([8, 6]);
      c.beginPath();
      c.moveTo(WALL, DANGER_Y);
      c.lineTo(W - WALL, DANGER_Y);
      c.stroke();
      c.setLineDash([]);

      // aim guide + the piece waiting to drop
      const ready = !g.over && now - g.lastDrop > COOLDOWN_MS;
      if (ready) {
        const r = DROP_TIERS[g.current].r;
        const x = Math.min(Math.max(g.aimX, WALL + r), W - WALL - r);
        c.strokeStyle = "rgba(214,120,160,0.35)";
        c.setLineDash([4, 6]);
        c.beginPath();
        c.moveTo(x, DROP_Y + r);
        c.lineTo(x, FLOOR);
        c.stroke();
        c.setLineDash([]);
        drawPiece(c, g.current, x, DROP_Y);
      }

      for (const p of g.pieces.values()) {
        const age = now - p.born;
        const pop = age < 160 && p.tier > 0 ? 0.7 + (0.3 * age) / 160 : 1;
        drawPiece(c, p.tier, p.body.position.x, p.body.position.y, pop, p.body.angle);
      }

      for (const p of g.sparks) {
        const life = 1 - (now - p.born) / 650;
        c.globalAlpha = Math.max(0, life);
        c.fillStyle = p.color;
        c.beginPath();
        c.arc(p.x, p.y, 2 + 3 * life, 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = 1;
    };

    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const frame = (now: number) => {
      const g = game.current;
      if (g) {
        acc += Math.min(100, now - last);
        while (acc >= DT_MS) {
          if (!g.over) step(g, now);
          acc -= DT_MS;
        }
        draw(g, now);
      }
      last = now;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(init);
      cancelAnimationFrame(raf);
      if (game.current) Matter.Engine.clear(game.current.engine);
    };
  }, []);

  const toBoardX = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return ((e.clientX - rect.left) / rect.width) * W;
  };

  /*
   * Touch: the canvas only claims horizontal gestures (touch-action: pan-y), so swiping up/down
   * still scrolls the page and the browser cancels the pointer. A drop happens only for a press
   * that started on the board and ended without being cancelled or turning into a vertical swipe.
   */
  const press = useRef<{ id: number; x: number; y: number } | null>(null);

  const onPress = (e: PointerEvent<HTMLCanvasElement>) => {
    unlockAudio();
    press.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    if (game.current) game.current.aimX = toBoardX(e);
  };

  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    // A mouse aims just by hovering; a finger aims only while pressed on the board.
    if (e.pointerType !== "mouse" && press.current?.id !== e.pointerId) return;
    if (game.current) game.current.aimX = toBoardX(e);
  };

  const onCancel = () => {
    press.current = null;
  };

  const onDrop = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = press.current;
    press.current = null;
    if (!p || p.id !== e.pointerId) return;
    const dx = Math.abs(e.clientX - p.x);
    const dy = Math.abs(e.clientY - p.y);
    if (dy > 24 && dy > dx) return; // that was a scroll attempt, not a drop
    const g = game.current;
    if (!g || g.over) return;
    const now = performance.now();
    if (now - g.lastDrop < COOLDOWN_MS) return;
    g.aimX = toBoardX(e);
    const tier = g.current;
    const r = DROP_TIERS[tier].r;
    const x = Math.min(Math.max(g.aimX, WALL + r), W - WALL - r);
    addPiece(g, tier, x, DROP_Y, now);
    playDrop();
    g.lastDrop = now;
    g.current = g.next;
    g.next = randomSpawn();
    setNext(g.next);
  };

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 py-3 sm:py-6">
      <header className="mb-2 text-center sm:mb-4">
        <p className="font-jp text-xs tracking-[0.3em] text-[#e46f9b] sm:text-sm">ヘアドロップ</p>
        <h1 className="text-2xl font-semibold text-[#5b3a4b] sm:mt-1 sm:text-3xl">ดรอปกิ๊บ ♡</h1>
        <p className="mt-0.5 text-xs text-[#a17f8f] sm:mt-1 sm:text-sm">
          แตะหรือลากซ้ายขวาบนโหลเพื่อปล่อย รูปเดียวกันชนกันจะรวมร่าง!
        </p>
      </header>

      <div className="mb-2 flex sm:mb-3 items-center justify-between rounded-2xl bg-white/80 px-4 py-2 shadow-sm ring-1 ring-[#f7d6e2]">
        <div>
          <p className="text-xs text-[#a17f8f]">คะแนน</p>
          <p className="text-2xl font-medium text-[#5b3a4b] tabular-nums">{score}</p>
        </div>
        <div className="text-center">
          <p className="text-xs text-[#a17f8f]">สูงสุด</p>
          <p className="text-lg text-[#c2869f] tabular-nums">{best}</p>
        </div>
        <button
          onClick={toggleSound}
          title={sound ? "ปิดเสียง" : "เปิดเสียง"}
          aria-label={sound ? "ปิดเสียง" : "เปิดเสียง"}
          className="rounded-full bg-[#fdeef4] px-2.5 py-1.5 text-lg transition hover:bg-[#fbdde9]"
        >
          {sound ? "🔊" : "🔇"}
        </button>
        <div className="flex items-center gap-2">
          <p className="text-xs text-[#a17f8f]">ต่อไป</p>
          <PieceIcon tier={next} size={36} />
        </div>
      </div>

      {/* Board shrinks to fit the screen height, so on phones the whole game is visible without scrolling. */}
      <div
        className="relative mx-auto"
        style={{ width: "min(100%, 360px, max(220px, calc((100dvh - 230px) * 2 / 3)))" }}
      >
        <canvas
          ref={canvasRef}
          className="block aspect-[360/540] w-full touch-pan-y rounded-2xl shadow-[0_12px_30px_-10px_rgba(214,76,128,0.4)] select-none [-webkit-touch-callout:none] [-webkit-user-select:none]"
          onPointerMove={onMove}
          onPointerDown={onPress}
          onPointerUp={onDrop}
          onPointerCancel={onCancel}
          onPointerLeave={(e) => e.pointerType !== "mouse" && onCancel()}
          onContextMenu={(e) => e.preventDefault()}
        />
        {over && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl bg-white/75 backdrop-blur-[2px]">
            <p className="font-jp text-sm tracking-widest text-[#e46f9b]">ゲームオーバー</p>
            <p className="text-2xl font-semibold text-[#5b3a4b]">ได้ {score} คะแนน</p>
            {score > 0 && score >= best && <p className="text-[#ff6b9a]">✨ สถิติใหม่! ✨</p>}
            <button
              onClick={() => {
                unlockAudio();
                restart();
              }}
              className="rounded-full bg-gradient-to-r from-[#ff6b9a] to-[#ff9a8b] px-8 py-3 font-semibold text-white shadow-[0_8px_20px_-6px_rgba(255,107,154,0.7)] transition active:scale-[0.97]"
            >
              เล่นอีกครั้ง
            </button>
          </div>
        )}
      </div>

    </main>
  );
}
