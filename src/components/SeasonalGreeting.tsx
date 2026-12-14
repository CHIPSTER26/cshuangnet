"use client";

import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/config/site";

interface Snowflake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
  depth: number;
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

interface CanvasPalette {
  bgTop: string;
  bgBottom: string;
  auroraA: string;
  auroraB: string;
  pine: string;
  pineHighlight: string;
  gold: string;
  berry: string;
  filament: string;
  snow: string;
  star: string;
  halo: string;
  dark: boolean;
}

const LIGHT_PALETTE: CanvasPalette = {
  bgTop: "#fdfbf6",
  bgBottom: "#eef3ec",
  auroraA: "rgba(53, 99, 79, 0.12)",
  auroraB: "rgba(231, 190, 98, 0.16)",
  pine: "#35634f",
  pineHighlight: "#548a70",
  gold: "#d9a23b",
  berry: "#b85c44",
  filament: "rgba(53, 99, 79, 0.18)",
  snow: "rgba(53, 99, 79, 0.42)",
  star: "#d99b26",
  halo: "rgba(231, 190, 98, 0.28)",
  dark: false,
};

const DARK_PALETTE: CanvasPalette = {
  bgTop: "#09111a",
  bgBottom: "#0f1c29",
  auroraA: "rgba(79, 209, 197, 0.22)",
  auroraB: "rgba(165, 180, 252, 0.20)",
  pine: "#4fd1c5",
  pineHighlight: "#99f6e4",
  gold: "#fde68a",
  berry: "#a5b4fc",
  filament: "rgba(79, 209, 197, 0.24)",
  snow: "rgba(220, 229, 238, 0.65)",
  star: "#fef08a",
  halo: "rgba(79, 209, 197, 0.30)",
  dark: true,
};

