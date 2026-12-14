"use client";

import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/config/site";

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  pulseSpeed: number;
  depth: number;
  tone: 0 | 1 | 2;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

interface TreeNode {
  t: number; // 0 = top, 1 = base
  angleOffset: number;
  radiusFactor: number;
  kind: "pine" | "ornament" | "star";
  size: number;
  ornamentTone: number;
}

interface WeatherState {
  city: string;
  tempC: number | null;
  condition: string;
}

interface CanvasPalette {
  pine: string;
  pineHighlight: string;
  gold: string;
  berry: string;
  filament: string;
  fireflyTones: [string, string, string];
  star: string;
  halo: string;
}

const LIGHT_PALETTE: CanvasPalette = {
  pine: "#35634f",
  pineHighlight: "#528a6f",
  gold: "#d9a23b",
  berry: "#b85c44",
  filament: "rgba(53, 99, 79, 0.22)",
  fireflyTones: ["#d9a23b", "#b85c44", "#4f856b"],
  star: "#d99b26",
  halo: "rgba(231, 190, 98, 0.30)",
};

const DARK_PALETTE: CanvasPalette = {
  pine: "#4fd1c5",
  pineHighlight: "#99f6e4",
  gold: "#fde68a",
  berry: "#a5b4fc",
  filament: "rgba(79, 209, 197, 0.26)",
  fireflyTones: ["#fde68a", "#4fd1c5", "#a5b4fc"],
  star: "#fef08a",
  halo: "rgba(253, 230, 138, 0.28)",
};

function buildTreeNodes(): TreeNode[] {
  const nodes: TreeNode[] = [];
  const total = 152;
  for (let i = 0; i < total; i++) {
    const t = i / (total - 1);
    const arm = i % 2 === 0 ? 0 : Math.PI;
    const turns = 4.9;
    const angleOffset = arm + t * Math.PI * 2 * turns;
    const isOrnament = i > 8 && i % 9 === 0;
    nodes.push({
      t,
      angleOffset,
      radiusFactor: Math.pow(t, 0.92),
      kind: i === 0 ? "star" : isOrnament ? "ornament" : "pine",
      size: i === 0 ? 5.6 : isOrnament ? 4.3 : 2.3 + (1 - t) * 0.8,
      ornamentTone: i % 18 === 0 ? 1 : 0,
    });
  }
  return nodes;
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerR: number,
  innerR: number,
  rotation: number
) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = rotation + (i * Math.PI) / 4;
    const r = i % 2 === 0 ? outerR : innerR;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Computes smooth 0->1 fade inside canvas boundaries so particles appear
 * organically near the middle and vanish cleanly before touching any frame edge.
 */
function edgeFadeAlpha(x: number, y: number, width: number, height: number): number {
  const padX = Math.min(width * 0.24, 92);
  const padY = Math.min(height * 0.22, 82);
  const ax = smoothstep(14, padX, x) * smoothstep(14, padX, width - x);
  const ay = smoothstep(18, padY, y) * smoothstep(26, padY, height - y);
  return ax * ay;
}

