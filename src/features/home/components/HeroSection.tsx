import { useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight, ChevronDown } from "lucide-react";
import portraitImg from "@/assets/hero-portrait.jpg";
import robotImg from "@/assets/hero-robot.jpg";
import { FluidSim } from "@/lib/fluidEngine";

const PORTRAIT_VERT = `#version 300 es
precision highp float;
in vec2 aPosition;
out vec2 vUv;
void main() {
  // Image texture UV (top-left origin flip for HTMLImageElement)
  vUv = vec2(aPosition.x * 0.5 + 0.5, 1.0 - (aPosition.y * 0.5 + 0.5));
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const PORTRAIT_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uSuitTex;
uniform sampler2D uRobotTex;
uniform sampler2D uDye;
uniform vec4 uRect; // x=left/vw, y=bottomFromBottom/vh, z=w/vw, w=h/vh

void main() {
  // Map portrait local UV into exact viewport UV so fluid matches background 1:1
  vec2 screenUv = vec2(
    uRect.x + vUv.x * uRect.z,
    uRect.y + (1.0 - vUv.y) * uRect.w
  );

  float d = texture(uDye, screenUv).r;

  // Crisp analytical liquid edge (no velocity warping on the robot face/body!)
  float reveal = smoothstep(0.16, 0.185, d);

  vec4 suitCol = texture(uSuitTex, vUv);
  vec4 roboCol = texture(uRobotTex, vUv);

  fragColor = mix(suitCol, roboCol, reveal);
}`;

/* Subtle wireframe orbital mesh around the portrait */
const WireframeHalo = () => (
  <svg
    viewBox="0 0 520 600"
    fill="none"
    className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[52%] w-[340px] sm:w-[440px] lg:w-[540px] h-auto opacity-60"
    aria-hidden="true"
  >
    <ellipse cx="260" cy="275" rx="200" ry="230" stroke="#111210" strokeOpacity="0.14" strokeWidth="1" />
    <ellipse cx="260" cy="275" rx="168" ry="228" stroke="#111210" strokeOpacity="0.1" strokeWidth="0.9" strokeDasharray="3 5" />
    <ellipse cx="260" cy="275" rx="120" ry="226" stroke="#111210" strokeOpacity="0.08" strokeWidth="0.8" />
    <ellipse cx="260" cy="275" rx="200" ry="62" stroke="#111210" strokeOpacity="0.11" strokeWidth="0.9" />
    <ellipse cx="260" cy="195" rx="184" ry="44" stroke="#111210" strokeOpacity="0.08" strokeWidth="0.8" />
    <ellipse cx="260" cy="355" rx="182" ry="42" stroke="#111210" strokeOpacity="0.08" strokeWidth="0.8" />
    <ellipse
      cx="260"
      cy="275"
      rx="238"
      ry="86"
      transform="rotate(-14 260 275)"
      stroke="#D2FF00"
      strokeOpacity="0.7"
      strokeWidth="1.25"
    />
  </svg>
);

const createImageTexture = (gl: WebGL2RenderingContext, img: HTMLImageElement): WebGLTexture => {
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  return tex;
};

