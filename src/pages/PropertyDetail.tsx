import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { motion } from 'framer-motion';
import { 
  MapPin, Bed, Bath, Maximize, Calendar, ArrowLeft, 
  Phone, Mail, ChevronLeft, ChevronRight, Home
} from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { z } from 'zod';
import JsonLd from '@/components/JsonLd';
import EnhancedPropertyCard from '@/components/properties/EnhancedPropertyCard';
import SoldOverlay from '@/components/SoldOverlay';
import { optimizeImage } from '@/lib/optimize-image';

const enquirySchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email: z.string().trim().email('Invalid email address').max(255),
  phone: z.string().trim().max(20).optional(),
  message: z.string().trim().min(1, 'Message is required').max(1000),
});

export default function PropertyDetail() {
  const { id } = useParams<{ id: string }>();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });

  const { data: property, isLoading, error } = useQuery({
    queryKey: ['property', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('properties')
        .select('id,title,description,location,price,property_type,category,bedrooms,bathrooms,area_sqft,status,image_url,featured,currency,year_built,amenities,meta_title,meta_description,floors,land_size_perches,parking_spaces,maid_room,min_rent_period_months,advance_months,deposit_months,furnishing,price_without_furniture,project_name,price_suffix,created_at,updated_at')
        .eq('id', id)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const { data: images } = useQuery({
    queryKey: ['property-images', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('property_images')
        .select('id,image_url,is_primary,display_order')
        .eq('property_id', id)
        .order('display_order');
      
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  // Fetch similar properties
  const { data: similarProperties } = useQuery({
    queryKey: ['similar-properties', id, property?.property_type, property?.location],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('properties')
        .select('id,title,location,price,property_type,bedrooms,bathrooms,area_sqft,status,image_url,featured,price_suffix')
        .eq('status', 'available')
        .eq('property_type', property!.property_type)
        .neq('id', id!)
        .limit(4);
      if (error) throw error;
      return data;
    },
    enabled: !!property,
  });

  // Dynamic SEO meta tags
  useEffect(() => {
    if (!property) return;
    const metaTitle = (property as any).meta_title || `${property.title} | VP Properties`;
    const metaDesc = (property as any).meta_description || 
      `${property.title} in ${property.location}. ${property.bedrooms} bedrooms. ${property.property_type === 'rent' ? 'For Rent' : 'For Sale'}.`;
    
    document.title = metaTitle;
    
    const setMeta = (attr: string, attrVal: string, content: string) => {
      let el = document.querySelector(`meta[${attr}="${attrVal}"]`);
      if (!el) { el = document.createElement('meta'); el.setAttribute(attr, attrVal); document.head.appendChild(el); }
      el.setAttribute('content', content);
    };

    setMeta('name', 'description', metaDesc);
    setMeta('property', 'og:title', metaTitle);
    setMeta('property', 'og:description', metaDesc);
    if (property.image_url) setMeta('property', 'og:image', property.image_url);

    // Per-page canonical
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = `https://vpproperties.lk/properties/${id}`;
  }, [property, id]);

  const allImages = images?.length 
    ? images.map(img => img.image_url) 
    : property?.image_url 
      ? [property.image_url] 
      : [];

  const formatPrice = (price: number, type: string) => {
    if (type === 'rent') {
      return `Rs. ${price.toLocaleString()}/mo`;
    }
    const rawSuffix = (property as any)?.price_suffix as string | null | undefined;
    const suffix = rawSuffix && rawSuffix.trim() ? ` ${rawSuffix.trim()}` : '';
    if (price >= 1_000_000) {
      const m = price / 1_000_000;
      return `Rs. ${(m % 1 === 0 ? m.toFixed(0) : m.toFixed(1))} Million${suffix}`;
    }
    return `Rs. ${price.toLocaleString()}${suffix}`;
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Honeypot check
    if (honeypot) {
      toast({ title: 'Enquiry Sent!', description: 'We will get back to you soon.' });
      setIsEnquiryOpen(false);
      return;
    }
    
    const result = enquirySchema.safeParse(formData);
    if (!result.success) {
      toast({
        title: 'Validation Error',
        description: result.error.errors[0].message,
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const enquiryId = crypto.randomUUID();
      const { error } = await supabase.from('enquiries').insert({
        id: enquiryId,
        property_id: id,
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone?.trim() || null,
        message: formData.message.trim(),
      });

      if (error) throw error;

      // Send email notifications (fire and forget)
      supabase.functions.invoke('send-enquiry-notification', {
        body: {
          enquiryId,
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone?.trim() || null,
          message: formData.message.trim(),
          propertyTitle: property?.title || null,
        },
      }).catch(err => console.error('Email notification error:', err));

      toast({
        title: 'Enquiry Sent!',
        description: 'We will get back to you soon.',
      });
      setIsEnquiryOpen(false);
      setFormData({ name: '', email: '', phone: '', message: '' });
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to send enquiry. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % allImages.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  const propertyJsonLd = useMemo(() => {
    if (!property) return null;
    return {
      "@context": "https://schema.org",
      "@type": "RealEstateListing",
      name: property.title,
      description: property.description || `${property.title} in ${property.location}`,
      url: `https://vpproperties.lk/properties/${id}`,
      image: property.image_url || undefined,
      address: {
        "@type": "PostalAddress",
        addressLocality: property.location,
        addressCountry: "LK",
      },
      offers: {
        "@type": "Offer",
        price: property.price,
        priceCurrency: "LKR",
        availability: property.status === 'available' ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
      },
      numberOfBedrooms: property.bedrooms,
      numberOfBathroomsTotal: property.bathrooms || undefined,
      floorSize: property.area_sqft ? { "@type": "QuantitativeValue", value: property.area_sqft, unitCode: "FTK" } : undefined,
    };
  }, [property, id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-24">
          <Skeleton className="h-[60vh] w-full rounded-2xl mb-8" />
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="h-12 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-32 w-full" />
            </div>
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-24 text-center">
          <Home className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="font-display text-3xl font-bold mb-4">Property Not Found</h1>
          <p className="text-muted-foreground mb-8">
            The property you're looking for doesn't exist or has been removed.
          </p>
          <Button asChild variant="gold">
            <Link to="/properties">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Properties
            </Link>
          </Button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {propertyJsonLd && <JsonLd data={propertyJsonLd} />}
      <Navbar />
      
      {/* Hero Image Gallery */}
      <section className="relative h-[55vh] min-h-[320px] sm:min-h-[500px] sm:h-[60vh] bg-muted overflow-hidden">
        {allImages.length > 0 ? (
          <>
            <motion.img
              key={currentImageIndex}
              src={optimizeImage(allImages[currentImageIndex], 1600, 80) || allImages[currentImageIndex]}
              alt={property.title}
              width="1600"
              height="900"
              loading={currentImageIndex === 0 ? "eager" : "lazy"}
              decoding="async"
              fetchPriority={currentImageIndex === 0 ? "high" : "auto"}
              className="absolute inset-0 w-full h-full object-cover object-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy/60 via-transparent to-navy/20 pointer-events-none" />
            
            {allImages.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/40 transition-colors"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/40 transition-colors"
                  aria-label="Next image"
                >
                  <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </button>
                <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
                  {allImages.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentImageIndex(idx)}
                      className={`w-2 h-2 rounded-full transition-colors ${
                        idx === currentImageIndex ? 'bg-white' : 'bg-white/40'
                      }`}
                      aria-label={`Go to image ${idx + 1}`}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-navy/10 to-navy/30 flex items-center justify-center">
            <span className="font-display text-6xl sm:text-8xl text-navy/20 font-bold">VP</span>
          </div>
        )}

        {/* Top control bar — back button + badges, kept clear of navbar */}
        <div className="absolute top-20 sm:top-24 left-3 right-3 sm:left-6 sm:right-6 flex items-center justify-between gap-2 z-10">
          <Link
            to="/properties"
            className="flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-white/25 backdrop-blur-md rounded-full text-white hover:bg-white/40 transition-colors text-xs sm:text-sm font-medium"
          >
            <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span>Back</span>
          </Link>

          <div className="flex gap-1.5 sm:gap-2">
            <span className="px-2.5 py-1 sm:px-4 sm:py-2 text-[10px] sm:text-sm font-semibold uppercase tracking-wide bg-accent text-accent-foreground rounded-lg shadow-sm">
              {property.property_type === 'rent' ? 'For Rent' : 'For Sale'}
            </span>
            {property.featured && (
              <span className="px-2.5 py-1 sm:px-4 sm:py-2 text-[10px] sm:text-sm font-semibold uppercase tracking-wide bg-white/25 backdrop-blur-md text-white rounded-lg">
                Featured
              </span>
            )}
          </div>
        </div>

        {/* Sold/Rented stamp on hero */}
        <SoldOverlay
          status={property.status}
          type={property.property_type === 'rent' ? 'rented' : 'sold'}
          size="lg"
        />
      </section>

      {/* Content */}
      <section className="container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Title & Location */}
            <div>
              <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
                {property.title}
              </h1>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-5 w-5 text-accent" />
                <span className="text-lg">{property.location}</span>
              </div>
            </div>

            {/* Price */}
            <div className="bg-accent/10 rounded-2xl p-6">
              <p className="text-sm text-muted-foreground uppercase tracking-wide mb-1">
                Price {(property as any).furnishing === 'furnished' && (property as any).price_without_furniture ? '(with furniture)' : ''}
              </p>
              <p className="font-display text-4xl font-bold text-accent">
                {formatPrice(property.price, property.property_type)}
              </p>
              {(property as any).furnishing === 'furnished' && (property as any).price_without_furniture && (
                <p className="text-sm text-muted-foreground mt-2">
                  Without furniture:{' '}
                  <span className="font-semibold text-foreground">
                    {formatPrice(Number((property as any).price_without_furniture), property.property_type)}
                  </span>
                </p>
              )}
              <div className="flex flex-wrap gap-2 mt-3">
                {(property as any).project_name && (
                  <span className="inline-block px-3 py-1 text-xs font-semibold uppercase tracking-wide bg-foreground text-background rounded-md">
                    Project: {(property as any).project_name}
                  </span>
                )}
                {(property as any).furnishing && (
                  <span className="inline-block px-3 py-1 text-xs font-semibold uppercase tracking-wide bg-accent/20 text-accent-foreground border border-accent/30 rounded-md capitalize">
                    {String((property as any).furnishing).replace('-', ' ')}
                  </span>
                )}
              </div>
            </div>

            {/* Key Features */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-secondary/50 rounded-xl p-4 text-center">
                <Bed className="h-6 w-6 mx-auto text-accent mb-2" />
                <p className="font-display text-2xl font-bold">{property.bedrooms}</p>
                <p className="text-sm text-muted-foreground">Bedrooms</p>
              </div>
              {property.bathrooms && (
                <div className="bg-secondary/50 rounded-xl p-4 text-center">
                  <Bath className="h-6 w-6 mx-auto text-accent mb-2" />
                  <p className="font-display text-2xl font-bold">{property.bathrooms}</p>
                  <p className="text-sm text-muted-foreground">Bathrooms</p>
                </div>
              )}
              {property.area_sqft && (
                <div className="bg-secondary/50 rounded-xl p-4 text-center">
                  <Maximize className="h-6 w-6 mx-auto text-accent mb-2" />
                  <p className="font-display text-2xl font-bold">{property.area_sqft.toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">Sq. Ft.</p>
                </div>
              )}
              {property.year_built && (
                <div className="bg-secondary/50 rounded-xl p-4 text-center">
                  <Calendar className="h-6 w-6 mx-auto text-accent mb-2" />
                  <p className="font-display text-2xl font-bold">{property.year_built}</p>
                  <p className="text-sm text-muted-foreground">Year Built</p>
                </div>
              )}
            </div>

            {/* Rental Terms */}
            {property.property_type === 'rent' &&
              ((property as any).min_rent_period_months ||
                (property as any).advance_months ||
                (property as any).deposit_months) && (
                <div className="rounded-2xl border bg-card p-6">
                  <h2 className="font-display text-xl font-semibold mb-4">Rental Terms</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {(property as any).min_rent_period_months && (
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">Min Period</p>
                        <p className="font-display text-2xl font-bold text-accent">
                          {(property as any).min_rent_period_months} mo
                        </p>
                      </div>
                    )}
                    {(property as any).advance_months && (
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">Advance</p>
                        <p className="font-display text-2xl font-bold text-accent">
                          {(property as any).advance_months} mo
                        </p>
                      </div>
                    )}
                    {(property as any).deposit_months && (
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">Deposit</p>
                        <p className="font-display text-2xl font-bold text-accent">
                          {(property as any).deposit_months} mo
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

            {/* Description */}
            {property.description && (
              <div>
                <h2 className="font-display text-2xl font-semibold mb-4">Description</h2>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                  {property.description}
                </p>
              </div>
            )}

            {/* Amenities */}
            {property.amenities && property.amenities.length > 0 && (
              <div>
                <h2 className="font-display text-2xl font-semibold mb-4">Amenities</h2>
                <div className="flex flex-wrap gap-3">
                  {property.amenities.map((amenity, idx) => (
                    <span
                      key={idx}
                      className="px-4 py-2 bg-secondary rounded-full text-sm font-medium"
                    >
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Enquiry Card */}
            <div className="bg-card rounded-2xl border border-border p-6 sticky top-24">
              <h3 className="font-display text-xl font-semibold mb-4">Interested in this property?</h3>
              <p className="text-muted-foreground text-sm mb-6">
                Get in touch with us to schedule a viewing or learn more about this property.
              </p>
              
              <Dialog open={isEnquiryOpen} onOpenChange={setIsEnquiryOpen}>
                <DialogTrigger asChild>
                  <Button variant="gold" className="w-full mb-3">
                    <Mail className="mr-2 h-4 w-4" />
                    Send Enquiry
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Enquire About This Property</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleEnquirySubmit} className="space-y-4 mt-4">
                    {/* Honeypot */}
                    <div className="absolute opacity-0 pointer-events-none" aria-hidden="true" tabIndex={-1}>
                      <input type="text" name="website" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="name">Name *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Your name"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="your@email.com"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone</Label>
                      <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+94 XX XXX XXXX"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="message">Message *</Label>
                      <Textarea
                        id="message"
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="I'm interested in this property..."
                        rows={4}
                        required
                      />
                    </div>
                    <Button type="submit" variant="gold" className="w-full" disabled={isSubmitting}>
                      {isSubmitting ? 'Sending...' : 'Send Enquiry'}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>

              <Button variant="outline" className="w-full" asChild>
                <a href="tel:+94112345678">
                  <Phone className="mr-2 h-4 w-4" />
                  Call Us
                </a>
              </Button>

              {/* Status Badge */}
              {property.status !== 'available' && (
                <div className="mt-6 p-4 bg-destructive/10 rounded-xl text-center">
                  <span className="text-destructive font-semibold uppercase tracking-wide">
                    {property.status}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Similar Properties */}
      {similarProperties && similarProperties.length > 0 && (
        <section className="py-16 sm:py-24 bg-secondary">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12">
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl text-foreground mb-8 sm:mb-12">
              Similar Properties
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {similarProperties.map((sp) => (
                <EnhancedPropertyCard
                  key={sp.id}
                  id={sp.id}
                  title={sp.title}
                  location={sp.location}
                  price={Number(sp.price)}
                  propertyType={sp.property_type as "buy" | "rent"}
                  bedrooms={sp.bedrooms}
                  bathrooms={sp.bathrooms}
                  areaSqft={sp.area_sqft}
                  status={sp.status}
                  imageUrl={sp.image_url}
                  featured={sp.featured || false}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}
