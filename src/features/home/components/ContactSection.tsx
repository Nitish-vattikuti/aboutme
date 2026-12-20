import { useEffect, useState } from "react";
import { Mail, Github, Linkedin, ArrowUpRight, FileText } from "lucide-react";
import { motion } from "framer-motion";

const links = [
  {
    icon: Mail,
    label: "1896nitishvattikuti@gmail.com",
    href: "mailto:1896nitishvattikuti@gmail.com",
    external: false,
  },
  {
    icon: Github,
    label: "github.com/Nitish-vattikuti",
    href: "https://github.com/Nitish-vattikuti",
    external: true,
  },
  {
    icon: Linkedin,
    label: "linkedin.com/in/nitish-vattikuti",
    href: "https://www.linkedin.com/in/nitish-vattikuti-6bba85280",
    external: true,
  },
  {
    icon: FileText,
    label: "Resume (PDF)",
    href: "https://drive.google.com/file/d/1YWxkSYy0Uc1yHMIZVNFOItWxh7xBzqnR/view?usp=sharing",
    external: true,
  },
];

const terminalLines = [
  { prompt: true, text: "whoami", delay: 0 },
  { prompt: false, text: "nitishvattikuti | software & systems engineer", delay: 500 },
  { prompt: true, text: "cat status.txt", delay: 1100 },
  { prompt: false, text: "● open for web & software engineering projects", delay: 1600 },
  { prompt: true, text: "cat base.txt", delay: 2200 },
  { prompt: false, text: "Vizianagaram / Bengaluru, India (IST)", delay: 2700 },
  { prompt: true, text: "ssh nitish@collaborate", delay: 3300 },
  { prompt: false, text: "connection established — ready to ship.", delay: 3900 },
];

const TypingLine = ({
  line,
  startDelay,
}: {
  line: (typeof terminalLines)[0];
  startDelay: number;
}) => {
  const [displayed, setDisplayed] = useState("");
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setStarted(true), startDelay);
    return () => clearTimeout(t);
  }, [startDelay]);

  useEffect(() => {
    if (!started) return;
    let i = 0;
    const interval = setInterval(() => {
      if (i <= line.text.length) {
        setDisplayed(line.text.slice(0, i));
        i++;
      } else {
        clearInterval(interval);
      }
    }, line.prompt ? 45 : 22);
    return () => clearInterval(interval);
  }, [started, line.text, line.prompt]);

  if (!started) return null;

  return (
    <div className="font-mono text-[12.5px] leading-[2.1]">
      {line.prompt ? (
        <>
          <span className="text-volt">❯ </span>
          <span className="text-paper">{displayed}</span>
        </>
      ) : (
        <span className="text-paper/65 pl-4">{displayed}</span>
      )}
    </div>
  );
};

const ContactSection = () => {
  return (
    <section
      id="contact"
      className="bg-transparent section-spacing"
    >
      <div className="section-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: Bold Editorial Contact CTA */}
          <div className="lg:col-span-7">
            <span className="section-eyebrow text-ink-muted block mb-3">
              What&apos;s Up · Contact
            </span>
            <h2 className="font-display font-black uppercase text-[clamp(2.4rem,5.8vw,5rem)] tracking-[-0.048em] leading-[0.88] text-ink mb-6">
              Let&apos;s build{" "}
              <span className="font-editorial italic font-semibold lowercase tracking-[-0.02em]">
                something
              </span>{" "}
              sharp.
            </h2>
            <p className="text-[15.5px] text-ink-muted leading-relaxed max-w-[50ch] mb-8">
              Based in India, open to engineering internships, full-stack web builds, software consultancy, and ambitious collaborations.
            </p>

            <div className="border-t border-ink/15">
              {links.map((link, i) => (
                <motion.a
                  key={link.label}
                  href={link.href}
                  target={link.external ? "_blank" : undefined}
                  rel={link.external ? "noopener noreferrer" : undefined}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: i * 0.06 }}
                  className="group flex items-center justify-between py-4 border-b border-ink/15 hover:px-3 hover:bg-volt transition-all duration-200"
                >
                  <div className="flex items-center gap-3.5 text-ink">
                    <link.icon size={18} strokeWidth={2} />
                    <span className="font-mono text-[13px] sm:text-[14px] font-medium">
                      {link.label}
                    </span>
                  </div>
                  <ArrowUpRight
                    size={16}
                    className="text-ink/50 group-hover:text-obsidian transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Right: Obsidian Terminal Telemetry */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="lg:col-span-5 rounded-2xl border border-obsidian bg-obsidian text-paper overflow-hidden shadow-[0_24px_60px_-20px_rgba(13,14,13,0.35)]"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-paper/12 bg-obsidian-elevated">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-paper/20" />
                <span className="w-2.5 h-2.5 rounded-full bg-paper/35" />
                <span className="w-2.5 h-2.5 rounded-full bg-volt" />
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-paper/50">
                nitish@portfolio ~ %
              </span>
            </div>
            <div className="p-5 sm:p-6 min-h-[260px]">
              {terminalLines.map((line, i) => (
                <TypingLine key={i} line={line} startDelay={line.delay} />
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
