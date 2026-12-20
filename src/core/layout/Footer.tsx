import { ArrowUp, ArrowUpRight } from "lucide-react";

const pages = [
  { label: "Home", href: "#top" },
  { label: "About", href: "#about" },
  { label: "Experience", href: "#experience" },
  { label: "Projects", href: "#projects" },
  { label: "Stack", href: "#stack" },
  { label: "Credentials", href: "#certifications" },
];

const socials = [
  { label: "GitHub", href: "https://github.com/Nitish-vattikuti" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/nitish-vattikuti-6bba85280" },
  { label: "Email", href: "mailto:1896nitishvattikuti@gmail.com" },
  {
    label: "Resume",
    href: "https://drive.google.com/file/d/1YWxkSYy0Uc1yHMIZVNFOItWxh7xBzqnR/view?usp=sharing",
  },
];

const Footer = () => {
  return (
    <footer className="surface-volt text-obsidian border-t border-obsidian/15">
      <div className="section-container pt-16 md:pt-24 pb-10">
        {/* Top Monumental Tagline mirroring ALWAYS BRINGING THE FIGHT. */}
        <div className="pb-12 md:pb-16 border-b border-obsidian/15 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <h2 className="font-display font-black uppercase text-[clamp(2.6rem,7.2vw,6.8rem)] leading-[0.86] tracking-[-0.05em] text-obsidian max-w-[14ch]">
            Always building the{" "}
            <span className="font-editorial italic font-semibold lowercase tracking-[-0.02em]">
              future.
            </span>
          </h2>

          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
            className="self-start lg:self-end inline-flex items-center gap-2 h-12 px-5 rounded-full bg-obsidian text-paper font-mono text-[11px] uppercase tracking-[0.16em] hover:bg-obsidian/85 transition-transform hover:-translate-y-0.5 shrink-0"
          >
            <span>Top</span>
            <ArrowUp size={15} />
          </button>
        </div>

        {/* Columns */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 py-12 border-b border-obsidian/15">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-obsidian/60 mb-4">
              Pages
            </p>
            <ul className="space-y-2">
              {pages.map((p) => (
                <li key={p.label}>
                  <a
                    href={p.href}
                    className="font-display font-bold text-[15px] text-obsidian hover:underline underline-offset-4"
                  >
                    {p.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-obsidian/60 mb-4">
              Follow On
            </p>
            <ul className="space-y-2">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target={s.href.startsWith("http") ? "_blank" : undefined}
                    rel={s.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="inline-flex items-center gap-1 font-display font-bold text-[15px] text-obsidian hover:underline underline-offset-4"
                  >
                    {s.label}
                    <ArrowUpRight size={13} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-obsidian/60 mb-4">
              Direct Enquiries
            </p>
            <a
              href="mailto:1896nitishvattikuti@gmail.com"
              className="font-display font-bold text-[15px] text-obsidian hover:underline underline-offset-4 break-all"
            >
              1896nitishvattikuti@gmail.com
            </a>
            <p className="mt-3 font-mono text-[11px] text-obsidian/70">
              Vizianagaram / Bengaluru, India
            </p>
          </div>
        </div>

        {/* Bottom Legal Line */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-obsidian/70">
          <p>© {new Date().getFullYear()} Nitish Vattikuti. All rights reserved.</p>
          <p>Engineered with React · Tailwind · Motion</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
