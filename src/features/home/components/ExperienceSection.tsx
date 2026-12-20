import { motion } from "framer-motion";
import { ArrowUpRight, Calendar, MapPin } from "lucide-react";
import drdoLogo from "@/assets/drdo.png";
import vantirisLogo from "@/assets/vantiris.png";

interface ExperienceTrack {
  trackLabel: string;
  trackTitle: string;
  trackSubtitle: string;
  company: string;
  role: string;
  location: string;
  duration: string;
  url: string;
  logo: string;
  theme: "obsidian" | "volt";
  highlights: string[];
}

const tracks: ExperienceTrack[] = [
  {
    trackLabel: "TRACK 01",
    trackTitle: "ON TRACK",
    trackSubtitle: "Defence & Systems Engineering",
    company: "DRDO – Centre for Airborne Systems (CABS)",
    role: "Technical Intern",
    location: "Bengaluru, India",
    duration: "July 2026 – Present",
    url: "https://drdo.gov.in/drdo/en/organisation/centre-air-borne-system",
    logo: drdoLogo,
    theme: "obsidian",
    highlights: [
      "Developing a C++ and Qt-based software application for processing and interpreting machine-generated data into structured, human-readable formats.",
      "Building GUI components using Qt and implementing core data-processing and application logic in C++.",
      "Working with Go2Monitor as part of the data monitoring, visualization, and analysis workflow.",
      "Gaining hands-on experience in software integration, debugging, and engineering software systems under technical guidance.",
    ],
  },
  {
    trackLabel: "TRACK 02",
    trackTitle: "OFF TRACK",
    trackSubtitle: "Web Architecture & Product UI",
    company: "Vantiris Technologies LLP",
    role: "Software Engineering Intern",
    location: "Remote, India",
    duration: "Feb 2026 – Present",
    url: "https://vantiris.com/",
    logo: vantirisLogo,
    theme: "volt",
    highlights: [
      "Developed and deployed responsive frontend architectures for international logistics platforms (APET Logistics, Marine Commercial Ltd) across Netlify.",
      "Spearheaded a comprehensive UI/UX overhaul of legacy raw HTML client apps into responsive, multi-viewport web structures.",
      "Collaborated via Git/GitHub version control workflows during weekly engineering syncs to accelerate iterative deployments.",
      "Documented project lifecycles, backend logic structures, and architectural tradeoffs as long-term engineering guidelines.",
    ],
  },
];

const ExperienceSection = () => {
  return (
    <section
      id="experience"
      className="relative bg-transparent overflow-hidden"
    >
      {/* Section Header */}
      <div className="section-container pt-20 md:pt-24 pb-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="section-eyebrow text-ink-muted block mb-2.5">
              Experience · Split Showcase
            </span>
            <h2 className="font-display font-black uppercase text-[clamp(2.2rem,5vw,4.2rem)] tracking-[-0.045em] leading-[0.9] text-ink">
              Two Tracks.{" "}
              <span className="font-editorial italic font-semibold lowercase tracking-[-0.02em]">
                one
              </span>{" "}
              Focus.
            </h2>
          </div>
          <p className="max-w-[36ch] text-[14px] text-ink-muted">
            Balancing low-level engineering software at DRDO CABS with production frontend architecture at Vantiris.
          </p>
        </div>
      </div>

      {/* Full-Width ON TRACK / OFF TRACK Split Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 border-y border-ink/15">
        {tracks.map((track, idx) => {
          const isDark = track.theme === "obsidian";
          return (
            <motion.article
              key={track.company}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, delay: idx * 0.1 }}
              className={`group relative p-7 sm:p-10 lg:p-14 flex flex-col justify-between transition-colors duration-300 ${
                isDark
                  ? "bg-obsidian text-paper"
                  : "bg-volt text-obsidian border-t lg:border-t-0 lg:border-l border-obsidian/15"
              }`}
            >
              {/* Top Track Header */}
              <div>
                <div className="flex items-center justify-between gap-4 mb-8">
                  <span
                    className={`font-mono text-[11px] uppercase tracking-[0.22em] ${
                      isDark ? "text-volt" : "text-obsidian/70"
                    }`}
                  >
                    {track.trackLabel} — {track.trackSubtitle}
                  </span>
                  <a
                    href={track.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={track.company}
                    className={`shrink-0 flex items-center justify-center transition-transform duration-300 group-hover:scale-105 ${
                      track.company.includes("DRDO")
                        ? "w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white p-0.5 shadow-md ring-1 ring-volt/60"
                        : "h-10 sm:h-11 px-3 rounded-xl bg-[#07080A] border border-obsidian/20 shadow-sm"
                    }`}
                  >
                    <img
                      src={track.logo}
                      alt={track.company}
                      className={
                        track.company.includes("DRDO")
                          ? "w-full h-full object-contain rounded-full"
                          : "h-5 sm:h-6 w-auto object-contain"
                      }
                    />
                  </a>
                </div>

                {/* Big ON TRACK / OFF TRACK Display Headline */}
                <h3 className="font-display font-black uppercase text-[clamp(2.8rem,5.5vw,5rem)] leading-[0.86] tracking-[-0.05em] mb-6">
                  {track.trackTitle}
                </h3>

                {/* Role & Company */}
                <div className="mb-6">
                  <p className="text-xl sm:text-2xl font-bold tracking-[-0.02em]">
                    {track.role}
                  </p>
                  <a
                    href={track.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-1 inline-flex items-center gap-1.5 font-mono text-[13px] font-medium hover:underline underline-offset-4 ${
                      isDark ? "text-volt" : "text-obsidian"
                    }`}
                  >
                    <span>{track.company}</span>
                    <ArrowUpRight size={14} />
                  </a>
                </div>

                {/* Meta Pills */}
                <div className="flex flex-wrap items-center gap-2.5 mb-8">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[10px] uppercase tracking-[0.14em] border ${
                      isDark
                        ? "border-paper/20 text-paper/80"
                        : "border-obsidian/25 text-obsidian/85"
                    }`}
                  >
                    <Calendar size={11} />
                    {track.duration}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[10px] uppercase tracking-[0.14em] border ${
                      isDark
                        ? "border-paper/20 text-paper/80"
                        : "border-obsidian/25 text-obsidian/85"
                    }`}
                  >
                    <MapPin size={11} />
                    {track.location}
                  </span>
                </div>

                {/* Highlights */}
                <ul
                  className={`space-y-3.5 pt-6 border-t ${
                    isDark ? "border-paper/12" : "border-obsidian/15"
                  }`}
                >
                  {track.highlights.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-[14px] leading-[1.6]">
                      <span
                        className={`font-mono text-[11px] font-semibold mt-0.5 shrink-0 ${
                          isDark ? "text-volt" : "text-obsidian/60"
                        }`}
                      >
                        0{i + 1}
                      </span>
                      <span className={isDark ? "text-paper/80" : "text-obsidian/85"}>
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
};

export default ExperienceSection;
