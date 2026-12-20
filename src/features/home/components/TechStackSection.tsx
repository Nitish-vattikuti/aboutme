import { motion } from "framer-motion";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import servicenowIcon from "@/assets/servicenow.png";

interface StackItem {
  name: string;
  icon?: string;
  desc: string;
}

interface StackCategory {
  index: string;
  label: string;
  items: StackItem[];
}

const stack: StackCategory[] = [
  {
    index: "01",
    label: "Programming Languages",
    items: [
      { name: "Python", icon: "python", desc: "General-purpose language for ML, scripting, and simulation." },
      { name: "SQL", icon: "mysql", desc: "Structured query language for relational databases." },
      { name: "Java", icon: "java", desc: "Object-oriented language used for systems development." },
      { name: "C/C++", icon: "cplusplus", desc: "System-level languages for efficiency and performance." },
      { name: "JavaScript", icon: "javascript", desc: "Web scripting language for interactive interfaces." },
    ],
  },
  {
    index: "02",
    label: "Frameworks & Libraries",
    items: [
      { name: "NumPy", icon: "numpy", desc: "Scientific computing library for array processing in Python." },
      { name: "OpenCV", icon: "opencv", desc: "Open-source computer vision library for image and video processing." },
      { name: "TensorFlow.js", icon: "tensorflow", desc: "ML library for running models directly in-browser." },
      { name: "Zustand", icon: "react", desc: "Lightweight state management for React applications." },
      { name: "HTML5", icon: "html5", desc: "Standard markup language for structuring web content." },
      { name: "CSS3", icon: "css3", desc: "Style sheet language for responsive web layouts." },
    ],
  },
  {
    index: "03",
    label: "Tools & Systems",
    items: [
      { name: "ServiceNow (CSA/CAD)", icon: servicenowIcon, desc: "Certified ServiceNow System Administrator & Application Developer." },
      { name: "Docker", icon: "docker", desc: "Containerization platform to build, share, and run applications." },
      { name: "Linux", icon: "linux", desc: "Open-source Unix-like operating system." },
      { name: "Git", icon: "git", desc: "Distributed version control system." },
      { name: "GitHub", icon: "github", desc: "Cloud platform for repositories and collaboration." },
      { name: "MySQL", icon: "mysql", desc: "Relational database management system." },
      { name: "PowerBI", icon: "powerbi", desc: "Business intelligence and data visualization platform." },
      { name: "Figma", icon: "figma", desc: "Collaborative interface design tool." },
    ],
  },
];

const TechIcon = ({ slug }: { slug: string }) => {
  const isUrl = slug.startsWith("http") || slug.startsWith("/") || slug.startsWith("data:");
  const src = isUrl ? slug : `https://cdn.simpleicons.org/${slug}/111210`;
  return (
    <img
      src={src}
      alt=""
      className="w-4 h-4 object-contain opacity-80 group-hover:opacity-100 transition-opacity"
      loading="lazy"
    />
  );
};

const TechStackSection = () => {
  return (
    <TooltipProvider delayDuration={180}>
      <section
        id="stack"
        className="bg-transparent section-spacing"
      >
        <div className="section-container">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <span className="section-eyebrow text-ink-muted block mb-2.5">
                Tech Stack
              </span>
              <h2 className="font-display font-black uppercase text-[clamp(2.2rem,5vw,4.2rem)] tracking-[-0.045em] leading-[0.9] text-ink">
                Tools I{" "}
                <span className="font-editorial italic font-semibold lowercase tracking-[-0.02em]">
                  build with
                </span>
              </h2>
            </div>
            <p className="max-w-[34ch] text-[14px] text-ink-muted">
              A focused engineering toolkit spanning systems code, computer vision, cloud platforms, and modern web UI.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {stack.map((category, catIdx) => (
              <motion.div
                key={category.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: catIdx * 0.08 }}
                className="rounded-2xl border border-ink/15 bg-white p-6 md:p-7 flex flex-col justify-between shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between mb-5 pb-4 border-b border-ink/10">
                    <h3 className="font-display font-bold text-lg tracking-[-0.02em] text-ink">
                      {category.label}
                    </h3>
                    <span className="px-2 py-0.5 rounded bg-volt text-obsidian font-mono text-[10px] font-semibold">
                      {category.index}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {category.items.map((item) => (
                      <Tooltip key={item.name}>
                        <TooltipTrigger asChild>
                          <span className="group inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-ink/15 bg-paper hover:bg-volt hover:border-obsidian/40 font-mono text-[11.5px] text-ink transition-all duration-200 cursor-default">
                            {item.icon && <TechIcon slug={item.icon} />}
                            {item.name}
                          </span>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-[230px] text-xs bg-obsidian text-paper border-paper/15">
                          {item.desc}
                        </TooltipContent>
                      </Tooltip>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </TooltipProvider>
  );
};

export default TechStackSection;
