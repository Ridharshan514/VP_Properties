import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search, MapPin, Home, DollarSign, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

interface PropertyFilterProps {
  variant?: "hero" | "inline";
  onFilterChange?: (filters: FilterState) => void;
}

interface FilterState {
  location: string;
  propertyType: string;
  bedrooms: string;
  priceRange: string;
}

const PropertyFilter = ({ variant = "hero", onFilterChange }: PropertyFilterProps) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [locations, setLocations] = useState<string[]>([]);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  const [filters, setFilters] = useState<FilterState>({
    location: searchParams.get("location") || "",
    propertyType: searchParams.get("type") || "",
    bedrooms: searchParams.get("bedrooms") || "",
    priceRange: searchParams.get("price") || "",
  });

  useEffect(() => {
    const fetchLocations = async () => {
      const { data } = await supabase
        .from("properties")
        .select("location")
        .eq("status", "available");

      if (data) {
        const uniqueLocations = [...new Set(data.map((p) => p.location))];
        setLocations(uniqueLocations);
      }
    };
    fetchLocations();
  }, []);

  const handleFilterChange = (key: keyof FilterState, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    setActiveDropdown(null);
    if (onFilterChange) {
      onFilterChange(newFilters);
    }
  };

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (filters.location) params.set("location", filters.location);
    if (filters.propertyType) params.set("type", filters.propertyType);
    if (filters.bedrooms) params.set("bedrooms", filters.bedrooms);
    if (filters.priceRange) params.set("price", filters.priceRange);
    navigate(`/properties?${params.toString()}`);
  };

  const isHero = variant === "hero";

  const FilterDropdown = ({
    id,
    label,
    displayValue,
    options,
    optionKey,
  }: {
    id: string;
    icon: React.ElementType;
    label: string;
    value: string;
    displayValue: string;
    options: { value: string; label: string }[];
    optionKey: keyof FilterState;
  }) => (
    <div className="relative flex-1 min-w-0">
      <button
        onClick={() => setActiveDropdown(activeDropdown === id ? null : id)}
        className="flex items-center gap-2 w-full text-left group"
      >
        <div className="flex-1 min-w-0">
          <span className="block text-[10px] sm:text-xs text-muted-foreground mb-0.5">{label}</span>
          <div className="flex items-center gap-1">
            <span className="text-xs sm:text-sm font-semibold text-foreground truncate">
              {displayValue || "Any"}
            </span>
            <ChevronDown
              className={cn(
                "h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground transition-transform duration-300 shrink-0",
                activeDropdown === id && "rotate-180"
              )}
            />
          </div>
        </div>
      </button>

      <AnimatePresence>
        {activeDropdown === id && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute top-full left-0 right-0 mt-3 rounded-xl shadow-elevated border border-border bg-card overflow-hidden z-50 min-w-[160px]"
          >
            <div className="py-1 max-h-56 overflow-y-auto">
              <button
                onClick={() => handleFilterChange(optionKey, "")}
                className="w-full px-4 py-2.5 text-left text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              >
                Any
              </button>
              {options.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleFilterChange(optionKey, option.value)}
                  className={cn(
                    "w-full px-4 py-2.5 text-left text-sm transition-colors",
                    filters[optionKey] === option.value
                      ? "text-accent bg-accent/10 font-medium"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  if (variant === "inline") {
    return (
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[200px]">
          <FilterDropdown
            id="location"
            icon={MapPin}
            label="Location"
            value={filters.location}
            displayValue={filters.location}
            options={locations.map((l) => ({ value: l, label: l }))}
            optionKey="location"
          />
        </div>
        <div className="flex-1 min-w-[180px]">
          <FilterDropdown
            id="type"
            icon={Home}
            label="Type"
            value={filters.propertyType}
            displayValue={
              filters.propertyType === "buy"
                ? "Buy"
                : filters.propertyType === "rent"
                ? "Rent"
                : ""
            }
            options={[
              { value: "buy", label: "Buy" },
              { value: "rent", label: "Rent" },
            ]}
            optionKey="propertyType"
          />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full max-w-4xl mx-auto px-4 sm:px-0"
    >
      <div className="bg-card/95 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-dramatic border border-border/30 ring-1 ring-white/5">
        {/* Mobile: 2x2 grid + button */}
        <div className="grid grid-cols-2 gap-3 sm:hidden">
          {/* Category */}
          <div className="px-3 py-2 bg-secondary/50 rounded-xl">
            <FilterDropdown
              id="type"
              icon={Home}
              label="Category"
              value={filters.propertyType}
              displayValue={filters.propertyType === "buy" ? "Buy" : filters.propertyType === "rent" ? "Rent" : "Any"}
              options={[
                { value: "buy", label: "Buy" },
                { value: "rent", label: "Rent" },
              ]}
              optionKey="propertyType"
            />
          </div>

          {/* Location */}
          <div className="px-3 py-2 bg-secondary/50 rounded-xl">
            <FilterDropdown
              id="location"
              icon={MapPin}
              label="Location"
              value={filters.location}
              displayValue={filters.location || "Any"}
              options={locations.map((l) => ({ value: l, label: l }))}
              optionKey="location"
            />
          </div>

          {/* Type/Beds */}
          <div className="px-3 py-2 bg-secondary/50 rounded-xl">
            <FilterDropdown
              id="bedrooms"
              icon={Home}
              label="Bedrooms"
              value={filters.bedrooms}
              displayValue={filters.bedrooms ? `${filters.bedrooms}+` : "Any"}
              options={[
                { value: "1", label: "1+" },
                { value: "2", label: "2+" },
                { value: "3", label: "3+" },
                { value: "4", label: "4+" },
              ]}
              optionKey="bedrooms"
            />
          </div>

          {/* Price */}
          <div className="px-3 py-2 bg-secondary/50 rounded-xl">
            <FilterDropdown
              id="price"
              icon={DollarSign}
              label="Price"
              value={filters.priceRange}
              displayValue={filters.priceRange ? "Set" : "Any"}
              options={[
                { value: "0-100000", label: "Under 1L" },
                { value: "100000-500000", label: "1L - 5L" },
                { value: "500000-1000000", label: "5L - 10L" },
                { value: "1000000+", label: "10L+" },
              ]}
              optionKey="priceRange"
            />
          </div>

          {/* Search Button - Full Width */}
          <motion.button
            onClick={handleSearch}
            whileTap={{ scale: 0.98 }}
            className="col-span-2 h-12 rounded-xl bg-accent flex items-center justify-center gap-2 shadow-md mt-1"
          >
            <Search className="h-5 w-5 text-accent-foreground" />
            <span className="font-semibold text-accent-foreground">Search</span>
          </motion.button>
        </div>

        {/* Desktop: Horizontal layout */}
        <div className="hidden sm:flex items-center gap-0">
          {/* Category */}
          <div className="flex-1 px-4 border-r border-border">
            <FilterDropdown
              id="type"
              icon={Home}
              label="Category"
              value={filters.propertyType}
              displayValue={
                filters.propertyType === "buy"
                  ? "Buy"
                  : filters.propertyType === "rent"
                  ? "Rent"
                  : "Rent/Buy"
              }
              options={[
                { value: "buy", label: "Buy" },
                { value: "rent", label: "Rent" },
              ]}
              optionKey="propertyType"
            />
          </div>

          {/* Location */}
          <div className="flex-1 px-4 border-r border-border">
            <FilterDropdown
              id="location"
              icon={MapPin}
              label="Location"
              value={filters.location}
              displayValue={filters.location || "Select City"}
              options={locations.map((l) => ({ value: l, label: l }))}
              optionKey="location"
            />
          </div>

          {/* Type */}
          <div className="flex-1 px-4 border-r border-border">
            <FilterDropdown
              id="bedrooms"
              icon={Home}
              label="Type"
              value={filters.bedrooms}
              displayValue={filters.bedrooms ? `${filters.bedrooms}+ Beds` : "House"}
              options={[
                { value: "1", label: "1+ Bedroom" },
                { value: "2", label: "2+ Bedrooms" },
                { value: "3", label: "3+ Bedrooms" },
                { value: "4", label: "4+ Bedrooms" },
              ]}
              optionKey="bedrooms"
            />
          </div>

          {/* Price */}
          <div className="flex-1 px-4">
            <FilterDropdown
              id="price"
              icon={DollarSign}
              label="Price"
              value={filters.priceRange}
              displayValue={filters.priceRange || "LKR/Month"}
              options={[
                { value: "0-100000", label: "Under 1 Lakh" },
                { value: "100000-500000", label: "1L - 5L" },
                { value: "500000-1000000", label: "5L - 10L" },
                { value: "1000000+", label: "Above 10L" },
              ]}
              optionKey="priceRange"
            />
          </div>

          {/* Search Button */}
          <div className="pl-4">
            <motion.button
              onClick={handleSearch}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-14 h-14 rounded-full bg-gradient-to-br from-accent to-gold-dark flex items-center justify-center shadow-gold hover:shadow-glow transition-all duration-300"
            >
              <Search className="h-6 w-6 text-accent-foreground" />
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default PropertyFilter;
