import { motion } from "framer-motion";
import signatureImg from "@/assets/signature.png";
import WalkingGallery from "@/features/home/components/WalkingGallery";

const AboutSection = () => {
  return (
    <section
      id="about"
      className="relative bg-transparent overflow-hidden"
    >
      {/* Top Editorial Statement */}
      <div className="section-container pt-20 md:pt-28 pb-8 md:pb-12">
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

      {/* Three.js Walking Gallery (Nitish walks/runs/reverses on scroll + hover reveals title!) */}
      <WalkingGallery />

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
