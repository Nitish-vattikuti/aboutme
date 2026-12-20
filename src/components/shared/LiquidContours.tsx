import { useEffect, useRef } from "react";
import { FluidSim } from "@/lib/fluidEngine";

/**
 * Global seamless liquid experience:
 * 1. 60fps WebGL2 Navier-Stokes laminar fluid simulation across the full viewport
 *    (crisp anti-aliased pale warm-stone swirls just like landonorris.com).
 * 2. Organic morphing topographic contour loops reacting fluidly to the cursor.
 */
interface BlobConfig {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  rot: number;
  speed: number;
  phase: number;
  stroke: string;
  opacity: number;
  strokeWidth: number;
  wobble: number;
}

const BLOBS: BlobConfig[] = [
  { cx: 210, cy: 260, rx: 300, ry: 185, rot: -0.35, speed: 0.00078, phase: 0.2, stroke: "#111210", opacity: 0.095, strokeWidth: 1.05, wobble: 0.15 },
  { cx: 210, cy: 260, rx: 200, ry: 118, rot: -0.35, speed: 0.00086, phase: 0.8, stroke: "#111210", opacity: 0.08, strokeWidth: 1, wobble: 0.17 },
  { cx: 210, cy: 260, rx: 108, ry: 64, rot: -0.35, speed: 0.00095, phase: 1.4, stroke: "#9CBF00", opacity: 0.28, strokeWidth: 1.25, wobble: 0.19 },

  { cx: 1210, cy: 360, rx: 330, ry: 200, rot: 0.42, speed: 0.00072, phase: 2.1, stroke: "#111210", opacity: 0.095, strokeWidth: 1.05, wobble: 0.16 },
  { cx: 1210, cy: 360, rx: 222, ry: 128, rot: 0.42, speed: 0.00082, phase: 2.9, stroke: "#111210", opacity: 0.075, strokeWidth: 1, wobble: 0.18 },
  { cx: 1210, cy: 360, rx: 122, ry: 66, rot: 0.42, speed: 0.0009, phase: 3.5, stroke: "#111210", opacity: 0.065, strokeWidth: 0.95, wobble: 0.19 },

  { cx: 710, cy: 760, rx: 375, ry: 165, rot: -0.14, speed: 0.00068, phase: 4.2, stroke: "#111210", opacity: 0.08, strokeWidth: 1.05, wobble: 0.14 },
  { cx: 710, cy: 760, rx: 235, ry: 98, rot: -0.14, speed: 0.0008, phase: 4.9, stroke: "#9CBF00", opacity: 0.22, strokeWidth: 1.2, wobble: 0.16 },
];

const DISPLAY_VERT = `#version 300 es
precision highp float;
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

/* Razor-sharp anti-aliased laminar fluid swirl on light background */
const BG_DISPLAY_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uDye;
void main() {
  float d = texture(uDye, vUv).r;
  // Crisp analytical liquid edge (no blurry oval softness, no fwidth flicker)
  float fill = smoothstep(0.155, 0.165, d);
  float rim = smoothstep(0.155, 0.19, d) * (1.0 - smoothstep(0.19, 0.25, d));
  vec3 stoneCol = vec3(0.84, 0.84, 0.80);
  vec3 limeRim  = vec3(0.82, 1.0, 0.0);
  vec3 col = mix(stoneCol, limeRim, rim * 0.2);
  float alpha = fill * 0.42;
  fragColor = vec4(col, alpha);
}`;

