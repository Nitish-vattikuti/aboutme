import { useState } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ShieldCheck, ExternalLink, Atom, ArrowUpRight } from "lucide-react";
import servicenowIcon from "@/assets/servicenow.png";
import microsoftIcon from "@/assets/microsoft.png";
import linkedinIcon from "@/assets/linkedin.png";

interface Certification {
  title: string;
  issuer: string;
  year: string;
  credentialId: string;
  description: string;
  skills: string[];
  verificationUrl?: string;
  logo: string;
}

const certifications: Certification[] = [
  {
    title: "ServiceNow Certified System Administrator (CSA)",
    issuer: "ServiceNow",
    year: "2026",
    credentialId: "2fce68b9-e952-4883-a242-48b70cc234a3",
    description:
      "Validates system administration, database management, security access (ACLs), role permissions, Flow Designer automations, and ITSM configurations.",
    skills: ["System Admin", "Flow Designer", "Security", "ITSM"],
    verificationUrl:
      "https://www.credly.com/badges/2fce68b9-e952-4883-a242-48b70cc234a3/public_url",
    logo: servicenowIcon,
  },
  {
    title: "ServiceNow Certified Application Developer (CAD)",
    issuer: "ServiceNow",
    year: "2026",
    credentialId: "2cc3c040-1b14-4b83-8cb7-63efd0e5532b",
    description:
      "Proves skills in designing, scripting, and deploying scoped custom applications using Glide APIs, Script Includes, and IntegrationHub.",
    skills: ["Scoped Apps", "Glide APIs", "Scripting", "IntegrationHub"],
    verificationUrl:
      "https://www.credly.com/badges/2cc3c040-1b14-4b83-8cb7-63efd0e5532b/public_url",
    logo: servicenowIcon,
  },
  {
    title: "HackerRank Frontend Developer (React)",
    issuer: "HackerRank",
    year: "2026",
    credentialId: "f17a39c89954",
    description:
      "Validates expertise in React.js frontend development, hooks mechanics, state management, rendering performance, and structured UI logic.",
    skills: ["React.js", "Hooks", "State", "UI Lifecycle"],
    verificationUrl: "https://www.hackerrank.com/certificates/f17a39c89954",
    logo: "https://cdn.simpleicons.org/hackerrank/111210",
  },
  {
    title: "HackerRank Software Engineer",
    issuer: "HackerRank",
    year: "2026",
    credentialId: "e889d0ab5422",
    description:
      "Validates algorithmic problem solving, abstract data structures, relational database querying (SQL), system design, and OOP principles.",
    skills: ["Algorithms", "Data Structures", "SQL", "OOP"],
    verificationUrl: "https://www.hackerrank.com/certificates/e889d0ab5422",
    logo: "https://cdn.simpleicons.org/hackerrank/111210",
  },
  {
    title: "Wiser Technology Quantum Fundamentals",
    issuer: "Wiser Technology",
    year: "2026",
    credentialId: "B6FE12DD",
    description:
      "Core understanding of quantum computing principles, qubit states, superposition, entanglement, quantum logic gates, and algorithms.",
    skills: ["Quantum", "Qubits", "Entanglement", "Gates"],
    logo: "atom",
  },
  {
    title: "Microsoft Career Essentials in Generative AI",
    issuer: "Microsoft & LinkedIn",
    year: "2026",
    credentialId:
      "48b5ea58357af437537df50baafb1d36b843c2d2621223bb8a14cc812bd8e039",
    description:
      "Foundations of generative AI, LLMs, prompt engineering strategies, ethical AI governance, and AI engineering workflows.",
    skills: ["GenAI", "LLMs", "Prompting", "AI Ethics"],
    verificationUrl:
      "https://www.linkedin.com/learning/certificates/48b5ea58357af437537df50baafb1d36b843c2d2621223bb8a14cc812bd8e039",
    logo: microsoftIcon,
  },
  {
    title: "HTML, CSS, and Generative AI: Speed Up Your Process",
    issuer: "LinkedIn",
    year: "2026",
    credentialId:
      "47595de874c194ed924727e1132c6b47a79ee957631dcd92724ca8c55139aba8",
    description:
      "Leveraging generative AI tools to accelerate web design workflows, write cleaner HTML5/CSS3 layouts, and optimize styling.",
    skills: ["HTML5", "CSS3", "Prototyping", "Web Design"],
    verificationUrl:
      "https://www.linkedin.com/learning/certificates/47595de874c194ed924727e1132c6b47a79ee957631dcd92724ca8c55139aba8",
    logo: linkedinIcon,
  },
  {
    title: "Further Mathematics for Year 13 (Calculus & Matrices)",
    issuer: "edX / Imperial College",
    year: "2026",
    credentialId: "ccd9b21dbcb64ca580d41abb7ed5e485",
    description:
      "Advanced mathematical foundations covering differential equations, complex numbers, matrix algebra, vector cross products, and integration.",
    skills: ["Matrices", "Complex Numbers", "Diff Eq", "Vectors"],
    verificationUrl:
      "https://courses.edx.org/certificates/ccd9b21dbcb64ca580d41abb7ed5e485",
    logo: "https://cdn.simpleicons.org/edx/111210",
  },
];