export function SeasonalGreeting() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [sparkCount, setSparkCount] = useState(0);
  const [weather, setWeather] = useState<WeatherState>({
    city: siteConfig.seasonal.cityLabel,
    tempC: null,
    condition: "Summer",
  });

  const pointerRef = useRef({
    x: 0.5,
    y: 0.5,
    anchorX: 0.5,
    anchorYaw: 0,
    active: false,
    yaw: 0,
    pitch: 0,
    baseYaw: 0,
  });
  const sparksRef = useRef<SparkParticle[]>([]);
  const ripplesRef = useRef<Ripple[]>([]);

  useEffect(() => {
    let active = true;
    fetch("/api/weather")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: WeatherState | null) => {
        if (!active || !data) return;
        setWeather({
          city: data.city || siteConfig.seasonal.cityLabel,
          tempC: typeof data.tempC === "number" ? data.tempC : null,
          condition: data.condition || "Summer",
        });
      })
      .catch(() => {
        // Keep friendly fallback
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let palette: CanvasPalette =
      document.documentElement.getAttribute("data-theme") === "dark"
        ? DARK_PALETTE
        : LIGHT_PALETTE;

    const themeObserver = new MutationObserver(() => {
      palette =
        document.documentElement.getAttribute("data-theme") === "dark"
          ? DARK_PALETTE
          : LIGHT_PALETTE;
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const treeNodes = buildTreeNodes();

    let width = stage.clientWidth;
    let height = stage.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = stage.clientWidth;
      height = stage.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);

    const spawnFirefly = (randomY: boolean): Firefly => {
      const depth = 0.4 + Math.random() * 0.65;
      const spreadX = width * (0.18 + Math.random() * 0.64);
      const y = randomY
        ? height * (0.14 + Math.random() * 0.68)
        : height * (0.72 + Math.random() * 0.14);
      return {
        x: spreadX,
        y,
        vx: (Math.random() - 0.5) * 0.24,
        vy: -(0.16 + Math.random() * 0.28) * depth,
        radius: 1.5 + depth * 1.8,
        phase: Math.random() * Math.PI * 2,
        pulseSpeed: 1.1 + Math.random() * 1.6,
        depth,
        tone: Math.floor(Math.random() * 3) as 0 | 1 | 2,
      };
    };

    const fireflies: Firefly[] = Array.from({ length: 48 }, () => spawnFirefly(true));

    let rafId = 0;
    const startTime = performance.now();
    let prevTime = startTime;

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - prevTime) * 0.001);
      prevTime = now;
      const elapsed = (now - startTime) * 0.001;
      const pointer = pointerRef.current;

      // Fully transparent clear with zero rectangular ambient fill
      ctx.clearRect(0, 0, width, height);

      // Full 360-degree 3D yaw + vertical pitch cursor inspection
      if (!reducedMotion) {
        if (pointer.active) {
          const targetYaw = pointer.anchorYaw + (pointer.x - pointer.anchorX) * Math.PI * 2.8;
          const targetPitch = (0.5 - pointer.y) * 0.72;
          pointer.yaw += (targetYaw - pointer.yaw) * 0.12;
          pointer.pitch += (targetPitch - pointer.pitch) * 0.1;
        } else {
          pointer.baseYaw += dt * 0.45;
          pointer.yaw += (pointer.baseYaw - pointer.yaw) * 0.06;
          pointer.pitch += (0 - pointer.pitch) * 0.06;
        }
      }

      const cx = width * 0.5;
      const cy = height * 0.44;
      const px = pointer.x * width;
      const py = pointer.y * height;

      // Rising summer fireflies / golden motes that fade out seamlessly before edges
      for (let i = 0; i < fireflies.length; i++) {
        const fly = fireflies[i];
        if (!reducedMotion) {
          fly.y += fly.vy;
          fly.x += fly.vx + Math.sin(elapsed * 1.05 + fly.phase) * 0.28 * fly.depth;

          if (pointer.active) {
            const dx = px - fly.x;
            const dy = py - fly.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 64 && distSq < 18000) {
              const dist = Math.sqrt(distSq);
              const pull = ((135 - dist) / 135) * 0.34 * fly.depth;
              fly.x += ((-dy / dist) * 0.65 + (dx / dist) * 0.35) * pull;
              fly.y += ((dx / dist) * 0.65 + (dy / dist) * 0.35) * pull;
            }
          }

          if (fly.y < 16 || fly.x < 16 || fly.x > width - 16) {
            fireflies[i] = spawnFirefly(false);
            continue;
          }
        }

        const boundaryAlpha = edgeFadeAlpha(fly.x, fly.y, width, height);
        if (boundaryAlpha <= 0.01) continue;

        const pulse = reducedMotion
          ? 0.7
          : 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(elapsed * fly.pulseSpeed + fly.phase));
        const color = palette.fireflyTones[fly.tone];

        ctx.save();
        ctx.globalAlpha = pulse * 0.3 * boundaryAlpha;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(fly.x, fly.y, fly.radius * 2.9, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = pulse * 0.88 * boundaryAlpha;
        ctx.beginPath();
        ctx.arc(fly.x, fly.y, fly.radius * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // True 3D (yaw + pitch) projection around the tree center for full 360° inspection
      const treeHeight = height * 0.66;
      const maxRadius = Math.min(width * 0.33, 168);
      const fov = 420;
      const cosP = Math.cos(pointer.pitch);
      const sinP = Math.sin(pointer.pitch);

      const projectPoint = (x3: number, y3: number, z3: number) => {
        // Rotate around X axis (camera pitch)
        const py3 = y3 * cosP - z3 * sinP;
        const pz3 = y3 * sinP + z3 * cosP;
        const scale = fov / (fov + pz3 + maxRadius * 0.35);
        return {
          sx: cx + x3 * scale,
          sy: cy + py3 * scale,
          z: pz3,
          scale,
        };
      };

      const projected = treeNodes.map((node) => {
        const theta = node.angleOffset + pointer.yaw;
        const r = maxRadius * node.radiusFactor;
        const x3d = Math.cos(theta) * r;
        const z3d = Math.sin(theta) * r;
        const y3d = (node.t - 0.5) * treeHeight;
        return {
          node,
          ...projectPoint(x3d, y3d, z3d),
        };
      });

      // Harmonic base rings projected in 3D space so they tilt smoothly with the tree
      const ringY = treeHeight * 0.5 + 16;
      ctx.save();
      ctx.strokeStyle = palette.filament;
      ctx.lineWidth = 1;
      for (let ring = 0; ring < 2; ring++) {
        const pulse = reducedMotion ? 0 : Math.sin(elapsed * 1.4 - ring * 1.2) * 5;
        const rx = maxRadius * (0.72 + ring * 0.28) + pulse;
        ctx.beginPath();
        const steps = 40;
        for (let s = 0; s <= steps; s++) {
          const a = (s / steps) * Math.PI * 2;
          const pt = projectPoint(Math.cos(a) * rx, ringY, Math.sin(a) * rx);
          if (s === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.globalAlpha = ring === 0 ? 0.52 : 0.24;
        ctx.stroke();
      }
      ctx.restore();

      // Connect helix arms with delicate hairline ribbons
      for (const armOffset of [0, 1]) {
        ctx.beginPath();
        let started = false;
        for (let i = armOffset; i < projected.length; i += 2) {
          const p = projected[i];
          if (!started) {
            ctx.moveTo(p.sx, p.sy);
            started = true;
          } else {
            ctx.lineTo(p.sx, p.sy);
          }
        }
        ctx.strokeStyle = palette.filament;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // Depth-sorted nodes
      const sorted = [...projected].sort((a, b) => b.z - a.z);
      for (const item of sorted) {
        const depthAlpha = Math.max(0.28, Math.min(1, 0.74 - item.z / (maxRadius * 2.2)));
        const r = item.node.size * item.scale;

        if (item.node.kind === "star") {
          const starPulse = reducedMotion ? 1 : 1 + Math.sin(elapsed * 2.4) * 0.14;
          const haloGrad = ctx.createRadialGradient(
            item.sx,
            item.sy,
            1,
            item.sx,
            item.sy,
            24 * starPulse
          );
          haloGrad.addColorStop(0, palette.halo);
          haloGrad.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = haloGrad;
          ctx.beginPath();
          ctx.arc(item.sx, item.sy, 24 * starPulse, 0, Math.PI * 2);
          ctx.fill();

          ctx.save();
          drawFourPointStar(
            ctx,
            item.sx,
            item.sy,
            12.5 * starPulse,
            3.8 * starPulse,
            reducedMotion ? 0 : elapsed * 0.22 + pointer.yaw * 0.15
          );
          ctx.fillStyle = palette.star;
          ctx.fill();
          ctx.restore();
          continue;
        }

        if (item.node.kind === "ornament") {
          const orbColor = item.node.ornamentTone === 1 ? palette.berry : palette.gold;
          ctx.save();
          ctx.globalAlpha = depthAlpha;
          ctx.fillStyle = orbColor;
          ctx.beginPath();
          ctx.arc(item.sx, item.sy, r * 1.15, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#ffffff";
          ctx.globalAlpha = depthAlpha * 0.65;
          ctx.beginPath();
          ctx.arc(item.sx - r * 0.35, item.sy - r * 0.35, Math.max(0.9, r * 0.28), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          continue;
        }

        ctx.save();
        ctx.globalAlpha = depthAlpha;
        ctx.fillStyle = item.z < 0 ? palette.pineHighlight : palette.pine;
        ctx.beginPath();
        ctx.arc(item.sx, item.sy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Interactive summer ember sparks & starlight ripples (faded near edges too)
      for (let i = ripplesRef.current.length - 1; i >= 0; i--) {
        const rp = ripplesRef.current[i];
        rp.radius += (rp.maxRadius - rp.radius) * 0.08;
        rp.alpha *= 0.93;
        const edgeA = edgeFadeAlpha(rp.x, rp.y, width, height);
        ctx.save();
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.strokeStyle = rp.color;
        ctx.globalAlpha = rp.alpha * edgeA;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
        if (rp.alpha < 0.03) ripplesRef.current.splice(i, 1);
      }

      for (let i = sparksRef.current.length - 1; i >= 0; i--) {
        const sp = sparksRef.current[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy -= 0.02;
        sp.vx *= 0.985;
        sp.life -= 1;
        const alpha = Math.max(0, sp.life / sp.maxLife) * edgeFadeAlpha(sp.x, sp.y, width, height);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * (0.4 + 0.6 * (sp.life / sp.maxLife)), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (sp.life <= 0) sparksRef.current.splice(i, 1);
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    if (reducedMotion) {
      renderFrame(startTime);
    } else {
      rafId = requestAnimationFrame(renderFrame);
    }

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      themeObserver.disconnect();
    };
  }, []);

  const spawnBurst = (clientX: number, clientY: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const colors = isDark
      ? ["#fde68a", "#4fd1c5", "#a5b4fc"]
      : ["#d9a23b", "#b85c44", "#35634f"];

    ripplesRef.current.push({
      x,
      y,
      radius: 4,
      maxRadius: 76,
      alpha: 0.72,
      color: colors[0],
    });

    for (let i = 0; i < 20; i++) {
      const angle = (Math.PI * 2 * i) / 20 + (Math.random() - 0.5) * 0.35;
      const speed = 0.8 + Math.random() * 2.2;
      sparksRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.45,
        life: 36 + Math.floor(Math.random() * 24),
        maxLife: 60,
        size: 1.8 + Math.random() * 2.2,
        color: colors[i % colors.length],
      });
    }
    setSparkCount((n) => n + 1);
  };

  const weatherText =
    weather.tempC !== null
      ? `${weather.city} · ${weather.tempC}°C · ${weather.condition}`
      : `${weather.city} · ${weather.condition}`;

  return (
    <div
      ref={stageRef}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        if (!pointerRef.current.active) {
          pointerRef.current.anchorX = nx;
          pointerRef.current.anchorYaw = pointerRef.current.yaw;
        }
        pointerRef.current.x = nx;
        pointerRef.current.y = ny;
        pointerRef.current.active = true;
      }}
      onPointerLeave={() => {
        pointerRef.current.baseYaw = pointerRef.current.yaw;
        pointerRef.current.active = false;
      }}
      onClick={(e) => spawnBurst(e.clientX, e.clientY)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          const rect = e.currentTarget.getBoundingClientRect();
          spawnBurst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.35);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`${weatherText}. ${siteConfig.seasonal.headline} Move cursor to rotate tree 360 degrees or click to spark.`}
      className="group relative mx-auto h-[29rem] w-full max-w-[40rem] cursor-grab select-none active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)] sm:h-[33.5rem]"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{
          maskImage:
            "radial-gradient(ellipse 78% 82% at 50% 47%, black 58%, transparent 98%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 78% 82% at 50% 47%, black 58%, transparent 98%)",
        }}
      />

      {/* Minimal Weather Readout in Top-Right */}
      <div className="pointer-events-none relative z-10 flex items-center justify-end px-2 pt-1">
        <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[var(--ink-3)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] opacity-80" />
          <span>{weatherText}</span>
        </span>
      </div>

      {/* Seamless Bottom Greeting Typography */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-2 pb-1 text-center sm:text-left">
        <p className="font-hand text-2xl leading-snug text-[var(--ink)] sm:text-[1.75rem]">
          {siteConfig.seasonal.headline}
        </p>
        <div className="mt-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-mono text-[11px] text-[var(--ink-3)] sm:justify-between">
          <span>{siteConfig.seasonal.hint}</span>
          {sparkCount > 0 && (
            <span className="text-[var(--accent)]">
              ✦ {sparkCount} {sparkCount === 1 ? "wish" : "wishes"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
