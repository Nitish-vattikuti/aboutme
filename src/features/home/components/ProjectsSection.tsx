import { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Github,
  ExternalLink,
  Video,
  X,
  AlertTriangle,
  Lightbulb,
  Wrench,
  BarChart3,
  LayoutGrid,
  List,
} from "lucide-react";
import { projectCategories, Project } from "@/data/projects";

type EnrichedProject = Project & {
  categoryId: string;
  categoryLabel: string;
  index: number;
};

const SectionBlock = ({
  icon: Icon,
  label,
  children,
  index,
}: {
  icon: any;
  label: string;
  children: React.ReactNode;
  index: number;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, delay: index * 0.06 }}
  >
    <div className="flex items-center gap-2 mb-3">
      <Icon size={13} className="text-volt" />
      <h3 className="font-mono text-xs text-volt uppercase tracking-[0.18em]">
        {label}
      </h3>
    </div>
    {children}
  </motion.div>
);

/* Subtle 3D tilt wrapper for the active preview frame */
const TiltStage = ({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick: () => void;
}) => {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-6, 6]), {
    stiffness: 220,
    damping: 22,
  });
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [5, -5]), {
    stiffness: 220,
    damping: 22,
  });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <div style={{ perspective: 1100 }}>
      <motion.div
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        onClick={onClick}
        className="cursor-pointer will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
};

