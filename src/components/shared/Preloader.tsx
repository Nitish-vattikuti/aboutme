import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Minimalist fullscreen preloader matching landonorris.com:
 * - Solid radium golden-yellow (#D2FF00) canvas
 * - Centered obsidian geometric NV monogram (N & V animate in separately)
 * - Subtle bold condensed uppercase "LOAD NITISH" at bottom center
 * - Fast, crisp upward wipe reveal onto the hero while NV lifts toward header center
 */
const Preloader = () => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setVisible(false);
      return;
    }

    document.body.style.overflow = "hidden";
    const timer = setTimeout(() => {
      setVisible(false);
      document.body.style.overflow = "";
    }, 1350);

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="nv-preloader"
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{
            clipPath: "inset(0% 0% 100% 0%)",
            transition: { duration: 0.65, ease: [0.76, 0, 0.24, 1] },
          }}
          className="fixed inset-0 z-[100] bg-volt text-obsidian flex items-center justify-center overflow-hidden select-none"
        >
          {/* Dead-center NV monogram matching Navbar NVMonogram geometry */}
          <motion.div
            exit={{
              y: "-42vh",
              scale: 0.68,
              opacity: 0,
              transition: { duration: 0.55, ease: [0.76, 0, 0.24, 1] },
            }}
            className="relative flex items-center justify-center"
          >
            <svg
              viewBox="0 0 48 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-[70px] sm:w-[82px] h-auto text-obsidian"
              aria-label="NV Loading"
            >
              {/* First half: N snaps in from center */}
              <motion.path
                d="M5 27L10 5H15.5L21 19L24 5H29.5L24.5 27H19L13.5 13L10.5 27H5Z"
                fill="currentColor"
                initial={{ opacity: 0, x: 9, scale: 0.9 }}
                animate={{
                  opacity: [0, 1, 1],
                  x: [9, 9, 0],
                  scale: [0.9, 1, 1],
                }}
                transition={{
                  duration: 0.85,
                  times: [0, 0.42, 1],
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
              {/* Second half: V draws/slides in beside N */}
              <motion.path
                d="M27.5 5H33.5L35 19.5L41.5 5H47L36.5 27H30.5L27.5 5Z"
                fill="currentColor"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: 0.45,
                  delay: 0.48,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
            </svg>
          </motion.div>

          {/* Bottom-center bold condensed uppercase label mirroring "LOAD NORRIS" */}
          <motion.span
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.25 } }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="absolute bottom-7 left-1/2 -translate-x-1/2 font-condensed font-black uppercase text-[12px] tracking-[0.06em] text-obsidian whitespace-nowrap"
          >
            LOAD NITISH
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Preloader;
