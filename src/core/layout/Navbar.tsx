import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

const menuItems = [
  { num: "01", label: "Home", href: "#top", subtitle: "Landing & Telemetry" },
  { num: "02", label: "About", href: "#about", subtitle: "Manifesto & Story" },
  { num: "03", label: "Experience", href: "#experience", subtitle: "On Track / Off Track" },
  { num: "04", label: "Projects", href: "#projects", subtitle: "Hall of Fame" },
  { num: "05", label: "Stack", href: "#stack", subtitle: "Approach & Toolkit" },
  { num: "06", label: "Credentials", href: "#certifications", subtitle: "Verified Badges" },
  { num: "07", label: "Contact", href: "#contact", subtitle: "Start a Build" },
];

const socials = [
  { label: "GitHub", href: "https://github.com/Nitish-vattikuti" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/nitish-vattikuti-6bba85280" },
  { label: "Email", href: "mailto:1896nitishvattikuti@gmail.com" },
];

const RESUME_URL =
  "https://drive.google.com/file/d/1YWxkSYy0Uc1yHMIZVNFOItWxh7xBzqnR/view?usp=sharing";

const NVMonogram = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 48 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M5 27L10 5H15.5L21 19L24 5H29.5L24.5 27H19L13.5 13L10.5 27H5Z"
      fill="currentColor"
    />
    <path
      d="M27.5 5H33.5L35 19.5L41.5 5H47L36.5 27H30.5L27.5 5Z"
      fill="currentColor"
    />
  </svg>
);

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [istTime, setIstTime] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date());
        setIstTime(`${formatted} IST`);
      } catch {
        setIstTime("IST UTC+5:30");
      }
    };
    updateClock();
    const id = setInterval(updateClock, 1000);
    return () => clearInterval(id);
  }, []);

  const handleNavClick = (href: string) => {
    setMenuOpen(false);
    if (href === "#top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          scrolled && !menuOpen
            ? "bg-paper/85 backdrop-blur-md border-b border-ink/10"
            : "bg-transparent"
        )}
      >
        <div className="section-container flex items-center justify-between h-[72px] md:h-[84px]">
          {/* Zone 1: Stacked Dual-Font Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick("#top");
            }}
            className={cn(
              "group flex flex-col gap-[5px] leading-[0.9] select-none transition-colors duration-300",
              menuOpen ? "text-paper" : "text-ink"
            )}
            aria-label="Nitish Vattikuti Home"
          >
            <span className="font-editorial font-semibold text-[18px] md:text-[22px] tracking-[0.02em] uppercase">
              Nitish
            </span>
            <span className="font-sans font-black text-[16px] md:text-[20px] tracking-[-0.04em] uppercase">
              Vattikuti
            </span>
          </a>

          {/* Zone 2: Center Geometric NV Monogram (visible across mobile, tablet & desktop) */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick("#top");
            }}
            className={cn(
              "flex items-center justify-center transition-all duration-300 hover:scale-105",
              menuOpen ? "text-volt" : "text-ink"
            )}
            aria-label="Go to top"
          >
            <NVMonogram className="w-8 h-5 sm:w-10 sm:h-7 md:w-12 md:h-8" />
          </a>

          {/* Zone 3: Volt CTA Pill + Offset Line Menu Toggle */}
          <div className="flex items-center gap-2.5 md:gap-3">
            <a
              href={RESUME_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 h-10 md:h-11 px-4 md:px-5 rounded-lg bg-volt text-obsidian font-sans font-extrabold text-[11px] md:text-[12px] uppercase tracking-[0.08em] hover:bg-volt-dim transition-all duration-200 hover:-translate-y-0.5 shadow-sm"
            >
              <FileText size={14} strokeWidth={2.5} />
              <span>Resume</span>
            </a>

            <button
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              className={cn(
                "relative flex items-center justify-center w-11 h-11 md:w-12 md:h-12 rounded-[14px] border-[1.75px] transition-all duration-300",
                menuOpen
                  ? "border-paper/40 bg-paper/10 text-paper hover:border-volt hover:text-volt"
                  : "border-ink bg-white/80 text-ink hover:bg-ink hover:text-paper shadow-sm"
              )}
            >
              <svg
                viewBox="0 0 28 28"
                className="w-5 h-5 md:w-[22px] md:h-[22px]"
                fill="none"
                aria-hidden="true"
              >
                <line
                  x1="5"
                  y1={menuOpen ? "14" : "7.5"}
                  x2="23"
                  y2={menuOpen ? "14" : "7.5"}
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="origin-center transition-all duration-300 ease-out"
                  style={{ transform: menuOpen ? "rotate(45deg)" : "none" }}
                />
                <line
                  x1="5"
                  y1="14"
                  x2="23"
                  y2="14"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="transition-all duration-200 ease-out"
                  style={{ opacity: menuOpen ? 0 : 1 }}
                />
                <line
                  x1="5"
                  y1={menuOpen ? "14" : "20.5"}
                  x2="23"
                  y2={menuOpen ? "14" : "20.5"}
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="origin-center transition-all duration-300 ease-out"
                  style={{ transform: menuOpen ? "rotate(-45deg)" : "none" }}
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen Animated Clip-Path Menu Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-40 bg-obsidian text-paper flex flex-col justify-between overflow-y-auto pt-24 pb-10"
          >
            {/* Subtle background contour grid */}
            <div className="pointer-events-none absolute inset-0 opacity-[0.06]">
              <svg className="w-full h-full" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" fill="none">
                <path d="M-100 650 C200 420, 450 720, 750 400 C1020 120, 1180 280, 1350 90" stroke="#FFE600" strokeWidth="1.2" />
                <path d="M-50 450 C250 180, 520 500, 820 220 C1080 -20, 1180 120, 1350 30" stroke="#F7F7F4" strokeWidth="0.9" />
                <circle cx="960" cy="480" r="240" stroke="#F7F7F4" strokeWidth="0.8" />
                <circle cx="960" cy="480" r="160" stroke="#FFE600" strokeWidth="0.7" />
              </svg>
            </div>

            <nav className="section-container relative z-10 flex-1 flex flex-col justify-center py-6">
              <div className="flex flex-col divide-y divide-paper/10 border-y border-paper/10">
                {menuItems.map((item, idx) => (
                  <motion.a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.href);
                    }}
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.12 + idx * 0.045, duration: 0.4, ease: "easeOut" }}
                    className="group flex items-baseline justify-between py-3 md:py-4 transition-colors duration-200"
                  >
                    <div className="flex items-baseline gap-4 md:gap-8">
                      <span className="font-mono text-xs md:text-sm text-volt/80 group-hover:text-volt">
                        {item.num}
                      </span>
                      <span className="font-display font-black text-[clamp(2.2rem,6vw,4.5rem)] uppercase tracking-[-0.045em] leading-[0.95] text-paper group-hover:text-volt group-hover:translate-x-2 transition-all duration-300">
                        {item.label}
                      </span>
                    </div>
                    <div className="hidden sm:flex items-center gap-3">
                      <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper/45 group-hover:text-paper/80 transition-colors">
                        {item.subtitle}
                      </span>
                      <ArrowUpRight
                        size={20}
                        className="text-paper/30 group-hover:text-volt group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                      />
                    </div>
                  </motion.a>
                ))}
              </div>
            </nav>

            {/* Menu Footer Metadata */}
            <div className="section-container relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-paper/10">
              <div className="flex flex-wrap items-center gap-5">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target={s.href.startsWith("http") ? "_blank" : undefined}
                    rel={s.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.18em] text-paper/65 hover:text-volt transition-colors"
                  >
                    {s.label}
                    <ArrowUpRight size={12} />
                  </a>
                ))}
              </div>
              <div className="flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.18em] text-paper/50">
                <span className="inline-flex items-center gap-2 text-paper/80">
                  <span className="w-2 h-2 rounded-full bg-volt animate-pulse-dot" />
                  Available 2026
                </span>
                <span className="hidden sm:inline text-paper/20">|</span>
                <span>{istTime}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
