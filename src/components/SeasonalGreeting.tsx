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
  auroraA: string;
  auroraB: string;
  pine: string;
  pineHighlight: string;
  gold: string;
  berry: string;
  filament: string;
  fireflyTones: [string, string, string];
  star: string;
  halo: string;
  constellation: string;
}

const LIGHT_PALETTE: CanvasPalette = {
  auroraA: "rgba(231, 190, 98, 0.22)",
  auroraB: "rgba(53, 99, 79, 0.12)",
  pine: "#35634f",
  pineHighlight: "#528a6f",
  gold: "#d9a23b",
  berry: "#b85c44",
  filament: "rgba(53, 99, 79, 0.20)",
  fireflyTones: ["#d9a23b", "#b85c44", "#4f856b"],
  star: "#d99b26",
  halo: "rgba(231, 190, 98, 0.36)",
  constellation: "rgba(53, 99, 79, 0.22)",
};

const DARK_PALETTE: CanvasPalette = {
  auroraA: "rgba(79, 209, 197, 0.20)",
  auroraB: "rgba(253, 230, 138, 0.14)",
  pine: "#4fd1c5",
  pineHighlight: "#99f6e4",
  gold: "#fde68a",
  berry: "#a5b4fc",
  filament: "rgba(79, 209, 197, 0.24)",
  fireflyTones: ["#fde68a", "#4fd1c5", "#a5b4fc"],
  star: "#fef08a",
  halo: "rgba(253, 230, 138, 0.34)",
  constellation: "rgba(165, 180, 252, 0.28)",
};

// Southern Cross (Crux) constellation normalized points in upper-left summer sky
const SOUTHERN_CROSS: Array<[number, number, number]> = [
  [0.18, 0.12, 3.0], // Gamma Crucis (top)
  [0.14, 0.22, 2.6], // Beta Crucis (left)
  [0.24, 0.20, 2.8], // Delta Crucis (right)
  [0.19, 0.34, 3.4], // Alpha Crucis (bottom, brightest)
  [0.22, 0.27, 1.8], // Epsilon Crucis (inner)
];

