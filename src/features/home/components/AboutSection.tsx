import { useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";
import signatureImg from "@/assets/signature.png";
import uavCover from "@/assets/uav_simulation.png";
import spectrafuseCover from "@/assets/spectrafuse.png";
import infraCover from "@/assets/infra_sight.png";
import healthCover from "@/assets/healthcare_portal.png";
import plateCover from "@/assets/number_plate.png";
import mouseCover from "@/assets/DD.png";
import midclgImg from "@/assets/midclg.jpeg";
import resqnowCover from "@/assets/resqnow-cover.jpg";
import disputeguardCover from "@/assets/disputeguard-cover.jpg";

const stripItems = [
  { image: resqnowCover, title: "ResQNow", meta: "2026 · ServiceNow", aspect: "aspect-[16/10]", offset: "mt-0", pos: "object-center" },
  { image: disputeguardCover, title: "DisputeGuard", meta: "2026 · Now Assist", aspect: "aspect-[16/10]", offset: "mt-5", pos: "object-center" },
  { image: uavCover, title: "UAV SIL Sim", meta: "2026 · Guidance", aspect: "aspect-[16/10]", offset: "mt-0", pos: "object-center" },
  { image: spectrafuseCover, title: "SpectraFuse", meta: "2026 · Multi-Spectral", aspect: "aspect-[5/4]", offset: "mt-5", pos: "object-center" },
  { image: midclgImg, title: "MVGR Campus", meta: "2023–27 · BTech CSE", aspect: "aspect-[4/5]", offset: "-mt-2", pos: "object-[50%_18%]" },
  { image: infraCover, title: "InfraSight", meta: "2026 · Anomaly AI", aspect: "aspect-[16/10]", offset: "mt-4", pos: "object-center" },
  { image: healthCover, title: "Smart Healthcare", meta: "2025 · Web Portal", aspect: "aspect-[4/3]", offset: "mt-0", pos: "object-center" },
  { image: plateCover, title: "ALPR Vision", meta: "2025 · Deep Learning", aspect: "aspect-[16/10]", offset: "mt-6", pos: "object-center" },
  { image: mouseCover, title: "Virtual Mouse", meta: "2025 · OpenCV", aspect: "aspect-[4/3]", offset: "-mt-1", pos: "object-center" },
];

const AboutSection = () => {
  const stripRef = useRef<HTMLDivElement | null>(null);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 45, stiffness: 300 });
  const skewX = useTransform(smoothVelocity, [-1800, 1800], [4.5, -4.5]);
  const { scrollYProgress } = useScroll({
    target: stripRef,
    offset: ["start end", "end start"],
  });
  const scrollShiftX = useTransform(scrollYProgress, [0, 1], [35, -55]);
  return (
    <section
      id="about"
      className="relative bg-transparent overflow-hidden"
    >
      {/* Top Editorial Statement */}
      <div className="section-container pt-20 md:pt-28 pb-12 md:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-3">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2.5"
            >
              <span className="w-2.5 h-2.5 rounded-sm bg-volt border border-ink/40" />
              <span className="section-eyebrow text-ink-muted">
                Message from Nitish
              </span>
            </motion.div>
          </div>

          <div className="lg:col-span-9">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="font-display font-black uppercase text-[clamp(2rem,5.2vw,4.5rem)] leading-[0.94] tracking-[-0.045em] text-ink"
            >
              <span className="font-editorial italic font-semibold lowercase tracking-[-0.02em] text-ink">
                Redefining
              </span>{" "}
              how software meets real-world{" "}
              <span className="inline-block bg-volt px-2.5 -mx-1 rounded-sm">
                systems,
              </span>{" "}
              latency, and{" "}
              <span className="font-editorial italic font-semibold lowercase tracking-[-0.02em]">
                precision.
              </span>
            </motion.h2>
          </div>
        </div>
      </div>

      {/* Kinetic Editorial Filmstrip with Scroll-Velocity Skew & Spotlight Hover */}
      <div
        ref={stripRef}
        className="relative w-full py-10 md:py-14 overflow-hidden bg-paper-alt/45"
      >
        {/* Soft horizontal edge masks for seamless gallery entry/exit */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-24 z-20 bg-gradient-to-r from-paper to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-24 z-20 bg-gradient-to-l from-paper to-transparent"
        />

        <motion.div
          style={{ x: scrollShiftX, skewX }}
          className="will-change-transform"
        >
          <div className="animate-marquee items-center gap-5 md:gap-7 px-3">
            {[...stripItems, ...stripItems].map((item, idx) => {
              const cardKey = `${item.title}-${idx}`;
              const isHovered = hoveredKey === cardKey;
              const isDimmed = hoveredKey !== null && !isHovered;
              const displayNum = String((idx % stripItems.length) + 1).padStart(2, "0");

              return (
                <div
                  key={cardKey}
                  onMouseEnter={() => setHoveredKey(cardKey)}
                  onMouseLeave={() => setHoveredKey(null)}
                  className={`relative shrink-0 transition-all duration-500 ease-out ${item.offset} ${
                    item.aspect === "aspect-[4/5]"
                      ? "w-[185px] sm:w-[215px] md:w-[235px]"
                      : "w-[250px] sm:w-[300px] md:w-[350px]"
                  } ${
                    isHovered
                      ? "z-10 -translate-y-2.5 scale-[1.035]"
                      : isDimmed
                      ? "opacity-45 scale-[0.98]"
                      : "opacity-100"
                  }`}
                >
                  <div
                    className={`relative ${item.aspect} rounded-2xl overflow-hidden border bg-obsidian transition-all duration-500 ${
                      isHovered
                        ? "border-obsidian shadow-[0_28px_60px_-20px_rgba(17,18,16,0.38)]"
                        : "border-ink/12 shadow-[0_14px_34px_-18px_rgba(17,18,16,0.18)]"
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className={`w-full h-full object-cover ${item.pos} transition-transform duration-700 ease-out ${
                        isHovered ? "scale-[1.07]" : "scale-100"
                      }`}
                    />
                    {/* Radium golden-yellow index tag popping in on hover */}
                    <div
                      className={`absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-volt text-obsidian font-mono text-[10px] font-semibold tracking-[0.14em] transition-all duration-300 ${
                        isHovered
                          ? "opacity-100 translate-y-0"
                          : "opacity-0 -translate-y-1.5"
                      }`}
                    >
                      {displayNum}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 px-1">
                    <span
                      className={`font-sans font-bold text-[12px] uppercase tracking-[0.04em] transition-all duration-300 ${
                        isHovered
                          ? "text-ink underline decoration-volt decoration-[3px] underline-offset-4"
                          : "text-ink"
                      }`}
                    >
                      {item.title}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                      {item.meta}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Mid-Section Quote + Real Handwritten Signature + Origin Story */}
      <div className="section-container py-20 md:py-28">
        <div className="max-w-4xl mx-auto text-center flex flex-col items-center">
          <motion.blockquote
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="font-display font-bold text-[clamp(1.6rem,3.6vw,3rem)] leading-[1.12] tracking-[-0.035em] text-ink"
          >
            &ldquo;It doesn&apos;t matter{" "}
            <span className="font-editorial italic font-semibold">where</span>{" "}
            you start, it&apos;s{" "}
            <span className="font-editorial italic font-semibold underline decoration-volt decoration-[5px] underline-offset-4">
              how
            </span>{" "}
            you engineer from there.&rdquo;
          </motion.blockquote>

          {/* Real Handwritten Signature directly on the paper background (no box) */}
          <div className="mt-8 mb-10 flex flex-col items-center">
            <motion.div
              initial={{ clipPath: "inset(0 100% 0 0)", opacity: 0.2 }}
              whileInView={{ clipPath: "inset(0 0% 0 0)", opacity: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <img
                src={signatureImg}
                alt="Nitish Vattikuti handwritten signature"
                className="w-[155px] sm:w-[190px] md:w-[220px] h-auto select-none mix-blend-multiply"
              />
            </motion.div>
            <span className="mt-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
              Nitish Vattikuti · Vizianagaram / Bengaluru
            </span>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="max-w-[66ch] text-[15px] md:text-[17px] leading-[1.7] text-ink-muted"
          >
            I&apos;m a Bachelor of Technology student in Computer Science and Engineering at{" "}
            <span className="font-semibold text-ink">MVGR College of Engineering</span>, grounded
            in Operating Systems, Database Management, and AI/ML. Today, I split my focus between
            engineering C++/Qt monitoring software at{" "}
            <span className="font-semibold text-ink">DRDO – CABS</span> and shipping responsive,
            production web platforms as a Software Engineering Intern at{" "}
            <span className="font-semibold text-ink">Vantiris Technologies</span>.
          </motion.p>

          {/* Quick editorial stat strip */}
          <div className="mt-14 w-full grid grid-cols-2 md:grid-cols-4 gap-4 border-t border-ink/12 pt-8">
            {[
              { value: "02", label: "Active Internships" },
              { value: "08+", label: "Shipped Systems" },
              { value: "08", label: "Verified Certs" },
              { value: "<80ms", label: "UAV Path Latency" },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="flex flex-col items-center text-center"
              >
                <span className="font-display font-black text-3xl md:text-4xl tracking-[-0.04em] text-ink">
                  {stat.value}
                </span>
                <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                  {stat.label}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
