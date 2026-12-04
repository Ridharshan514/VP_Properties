import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Building2, Key, TrendingUp, Briefcase, Shield, Clock, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PropertyFilter from "@/components/PropertyFilter";
import PropertyCard from "@/components/PropertyCard";
import ServiceCard from "@/components/ServiceCard";
import MotionWrapper from "@/components/motion/MotionWrapper";
import CountUp from "@/components/motion/CountUp";
import JsonLd from "@/components/JsonLd";
import PageMeta from "@/components/PageMeta";
import { supabase } from "@/integrations/supabase/client";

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
}

const services = [
  {
    icon: Building2,
    title: "Buy & Sell",
    description: "Expert guidance through every step of your property transaction.",
  },
  {
    icon: Key,
    title: "Rental Solutions",
    description: "Find the perfect rental with our comprehensive management.",
  },
  {
    icon: TrendingUp,
    title: "Investment Advisory",
    description: "Maximize returns with data-driven insights and recommendations.",
  },
  {
    icon: Briefcase,
    title: "Property Management",
    description: "Full-service management including maintenance and reporting.",
  },
];

const stats = [
  { value: 100, suffix: "+", label: "Properties Listed" },
  { value: 50, suffix: "+", label: "Happy Clients" },
  { value: 4, suffix: "", label: "Core Services" },
  { value: 24, suffix: "h", label: "Response Time" },
];

const trustFeatures = [
  { icon: Shield, text: "Verified Listings" },
  { icon: Clock, text: "24hr Response" },
  { icon: Users, text: "Expert Team" },
];