/* Decorative minimal barcode for paddock-pass aesthetic */
const MiniBarcode = () => (
  <svg viewBox="0 0 120 26" className="w-24 h-5 text-paper/65" fill="currentColor" aria-hidden="true">
    <rect x="0" y="0" width="3" height="26" />
    <rect x="6" y="0" width="1.5" height="26" />
    <rect x="10" y="0" width="4" height="26" />
    <rect x="17" y="0" width="2" height="26" />
    <rect x="22" y="0" width="1.5" height="26" />
    <rect x="27" y="0" width="3.5" height="26" />
    <rect x="34" y="0" width="2" height="26" />
    <rect x="39" y="0" width="5" height="26" />
    <rect x="47" y="0" width="1.5" height="26" />
    <rect x="52" y="0" width="3" height="26" />
    <rect x="58" y="0" width="2" height="26" />
    <rect x="63" y="0" width="4.5" height="26" />
    <rect x="71" y="0" width="1.5" height="26" />
    <rect x="76" y="0" width="2.5" height="26" />
    <rect x="82" y="0" width="4" height="26" />
    <rect x="89" y="0" width="1.5" height="26" />
    <rect x="94" y="0" width="3" height="26" />
    <rect x="100" y="0" width="2" height="26" />
    <rect x="106" y="0" width="5" height="26" />
    <rect x="114" y="0" width="2.5" height="26" />
  </svg>
);