/* WebGL2 Navier-Stokes fluid portrait synced 1:1 with the global viewport fluid swirls */
const LiquidRevealPortrait = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const isMobile = window.innerWidth < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const nw = Math.max(1, Math.floor(rect.width * dpr));
      const nh = Math.max(1, Math.floor(rect.height * dpr));
      if (Math.abs(nw - canvas.width) > 4 || Math.abs(nh - canvas.height) > 4) {
        canvas.width = nw;
        canvas.height = nh;
      }
    };
    updateSize();

    // Exact same clean laminar constants as LiquidContours so swirls cross seamlessly into portrait
    const sim = FluidSim.create(canvas, {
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
    if (!sim) return;

    const gl = sim.gl;
    const prog = sim.compileProgram(PORTRAIT_VERT, PORTRAIT_FRAG);

    let suitTex: WebGLTexture | null = null;
    let roboTex: WebGLTexture | null = null;
    let suitReady = false;
    let roboReady = false;

    const suitImgEl = new Image();
    suitImgEl.src = portraitImg;
    suitImgEl.onload = () => {
      suitTex = createImageTexture(gl, suitImgEl);
      suitReady = true;
    };

    const roboImgEl = new Image();
    roboImgEl.src = robotImg;
    roboImgEl.onload = () => {
      roboTex = createImageTexture(gl, roboImgEl);
      roboReady = true;
    };

    const target = { prevX: 0.5, prevY: 0.5, hasInit: false };
    const injectAt = (clientX: number, clientY: number) => {
      const nx = clientX / Math.max(1, window.innerWidth);
      const ny = 1.0 - clientY / Math.max(1, window.innerHeight);

      if (!target.hasInit) {
        target.prevX = nx;
        target.prevY = ny;
        target.hasInit = true;
      }

      const dx = nx - target.prevX;
      const dy = ny - target.prevY;
      const dist = Math.hypot(dx, dy);
      const steps = Math.min(6, Math.max(1, Math.ceil(dist * 90)));
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        sim.splat(
          target.prevX + dx * t,
          target.prevY + dy * t,
          (dx / steps) * 1.1,
          (dy / steps) * 1.1,
          0.62 / steps
        );
      }

      target.prevX = nx;
      target.prevY = ny;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      injectAt(e.clientX, e.clientY);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (!e.touches.length) return;
      const t = e.touches[0];
      target.prevX = t.clientX / Math.max(1, window.innerWidth);
      target.prevY = 1.0 - t.clientY / Math.max(1, window.innerHeight);
      target.hasInit = true;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!e.touches.length) return;
      const t = e.touches[0];
      injectAt(t.clientX, t.clientY);
    };

    const onTouchEnd = () => {
      target.hasInit = false;
    };

    const onPointerLeave = () => {
      target.hasInit = false;
    };

    window.addEventListener("resize", updateSize);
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

      sim.step(dt);

      if (suitReady && roboReady && suitTex && roboTex) {
        const rect = container.getBoundingClientRect();
        const vw = Math.max(1, window.innerWidth);
        const vh = Math.max(1, window.innerHeight);

        const rx = rect.left / vw;
        const ry = (vh - rect.bottom) / vh;
        const rw = rect.width / vw;
        const rh = rect.height / vh;

        gl.disable(gl.BLEND);
        gl.useProgram(prog);
        gl.uniform4f(gl.getUniformLocation(prog, "uRect"), rx, ry, rw, rh);

        gl.uniform1i(gl.getUniformLocation(prog, "uSuitTex"), 0);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, suitTex);

        gl.uniform1i(gl.getUniformLocation(prog, "uRobotTex"), 1);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, roboTex);

        gl.uniform1i(gl.getUniformLocation(prog, "uDye"), 2);
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, sim.dye.read.texture);

        sim.blit(null);
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", updateSize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      document.removeEventListener("pointerleave", onPointerLeave);
      if (suitTex) gl.deleteTexture(suitTex);
      if (roboTex) gl.deleteTexture(roboTex);
      gl.deleteProgram(prog);
      sim.destroy();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-[250px] sm:w-[310px] md:w-[360px] lg:w-[400px] aspect-[3/4] rounded-[200px_200px_24px_24px] overflow-hidden border-[1.5px] border-ink/20 bg-paper-alt shadow-[0_30px_80px_-25px_rgba(17,18,16,0.28)] cursor-crosshair"
    >
      {/* Instant fallback portrait while WebGL textures upload */}
      <img
        src={portraitImg}
        alt="Nitish Vattikuti"
        draggable={false}
        className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
      />

      {/* 60fps WebGL2 Navier-Stokes fluid portrait composite */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />
    </div>
  );
};

/* Minimal chamfered telemetry card matching the bottom-left NEXT RACE card silhouette */
const TelemetryCard = () => (
  <a
    href="#experience"
    className="group relative block w-[156px] sm:w-[172px] select-none transition-transform duration-300 hover:-translate-y-1"
  >
    <span className="absolute -top-2.5 left-0 z-10 pr-2 bg-paper font-sans font-extrabold text-[10px] tracking-[0.08em] uppercase text-ink">
      Current Base
    </span>
    <div className="relative pt-5 pb-4 px-4 bg-paper/90 backdrop-blur-sm">
      <svg
        viewBox="0 0 172 220"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M52 1 L72 1 L86 14 L164 14 Q171 14 171 21 L171 212 Q171 219 164 219 L8 219 Q1 219 1 212 L1 21 Q1 14 8 14 L38 14 Z"
          stroke="#111210"
          strokeOpacity="0.55"
          strokeWidth="1.2"
          className="group-hover:stroke-obsidian transition-colors"
        />
      </svg>

      <div className="flex flex-col items-center justify-center pt-2 pb-3">
        <svg
          viewBox="0 0 80 44"
          className="w-16 h-9 text-ink transition-all duration-300 group-hover:scale-105 group-hover:text-[#D2FF00]"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 31 L22 14 L42 18 L54 7 L68 12 L58 29 L38 25 L26 35 Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
            className="transition-all duration-300 group-hover:[stroke-width:2.8]"
          />
          <circle
            cx="54"
            cy="7"
            r="2.5"
            fill="#D2FF00"
            stroke="currentColor"
            strokeWidth="1.2"
            className="transition-all duration-300 group-hover:[stroke-width:1.8]"
          />
          <circle cx="12" cy="31" r="2" fill="currentColor" />
        </svg>
        <span className="mt-2 font-sans font-extrabold text-[11px] tracking-[0.06em] uppercase text-ink text-center leading-tight">
          DRDO CABS
        </span>
        <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-ink-muted mt-0.5">
          BLR · INDIA
        </span>
      </div>

      <div className="h-px w-full bg-ink/20 my-2.5" />

      <div className="flex flex-col items-center justify-center pt-1">
        <svg
          viewBox="0 0 84 44"
          className="w-16 h-9 text-ink transition-all duration-300 group-hover:scale-105 group-hover:text-[#D2FF00]"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M24 34 C14 29, 12 18, 21 10"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            className="transition-all duration-300 group-hover:[stroke-width:2.6]"
          />
          <path
            d="M18 28 L12 26 M16 22 L10 20 M17 16 L12 13"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            className="transition-all duration-300 group-hover:[stroke-width:2.6]"
          />
          <path
            d="M60 34 C70 29, 72 18, 63 10"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            className="transition-all duration-300 group-hover:[stroke-width:2.6]"
          />
          <path
            d="M66 28 L72 26 M68 22 L74 20 M67 16 L72 13"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            className="transition-all duration-300 group-hover:[stroke-width:2.6]"
          />
          <rect
            x="31"
            y="12"
            width="22"
            height="22"
            rx="8"
            stroke="currentColor"
            strokeWidth="1.3"
            className="transition-all duration-300 group-hover:[stroke-width:2.8]"
          />
          <path
            d="M31 23 H53"
            stroke="currentColor"
            strokeWidth="1.3"
            className="transition-all duration-300 group-hover:[stroke-width:2.8]"
          />
          <circle cx="42" cy="18" r="2.2" fill="#D2FF00" stroke="currentColor" strokeWidth="1" />
        </svg>
        <span className="mt-1.5 font-sans font-extrabold text-[9.5px] tracking-[0.07em] uppercase text-ink text-center leading-tight">
          CS Engineer
          <br />
          Since 2023
        </span>
      </div>
    </div>
  </a>
);