const Index = () => {
  const [saleProperties, setSaleProperties] = useState<Property[]>([]);
  const [rentProperties, setRentProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const { scrollY } = useScroll();
  
  const heroOpacity = useTransform(scrollY, [0, 500], [1, 0]);
  const heroScale = useTransform(scrollY, [0, 500], [1, 1.15]);
  const heroY = useTransform(scrollY, [0, 500], [0, 100]);
  const heroTextY = useTransform(scrollY, [0, 400], [0, -60]);

  useEffect(() => {
    const fetchFeaturedProperties = async () => {
      const cols = "id,title,location,price,property_type,bedrooms,bathrooms,area_sqft,status,image_url,featured,price_suffix";
      const [saleRes, rentRes] = await Promise.all([
        supabase
          .from("properties")
          .select(cols)
          .eq("status", "available")
          .eq("property_type", "buy")
          .order("featured", { ascending: false })
          .limit(4),
        supabase
          .from("properties")
          .select(cols)
          .eq("status", "available")
          .eq("property_type", "rent")
          .order("featured", { ascending: false })
          .limit(4),
      ]);

      if (!saleRes.error && saleRes.data) setSaleProperties(saleRes.data as Property[]);
      if (!rentRes.error && rentRes.data) setRentProperties(rentRes.data as Property[]);
      setLoading(false);
    };

    fetchFeaturedProperties();
  }, []);

  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: "VP Properties Pvt Ltd",
    description: "Premium real estate services in Sri Lanka - buying, selling, renting, and property management.",
    url: "https://vpproperties.lk",
    telephone: "+94773711444",
    email: "viraj@vpproperties.lk",
    address: {
      "@type": "PostalAddress",
      streetAddress: "No 81, Nawala Road",
      addressLocality: "Nugegoda",
      addressCountry: "LK",
    },
    foundingDate: "2025",
    areaServed: "Sri Lanka",
    priceRange: "$$",
  };

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <PageMeta
        title="VP Properties Pvt Ltd | Premium Real Estate in Sri Lanka"
        description="Your trusted partner for buying, selling, and renting premium properties in Sri Lanka. Expert real estate services since 2025."
        canonical="https://vpproperties.lk/"
      />
      <JsonLd data={localBusinessJsonLd} />
      <Navbar />

      {/* ═══════════════ HERO SECTION ═══════════════ */}
      <section className="relative min-h-[100svh] flex items-center justify-center overflow-hidden">
        <motion.div 
          className="absolute inset-0"
          style={{ scale: heroScale, y: heroY }}
        >
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=2075&q=80')`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/35 to-black/80" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-black/20" />
        </motion.div>

        <motion.div 
          className="container mx-auto px-4 sm:px-6 lg:px-12 relative z-10 pt-24 sm:pt-32 pb-8 sm:pb-20"
          style={{ opacity: heroOpacity, y: heroTextY }}
        >
          <div className="max-w-5xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mb-4 sm:mb-5 flex flex-col items-center gap-2.5 sm:gap-3"
            >
              <span className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white/[0.08] backdrop-blur-xl border border-white/[0.12] text-white/90 text-sm sm:text-base font-medium tracking-wide">
                Welcome To VP Properties
              </span>
              <Link
                to="/contact?sell=true"
                className="group inline-flex items-center gap-2 px-5 py-2 rounded-full bg-accent/15 backdrop-blur-xl border border-accent/40 text-accent text-xs sm:text-sm font-semibold tracking-wide hover:bg-accent/25 hover:border-accent/60 transition-all"
              >
                Selling? List your property
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl text-white font-semibold leading-[1.05] mb-6 sm:mb-8 px-2"
            >
              Find A Home That
              <br />
              <span className="text-gradient-gold inline-block">
                Suits Your Lifestyle
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="text-lg sm:text-xl text-white/60 max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed px-4"
            >
              Your trusted partner for everything property in Sri Lanka — buy, rent, sell, manage, or simply get expert advice.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
              className="flex items-center justify-center gap-4 sm:gap-6 mb-8 sm:mb-12"
            >
              {trustFeatures.map((feature, i) => (
                <motion.div 
                  key={feature.text}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 + i * 0.1 }}
                  className="flex items-center gap-1.5 sm:gap-2 text-white/50"
                >
                  <feature.icon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-accent" />
                  <span className="text-xs sm:text-sm font-medium tracking-wide">{feature.text}</span>
                </motion.div>
              ))}
            </motion.div>

            <div className="mt-2 sm:mt-4">
              <PropertyFilter variant="hero" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 hidden sm:flex flex-col items-center gap-2"
        >
          <span className="text-white/40 text-xs uppercase tracking-widest">Scroll</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="w-5 h-8 rounded-full border border-white/20 flex items-start justify-center p-1.5"
          >
            <motion.div 
              className="w-1 h-1.5 rounded-full bg-accent"
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </motion.div>
        </motion.div>
      </section>

      {/* ═══════════════ STATS SECTION ═══════════════ */}
      <section className="relative py-14 sm:py-20 overflow-hidden" style={{ background: 'var(--gradient-hero)' }}>
        <div className="container mx-auto px-4 sm:px-6 lg:px-12 relative">
          <div className="grid grid-cols-4 gap-2 sm:gap-8 lg:gap-16">
            {stats.map((stat, index) => (
              <MotionWrapper key={stat.label} delay={index * 0.1} className="text-center">
                <div>
                  <div className="font-numeric text-2xl sm:text-4xl md:text-6xl font-bold text-accent mb-1 sm:mb-3">
                    <CountUp value={stat.value} suffix={stat.suffix} />
                  </div>
                  <p className="text-white/50 text-xs sm:text-base font-medium tracking-wide uppercase">{stat.label}</p>
                </div>
              </MotionWrapper>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ ABOUT SECTION ═══════════════ */}
      <section className="py-20 sm:py-28 lg:py-36 relative overflow-hidden bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12 relative">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-24 items-center">
            <MotionWrapper>
              <span className="text-accent text-sm font-semibold uppercase tracking-[0.2em] mb-4 block">
                The VP Properties Way
              </span>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-display-sm text-foreground mb-6 sm:mb-8 leading-tight">
                Property Done <span className="text-gradient-gold">Properly</span>
              </h2>
              <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed mb-6 sm:mb-8">
                We handle every side of property — buying, selling, renting, investing, and managing.
                No pressure, no jargon, just straightforward advice from people who genuinely know
                the Sri Lankan market.
              </p>
              <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed mb-8 sm:mb-10 hidden sm:block">
                Built deal by deal over five years, our approach is simple: understand what you
                actually need, do the work properly, and stay with you long after the paperwork is signed.
              </p>

              <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-8 sm:mb-10">
                {[
                  { label: "Honest Advice", sub: "No Pressure Selling" },
                  { label: "Local Expertise", sub: "Sri Lankan Market" },
                  { label: "End-to-End Service", sub: "Buy · Sell · Rent · Manage" },
                  { label: "Always Reachable", sub: "We Pick Up the Phone" },
                ].map((item, i) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1, duration: 0.5 }}
                    className="flex items-start gap-3 p-3 sm:p-4 rounded-xl bg-secondary/60 border border-border/30"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-accent mt-2 shrink-0" />
                    <div>
                      <p className="text-sm sm:text-base font-semibold text-foreground">{item.label}</p>
                      <p className="text-xs sm:text-sm text-muted-foreground">{item.sub}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              <Button variant="outline" size="lg" className="group rounded-full w-full sm:w-auto border-2 hover:border-accent/50" asChild>
                <Link to="/about">
                  Learn More About Us
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </MotionWrapper>

            <MotionWrapper delay={0.2} variant="slideLeft" className="hidden lg:block">
              <div className="relative rounded-2xl overflow-hidden aspect-[4/5]">
                <img
                  src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
                  alt="Modern luxury home exterior"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                <div className="absolute bottom-8 left-8 right-8">
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/15 p-6">
                    <div className="font-display text-3xl font-bold text-accent mb-1">15+</div>
                    <p className="text-white/80 text-sm font-medium">Years of Excellence in Real Estate</p>
                  </div>
                </div>
              </div>
            </MotionWrapper>
          </div>
        </div>
      </section>

      {/* ═══════════════ FEATURED PROPERTIES ═══════════════ */}
      <section className="py-20 sm:py-28 lg:py-36 bg-secondary relative overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12 relative">
          <MotionWrapper className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-4 sm:gap-8 mb-12 sm:mb-16">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl sm:text-4xl lg:text-display-sm text-foreground mb-3 sm:mb-4">
                Featured Properties
              </h2>
              <p className="text-base sm:text-lg text-muted-foreground max-w-lg">
                Handpicked premium listings for discerning buyers and investors across Sri Lanka.
              </p>
            </div>
            <Button variant="outline" size="lg" className="shrink-0 group rounded-full w-full sm:w-auto border-2 hover:border-accent/50" asChild>
              <Link to="/properties">
                View All Properties
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </MotionWrapper>

          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8">
              {[1, 2, 3, 4].map((i) => (
                <div 
                  key={i} 
                  className="bg-muted rounded-2xl aspect-[3/4] animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="space-y-12 sm:space-y-16">
              {saleProperties.length > 0 && (
                <div>
                  <h3 className="text-lg sm:text-xl font-semibold text-foreground mb-6 sm:mb-8 flex items-center gap-3">
                    <span className="px-3 py-1 text-xs font-bold uppercase tracking-wide bg-accent text-accent-foreground rounded-md">Sale</span>
                    <span className="text-muted-foreground font-normal">Properties For Sale</span>
                  </h3>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                    {saleProperties.map((property, index) => (
                      <MotionWrapper key={property.id} delay={index * 0.08}>
                        <PropertyCard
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
                          priceSuffix={(property as any).price_suffix}
                          variant="editorial"
                        />
                      </MotionWrapper>
                    ))}
                  </div>
                </div>
              )}

              {rentProperties.length > 0 && (
                <div>
                  <h3 className="text-lg sm:text-xl font-semibold text-foreground mb-6 sm:mb-8 flex items-center gap-3">
                    <span className="px-3 py-1 text-xs font-bold uppercase tracking-wide bg-primary text-primary-foreground rounded-md">Rent</span>
                    <span className="text-muted-foreground font-normal">Properties For Rent</span>
                  </h3>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                    {rentProperties.map((property, index) => (
                      <MotionWrapper key={property.id} delay={index * 0.08}>
                        <PropertyCard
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
                          priceSuffix={(property as any).price_suffix}
                          variant="editorial"
                        />
                      </MotionWrapper>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════ SERVICES SECTION ═══════════════ */}
      <section className="py-20 sm:py-28 lg:py-36 relative overflow-hidden bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12 relative">
          <MotionWrapper className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-4 sm:gap-6 mb-12 sm:mb-16">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-display-sm text-foreground mb-3">
                Our Services
              </h2>
              <p className="text-base sm:text-lg text-muted-foreground max-w-md">
                End-to-end solutions tailored to your unique needs.
              </p>
            </div>
            <Button variant="outline" size="lg" className="rounded-full group w-full sm:w-auto border-2 hover:border-accent/50" asChild>
              <Link to="/services">
                Explore All Services
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </MotionWrapper>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {services.map((service, index) => (
              <ServiceCard
                key={service.title}
                icon={service.icon}
                title={service.title}
                description={service.description}
                index={index}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ TESTIMONIAL SECTION ═══════════════ */}
      <section className="py-16 sm:py-24 lg:py-32 relative overflow-hidden" style={{ background: 'var(--gradient-dark)' }}>
        <div className="container mx-auto px-4 sm:px-6 lg:px-12 relative">
          <MotionWrapper className="text-center max-w-2xl mx-auto mb-12 lg:mb-16">
            <span className="text-accent text-sm font-semibold uppercase tracking-[0.2em] mb-4 block">
              Trusted By
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-display-sm text-white leading-tight">
              What Our Clients Say
            </h2>
          </MotionWrapper>
          <div className="md:grid md:grid-cols-3 md:gap-6 lg:gap-8 max-w-6xl mx-auto flex md:flex-none gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth -mx-4 px-4 pb-4 md:mx-0 md:px-0 md:pb-0 md:overflow-visible scrollbar-hide">
            {[
              {
                name: "Anushka Perera",
                location: "Colombo",
                quote: "VP Properties helped me find the perfect home. Honest advice, smooth process, and genuine care from start to finish.",
              },
              {
                name: "Chathura Silva",
                location: "Nugegoda",
                quote: "From renting out my apartment to managing tenants, they handled everything professionally. Highly recommended.",
              },
              {
                name: "Nimal Weerasinghe",
                location: "Sri Lanka",
                quote: "Sold my property faster than I expected at a fair price. Their team knows the market and treats clients with respect.",
              },
            ].map((t, i) => {
              const initials = t.name.split(" ").map((n) => n[0]).join("");
              return (
                <MotionWrapper key={t.name} delay={i * 0.1} className="flex-shrink-0 w-[85%] sm:w-[70%] md:w-auto snap-center">
                  <div className="bg-white/[0.04] backdrop-blur-sm border border-white/[0.08] rounded-2xl p-6 lg:p-8 h-full hover:border-accent/30 transition-all duration-500">
                    <blockquote className="text-white/80 leading-relaxed mb-6 text-sm sm:text-base italic">
                      "{t.quote}"
                    </blockquote>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center flex-shrink-0">
                        <span className="text-accent font-semibold text-xs">{initials}</span>
                      </div>
                      <div className="text-left">
                        <p className="text-white font-medium text-sm">{t.name}</p>
                        <p className="text-white/40 text-xs">{t.location}, Sri Lanka</p>
                      </div>
                    </div>
                  </div>
                </MotionWrapper>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════ CTA SECTION ═══════════════ */}
      <section className="py-20 sm:py-28 lg:py-36 bg-secondary relative overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <MotionWrapper>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-display-sm text-foreground mb-6 leading-tight">
                Ready to Start Your <span className="text-gradient-gold">Property Journey?</span>
              </h2>
              <p className="text-lg sm:text-xl text-muted-foreground mb-8 leading-relaxed max-w-lg">
                Whether you're buying, selling, or investing — our team is ready to guide you every step of the way.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button variant="gold" size="lg" className="rounded-full group btn-glow" asChild>
                  <Link to="/contact">
                    Contact Us
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
                <Button variant="outline" size="lg" className="rounded-full border-2" asChild>
                  <Link to="/contact#sell-property">Sell Your Property</Link>
                </Button>
              </div>
            </MotionWrapper>
            <MotionWrapper delay={0.15} className="hidden lg:block">
              <div className="relative rounded-2xl overflow-hidden aspect-[5/4]">
                <img
                  src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
                  alt="Property consultation"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
              </div>
            </MotionWrapper>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
