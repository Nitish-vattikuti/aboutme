import { motion } from "framer-motion";

const principles = [
  {
    label: "Systems over demos",
    detail: "Production reliability matters more than impressive prototypes.",
  },
  {
    label: "Evaluation before scaling",
    detail: "Measure what works before building more of it.",
  },
  {
    label: "Retrieval before prompting",
    detail: "Better context beats better prompts every time.",
  },
  {
    label: "Observability for every AI system",
    detail: "If you can't monitor it, you can't trust it.",
  },
];

const EngineeringApproachSection = () => {
  return (
    <section
      id="approach"
      className="bg-transparent section-spacing"
    >
      <div className="section-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <span className="section-eyebrow text-ink-muted block mb-2.5">
              Engineering Approach
            </span>
            <h2 className="font-display font-black uppercase text-[clamp(2.2rem,5vw,4.2rem)] tracking-[-0.045em] leading-[0.9] text-ink">
              How I{" "}
              <span className="font-editorial italic font-semibold lowercase tracking-[-0.02em]">
                think
              </span>
            </h2>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-muted">
            04 Core Principles
          </span>
        </div>

        <div className="border-t border-ink/15">
          {principles.map((p, i) => (
            <motion.div
              key={p.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="group grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 py-7 md:py-9 px-3 md:px-5 border-b border-ink/15 items-center hover:bg-obsidian hover:text-paper transition-colors duration-300"
            >
              <div className="md:col-span-1 font-mono text-[12px] font-semibold text-ink-muted group-hover:text-volt transition-colors">
                {String(i + 1).padStart(2, "0")}
              </div>
              <div className="md:col-span-5">
                <h3 className="font-display font-bold text-xl md:text-2xl tracking-[-0.03em] text-ink group-hover:text-paper transition-colors">
                  {p.label}
                </h3>
              </div>
              <div className="md:col-span-6">
                <p className="text-[14px] md:text-[15px] text-ink-muted group-hover:text-paper/75 transition-colors leading-relaxed">
                  {p.detail}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default EngineeringApproachSection;
