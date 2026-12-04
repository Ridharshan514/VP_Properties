import { cn } from "@/lib/utils";
import logoImg from "@/assets/logo.png";

interface LogoProps {
  className?: string;
  variant?: "light" | "dark";
}

const Logo = ({ className, variant = "dark" }: LogoProps) => {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <img
        src={logoImg}
        alt="VP Properties"
        className="h-10 w-auto object-contain"
      />
      <div className="flex flex-col leading-tight">
        <span className={cn(
          "font-display text-xl font-bold tracking-tight",
          variant === "light" ? "text-primary-foreground" : "text-foreground"
        )}>
          VP Properties
        </span>
        <span className={cn(
          "text-[10px] tracking-[0.2em] uppercase font-medium",
          "text-accent"
        )}>
          Pvt Ltd
        </span>
      </div>
    </div>
  );
};

export default Logo;
