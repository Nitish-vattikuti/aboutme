import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center surface-obsidian text-paper px-6">
      <div className="text-center max-w-md">
        <span className="inline-block px-3 py-1 rounded-full bg-volt text-obsidian font-mono text-[11px] font-semibold uppercase tracking-[0.2em] mb-6">
          Error 404
        </span>
        <h1 className="font-display font-black uppercase text-[clamp(3.5rem,12vw,7rem)] leading-[0.85] tracking-[-0.05em] mb-4">
          Off Track.
        </h1>
        <p className="text-[15px] text-paper/65 mb-8">
          The page <code className="text-volt">{location.pathname}</code> doesn&apos;t exist on this circuit.
        </p>
        <a
          href="/"
          className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-volt text-obsidian font-sans font-extrabold text-[12px] uppercase tracking-[0.08em] hover:bg-volt-dim transition-colors"
        >
          <ArrowLeft size={15} />
          Back to Home
        </a>
      </div>
    </div>
  );
};

export default NotFound;