const ProjectsSection = () => {
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"index" | "grid">("index");
  const [hoveredIdx, setHoveredIdx] = useState<number>(0);
  const [activeProject, setActiveProject] = useState<EnrichedProject | null>(null);

  const allProjects = useMemo<EnrichedProject[]>(() => {
    const items: EnrichedProject[] = [];
    let idx = 0;
    for (const cat of projectCategories) {
      for (const proj of cat.projects) {
        items.push({
          ...proj,
          categoryId: cat.id,
          categoryLabel:
            cat.id === "flagship"
              ? "Flagship"
              : cat.id === "servicenow"
              ? "ServiceNow"
              : "Web & ML",
          index: idx++,
        });
      }
    }
    return items;
  }, []);

  const filteredProjects = useMemo(() => {
    if (activeFilter === "all") return allProjects;
    return allProjects.filter((p) => p.categoryId === activeFilter);
  }, [activeFilter, allProjects]);

  useEffect(() => {
    setHoveredIdx(0);
  }, [activeFilter]);

  const featured = filteredProjects[hoveredIdx] ?? filteredProjects[0];

  useEffect(() => {
    document.body.style.overflow = activeProject ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [activeProject]);

  return (
    <>
      <section
        id="projects"
        className="relative bg-transparent section-spacing overflow-hidden"
      >
        {/* Subtle decorative contour line across white background */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-12 w-full h-64 opacity-[0.07]"
          viewBox="0 0 1440 240"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M-60 180 C240 40, 520 220, 860 90 C1140 -10, 1320 140, 1520 70"
            stroke="#111210"
            strokeWidth="1.5"
          />
        </svg>

        <div className="section-container relative z-10">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 pb-8 border-b border-ink/15">
            <div>
              <div className="inline-flex items-center gap-2.5 mb-3">
                <span className="w-2.5 h-2.5 rounded-sm bg-volt border border-ink/40" />
                <span className="section-eyebrow text-ink-muted">
                  Interactive Archive · {String(filteredProjects.length).padStart(2, "0")} Builds
                </span>
              </div>
              <h2 className="font-display font-black uppercase text-[clamp(2.4rem,6vw,5.2rem)] tracking-[-0.048em] leading-[0.88] text-ink">
                Projects
                <br />
                <span className="font-editorial italic font-semibold lowercase tracking-[-0.02em] underline decoration-volt decoration-[7px] underline-offset-8 whitespace-nowrap">
                  hall of fame
                </span>
              </h2>
            </div>

            {/* Filter Pills + View Switcher */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative inline-flex p-1 rounded-full border border-ink/15 bg-white shadow-sm">
                {[
                  { id: "all", label: "All" },
                  { id: "flagship", label: "Flagship" },
                  { id: "research", label: "Web & ML" },
                  { id: "servicenow", label: "ServiceNow" },
                ].map((tab) => {
                  const isActive = activeFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveFilter(tab.id)}
                      className={`relative px-4 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-[0.14em] transition-colors duration-200 ${
                        isActive ? "text-obsidian font-semibold" : "text-ink-muted hover:text-ink"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="proj-filter-pill"
                          transition={{ type: "spring", stiffness: 360, damping: 28 }}
                          className="absolute inset-0 rounded-full bg-volt -z-0"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="inline-flex p-1 rounded-full border border-ink/15 bg-white shadow-sm">
                <button
                  onClick={() => setViewMode("index")}
                  aria-label="Interactive index view"
                  className={`p-2 rounded-full transition-colors ${
                    viewMode === "index"
                      ? "bg-obsidian text-paper"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <List size={15} />
                </button>
                <button
                  onClick={() => setViewMode("grid")}
                  aria-label="Grid view"
                  className={`p-2 rounded-full transition-colors ${
                    viewMode === "grid"
                      ? "bg-obsidian text-paper"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <LayoutGrid size={15} />
                </button>
              </div>

              <a
                href="https://github.com/Nitish-vattikuti"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted hover:text-ink transition-colors ml-1"
              >
                GitHub
                <ArrowUpRight size={13} />
              </a>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {viewMode === "index" ? (
              /* ── Mode A: Interactive Editorial Index + Sticky 3D Preview Stage ── */
              <motion.div
                key="index-view"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
              >
                {/* Kinetic Project Index Rows */}
                <div className="lg:col-span-7 order-2 lg:order-1 border-t border-ink/15">
                  {filteredProjects.map((project, i) => {
                    const isActive = i === hoveredIdx;
                    return (
                      <motion.button
                        key={project.title}
                        onMouseEnter={() => setHoveredIdx(i)}
                        onFocus={() => setHoveredIdx(i)}
                        onClick={() => {
                          setHoveredIdx(i);
                          setActiveProject(project);
                        }}
                        initial={{ opacity: 0, x: -16 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: "-30px" }}
                        transition={{ duration: 0.4, delay: i * 0.05 }}
                        className="group relative w-full text-left py-6 sm:py-7 px-3 sm:px-5 border-b border-ink/15 overflow-hidden flex items-center justify-between gap-4"
                      >
                        {/* Animated radium yellow sweep background */}
                        <motion.span
                          initial={false}
                          animate={{
                            scaleY: isActive ? 1 : 0,
                          }}
                          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                          style={{ originY: 1 }}
                          className="pointer-events-none absolute inset-0 bg-volt -z-0"
                        />

                        <div className="relative z-10 flex items-center gap-4 sm:gap-6 min-w-0">
                          <span
                            className={`font-mono text-[12px] font-semibold shrink-0 transition-colors ${
                              isActive ? "text-obsidian" : "text-ink-muted"
                            }`}
                          >
                            {String(i + 1).padStart(2, "0")}
                          </span>

                          <div className="min-w-0">
                            <h3
                              className={`font-display font-black uppercase text-[clamp(1.15rem,2.4vw,1.9rem)] leading-[1.02] tracking-[-0.035em] transition-transform duration-300 truncate ${
                                isActive
                                  ? "text-obsidian translate-x-1"
                                  : "text-ink"
                              }`}
                            >
                              {project.title}
                            </h3>
                            <div className="mt-1.5 flex flex-wrap items-center gap-2">
                              <span
                                className={`font-mono text-[10px] uppercase tracking-[0.14em] ${
                                  isActive ? "text-obsidian/75" : "text-ink-muted"
                                }`}
                              >
                                {project.categoryLabel}
                              </span>
                              <span className="text-ink/25">·</span>
                              <span
                                className={`font-mono text-[10px] truncate max-w-[200px] sm:max-w-none ${
                                  isActive ? "text-obsidian/75" : "text-ink-muted"
                                }`}
                              >
                                {project.technologies.slice(0, 3).join(" / ")}
                              </span>
                            </div>
                          </div>
                        </div>

                        <span
                          className={`relative z-10 shrink-0 w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-300 ${
                            isActive
                              ? "border-obsidian bg-obsidian text-volt rotate-45 scale-105"
                              : "border-ink/20 text-ink"
                          }`}
                        >
                          <ArrowUpRight size={17} />
                        </span>
                      </motion.button>
                    );
                  })}
                </div>

                {/* 3D-Tilt Live Showcase Stage (Visible on mobile, tablet & desktop!) */}
                {featured && (
                  <div className="lg:col-span-5 order-1 lg:order-2 lg:sticky lg:top-28">
                    <TiltStage onClick={() => setActiveProject(featured)}>
                      <div className="rounded-2xl border border-ink/15 bg-white p-3.5 shadow-[0_32px_70px_-30px_rgba(17,18,16,0.25)]">
                        {/* Curtain-revealed image */}
                        <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-obsidian">
                          <AnimatePresence mode="wait">
                            <motion.img
                              key={featured.title}
                              src={featured.image}
                              alt={featured.title}
                              initial={{
                                clipPath: "inset(100% 0% 0% 0%)",
                                scale: 1.08,
                              }}
                              animate={{
                                clipPath: "inset(0% 0% 0% 0%)",
                                scale: 1,
                              }}
                              exit={{
                                clipPath: "inset(0% 0% 100% 0%)",
                                scale: 1.04,
                              }}
                              transition={{
                                duration: 0.45,
                                ease: [0.76, 0, 0.24, 1],
                              }}
                              className="w-full h-full object-cover"
                            />
                          </AnimatePresence>

                          {/* Floating badge */}
                          <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-obsidian/85 backdrop-blur-sm text-paper font-mono text-[10px] uppercase tracking-[0.18em]">
                            {String(hoveredIdx + 1).padStart(2, "0")} /{" "}
                            {String(filteredProjects.length).padStart(2, "0")}
                          </div>
                          <div className="absolute top-3 right-3 px-2.5 py-1 rounded bg-volt text-obsidian font-sans font-extrabold text-[9.5px] uppercase tracking-[0.12em]">
                            {featured.categoryLabel}
                          </div>

                          {/* Animated progress hairline */}
                          <div className="absolute inset-x-0 bottom-0 h-[3px] bg-paper/15">
                            <motion.div
                              className="h-full bg-volt"
                              animate={{
                                width: `${((hoveredIdx + 1) / filteredProjects.length) * 100}%`,
                              }}
                              transition={{ duration: 0.4, ease: "easeOut" }}
                            />
                          </div>
                        </div>

                        {/* Stage Footer Info */}
                        <div className="pt-4 px-1 pb-1">
                          <AnimatePresence mode="wait">
                            <motion.div
                              key={featured.title}
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -6 }}
                              transition={{ duration: 0.25 }}
                            >
                              <p className="text-[13.5px] leading-relaxed text-ink-muted line-clamp-2 min-h-[42px]">
                                {featured.summary}
                              </p>
                              <div className="mt-4 pt-3.5 border-t border-ink/10 flex items-center justify-between">
                                <div className="flex flex-wrap gap-1.5">
                                  {featured.technologies.slice(0, 3).map((tech) => (
                                    <span
                                      key={tech}
                                      className="font-mono text-[9.5px] uppercase tracking-[0.1em] px-2 py-0.5 rounded bg-paper-alt text-ink/80"
                                    >
                                      {tech}
                                    </span>
                                  ))}
                                </div>
                                <span className="inline-flex items-center gap-1 font-sans font-extrabold text-[11px] uppercase tracking-[0.08em] text-obsidian bg-volt px-3 py-1 rounded-full shrink-0">
                                  Open
                                  <ArrowUpRight size={13} />
                                </span>
                              </div>
                            </motion.div>
                          </AnimatePresence>
                        </div>
                      </div>
                    </TiltStage>
                  </div>
                )}
              </motion.div>
            ) : (
              /* ── Mode B: Animated Editorial Grid View ── */
              <motion.div
                key="grid-view"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
              >
                {filteredProjects.map((project, i) => (
                  <motion.button
                    key={project.title}
                    layout
                    onClick={() => setActiveProject(project)}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.38, delay: i * 0.05 }}
                    className="group text-left rounded-2xl border border-ink/14 bg-white overflow-hidden hover:border-obsidian hover:-translate-y-1.5 transition-all duration-300 flex flex-col shadow-sm hover:shadow-[0_24px_50px_-20px_rgba(17,18,16,0.2)]"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-obsidian">
                      <img
                        src={project.image}
                        alt={project.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-obsidian/80 backdrop-blur-sm border border-paper/15 font-mono text-[10px] tracking-[0.16em] text-paper">
                        {String(i + 1).padStart(2, "0")}
                      </div>
                      <div className="absolute top-3 right-3 px-2.5 py-1 rounded bg-volt text-obsidian font-sans font-extrabold text-[9.5px] uppercase tracking-[0.12em]">
                        {project.categoryLabel}
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <h3 className="font-display font-bold text-xl tracking-[-0.03em] text-ink group-hover:underline decoration-volt decoration-[3px] underline-offset-4 leading-tight">
                          {project.title}
                        </h3>
                        <p className="mt-2 text-[13px] leading-relaxed text-ink-muted line-clamp-2">
                          {project.summary}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-ink/10">
                        <div className="flex flex-wrap gap-1.5">
                          {project.technologies.slice(0, 2).map((tech) => (
                            <span
                              key={tech}
                              className="font-mono text-[10px] uppercase tracking-[0.1em] px-2 py-0.5 rounded bg-paper-alt text-ink/80 border border-ink/10"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ink group-hover:bg-volt px-2 py-0.5 rounded transition-colors">
                          Inspect
                          <ArrowUpRight size={13} />
                        </span>
                      </div>
                    </div>
                  </motion.button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Case Study Detail Modal */}
      {createPortal(
        <AnimatePresence>
          {activeProject && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6"
              onClick={() => setActiveProject(null)}
            >
              <div className="absolute inset-0 bg-obsidian/80 backdrop-blur-md" />
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 14 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="relative z-10 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-paper/15 bg-obsidian text-paper shadow-2xl"
              >
                <div className="sticky top-0 z-20 flex items-start justify-between gap-4 p-5 sm:p-6 border-b border-paper/12 bg-obsidian/95 backdrop-blur-md">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-volt">
                      Case Study // Architecture Breakdown
                    </span>
                    <h2 className="mt-1 font-display font-black text-2xl sm:text-3xl tracking-[-0.035em] text-paper">
                      {activeProject.title}
                    </h2>
                    <p className="mt-1 text-[14px] text-paper/65 max-w-2xl">
                      {activeProject.summary}
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveProject(null)}
                    aria-label="Close modal"
                    className="p-2 rounded-lg border border-paper/15 text-paper/75 hover:border-volt hover:text-volt transition-colors shrink-0"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="p-5 sm:p-7 space-y-8">
                  <div className="rounded-xl overflow-hidden aspect-video border border-paper/12">
                    <img
                      src={activeProject.image}
                      alt={activeProject.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {activeProject.gallery && activeProject.gallery.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {activeProject.gallery.map((img, i) => (
                        <div
                          key={i}
                          className="rounded-xl overflow-hidden aspect-video border border-paper/12 bg-obsidian-elevated"
                        >
                          <img
                            src={img}
                            alt={`${activeProject.title} screenshot ${i + 1}`}
                            className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-500"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pb-5 border-b border-paper/12">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-paper/50 mr-2">
                      <Wrench size={13} />
                      Stack
                    </span>
                    {activeProject.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono text-[11px] px-3 py-1 rounded-full border border-paper/15 bg-obsidian-elevated text-paper/85"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <SectionBlock icon={Lightbulb} label="Problem" index={1}>
                    <p className="text-[15px] text-paper/85 leading-[1.7]">
                      {activeProject.problem}
                    </p>
                  </SectionBlock>

                  <SectionBlock icon={ArrowRight} label="Architecture Pipeline" index={2}>
                    <p className="text-[15px] text-paper/85 leading-[1.7] mb-5">
                      {activeProject.architecture}
                    </p>
                    <div className="space-y-2.5 pl-4 border-l-2 border-volt/40">
                      {activeProject.architecturePipeline.map((step, i) => (
                        <p key={i} className="font-mono text-[12.5px] text-paper/80 leading-relaxed">
                          <span className="text-volt mr-3">{String(i + 1).padStart(2, "0")}</span>
                          {step}
                        </p>
                      ))}
                    </div>
                  </SectionBlock>

                  <SectionBlock icon={Lightbulb} label="Engineering Decisions" index={3}>
                    <div className="space-y-3">
                      {activeProject.decisions.map((decision, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-3 rounded-xl bg-obsidian-elevated border border-paper/10 p-4"
                        >
                          <span className="font-mono text-[12px] text-volt shrink-0 mt-0.5">
                            0{i + 1}
                          </span>
                          <p className="text-[14px] text-paper/85 leading-[1.65]">{decision}</p>
                        </div>
                      ))}
                    </div>
                  </SectionBlock>

                  <SectionBlock icon={AlertTriangle} label="Failure Modes & Mitigations" index={4}>
                    <ul className="space-y-2.5">
                      {activeProject.failureModes.map((failure, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-3 text-[14px] text-paper/80 leading-[1.65]"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-volt mt-2 shrink-0" />
                          {failure}
                        </li>
                      ))}
                    </ul>
                  </SectionBlock>

                  <SectionBlock icon={BarChart3} label="Results & Learnings" index={5}>
                    {activeProject.metrics && activeProject.metrics.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5">
                        {activeProject.metrics.map((metric) => (
                          <div
                            key={metric.label}
                            className="rounded-xl bg-obsidian-elevated border border-paper/12 p-3.5 text-center"
                          >
                            <p className="font-display font-black text-xl sm:text-2xl text-volt leading-none mb-1.5">
                              {metric.value}
                            </p>
                            <p className="font-mono text-[9.5px] text-paper/60 uppercase tracking-[0.14em]">
                              {metric.label}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                    <ul className="space-y-2.5">
                      {activeProject.results.map((result, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-3 text-[14px] text-paper/85 leading-[1.65]"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-volt mt-2 shrink-0" />
                          {result}
                        </li>
                      ))}
                    </ul>
                  </SectionBlock>

                  <div className="flex flex-wrap items-center gap-3 pt-6 border-t border-paper/12">
                    {activeProject.video && (
                      <a
                        href={activeProject.video}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-volt text-obsidian font-sans font-extrabold text-[12px] uppercase tracking-[0.08em] hover:bg-volt-dim transition-colors"
                      >
                        <Video size={15} />
                        Video Presentation
                      </a>
                    )}
                    {activeProject.github && (
                      <a
                        href={activeProject.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 h-11 px-5 rounded-full border border-paper/20 text-paper font-mono text-[12px] uppercase tracking-[0.12em] hover:border-volt hover:text-volt transition-colors"
                      >
                        <Github size={15} />
                        View Source
                      </a>
                    )}
                    {activeProject.demo && (
                      <a
                        href={activeProject.demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-volt text-obsidian font-sans font-extrabold text-[12px] uppercase tracking-[0.08em] hover:bg-volt-dim transition-colors"
                      >
                        <ExternalLink size={15} />
                        Live Demo
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
};

export default ProjectsSection;