function buildTreeNodes(): TreeNode[] {
  const nodes: TreeNode[] = [];
  const total = 132;
  for (let i = 0; i < total; i++) {
    const t = i / (total - 1);
    const arm = i % 2 === 0 ? 0 : Math.PI;
    const turns = 4.6;
    const angleOffset = arm + t * Math.PI * 2 * turns;
    const isOrnament = i > 8 && i % 9 === 0;
    nodes.push({
      t,
      angleOffset,
      radiusFactor: Math.pow(t, 0.92),
      kind: i === 0 ? "star" : isOrnament ? "ornament" : "pine",
      size: i === 0 ? 5 : isOrnament ? 3.8 : 2.1 + (1 - t) * 0.7,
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
  const cardRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [sparkCount, setSparkCount] = useState(0);
  const pointerRef = useRef({
    x: 0.5,
    y: 0.5,
    active: false,
    tiltX: 0,
    tiltY: 0,
    targetTiltX: 0,
    targetTiltY: 0,
  });
  const sparksRef = useRef<SparkParticle[]>([]);
  const ripplesRef = useRef<Ripple[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const card = cardRef.current;
    if (!canvas || !card) return;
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

    let width = card.clientWidth;
    let height = card.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = card.clientWidth;
      height = card.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(card);

    const flakes: Snowflake[] = Array.from({ length: 58 }, (_, i) => {
      const depth = 0.35 + (i % 5) * 0.16;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vy: (0.28 + Math.random() * 0.45) * depth,
        vx: (Math.random() - 0.5) * 0.25,
        radius: 1.1 + depth * 1.9,
        alpha: 0.25 + depth * 0.45,
        phase: Math.random() * Math.PI * 2,
        depth,
      };
    });

    let rafId = 0;
    let startTime = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = (now - startTime) * 0.001;
      const pointer = pointerRef.current;

      // Smooth 3D card spring tilt (only when not reduced-motion)
      if (!reducedMotion) {
        pointer.tiltX += (pointer.targetTiltX - pointer.tiltX) * 0.08;
        pointer.tiltY += (pointer.targetTiltY - pointer.tiltY) * 0.08;
        card.style.transform = `perspective(1100px) rotateX(${pointer.tiltX.toFixed(2)}deg) rotateY(${pointer.tiltY.toFixed(2)}deg)`;
        card.style.setProperty("--mx", `${(pointer.x * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${(pointer.y * 100).toFixed(1)}%`);
      }

      // Background gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, palette.bgTop);
      bgGrad.addColorStop(1, palette.bgBottom);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Soft seasonal aurora / parchment ambient glow
      const cx = width * 0.5;
      const auroraY = height * 0.36 + Math.sin(elapsed * 0.65) * 10;
      const g1 = ctx.createRadialGradient(
        cx - width * 0.14,
        auroraY,
        10,
        cx - width * 0.14,
        auroraY,
        width * 0.55
      );
      g1.addColorStop(0, palette.auroraA);
      g1.addColorStop(1, "transparent");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      const g2 = ctx.createRadialGradient(
        cx + width * 0.16,
        auroraY + 28,
        10,
        cx + width * 0.16,
        auroraY + 28,
        width * 0.52
      );
      g2.addColorStop(0, palette.auroraB);
      g2.addColorStop(1, "transparent");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);

      // Update & draw depth-layered snowflakes with gentle cursor swirl
      const px = pointer.x * width;
      const py = pointer.y * height;

      for (const flake of flakes) {
        if (!reducedMotion) {
          flake.y += flake.vy;
          flake.x += flake.vx + Math.sin(elapsed * 0.9 + flake.phase) * 0.22 * flake.depth;

          if (pointer.active) {
            const dx = flake.x - px;
            const dy = flake.y - py;
            const distSq = dx * dx + dy * dy;
            if (distSq > 1 && distSq < 9500) {
              const dist = Math.sqrt(distSq);
              const push = ((98 - dist) / 98) * 0.95 * flake.depth;
              flake.x += (dx / dist) * push;
              flake.y += (dy / dist) * push * 0.45;
            }
          }

          if (flake.y > height + 8) {
            flake.y = -8;
            flake.x = Math.random() * width;
          }
          if (flake.x > width + 10) flake.x = -10;
          if (flake.x < -10) flake.x = width + 10;
        }

        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fillStyle = palette.snow;
        ctx.globalAlpha = flake.alpha;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 3D parametric Scandinavian pine helix
      const treeTop = height * 0.19;
      const treeHeight = height * 0.53;
      const maxRadius = Math.min(width * 0.25, 118);
      const fov = 340;
      const rotSpeed = reducedMotion ? 0 : elapsed * 0.48;
      const parallaxX = pointer.active ? (pointer.x - 0.5) * 16 : 0;

      const projected = treeNodes.map((node) => {
        const theta = node.angleOffset + rotSpeed;
        const r = maxRadius * node.radiusFactor;
        const x3d = Math.cos(theta) * r;
        const z3d = Math.sin(theta) * r;
        const y2d = treeTop + node.t * treeHeight;
        const scale = fov / (fov + z3d + maxRadius * 0.4);
        return {
          node,
          sx: cx + x3d * scale + parallaxX * (1 - node.t * 0.3),
          sy: y2d + z3d * 0.08,
          z: z3d,
          scale,
        };
      });

      // Delicate harmonic ground ring beneath tree
      const baseY = treeTop + treeHeight + 16;
      ctx.save();
      ctx.strokeStyle = palette.filament;
      ctx.lineWidth = 1;
      for (let ring = 0; ring < 2; ring++) {
        const pulse = reducedMotion ? 0 : Math.sin(elapsed * 1.4 - ring * 1.2) * 4;
        const rx = maxRadius * (0.72 + ring * 0.28) + pulse;
        ctx.beginPath();
        ctx.ellipse(cx + parallaxX * 0.65, baseY, rx, rx * 0.2, 0, 0, Math.PI * 2);
        ctx.globalAlpha = ring === 0 ? 0.6 : 0.3;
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
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }

      // Painter's sort (back to front) for crisp 3D depth
      const sorted = [...projected].sort((a, b) => b.z - a.z);
      for (const item of sorted) {
        const depthAlpha = Math.max(0.28, Math.min(1, 0.72 - item.z / (maxRadius * 2.2)));
        const r = item.node.size * item.scale;

        if (item.node.kind === "star") {
          const starPulse = reducedMotion ? 1 : 1 + Math.sin(elapsed * 2.6) * 0.14;
          const haloGrad = ctx.createRadialGradient(
            item.sx,
            item.sy,
            1,
            item.sx,
            item.sy,
            26 * starPulse
          );
          haloGrad.addColorStop(0, palette.halo);
          haloGrad.addColorStop(1, "transparent");
          ctx.fillStyle = haloGrad;
          ctx.beginPath();
          ctx.arc(item.sx, item.sy, 26 * starPulse, 0, Math.PI * 2);
          ctx.fill();

          ctx.save();
          drawFourPointStar(
            ctx,
            item.sx,
            item.sy,
            10.5 * starPulse,
            3.2 * starPulse,
            reducedMotion ? 0 : elapsed * 0.25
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

          // Soft specular glint
          ctx.fillStyle = "#ffffff";
          ctx.globalAlpha = depthAlpha * 0.65;
          ctx.beginPath();
          ctx.arc(item.sx - r * 0.35, item.sy - r * 0.35, Math.max(0.8, r * 0.28), 0, Math.PI * 2);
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

      // Interactive ember sparks & starlight ripples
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
        sp.vy -= 0.018; // embers float gently upward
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
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const colors = isDark
      ? ["#4fd1c5", "#a5b4fc", "#fde68a"]
      : ["#35634f", "#d9a23b", "#b85c44"];

    ripplesRef.current.push({
      x,
      y,
      radius: 4,
      maxRadius: 72,
      alpha: 0.75,
      color: colors[1],
    });

    for (let i = 0; i < 20; i++) {
      const angle = (Math.PI * 2 * i) / 20 + (Math.random() - 0.5) * 0.35;
      const speed = 0.8 + Math.random() * 2.4;
      sparksRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.4,
        life: 38 + Math.floor(Math.random() * 24),
        maxLife: 62,
        size: 1.8 + Math.random() * 2.2,
        color: colors[i % colors.length],
      });
    }
    setSparkCount((n) => n + 1);
  };

  return (
    <div className="relative mx-auto w-full max-w-[33rem]">
      {/* Soft ambient ground shadow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 -bottom-7 top-12 -z-10 rounded-full bg-black/14 blur-3xl dark:bg-black/75"
      />

      <div
        ref={cardRef}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
          pointerRef.current.x = nx;
          pointerRef.current.y = ny;
          pointerRef.current.active = true;
          pointerRef.current.targetTiltY = (nx - 0.5) * 7.5;
          pointerRef.current.targetTiltX = (0.5 - ny) * 7.5;
        }}
        onPointerLeave={() => {
          pointerRef.current.active = false;
          pointerRef.current.targetTiltX = 0;
          pointerRef.current.targetTiltY = 0;
        }}
        onClick={(e) => spawnBurst(e.clientX, e.clientY)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            const rect = e.currentTarget.getBoundingClientRect();
            spawnBurst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.34);
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={`${siteConfig.seasonal.badge}. ${siteConfig.seasonal.headline} Click to spark holiday snow.`}
        className="float-surface group relative h-[25.5rem] w-full cursor-pointer select-none overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)] sm:h-[29rem]"
        style={{ willChange: "transform" }}
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
        />

        {/* Cursor-following optical spotlight sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(360px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.14), transparent 70%)",
          }}
        />

        {/* Minimal Top Metadata */}
        <div className="pointer-events-none relative z-10 flex items-center justify-between px-5 pt-4 sm:px-6 sm:pt-5">
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 font-mono text-[11px] font-medium tracking-wide text-[var(--accent)] backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
            {siteConfig.seasonal.badge}
          </span>
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-3)]">
            {siteConfig.seasonal.locationLabel}
          </span>
        </div>

        {/* Bottom Editorial Greeting Overlay */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[var(--surface)]/92 via-[var(--surface)]/55 to-transparent px-5 pb-5 pt-10 sm:px-6 sm:pb-6">
          <p className="font-hand text-2xl leading-snug text-[var(--ink)] sm:text-[1.7rem]">
            {siteConfig.seasonal.headline}
          </p>
          <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] text-[var(--ink-3)]">
            <span>{siteConfig.seasonal.hint}</span>
            {sparkCount > 0 && (
              <span className="text-[var(--accent)]">
                ✦ {sparkCount} {sparkCount === 1 ? "wish" : "wishes"}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
