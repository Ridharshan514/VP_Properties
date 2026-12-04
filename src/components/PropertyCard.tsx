import { forwardRef } from "react";
import { Link } from "react-router-dom";
import { MapPin, Bed, Bath, Maximize, ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import SoldOverlay from "@/components/SoldOverlay";

interface PropertyCardProps {
  id: string;
  title: string;
  location: string;
  price: number;
  propertyType: "buy" | "rent";
  bedrooms: number;
  bathrooms: number | null;
  areaSqft: number | null;
  status: string;
  imageUrl: string | null;
  featured?: boolean;
  priceSuffix?: string | null;
  className?: string;
  variant?: "default" | "editorial" | "minimal";
}

// Image helper — returns original URL (Supabase image transformations require paid plan)
const optimizeImage = (url: string | null, _width: number): string | null => {
  if (!url) return null;
  return url;
};

const PropertyCard = forwardRef<HTMLAnchorElement, PropertyCardProps>(({
  id,
  title,
  location,
  price,
  propertyType,
  bedrooms,
  bathrooms,
  areaSqft,
  status,
  imageUrl,
  featured = false,
  priceSuffix,
  className,
  variant = "default",
}, ref) => {
  const suffix = priceSuffix?.trim() ? ` ${priceSuffix.trim()}` : "";
  const shortSuffix = priceSuffix?.trim() ? "+" : "";
  const optimizedImage = optimizeImage(imageUrl, 800);

  const formatPrice = (price: number, type: "buy" | "rent") => {
    if (type === "rent") {
      return `Rs. ${price.toLocaleString()}/mo`;
    }
    if (price >= 1_000_000) {
      const m = price / 1_000_000;
      return `Rs. ${(m % 1 === 0 ? m.toFixed(0) : m.toFixed(1))} Million${suffix}`;
    }
    return `Rs. ${price.toLocaleString()}${suffix}`;
  };

  // Short format for mobile
  const formatPriceShort = (price: number, type: "buy" | "rent") => {
    if (type === "rent") {
      if (price >= 1000) {
        return `${(price / 1000).toFixed(0)}K/mo`;
      }
      return `${price.toLocaleString()}/mo`;
    }
    if (price >= 1_000_000) {
      const m = price / 1_000_000;
      return `Rs. ${(m % 1 === 0 ? m.toFixed(0) : m.toFixed(1))}M${shortSuffix}`;
    }
    return `Rs. ${price.toLocaleString()}${shortSuffix}`;
  };

  if (variant === "editorial") {
    return (
      <Link ref={ref} to={`/properties/${id}`} className={cn("group block", className)}>
        <motion.div
          whileHover={{ y: -8 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          {/* Image */}
          <div className="relative aspect-[3/4] overflow-hidden rounded-xl sm:rounded-2xl bg-muted">
            {optimizedImage ? (
              <motion.img
                src={optimizedImage}
                alt={title}
                width="600"
                height="800"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
                whileHover={{ scale: 1.08 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary/10 to-primary/30 flex items-center justify-center">
                <span className="font-display text-4xl sm:text-6xl text-primary/20 font-bold">VP</span>
              </div>
            )}

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

            {/* Content Overlay */}
            <div className="absolute inset-x-0 bottom-0 p-3 sm:p-6">
              <div className="flex items-center gap-1.5 sm:gap-2 mb-2 sm:mb-3">
                <span className="px-2 py-0.5 sm:px-3 sm:py-1.5 text-[10px] sm:text-xs font-semibold uppercase tracking-wider bg-accent text-accent-foreground rounded-full">
                  {propertyType === "rent" ? "Rent" : "Sale"}
                </span>
                {featured && (
                  <span className="hidden sm:inline px-3 py-1.5 text-xs font-semibold uppercase tracking-wider bg-white/20 text-white rounded-full backdrop-blur-sm">
                    Featured
                  </span>
                )}
              </div>
              <h3 className="font-display text-base sm:text-xl font-semibold text-white mb-1 sm:mb-2 line-clamp-2">
                {title}
              </h3>
              <div className="flex items-center gap-1.5 sm:gap-2 text-white/70 text-xs sm:text-sm mb-2 sm:mb-4">
                <MapPin className="h-3 w-3 sm:h-4 sm:w-4 text-accent shrink-0" />
                <span className="truncate">{location}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-display text-base sm:text-xl font-bold text-accent">
                  <span className="sm:hidden">{formatPriceShort(price, propertyType)}</span>
                  <span className="hidden sm:inline">{formatPrice(price, propertyType)}</span>
                </span>
                <motion.div
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-accent flex items-center justify-center"
                  whileHover={{ scale: 1.1 }}
                >
                  <ArrowUpRight className="h-4 w-4 sm:h-5 sm:w-5 text-accent-foreground" />
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>
      </Link>
    );
  }

  if (variant === "minimal") {
    return (
      <Link ref={ref} to={`/properties/${id}`} className={cn("group block", className)}>
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="flex gap-4 sm:gap-6 p-3 sm:p-4 rounded-xl hover:bg-secondary/50 transition-colors"
        >
          <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-xl overflow-hidden shrink-0 bg-muted">
            {optimizedImage ? (
              <img src={optimizeImage(imageUrl, 300) || ""} alt={title} width="112" height="112" loading="lazy" decoding="async" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary/10 to-primary/30 flex items-center justify-center">
                <span className="font-display text-xl sm:text-2xl text-primary/20 font-bold">VP</span>
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-display text-base sm:text-lg font-semibold text-foreground mb-1 truncate group-hover:text-accent transition-colors">
              {title}
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground mb-2">{location}</p>
            <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm text-muted-foreground">
              {bedrooms > 0 && <span>{bedrooms} Beds</span>}
              {bathrooms && <span>{bathrooms} Baths</span>}
            </div>
            <p className="font-display text-base sm:text-lg font-bold text-accent mt-2">
              {formatPrice(price, propertyType)}
            </p>
          </div>
        </motion.div>
      </Link>
    );
  }

  // Default variant
  return (
    <Link ref={ref} to={`/properties/${id}`} className={cn("group block", className)}>
      <motion.div
        whileHover={{ y: -8 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "bg-card rounded-xl sm:rounded-2xl overflow-hidden border border-border/50",
          featured && "ring-2 ring-accent/30"
        )}
        style={{ boxShadow: "var(--shadow-soft)" }}
      >
        {/* Image */}
        <div className="relative aspect-[4/3] bg-muted overflow-hidden">
          {optimizedImage ? (
            <motion.img
              src={optimizedImage}
              alt={title}
              width="800"
              height="600"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/10 to-primary/30 flex items-center justify-center">
              <span className="font-display text-4xl sm:text-5xl text-primary/20 font-bold">VP</span>
            </div>
          )}

          {/* Badges */}
          <div className="absolute top-3 left-3 sm:top-4 sm:left-4 flex gap-2">
            <span className="px-2 py-1 sm:px-3 sm:py-1.5 text-[10px] sm:text-xs font-semibold uppercase tracking-wide bg-card/95 backdrop-blur-sm text-foreground rounded-full">
              {propertyType === "rent" ? "Rent" : "Sale"}
            </span>
            {featured && (
              <span className="hidden sm:inline px-3 py-1.5 text-xs font-semibold uppercase tracking-wide bg-accent text-accent-foreground rounded-full">
                Featured
              </span>
            )}
          </div>

          {/* Sold / Rented stamp overlay */}
          <SoldOverlay
            status={status}
            type={propertyType === "rent" ? "rented" : "sold"}
            size="sm"
          />

          {/* CTA Arrow — always visible on mobile, hover on desktop */}
          <motion.div
            className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 w-11 h-11 bg-accent rounded-full flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
            whileHover={{ scale: 1.1 }}
          >
            <ArrowUpRight className="h-5 w-5 text-accent-foreground" />
          </motion.div>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6">
          <h3 className="font-display text-base sm:text-xl font-semibold text-foreground mb-1.5 sm:mb-2 line-clamp-1 group-hover:text-accent transition-colors duration-300">
            {title}
          </h3>

          <div className="flex items-center gap-1.5 sm:gap-2 text-muted-foreground mb-3 sm:mb-4">
            <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-accent" />
            <span className="text-xs sm:text-sm truncate">{location}</span>
          </div>

          <div className="flex items-center gap-3 sm:gap-5 text-xs sm:text-sm text-muted-foreground pb-3 sm:pb-4 mb-3 sm:mb-4 border-b border-border">
            {bedrooms > 0 && (
              <div className="flex items-center gap-1">
                <Bed className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-accent/70" />
                <span>{bedrooms}</span>
              </div>
            )}
            {bathrooms && (
              <div className="flex items-center gap-1">
                <Bath className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-accent/70" />
                <span>{bathrooms}</span>
              </div>
            )}
            {areaSqft && (
              <div className="hidden sm:flex items-center gap-1">
                <Maximize className="h-4 w-4 text-accent/70" />
                <span>{areaSqft.toLocaleString()} sqft</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <span className="font-display text-base sm:text-xl font-bold text-accent">
              <span className="sm:hidden">{formatPriceShort(price, propertyType)}</span>
              <span className="hidden sm:inline">{formatPrice(price, propertyType)}</span>
            </span>
            <span className="text-[10px] sm:text-xs text-muted-foreground font-medium tracking-wide group-hover:text-accent transition-colors">
              Details →
            </span>
          </div>
        </div>
      </motion.div>
    </Link>
  );
});

PropertyCard.displayName = "PropertyCard";

export default PropertyCard;
