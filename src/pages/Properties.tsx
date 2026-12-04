import { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { Grid3X3, LayoutList, Search } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AdvancedFilters, { AdvancedFilterState } from "@/components/properties/AdvancedFilters";
import EnhancedPropertyCard from "@/components/properties/EnhancedPropertyCard";
import MotionWrapper from "@/components/motion/MotionWrapper";
import PageMeta from "@/components/PageMeta";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

interface Property {
  id: string;
  title: string;
  location: string;
  price: number;
  property_type: "buy" | "rent";
  bedrooms: number;
  bathrooms: number | null;
  area_sqft: number | null;
  status: string;
  image_url: string | null;
  featured: boolean | null;
  created_at: string;
  project_name?: string | null;
  furnishing?: string | null;
  price_suffix?: string | null;
}

const Properties = () => {
  const [searchParams] = useSearchParams();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  
  const [filters, setFilters] = useState<AdvancedFilterState>({
    location: searchParams.get("location") || "all",
    propertyCategory: "all",
    purpose: searchParams.get("type") || "all",
    minPrice: "",
    maxPrice: "",
    bedrooms: searchParams.get("bedrooms") || "any",
    bathrooms: "any",
    minArea: "",
    maxArea: "",
    featured: false,
    sortBy: "newest",
  });

  const { scrollY } = useScroll();
  const heroOpacity = useTransform(scrollY, [0, 300], [1, 0]);
  const heroScale = useTransform(scrollY, [0, 300], [1, 1.1]);

  useEffect(() => {
    const fetchProperties = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("properties")
        .select("id,title,location,price,property_type,bedrooms,bathrooms,area_sqft,status,image_url,featured,price_suffix,category,furnishing,project_name,created_at")
        .order("created_at", { ascending: false });

      if (!error && data) {
        setProperties(data as Property[]);
      }
      setLoading(false);
    };

    fetchProperties();
  }, []);

  const filteredProperties = useMemo(() => {
    let result = [...properties];

    if (filters.location && filters.location !== "all") {
      result = result.filter(p => p.location === filters.location);
    }

    if (filters.purpose && filters.purpose !== "all") {
      const purposeMap: Record<string, string> = {
        buy: "buy",
        rent: "rent",
        lease: "rent",
      };
      result = result.filter(p => p.property_type === purposeMap[filters.purpose]);
    }

    if (filters.bedrooms && filters.bedrooms !== "any") {
      const minBeds = parseInt(filters.bedrooms);
      result = result.filter(p => p.bedrooms >= minBeds);
    }

    if (filters.bathrooms && filters.bathrooms !== "any") {
      const minBaths = parseInt(filters.bathrooms);
      result = result.filter(p => (p.bathrooms || 0) >= minBaths);
    }

    if (filters.minPrice) {
      const minPrice = parseInt(filters.minPrice);
      result = result.filter(p => p.price >= minPrice);
    }
    if (filters.maxPrice) {
      const maxPrice = parseInt(filters.maxPrice);
      result = result.filter(p => p.price <= maxPrice);
    }

    if (filters.minArea) {
      const minArea = parseInt(filters.minArea);
      result = result.filter(p => (p.area_sqft || 0) >= minArea);
    }
    if (filters.maxArea) {
      const maxArea = parseInt(filters.maxArea);
      result = result.filter(p => (p.area_sqft || 0) <= maxArea);
    }

    if (filters.featured) {
      result = result.filter(p => p.featured === true);
    }

    switch (filters.sortBy) {
      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;
      case "oldest":
        result.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        break;
      case "newest":
      default:
        result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        break;
    }

    result.sort((a, b) => {
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return 0;
    });

    return result;
  }, [properties, filters]);

  const totalProperties = properties.length;
  const forSale = properties.filter(p => p.property_type === "buy").length;
  const forRent = properties.filter(p => p.property_type === "rent").length;

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <PageMeta
        title="Properties for Sale & Rent | VP Properties Sri Lanka"
        description="Browse properties for sale and rent across Sri Lanka. Houses, apartments, land, and commercial spaces in Colombo and beyond."
        canonical="https://vpproperties.lk/properties"
      />
      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-[50vh] lg:min-h-[60vh] flex items-center justify-center overflow-hidden">
        <motion.div 
          className="absolute inset-0"
          style={{ scale: heroScale }}
        >
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/80" />
        </motion.div>

        <motion.div 
          className="container mx-auto px-4 sm:px-6 lg:px-12 relative z-10"
          style={{ opacity: heroOpacity }}
        >
          <div className="max-w-4xl mx-auto text-center">
            <motion.h1
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white font-semibold leading-[1.1] mb-6"
            >
              Premium
              <br />
              <span className="text-accent">Property Collection</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg sm:text-xl text-white/70 leading-relaxed max-w-2xl mx-auto"
            >
              Discover our curated portfolio of premium properties across Sri Lanka's most desirable locations.
            </motion.p>
          </div>
        </motion.div>
      </section>

      {/* Stats Bar */}
      <section className="py-5 sm:py-6 bg-card border-b border-border/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          <div className="flex items-center justify-center gap-8 sm:gap-16">
            <div className="text-center">
              <span className="font-numeric text-xl sm:text-2xl font-bold text-foreground">{totalProperties}</span>
              <span className="text-muted-foreground text-sm ml-1.5">Listings</span>
            </div>
            <div className="w-px h-6 bg-border" />
            <div className="text-center">
              <span className="font-numeric text-xl sm:text-2xl font-bold text-foreground">{forSale}</span>
              <span className="text-muted-foreground text-sm ml-1.5">For Sale</span>
            </div>
            <div className="w-px h-6 bg-border" />
            <div className="text-center">
              <span className="font-numeric text-xl sm:text-2xl font-bold text-foreground">{forRent}</span>
              <span className="text-muted-foreground text-sm ml-1.5">For Rent</span>
            </div>
          </div>
        </div>
      </section>

      {/* Filters Section */}
      <section className="sticky top-20 lg:top-24 z-30 bg-background/95 backdrop-blur-xl border-b border-border/50 py-4">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          <AdvancedFilters
            filters={filters}
            onFilterChange={setFilters}
            propertyCount={filteredProperties.length}
            isLoading={loading}
          />
        </div>
      </section>

      {/* View Mode Toggle */}
      <section className="hidden sm:block bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12 py-3">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Showing <span className="font-numeric font-semibold text-foreground">{filteredProperties.length}</span> of{" "}
              <span className="font-numeric font-semibold text-foreground">{properties.length}</span> properties
            </p>
            <div className="flex items-center gap-1 bg-secondary rounded-lg p-1">
              <button
                onClick={() => setViewMode("grid")}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  viewMode === "grid" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Grid3X3 className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  viewMode === "list" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <LayoutList className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Property Grid */}
      <section className="py-8 sm:py-12 lg:py-16 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          {loading ? (
            <div className={cn(
              "grid gap-4 sm:gap-6",
              viewMode === "grid" 
                ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" 
                : "grid-cols-1 max-w-3xl mx-auto"
            )}>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div 
                  key={i} 
                  className={cn(
                    "bg-card rounded-xl animate-pulse",
                    viewMode === "grid" ? "aspect-[4/5]" : "h-40"
                  )} 
                />
              ))}
            </div>
          ) : filteredProperties.length > 0 ? (
            <motion.div 
              className={cn(
                "grid gap-4 sm:gap-6",
                viewMode === "grid" 
                  ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" 
                  : "grid-cols-1 max-w-3xl mx-auto"
              )}
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.05 }
                }
              }}
            >
              {filteredProperties.map((property) => (
                <motion.div
                  key={property.id}
                  variants={{
                    hidden: { opacity: 0, y: 20 },
                    visible: { opacity: 1, y: 0 }
                  }}
                >
                  <EnhancedPropertyCard
                    id={property.id}
                    title={property.title}
                    location={property.location}
                    price={Number(property.price)}
                    propertyType={property.property_type}
                    bedrooms={property.bedrooms}
                    bathrooms={property.bathrooms}
                    areaSqft={property.area_sqft}
                    status={property.status}
                    imageUrl={property.image_url}
                    featured={property.featured || false}
                    projectName={property.project_name}
                    furnishing={property.furnishing}
                    priceSuffix={property.price_suffix}
                  />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <MotionWrapper className="text-center py-16 sm:py-24">
              <div className="w-20 h-20 bg-secondary rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Search className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-foreground mb-3">
                No properties found
              </h3>
              <p className="text-muted-foreground text-sm sm:text-base max-w-md mx-auto">
                Try adjusting your filters to see more results
              </p>
            </MotionWrapper>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Properties;