/* 3D mouse-reactive credential pass card */
const TiltPassCard = ({ cert, index }: { cert: Certification; index: number }) => {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 200, damping: 22 });
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 200, damping: 22 });
  const glareX = useTransform(mx, [-0.5, 0.5], ["10%", "90%"]);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  return (
    <div style={{ perspective: 1200 }}>
      <motion.div
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        onMouseMove={handleMove}
        onMouseLeave={() => {
          mx.set(0);
          my.set(0);
        }}
        className="relative rounded-3xl bg-obsidian text-paper p-7 sm:p-8 border border-paper/15 shadow-[0_40px_90px_-30px_rgba(13,14,13,0.45)] overflow-hidden will-change-transform"
      >
        {/* Subtle dynamic specular sheen */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-40 opacity-[0.07] -skew-x-12 bg-gradient-to-r from-transparent via-volt to-transparent"
          style={{ left: glareX }}
        />

        {/* Paddock-style lanyard slot cutout */}
        <div className="flex items-center justify-between mb-7">
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-volt">
            Credential Pass // {String(index + 1).padStart(2, "0")}
          </span>
          <div className="w-12 h-2.5 rounded-full bg-paper/15 border border-paper/20" />
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/70">
            <span className="w-2 h-2 rounded-full bg-volt animate-pulse-dot" />
            Active
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={cert.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Issuer Row */}
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-2xl bg-white p-2.5 flex items-center justify-center shrink-0 shadow-sm">
                {cert.logo === "atom" ? (
                  <Atom className="w-full h-full text-obsidian" />
                ) : (
                  <img
                    src={cert.logo}
                    alt={cert.issuer}
                    className="w-full h-full object-contain"
                  />
                )}
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-volt">
                  {cert.issuer} · {cert.year}
                </p>
                <h3 className="mt-1 font-display font-black text-xl sm:text-2xl leading-[1.08] tracking-[-0.03em] text-paper">
                  {cert.title}
                </h3>
              </div>
            </div>

            <p className="text-[14.5px] leading-[1.7] text-paper/75 mb-6">
              {cert.description}
            </p>

            {/* Skill Chips */}
            <div className="flex flex-wrap gap-2 mb-8">
              {cert.skills.map((skill) => (
                <span
                  key={skill}
                  className="font-mono text-[10.5px] uppercase tracking-[0.1em] px-3 py-1 rounded-full border border-paper/15 bg-obsidian-elevated text-paper/85"
                >
                  {skill}
                </span>
              ))}
            </div>

            {/* Bottom Perforated Ticket Footer */}
            <div className="pt-5 border-t border-dashed border-paper/20 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
              <div>
                <MiniBarcode />
                <div className="mt-2 flex items-center gap-1.5 font-mono text-[10px] text-paper/55">
                  <ShieldCheck size={12} className="text-volt shrink-0" />
                  <span className="truncate max-w-[200px]">
                    ID: {cert.credentialId}
                  </span>
                </div>
              </div>

              {cert.verificationUrl ? (
                <a
                  href={cert.verificationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full bg-volt text-obsidian font-sans font-extrabold text-[11.5px] uppercase tracking-[0.08em] hover:bg-volt-dim transition-all hover:-translate-y-0.5 shrink-0"
                >
                  Verify Badge
                  <ExternalLink size={13} />
                </a>
              ) : (
                <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-paper/45 italic">
                  Self-Verified
                </span>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

const CertificationsSection = () => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const activeCert = certifications[selectedIdx];

  return (
    <section
      id="certifications"
      className="bg-transparent text-ink section-spacing"
    >
      <div className="section-container">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <span className="section-eyebrow text-ink-muted block mb-2.5">
              Credentials · Interactive Pass
            </span>
            <h2 className="font-display font-black uppercase text-[clamp(2.2rem,5vw,4.2rem)] tracking-[-0.045em] leading-[0.9] text-ink">
              Verified{" "}
              <span className="font-editorial italic font-semibold lowercase tracking-[-0.02em] underline decoration-volt decoration-[6px] underline-offset-4">
                badges
              </span>
            </h2>
          </div>
          <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-ink">
            <span className="w-2 h-2 rounded-full bg-volt border border-ink/50 animate-pulse-dot" />
            {certifications.length} Active Credentials
          </span>
        </div>

        {/* Interactive Split: Ledger List (Left) + 3D Credential Pass (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Credential Ledger */}
          <div className="lg:col-span-6 order-2 lg:order-1 border-t border-ink/15">
            {certifications.map((cert, i) => {
              const isSelected = i === selectedIdx;
              return (
                <div key={cert.title} className="border-b border-ink/15">
                  <button
                    onMouseEnter={() => setSelectedIdx(i)}
                    onFocus={() => setSelectedIdx(i)}
                    onClick={() => setSelectedIdx(i)}
                    className="group relative w-full text-left py-4 px-3 overflow-hidden flex items-center justify-between gap-4"
                  >
                    {/* Animated radium golden-yellow sweep */}
                    <motion.span
                      initial={false}
                      animate={{ scaleY: isSelected ? 1 : 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      style={{ originY: 1 }}
                      className="pointer-events-none absolute inset-0 bg-volt -z-0"
                    />

                    <div className="relative z-10 flex items-center gap-3.5 min-w-0">
                      <span
                        className={`font-mono text-[11px] font-semibold shrink-0 transition-colors ${
                          isSelected ? "text-obsidian" : "text-ink-muted"
                        }`}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div className="w-8 h-8 rounded-lg bg-white border border-ink/12 p-1.5 flex items-center justify-center shrink-0">
                        {cert.logo === "atom" ? (
                          <Atom className="w-full h-full text-obsidian" />
                        ) : (
                          <img
                            src={cert.logo}
                            alt=""
                            className="w-full h-full object-contain"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3
                          className={`font-display font-bold text-[14.5px] sm:text-[15.5px] leading-tight tracking-[-0.02em] truncate transition-transform duration-200 ${
                            isSelected ? "text-obsidian translate-x-0.5" : "text-ink"
                          }`}
                        >
                          {cert.title}
                        </h3>
                        <p
                          className={`font-mono text-[10px] uppercase tracking-[0.14em] mt-0.5 ${
                            isSelected ? "text-obsidian/70" : "text-ink-muted"
                          }`}
                        >
                          {cert.issuer} · {cert.year}
                        </p>
                      </div>
                    </div>

                    <ArrowUpRight
                      size={16}
                      className={`relative z-10 shrink-0 transition-transform duration-200 ${
                        isSelected
                          ? "text-obsidian translate-x-0.5 -translate-y-0.5"
                          : "text-ink/35"
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>

          {/* 3D Verified Credential Pass (Visible on mobile, tablet & desktop!) */}
          <div className="lg:col-span-6 order-1 lg:order-2 lg:sticky lg:top-28">
            <TiltPassCard cert={activeCert} index={selectedIdx} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default CertificationsSection;