const buildInteractiveLoop = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rotRad: number,
  t: number,
  phase: number,
  wobble: number,
  mx: number,
  my: number,
  mSpeed: number,
  mActive: boolean,
  points = 28
): string => {
  const pts: { x: number; y: number }[] = [];
  const cosR = Math.cos(rotRad);
  const sinR = Math.sin(rotRad);
  const influenceRadius = 250;

  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    const n1 = Math.sin(a * 2 + t + phase) * wobble;
    const n2 = Math.cos(a * 3 - t * 0.9 + phase * 1.4) * (wobble * 0.55);
    const n3 = Math.sin(a * 5 + t * 0.52) * (wobble * 0.24);
    const scale = 1 + n1 + n2 + n3;

    const lx = Math.cos(a) * rx * scale;
    const ly = Math.sin(a) * ry * scale;
    let x = cx + lx * cosR - ly * sinR;
    let y = cy + lx * sinR + ly * cosR;

    if (mActive) {
      const dx = x - mx;
      const dy = y - my;
      const dist = Math.hypot(dx, dy);
      if (dist < influenceRadius && dist > 1) {
        const falloff = 1 - dist / influenceRadius;
        const smooth = falloff * falloff * (3 - 2 * falloff);
        const push = (40 + Math.min(34, mSpeed * 1.2)) * smooth;
        x += (dx / dist) * push;
        y += (dy / dist) * push;
      }
    }
    pts.push({ x, y });
  }

  let d = "";
  for (let i = 0; i < pts.length; i++) {
    const p0 = pts[i];
    const p1 = pts[(i + 1) % pts.length];
    const midX = (p0.x + p1.x) / 2;
    const midY = (p0.y + p1.y) / 2;
    if (i === 0) {
      const prev = pts[pts.length - 1];
      d += `M ${((prev.x + p0.x) / 2).toFixed(1)} ${((prev.y + p0.y) / 2).toFixed(1)} `;
    }
    d += `Q ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)} `;
  }
  return d + "Z";
};

