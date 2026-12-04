import soldStamp from "@/assets/sold-out.png";
import rentedStamp from "@/assets/rented-out.png";
import { cn } from "@/lib/utils";

interface SoldOverlayProps {
  /** Property status from DB. Overlay shows when status === 'sold' or 'rented'. */
  status?: string | null;
  /** Optional: force show regardless of status. */
  show?: boolean;
  /** Optional: explicit type override. If omitted, derived from status. */
  type?: "sold" | "rented";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeMap = {
  sm: "w-28 h-28",
  md: "w-44 h-44",
  lg: "w-56 h-56",
};

const SoldOverlay = ({ status, show, type, size = "md", className }: SoldOverlayProps) => {
  const isSold = status === "sold";
  const isRented = status === "rented";
  const visible = show ?? (isSold || isRented);
  if (!visible) return null;

  const stampType = type ?? (isRented ? "rented" : "sold");
  const src = stampType === "rented" ? rentedStamp : soldStamp;
  const alt = stampType === "rented" ? "Rented out" : "Sold out";

  return (
    <div
      className={cn(
        "absolute inset-0 z-20 flex items-center justify-center pointer-events-none",
        className
      )}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={cn(
          sizeMap[size],
          "object-contain -rotate-12 drop-shadow-[0_4px_12px_rgba(200,16,46,0.45)] select-none"
        )}
      />
    </div>
  );
};

export default SoldOverlay;
