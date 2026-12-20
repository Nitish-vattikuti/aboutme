import { motion } from "framer-motion";
import { CornerDownRight } from "lucide-react";
import robotHalf from "@/assets/offer-robot-half.png";
import suitHalf from "@/assets/offer-suit-half.png";

const ServicesSection = () => {
  return (
    <section
      id="services"
      className="relative bg-transparent text-ink min-h-[460px] sm:min-h-[540px] lg:min-h-[640px] flex items-center py-20 sm:py-24 md:py-32 overflow-hidden"
    >
      {/* Left Bottom Corner: Exact Half Robot Cutout across mobile, tablet & laptop */}
      <motion.div
        initial={{ opacity: 0, x: -35 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none flex items-end absolute left-0 bottom-0 z-10 opacity-25 sm:opacity-45 md:opacity-100"
      >
        <img
          src={robotHalf}
          alt="Software and AI Systems Robot"
          className="h-[220px] sm:h-[320px] md:h-[410px] lg:h-[500px] xl:h-[560px] w-auto object-contain object-left-bottom select-none drop-shadow-[0_18px_42px_rgba(17,18,16,0.18)]"
        />
      </motion.div>

      {/* Right Bottom Corner: Exact Half Suit Cutout across mobile, tablet & laptop */}
      <motion.div
        initial={{ opacity: 0, x: 35 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none flex items-end absolute right-0 bottom-0 z-10 opacity-25 sm:opacity-45 md:opacity-100"
      >
        <img
          src={suitHalf}
          alt="Web Development Nitish Portrait"
          className="h-[215px] sm:h-[315px] md:h-[400px] lg:h-[490px] xl:h-[550px] w-auto object-contain object-right-bottom select-none drop-shadow-[0_18px_42px_rgba(17,18,16,0.18)]"
        />
      </motion.div>

      {/* Center Content between Left & Right Half Cutouts */}
      <div className="section-container relative z-20 px-8 sm:px-14 md:px-12">
        <div className="text-center mb-10 sm:mb-12 md:mb-16">
          <span className="section-eyebrow text-ink-muted">
            What I Offer · Two Disciplines
          </span>
        </div>

        <div className="max-w-[780px] xl:max-w-[840px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-12 items-start text-center">
          {/* Left Track: Software Systems */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5 }}
            className="group flex flex-col items-center"
          >
            <div className="relative inline-block">
              <h3 className="font-editorial font-normal uppercase text-[clamp(2rem,4vw,3.3rem)] leading-[0.88] tracking-[-0.02em] text-ink">
                Software
              </h3>
              <h3 className="font-display font-black uppercase text-[clamp(2.2rem,4.5vw,3.7rem)] leading-[0.88] tracking-[-0.045em] text-ink">
                Systems
              </h3>

              {/* Radium golden-yellow brush script accent */}
              <svg
                viewBox="0 0 140 70"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 w-[90px] sm:w-[110px] h-auto"
              >
                <motion.path
                  d="M18 52 C8 38, 16 14, 34 12 C48 10, 50 32, 36 46 C26 56, 16 54, 18 44 M56 48 L66 12 L82 48 L96 12 M104 30 C114 26, 124 20, 130 14"
                  stroke="#D2FF00"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>
            </div>

            <p className="mt-4 sm:mt-5 text-[13.5px] sm:text-[14px] leading-relaxed text-ink-muted max-w-[28ch] sm:max-w-[30ch]">
              Technical software consultancy, computer vision pipelines, and simulation systems built for production.
            </p>

            <a
              href="#contact"
              aria-label="Enquire about Software Systems"
              className="mt-5 sm:mt-6 inline-flex items-center justify-center w-11 h-11 rounded-lg bg-volt text-obsidian hover:bg-volt-dim transition-all duration-200 hover:-translate-y-0.5 shadow-sm"
            >
              <CornerDownRight size={17} strokeWidth={2.2} />
            </a>
          </motion.div>

          {/* Right Track: Web Builds */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="group flex flex-col items-center"
          >
            <div>
              <h3 className="font-editorial font-normal uppercase text-[clamp(2rem,4vw,3.3rem)] leading-[0.88] tracking-[-0.02em] text-ink">
                Web
              </h3>
              <h3 className="font-display font-black uppercase text-[clamp(2.2rem,4.5vw,3.7rem)] leading-[0.88] tracking-[-0.045em] text-ink">
                Builds
              </h3>
            </div>

            <p className="mt-4 sm:mt-5 text-[13.5px] sm:text-[14px] leading-relaxed text-ink-muted max-w-[28ch] sm:max-w-[30ch]">
              Plan, architect, and code responsive web platforms with sharp editorial UI and fluid motion.
            </p>

            <a
              href="#contact"
              aria-label="Enquire about Web Builds"
              className="mt-5 sm:mt-6 inline-flex items-center justify-center w-11 h-11 rounded-lg bg-volt text-obsidian hover:bg-volt-dim transition-all duration-200 hover:-translate-y-0.5 shadow-sm"
            >
              <CornerDownRight size={17} strokeWidth={2.2} />
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
