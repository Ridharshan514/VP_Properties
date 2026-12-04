import { useState, useEffect } from "react";
import { 
  MapPin, Home, DollarSign, Bed, Bath, Maximize, Star, 
  ChevronDown, X, RotateCcw, SlidersHorizontal
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface AdvancedFilterState {
  location: string;
  propertyCategory: string; // House, Apartment, Land, Commercial
  purpose: string; // buy, rent, lease
  minPrice: string;
  maxPrice: string;
  bedrooms: string;
  bathrooms: string;
  minArea: string;
  maxArea: string;
  featured: boolean;
  sortBy: string;
}

interface AdvancedFiltersProps {
  filters: AdvancedFilterState;
  onFilterChange: (filters: AdvancedFilterState) => void;
  propertyCount: number;
  isLoading?: boolean;
}

const PROPERTY_CATEGORIES = [
  { value: "all", label: "All Types" },
  { value: "house", label: "House" },
  { value: "apartment", label: "Apartment" },
  { value: "land", label: "Land" },
  { value: "commercial", label: "Commercial" },
];

const PURPOSE_OPTIONS = [
  { value: "all", label: "All" },
  { value: "buy", label: "For Sale" },
  { value: "rent", label: "For Rent" },
  { value: "lease", label: "For Lease" },
];

const BEDROOM_OPTIONS = [
  { value: "any", label: "Any" },
  { value: "1", label: "1+" },
  { value: "2", label: "2+" },
  { value: "3", label: "3+" },
  { value: "4", label: "4+" },
  { value: "5", label: "5+" },
];

const BATHROOM_OPTIONS = [
  { value: "any", label: "Any" },
  { value: "1", label: "1+" },
  { value: "2", label: "2+" },
  { value: "3", label: "3+" },
  { value: "4", label: "4+" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
];

const AdvancedFilters = ({ 
  filters, 
  onFilterChange, 
  propertyCount,
  isLoading = false 
}: AdvancedFiltersProps) => {
  const [locations, setLocations] = useState<string[]>([]);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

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

  const handleChange = (key: keyof AdvancedFilterState, value: string | boolean) => {
    onFilterChange({ ...filters, [key]: value });
    setActiveDropdown(null);
  };

  const resetFilters = () => {
    onFilterChange({
      location: "all",
      propertyCategory: "all",
      purpose: "all",
      minPrice: "",
      maxPrice: "",
      bedrooms: "any",
      bathrooms: "any",
      minArea: "",
      maxArea: "",
      featured: false,
      sortBy: "newest",
    });
  };

  const activeFiltersCount = [
    filters.location !== "all" && filters.location,
    filters.propertyCategory !== "all" && filters.propertyCategory,
    filters.purpose !== "all" && filters.purpose,
    filters.minPrice,
    filters.maxPrice,
    filters.bedrooms !== "any" && filters.bedrooms,
    filters.bathrooms !== "any" && filters.bathrooms,
    filters.minArea,
    filters.maxArea,
    filters.featured,
  ].filter(Boolean).length;

  // Dropdown component for desktop
  const FilterDropdown = ({
    id,
    label,
    value,
    displayValue,
    options,
    optionKey,
  }: {
    id: string;
    label: string;
    value: string;
    displayValue: string;
    options: { value: string; label: string }[];
    optionKey: keyof AdvancedFilterState;
  }) => (
    <div className="relative">
      <button
        onClick={() => setActiveDropdown(activeDropdown === id ? null : id)}
        className="flex items-center gap-2 w-full text-left group px-3 py-2 rounded-lg hover:bg-secondary/50 transition-colors"
      >
        <div className="flex-1 min-w-0">
          <span className="block text-[10px] text-muted-foreground mb-0.5">{label}</span>
          <div className="flex items-center gap-1">
            <span className={cn(
              "text-sm font-medium truncate",
              value ? "text-foreground" : "text-muted-foreground"
            )}>
              {displayValue}
            </span>
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 shrink-0",
                activeDropdown === id && "rotate-180"
              )}
            />
          </div>
        </div>
      </button>

      <AnimatePresence>
        {activeDropdown === id && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-1 rounded-xl shadow-elevated border border-border bg-card overflow-hidden z-50 min-w-[140px]"
          >
            <div className="py-1 max-h-48 overflow-y-auto">
              {options.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleChange(optionKey, option.value)}
                  className={cn(
                    "w-full px-3 py-2 text-left text-sm transition-colors",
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

  // Mobile filter sheet content
  const FilterContent = () => (
    <div className="space-y-6">
      {/* Location */}
      <div className="space-y-2">
        <Label className="text-sm font-medium flex items-center gap-2">
          <MapPin className="h-4 w-4 text-accent" />
          Location
        </Label>
        <Select value={filters.location} onValueChange={(v) => handleChange("location", v)}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="All Locations" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Locations</SelectItem>
            {locations.map((loc) => (
              <SelectItem key={loc} value={loc}>{loc}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Property Category */}
      <div className="space-y-2">
        <Label className="text-sm font-medium flex items-center gap-2">
          <Home className="h-4 w-4 text-accent" />
          Property Type
        </Label>
        <Select value={filters.propertyCategory} onValueChange={(v) => handleChange("propertyCategory", v)}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            {PROPERTY_CATEGORIES.map((cat) => (
              <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Purpose */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">Purpose</Label>
        <div className="grid grid-cols-2 gap-2">
          {PURPOSE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => handleChange("purpose", opt.value)}
              className={cn(
                "px-3 py-2 rounded-lg text-sm font-medium transition-all",
                filters.purpose === opt.value
                  ? "bg-accent text-accent-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="space-y-2">
        <Label className="text-sm font-medium flex items-center gap-2">
          <DollarSign className="h-4 w-4 text-accent" />
          Price Range (LKR)
        </Label>
        <div className="grid grid-cols-2 gap-3">
          <Input
            type="number"
            placeholder="Min"
            value={filters.minPrice}
            onChange={(e) => handleChange("minPrice", e.target.value)}
            className="h-10"
          />
          <Input
            type="number"
            placeholder="Max"
            value={filters.maxPrice}
            onChange={(e) => handleChange("maxPrice", e.target.value)}
            className="h-10"
          />
        </div>
      </div>

      {/* Bedrooms & Bathrooms */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-sm font-medium flex items-center gap-2">
            <Bed className="h-4 w-4 text-accent" />
            Bedrooms
          </Label>
          <Select value={filters.bedrooms} onValueChange={(v) => handleChange("bedrooms", v)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Any" />
            </SelectTrigger>
            <SelectContent>
              {BEDROOM_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium flex items-center gap-2">
            <Bath className="h-4 w-4 text-accent" />
            Bathrooms
          </Label>
          <Select value={filters.bathrooms} onValueChange={(v) => handleChange("bathrooms", v)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Any" />
            </SelectTrigger>
            <SelectContent>
              {BATHROOM_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Area Range */}
      <div className="space-y-2">
        <Label className="text-sm font-medium flex items-center gap-2">
          <Maximize className="h-4 w-4 text-accent" />
          Area (sqft)
        </Label>
        <div className="grid grid-cols-2 gap-3">
          <Input
            type="number"
            placeholder="Min"
            value={filters.minArea}
            onChange={(e) => handleChange("minArea", e.target.value)}
            className="h-10"
          />
          <Input
            type="number"
            placeholder="Max"
            value={filters.maxArea}
            onChange={(e) => handleChange("maxArea", e.target.value)}
            className="h-10"
          />
        </div>
      </div>

      {/* Featured Only */}
      <div className="flex items-center space-x-3 p-3 bg-secondary/50 rounded-lg">
        <Checkbox
          id="featured"
          checked={filters.featured}
          onCheckedChange={(checked) => handleChange("featured", checked === true)}
        />
        <Label htmlFor="featured" className="text-sm font-medium flex items-center gap-2 cursor-pointer">
          <Star className="h-4 w-4 text-accent" />
          Featured Properties Only
        </Label>
      </div>

      {/* Reset Button */}
      <Button
        variant="outline"
        onClick={resetFilters}
        className="w-full gap-2"
      >
        <RotateCcw className="h-4 w-4" />
        Reset All Filters
      </Button>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Desktop Filter Bar */}
      <div className="hidden lg:block bg-card rounded-xl border border-border shadow-soft p-4">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Quick Filters */}
          <div className="flex items-center gap-1 flex-wrap flex-1">
            <FilterDropdown
              id="location"
              label="Location"
              value={filters.location}
              displayValue={filters.location === "all" ? "All" : filters.location || "All"}
              options={[{ value: "all", label: "All Locations" }, ...locations.map(l => ({ value: l, label: l }))]}
              optionKey="location"
            />
            <div className="w-px h-8 bg-border mx-1" />
            <FilterDropdown
              id="purpose"
              label="Purpose"
              value={filters.purpose}
              displayValue={PURPOSE_OPTIONS.find(o => o.value === filters.purpose)?.label || "All"}
              options={PURPOSE_OPTIONS}
              optionKey="purpose"
            />
            <div className="w-px h-8 bg-border mx-1" />
            <FilterDropdown
              id="propertyCategory"
              label="Type"
              value={filters.propertyCategory}
              displayValue={PROPERTY_CATEGORIES.find(c => c.value === filters.propertyCategory)?.label || "All"}
              options={PROPERTY_CATEGORIES}
              optionKey="propertyCategory"
            />
            <div className="w-px h-8 bg-border mx-1" />
            <FilterDropdown
              id="bedrooms"
              label="Beds"
              value={filters.bedrooms}
              displayValue={filters.bedrooms ? `${filters.bedrooms}+` : "Any"}
              options={BEDROOM_OPTIONS}
              optionKey="bedrooms"
            />
            <div className="w-px h-8 bg-border mx-1" />
            <FilterDropdown
              id="bathrooms"
              label="Baths"
              value={filters.bathrooms}
              displayValue={filters.bathrooms ? `${filters.bathrooms}+` : "Any"}
              options={BATHROOM_OPTIONS}
              optionKey="bathrooms"
            />
          </div>

          {/* More Filters Sheet Trigger */}
          <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <SlidersHorizontal className="h-4 w-4" />
                More
                {activeFiltersCount > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 text-[10px] bg-accent text-accent-foreground rounded-full">
                    {activeFiltersCount}
                  </span>
                )}
              </Button>
            </SheetTrigger>
            <SheetContent className="w-full sm:max-w-md overflow-y-auto">
              <SheetHeader className="mb-6">
                <SheetTitle className="flex items-center gap-2">
                  <SlidersHorizontal className="h-5 w-5 text-accent" />
                  All Filters
                </SheetTitle>
              </SheetHeader>
              <FilterContent />
            </SheetContent>
          </Sheet>

          {/* Sort Dropdown */}
          <Select value={filters.sortBy} onValueChange={(v) => handleChange("sortBy", v)}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Reset */}
          {activeFiltersCount > 0 && (
            <Button variant="ghost" size="sm" onClick={resetFilters} className="gap-1 text-muted-foreground">
              <X className="h-4 w-4" />
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Mobile Filter Bar */}
      <div className="lg:hidden flex items-center justify-between gap-3 bg-card rounded-xl border border-border shadow-soft p-3">
        <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" className="flex-1 gap-2 justify-start">
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              {activeFiltersCount > 0 && (
                <span className="ml-auto px-2 py-0.5 text-xs bg-accent text-accent-foreground rounded-full">
                  {activeFiltersCount}
                </span>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="h-[85vh] rounded-t-2xl overflow-y-auto">
            <SheetHeader className="mb-6">
              <div className="flex items-center justify-between">
                <SheetTitle className="flex items-center gap-2">
                  <SlidersHorizontal className="h-5 w-5 text-accent" />
                  Filters
                </SheetTitle>
                <SheetClose asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <X className="h-4 w-4" />
                  </Button>
                </SheetClose>
              </div>
            </SheetHeader>
            <FilterContent />
            <div className="sticky bottom-0 pt-4 pb-2 bg-background border-t border-border mt-6 -mx-6 px-6">
              <SheetClose asChild>
                <Button className="w-full" variant="gold">
                  Show {propertyCount} {propertyCount === 1 ? "Property" : "Properties"}
                </Button>
              </SheetClose>
            </div>
          </SheetContent>
        </Sheet>

        {/* Mobile Sort */}
        <Select value={filters.sortBy} onValueChange={(v) => handleChange("sortBy", v)}>
          <SelectTrigger className="w-[130px]">
            <SelectValue placeholder="Sort" />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {isLoading ? (
            <span className="animate-pulse">Loading...</span>
          ) : (
            <>
              <span className="font-semibold text-foreground">{propertyCount}</span>{" "}
              {propertyCount === 1 ? "property" : "properties"} found
            </>
          )}
        </p>
        {activeFiltersCount > 0 && (
          <button
            onClick={resetFilters}
            className="text-sm text-accent hover:underline flex items-center gap-1"
          >
            <RotateCcw className="h-3 w-3" />
            Reset filters
          </button>
        )}
      </div>
    </div>
  );
};

export default AdvancedFilters;
