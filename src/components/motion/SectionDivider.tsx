import { cn } from "@/lib/utils";

interface SectionDividerProps {
  variant?: "wave" | "angle" | "curve";
  flip?: boolean;
  className?: string;
  fillClass?: string;
}

const SectionDivider = ({ variant = "wave", flip = false, className, fillClass = "fill-background" }: SectionDividerProps) => {
  const paths = {
    wave: "M0,64 C320,120 640,0 960,64 C1280,128 1600,0 1920,64 L1920,160 L0,160 Z",
    angle: "M0,128 L1920,0 L1920,160 L0,160 Z",
    curve: "M0,160 Q960,0 1920,160 L1920,160 L0,160 Z",
  };

  return (
    <div className={cn("relative w-full overflow-hidden leading-none", flip && "rotate-180", className)} style={{ marginTop: "-1px", marginBottom: "-1px" }}>
      <svg
        viewBox="0 0 1920 160"
        preserveAspectRatio="none"
        className={cn("block w-full h-12 sm:h-16 md:h-20 lg:h-24", fillClass)}
      >
        <path d={paths[variant]} />
      </svg>
    </div>
  );
};

export default SectionDivider;