function buildTreeNodes(): TreeNode[] {
  const nodes: TreeNode[] = [];
  const total = 148;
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
    active: false,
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

    // Buoyant Australian summer fireflies & golden sunlit motes drifting upward
    const fireflies: Firefly[] = Array.from({ length: 54 }, (_, i) => {
      const depth = 0.4 + (i % 5) * 0.15;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: -(0.18 + Math.random() * 0.34) * depth,
        radius: 1.5 + depth * 1.9,
        phase: Math.random() * Math.PI * 2,
        pulseSpeed: 1.2 + Math.random() * 1.8,
        depth,
        tone: (i % 3) as 0 | 1 | 2,
      };
    });

    let rafId = 0;
    let startTime = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = (now - startTime) * 0.001;
      const pointer = pointerRef.current;

      // Clear transparently so the artwork blends directly with the page background
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.52;
      const auraY = height * 0.44 + Math.sin(elapsed * 0.55) * 10;

      // Soft radial summer glow that fades to zero before canvas edges
      const g1 = ctx.createRadialGradient(
        cx - width * 0.08,
        auraY - 24,
        8,
        cx - width * 0.08,
        auraY - 24,
        Math.min(width, height) * 0.48
      );
      g1.addColorStop(0, palette.auroraA);
      g1.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      const g2 = ctx.createRadialGradient(
        cx + width * 0.1,
        auraY + 34,
        8,
        cx + width * 0.1,
        auraY + 34,
        Math.min(width, height) * 0.46
      );
      g2.addColorStop(0, palette.auroraB);
      g2.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);

      // Subtle Southern Cross constellation in upper summer sky
      const parallaxX = pointer.active ? (pointer.x - 0.5) * 20 : 0;
      const parallaxY = pointer.active ? (pointer.y - 0.5) * 12 : 0;

      ctx.save();
      ctx.strokeStyle = palette.constellation;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(SOUTHERN_CROSS[0][0] * width + parallaxX * 0.3, SOUTHERN_CROSS[0][1] * height);
      ctx.lineTo(SOUTHERN_CROSS[3][0] * width + parallaxX * 0.3, SOUTHERN_CROSS[3][1] * height);
      ctx.moveTo(SOUTHERN_CROSS[1][0] * width + parallaxX * 0.3, SOUTHERN_CROSS[1][1] * height);
      ctx.lineTo(SOUTHERN_CROSS[2][0] * width + parallaxX * 0.3, SOUTHERN_CROSS[2][1] * height);
      ctx.stroke();

      for (let i = 0; i < SOUTHERN_CROSS.length; i++) {
        const [nx, ny, size] = SOUTHERN_CROSS[i];
        const sx = nx * width + parallaxX * 0.3;
        const sy = ny * height + parallaxY * 0.25;
        const twinkle = reducedMotion ? 0.75 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(elapsed * 1.9 + i * 1.4));
        ctx.globalAlpha = twinkle;
        drawFourPointStar(ctx, sx, sy, size * 1.7, size * 0.45, 0);
        ctx.fillStyle = palette.star;
        ctx.fill();
      }
      ctx.restore();

      // Update & draw rising summer fireflies & golden sunlit motes
      const px = pointer.x * width;
      const py = pointer.y * height;

      for (const fly of fireflies) {
        if (!reducedMotion) {
          fly.y += fly.vy;
          fly.x += fly.vx + Math.sin(elapsed * 1.1 + fly.phase) * 0.32 * fly.depth;

          // Gentle warm attraction / swirl near cursor
          if (pointer.active) {
            const dx = px - fly.x;
            const dy = py - fly.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 64 && distSq < 18000) {
              const dist = Math.sqrt(distSq);
              const pull = ((135 - dist) / 135) * 0.38 * fly.depth;
              // Tangential swirl + subtle draw
              fly.x += ((-dy / dist) * 0.65 + (dx / dist) * 0.35) * pull;
              fly.y += ((dx / dist) * 0.65 + (dy / dist) * 0.35) * pull;
            }
          }

          if (fly.y < -12) {
            fly.y = height + 12;
            fly.x = Math.random() * width;
          }
          if (fly.x > width + 12) fly.x = -12;
          if (fly.x < -12) fly.x = width + 12;
        }

        const pulse = reducedMotion
          ? 0.7
          : 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(elapsed * fly.pulseSpeed + fly.phase));
        const color = palette.fireflyTones[fly.tone];

        // Soft glowing firefly aura
        ctx.save();
        ctx.globalAlpha = pulse * 0.32;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(fly.x, fly.y, fly.radius * 3.1, 0, Math.PI * 2);
        ctx.fill();

        // Crisp luminous core
        ctx.globalAlpha = pulse * 0.9;
        ctx.beginPath();
        ctx.arc(fly.x, fly.y, fly.radius * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Larger 3D parametric Scandinavian pine helix
      const treeTop = height * 0.09;
      const treeHeight = height * 0.67;
      const maxRadius = Math.min(width * 0.33, 168);
      const fov = 380;
      const rotSpeed = reducedMotion ? 0 : elapsed * 0.45;

      const projected = treeNodes.map((node) => {
        const theta = node.angleOffset + rotSpeed;
        const r = maxRadius * node.radiusFactor;
        const x3d = Math.cos(theta) * r;
        const z3d = Math.sin(theta) * r;
        const y2d = treeTop + node.t * treeHeight;
        const scale = fov / (fov + z3d + maxRadius * 0.38);
        return {
          node,
          sx: cx + x3d * scale + parallaxX * (1 - node.t * 0.35),
          sy: y2d + z3d * 0.09 + parallaxY * 0.25,
          z: z3d,
          scale,
        };
      });

      // Harmonic ripple rings beneath the tree
      const baseY = treeTop + treeHeight + 18 + parallaxY * 0.25;
      ctx.save();
      ctx.strokeStyle = palette.filament;
      ctx.lineWidth = 1;
      for (let ring = 0; ring < 2; ring++) {
        const pulse = reducedMotion ? 0 : Math.sin(elapsed * 1.4 - ring * 1.2) * 5;
        const rx = maxRadius * (0.72 + ring * 0.28) + pulse;
        ctx.beginPath();
        ctx.ellipse(cx + parallaxX * 0.65, baseY, rx, rx * 0.19, 0, 0, Math.PI * 2);
        ctx.globalAlpha = ring === 0 ? 0.55 : 0.25;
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
            32 * starPulse
          );
          haloGrad.addColorStop(0, palette.halo);
          haloGrad.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = haloGrad;
          ctx.beginPath();
          ctx.arc(item.sx, item.sy, 32 * starPulse, 0, Math.PI * 2);
          ctx.fill();

          ctx.save();
          drawFourPointStar(
            ctx,
            item.sx,
            item.sy,
            12.5 * starPulse,
            3.8 * starPulse,
            reducedMotion ? 0 : elapsed * 0.22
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

      // Interactive summer ember sparks & starlight ripples
      for (let i = ripplesRef.current.length - 1; i >= 0; i--) {
        const rp = ripplesRef.current[i];
        rp.radius += (rp.maxRadius - rp.radius) * 0.08;
        rp.alpha *= 0.93;
        ctx.save();
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.strokeStyle = rp.color;
        ctx.globalAlpha = rp.alpha;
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
        const alpha = Math.max(0, sp.life / sp.maxLife);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (sp.life <= 0) sparksRef.current.splice(i, 1);
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    startTime = performance.now();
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
      maxRadius: 84,
      alpha: 0.75,
      color: colors[0],
    });

    for (let i = 0; i < 22; i++) {
      const angle = (Math.PI * 2 * i) / 22 + (Math.random() - 0.5) * 0.35;
      const speed = 0.8 + Math.random() * 2.5;
      sparksRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.5,
        life: 40 + Math.floor(Math.random() * 26),
        maxLife: 66,
        size: 1.9 + Math.random() * 2.4,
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
        pointerRef.current.x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        pointerRef.current.y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        pointerRef.current.active = true;
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
      onClick={(e) => spawnBurst(e.clientX, e.clientY)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          const rect = e.currentTarget.getBoundingClientRect();
          spawnBurst(rect.left + rect.width * 0.52, rect.top + rect.height * 0.35);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`${weatherText}. ${siteConfig.seasonal.headline} Click to spark summer fireflies.`}
      className="group relative mx-auto h-[29rem] w-full max-w-[40rem] cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)] sm:h-[33.5rem]"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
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