const LiquidContours = () => {
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);

  useEffect(() => {
    const canvas = glCanvasRef.current;
    let sim: FluidSim | null = null;
    let displayProg: WebGLProgram | null = null;

    const isMobile = window.innerWidth < 768;
    if (canvas) {
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5);
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));

      sim = FluidSim.create(canvas, {
        simResolution: isMobile ? 96 : 128,
        dyeResolution: isMobile ? 256 : 512,
        velocityDissipation: 0.955,
        dyeDissipation: 0.938,
        curl: 9,
        pressureIterations: isMobile ? 10 : 14,
        splatRadius: isMobile ? 0.0024 : 0.0018,
        splatForce: 1850,
        aspectRatio: window.innerWidth / Math.max(1, window.innerHeight),
      });

      if (sim) {
        displayProg = sim.compileProgram(DISPLAY_VERT, BG_DISPLAY_FRAG);
      }
    }

    const onResize = () => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.25 : 1.5);
      const nw = Math.max(1, Math.floor(window.innerWidth * dpr));
      const nh = Math.max(1, Math.floor(window.innerHeight * dpr));
      // Ignore small mobile URL-bar height shifts to prevent WebGL backbuffer wipe flicker
      if (Math.abs(nw - canvas.width) > 4 || Math.abs(nh - canvas.height) > 140) {
        canvas.width = nw;
        canvas.height = nh;
      }
    };
    window.addEventListener("resize", onResize);

    let scrollY = window.scrollY;
    const onScroll = () => {
      scrollY = window.scrollY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const targetMouse = { x: 0.5, y: 0.5, prevX: 0.5, prevY: 0.5, hasInit: false, active: false };
    const svgMouse = { x: 720, y: 450, vx: 0, vy: 0 };

    const injectAt = (clientX: number, clientY: number) => {
      const nx = clientX / Math.max(1, window.innerWidth);
      const ny = 1.0 - clientY / Math.max(1, window.innerHeight);

      if (!targetMouse.hasInit) {
        targetMouse.prevX = nx;
        targetMouse.prevY = ny;
        targetMouse.hasInit = true;
      }

      if (sim) {
        const dx = nx - targetMouse.prevX;
        const dy = ny - targetMouse.prevY;
        const dist = Math.hypot(dx, dy);
        const steps = Math.min(6, Math.max(1, Math.ceil(dist * 90)));
        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          const sx = targetMouse.prevX + dx * t;
          const sy = targetMouse.prevY + dy * t;
          sim.splat(sx, sy, (dx / steps) * 1.1, (dy / steps) * 1.1, 0.62 / steps);
        }
      }

      targetMouse.prevX = nx;
      targetMouse.prevY = ny;
      targetMouse.x = nx;
      targetMouse.y = ny;
      targetMouse.active = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return; // Handled cleanly by touchstart/touchmove
      injectAt(e.clientX, e.clientY);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (!e.touches.length) return;
      const touch = e.touches[0];
      targetMouse.prevX = touch.clientX / Math.max(1, window.innerWidth);
      targetMouse.prevY = 1.0 - touch.clientY / Math.max(1, window.innerHeight);
      targetMouse.hasInit = true;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!e.touches.length) return;
      const touch = e.touches[0];
      injectAt(touch.clientX, touch.clientY);
    };

    const onTouchEnd = () => {
      targetMouse.hasInit = false;
      targetMouse.active = false;
    };

    const onPointerLeave = () => {
      targetMouse.active = false;
      targetMouse.hasInit = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);

    let rafId = 0;
    let lastTime = performance.now();

    const render = (time: number) => {
      const dt = Math.min(0.025, Math.max(0.008, (time - lastTime) / 1000));
      lastTime = time;

      // 1. Step & render WebGL2 Navier-Stokes background fluid
      if (sim && displayProg) {
        sim.step(dt);
        const gl = sim.gl;
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(displayProg);
        gl.uniform1i(gl.getUniformLocation(displayProg, "uDye"), 0);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, sim.dye.read.texture);
        sim.blit(null);
      }

      // 2. Smoothly update organic topographic contour loops
      const txSvg = targetMouse.x * 1440;
      const tySvg = (1 - targetMouse.y) * 900;
      const prevSvgX = svgMouse.x;
      const prevSvgY = svgMouse.y;
      svgMouse.x += (txSvg - svgMouse.x) * 0.14;
      svgMouse.y += (tySvg - svgMouse.y) * 0.14;
      const svgSpeed = Math.hypot(svgMouse.x - prevSvgX, svgMouse.y - prevSvgY);

      const scrollShift = (scrollY * 0.065) % 240;
      for (let i = 0; i < BLOBS.length; i++) {
        const el = pathRefs.current[i];
        if (!el) continue;
        const b = BLOBS[i];
        const t = time * b.speed;
        const yOff = Math.sin(t * 0.72 + b.phase) * 20 - scrollShift * 0.35;
        const xOff = Math.cos(t * 0.58 + b.phase) * 22;
        const d = buildInteractiveLoop(
          b.cx + xOff,
          b.cy + yOff,
          b.rx,
          b.ry,
          b.rot + Math.sin(t * 0.32) * 0.08,
          t,
          b.phase,
          b.wobble,
          svgMouse.x,
          svgMouse.y,
          svgSpeed,
          targetMouse.active
        );
        el.setAttribute("d", d);
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      document.removeEventListener("pointerleave", onPointerLeave);
      if (sim && displayProg) {
        sim.gl.deleteProgram(displayProg);
        sim.destroy();
      }
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
      aria-hidden="true"
    >
      {/* Full-viewport 60fps WebGL Navier-Stokes laminar fluid canvas */}
      <canvas ref={glCanvasRef} className="absolute inset-0 w-full h-full" />

      {/* Organic morphing contour loops */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="relative w-full h-full"
        fill="none"
      >
        {BLOBS.map((b, i) => (
          <path
            key={i}
            ref={(el) => {
              pathRefs.current[i] = el;
            }}
            stroke={b.stroke}
            strokeOpacity={b.opacity}
            strokeWidth={b.strokeWidth}
            fill="none"
          />
        ))}
      </svg>
    </div>
  );
};

export default LiquidContours;
