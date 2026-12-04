import { Link } from "react-router-dom";
import { MapPin, Bed, Bath, Maximize, ArrowUpRight, Star, MessageCircle } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import SoldOverlay from "@/components/SoldOverlay";

interface EnhancedPropertyCardProps {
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
  projectName?: string | null;
  furnishing?: string | null;
  priceSuffix?: string | null;
  className?: string;
}

const EnhancedPropertyCard = ({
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
  projectName,
  furnishing,
  priceSuffix,
  className,
}: EnhancedPropertyCardProps) => {
  const suffix = priceSuffix?.trim() ? ` ${priceSuffix.trim()}` : "";
  const shortSuffix = priceSuffix?.trim() ? "+" : "";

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

  const isUnavailable = status !== "available";
  
  const handleWhatsAppClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const message = encodeURIComponent(
      `Hi, I'm interested in the property: ${title} in ${location}. Price: ${formatPrice(price, propertyType)}. Please provide more details.`
    );
    window.open(`https://wa.me/94771234567?text=${message}`, "_blank");
  };

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "group relative bg-card rounded-2xl overflow-hidden border border-border/40 transition-all duration-500",
        "hover:border-accent/20 hover:shadow-card-hover",
        featured && "ring-2 ring-accent/30 shadow-gold",
        className
      )}
      style={{ boxShadow: "var(--shadow-soft)" }}
    >
      {/* Image Container */}
      <Link to={`/properties/${id}`} className="block">
        <div className="relative aspect-[4/3] bg-muted overflow-hidden">
          {imageUrl ? (
            <motion.img
              src={imageUrl}
              alt={title}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover object-center"
              whileHover={{ scale: 1.08 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/10 to-primary/30 flex items-center justify-center">
              <span className="font-display text-4xl sm:text-5xl text-primary/20 font-bold">VP</span>
            </div>
          )}

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

          {/* Top Badges */}
          <div className="absolute top-3 left-3 sm:top-4 sm:left-4 flex flex-wrap gap-2">
            <span className={cn(
              "px-2.5 py-1 sm:px-3 sm:py-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-wide rounded-lg shadow-sm",
              propertyType === "rent" 
                ? "bg-primary text-primary-foreground" 
                : "bg-accent text-accent-foreground"
            )}>
              {propertyType === "rent" ? "Rent" : "Sale"}
            </span>
            {featured && (
              <span className="flex items-center gap-1 px-2.5 py-1 sm:px-3 sm:py-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-wide bg-accent text-accent-foreground rounded-lg shadow-sm">
                <Star className="h-3 w-3 fill-current" />
                <span className="hidden sm:inline">Featured</span>
              </span>
            )}
            {projectName && (
              <span className="px-2.5 py-1 sm:px-3 sm:py-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-wide bg-foreground text-background rounded-lg shadow-sm">
                Project
              </span>
            )}
          </div>

          {/* Sold / Rented stamp overlay */}
          <SoldOverlay
            status={status}
            type={propertyType === "rent" ? "rented" : "sold"}
            size="sm"
          />

          {/* View Arrow - appears on hover */}
          <motion.div
            className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 w-10 h-10 sm:w-11 sm:h-11 bg-accent rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 shadow-md"
            initial={{ y: 10, opacity: 0 }}
            whileHover={{ scale: 1.1 }}
            transition={{ duration: 0.3 }}
          >
            <ArrowUpRight className="h-4 w-4 sm:h-5 sm:w-5 text-accent-foreground" />
          </motion.div>
        </div>
      </Link>

      {/* Content */}
      <div className="p-4 sm:p-5">
        <Link to={`/properties/${id}`}>
          <h3 className="font-display text-base sm:text-lg font-semibold text-foreground mb-1.5 line-clamp-1 group-hover:text-accent transition-colors duration-300">
            {title}
          </h3>
        </Link>

        <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-accent" />
          <span className="text-xs sm:text-sm truncate">{location}</span>
        </div>

        {(projectName || furnishing) && (
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            {projectName && (
              <span className="text-[10px] sm:text-xs text-accent font-medium truncate">
                {projectName}
              </span>
            )}
            {furnishing && (
              <span className="text-[10px] sm:text-xs px-2 py-0.5 bg-secondary text-secondary-foreground rounded-md capitalize">
                {furnishing.replace('-', ' ')}
              </span>
            )}
          </div>
        )}

        {/* Features Row */}
        <div className="flex items-center gap-4 text-xs sm:text-sm text-muted-foreground pb-3 mb-3 border-b border-border/50">
          {bedrooms > 0 && (
            <div className="flex items-center gap-1.5">
              <Bed className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-accent/60" />
              <span>{bedrooms} {bedrooms === 1 ? "Bed" : "Beds"}</span>
            </div>
          )}
          {bathrooms && bathrooms > 0 && (
            <div className="flex items-center gap-1.5">
              <Bath className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-accent/60" />
              <span>{bathrooms} {bathrooms === 1 ? "Bath" : "Baths"}</span>
            </div>
          )}
          {areaSqft && areaSqft > 0 && (
            <div className="hidden sm:flex items-center gap-1.5">
              <Maximize className="h-4 w-4 text-accent/60" />
              <span>{areaSqft.toLocaleString()} sqft</span>
            </div>
          )}
        </div>

        {/* Price & CTA Row */}
        <div className="flex flex-col @[280px]:flex-row @[280px]:items-center @[280px]:justify-between gap-2">
          <div className="min-w-0">
            <span className="font-numeric text-base sm:text-lg lg:text-xl font-bold text-accent block truncate">
              <span className="lg:hidden">{formatPriceShort(price, propertyType)}</span>
              <span className="hidden lg:inline">{formatPrice(price, propertyType)}</span>
            </span>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={handleWhatsAppClick}
              className="h-8 sm:h-9 px-2 sm:px-3 gap-1.5 text-accent border-accent/20 hover:bg-accent/10 hover:border-accent/40 rounded-lg"
              aria-label="Contact on WhatsApp"
            >
              <MessageCircle className="h-4 w-4" />
              <span className="hidden sm:inline text-xs">WhatsApp</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              asChild
              className="h-8 sm:h-9 px-2 sm:px-3 text-xs font-medium hover:text-accent"
            >
              <Link to={`/properties/${id}`} className="flex items-center">
                <span className="hidden sm:inline">Details</span>
                <ArrowUpRight className="h-3.5 w-3.5 sm:ml-1" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default EnhancedPropertyCard;