const HeroSection = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const portraitY = useTransform(scrollYProgress, [0, 1], [0, 64]);
  const portraitScale = useTransform(scrollYProgress, [0, 1], [1, 1.04]);
  const watermarkX = useTransform(scrollYProgress, [0, 1], [0, -70]);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative min-h-[100svh] w-full bg-transparent overflow-hidden flex flex-col justify-between pt-[84px]"
    >
      {/* Massive subtle backdrop display type */}
      <motion.div
        style={{ x: watermarkX }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[20%] md:top-[18%] z-0 flex justify-center select-none overflow-hidden"
      >
        <span className="font-display font-black uppercase text-[clamp(5.5rem,18vw,17rem)] leading-[0.82] tracking-[-0.055em] text-ink/[0.04] whitespace-nowrap">
          ENGINEER
        </span>
      </motion.div>

      {/* Main Center Composition */}
      <div className="section-container relative z-10 flex-1 flex flex-col justify-center items-center pt-6 pb-8 md:pb-6">
        {/* Centerpiece Portrait + Wireframe Halo */}
        <div className="relative flex flex-col items-center justify-center w-full max-w-[920px] mx-auto">
          <WireframeHalo />

          <motion.div
            style={{ y: portraitY, scale: portraitScale }}
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10"
          >
            <LiquidRevealPortrait />
          </motion.div>

          {/* Primary Display Title: sits cleanly below portrait on mobile so HOVER · REVEAL / OPEN TO BUILD are never covered */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-20 mt-4 sm:-mt-6 md:-mt-10 text-center"
          >
            <h1 className="font-display font-black uppercase text-[clamp(2.2rem,7.2vw,6.2rem)] leading-[0.88] tracking-[-0.05em] text-ink">
              <span className="inline-block sm:bg-paper/85 sm:px-2.5 sm:backdrop-blur-[2px] rounded-sm">
                Nitish{" "}
                <span className="font-editorial italic font-semibold lowercase tracking-[-0.02em]">
                  vattikuti
                </span>
              </span>
            </h1>
            <h2 className="mt-2 font-mono text-[9.5px] sm:text-[11px] md:text-[12px] uppercase tracking-[0.18em] sm:tracking-[0.24em] text-ink-muted px-2">
              BTech CSE · DRDO CABS Intern · Software Engineer
            </h2>
          </motion.div>
        </div>
      </div>

      {/* Bottom Bar: Telemetry Card visible across mobile, tablet & desktop */}
      <div className="section-container relative z-20 pb-6 md:pb-10 flex items-end justify-between gap-4 sm:gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.28 }}
          className="scale-[0.82] origin-bottom-left sm:scale-100"
        >
          <TelemetryCard />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.32 }}
          className="flex flex-col items-end gap-4 text-right"
        >
          <p className="hidden md:block max-w-[30ch] text-[14px] leading-relaxed text-ink-muted">
            Engineering high-precision software, autonomous simulations, and responsive web systems.
          </p>
          <div className="flex items-center gap-3">
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 h-11 px-5 rounded-full bg-obsidian text-paper font-sans font-bold text-[12px] uppercase tracking-[0.08em] hover:bg-volt hover:text-obsidian transition-all duration-300"
            >
              <span>Explore Work</span>
              <ArrowDownRight
                size={15}
                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
              />
            </a>
            <a
              href="#about"
              aria-label="Scroll to manifesto"
              className="flex items-center justify-center w-11 h-11 rounded-full border border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-paper transition-all duration-200"
            >
              <ChevronDown size={18} className="animate-bounce" />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
