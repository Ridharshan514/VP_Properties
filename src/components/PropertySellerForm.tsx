import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Upload, X, Send, ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const sellerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  phone: z.string().trim().min(1, "Phone is required").max(20),
  email: z.string().trim().email("Invalid email").max(255),
  propertyTitle: z.string().trim().min(1, "Property title is required").max(200),
  propertyType: z.string().min(1, "Property type is required"),
  location: z.string().trim().min(1, "Location is required").max(300),
  expectedPrice: z.string().trim().min(1, "Expected price is required").max(100),
  description: z.string().trim().max(2000).optional(),
});

const propertyTypes = [
  "House",
  "Apartment",
  "Land",
  "Commercial Property",
  "Villa",
  "Office Space",
  "Warehouse",
  "Other",
];

const PropertySellerForm = () => {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    propertyTitle: "",
    propertyType: "",
    location: "",
    expectedPrice: "",
    description: "",
  });
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSelectChange = (value: string) => {
    setFormData((prev) => ({ ...prev, propertyType: value }));
    if (errors.propertyType) setErrors((prev) => ({ ...prev, propertyType: "" }));
  };

  const handlePhotoAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const remaining = 4 - photos.length;
    const toAdd = files.slice(0, remaining);

    // Validate file types and sizes
    const valid = toAdd.filter((f) => {
      if (!f.type.startsWith("image/")) {
        toast({ title: "Invalid file", description: `${f.name} is not an image.`, variant: "destructive" });
        return false;
      }
      if (f.size > 5 * 1024 * 1024) {
        toast({ title: "File too large", description: `${f.name} exceeds 5MB limit.`, variant: "destructive" });
        return false;
      }
      return true;
    });

    setPhotos((prev) => [...prev, ...valid]);
    valid.forEach((f) => {
      const reader = new FileReader();
      reader.onload = (ev) => setPhotoPreviews((prev) => [...prev, ev.target?.result as string]);
      reader.readAsDataURL(f);
    });

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
    setPhotoPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = sellerSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    if (honeypot) {
      toast({ title: "Submitted!", description: "Thank you." });
      return;
    }

    setIsSubmitting(true);

    try {
      // Upload photos
      const photoUrls: string[] = [];
      for (const photo of photos) {
        const ext = photo.name.split(".").pop();
        const path = `${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("seller-photos")
          .upload(path, photo);
        if (uploadError) throw uploadError;
        const { data: urlData } = supabase.storage.from("seller-photos").getPublicUrl(path);
        photoUrls.push(urlData.publicUrl);
      }

      // Insert submission
      const submissionId = crypto.randomUUID();
      const { error } = await supabase.from("property_submissions").insert({
        id: submissionId,
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        property_title: formData.propertyTitle,
        property_type: formData.propertyType,
        location: formData.location,
        expected_price: formData.expectedPrice,
        description: formData.description || null,
        photo_urls: photoUrls,
      });

      if (error) throw error;

      // Send email notification (fire and forget)
      supabase.functions.invoke('send-seller-notification', {
        body: {
          submissionId,
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          propertyTitle: formData.propertyTitle,
          propertyType: formData.propertyType,
          location: formData.location,
          expectedPrice: formData.expectedPrice,
          description: formData.description || null,
          photoUrls: photoUrls,
        },
      }).catch(err => console.error('Seller email notification error:', err));

      toast({
        title: "Property Submitted Successfully!",
        description: "Our team will review your property and get back to you within 48 hours.",
      });

      setFormData({ name: "", phone: "", email: "", propertyTitle: "", propertyType: "", location: "", expectedPrice: "", description: "" });
      setPhotos([]);
      setPhotoPreviews([]);
    } catch (error) {
      console.error("Error submitting property:", error);
      toast({ title: "Error", description: "Failed to submit. Please try again.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = (field: string) =>
    cn(
      "h-11 sm:h-12 rounded-xl border-2 transition-all duration-300",
      errors[field] ? "border-destructive" : focusedField === field ? "border-accent" : "border-border"
    );

  const labelClass = (field: string) =>
    cn("block text-base font-medium mb-2 sm:mb-3 transition-colors", focusedField === field ? "text-accent" : "text-foreground");

  return (
    <motion.div
      id="sell-property"
      className="bg-card rounded-3xl border border-border/50 p-6 sm:p-8 md:p-12"
      style={{ boxShadow: "var(--shadow-soft)" }}
    >
      <div className="flex items-center gap-3 mb-2">
        <div className="h-px w-6 bg-accent" />
      <span className="text-accent text-sm font-semibold uppercase tracking-[0.2em]">
          Sell With Us
        </span>
      </div>
      <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-semibold text-foreground mb-3 sm:mb-4">
        Submit Your Property for Sale
      </h2>
      <p className="text-muted-foreground mb-8 sm:mb-10 text-lg sm:text-xl">
        Ready to sell your property? Share your details below and our team will assist you 
        in reaching the right buyers quickly and at the best price.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8">
        {/* Honeypot */}
        <div className="absolute opacity-0 pointer-events-none" aria-hidden="true" tabIndex={-1}>
          <input type="text" name="company_url" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" />
        </div>

        {/* Row 1: Name, Phone */}
        <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label htmlFor="seller-name" className={labelClass("name")}>Full Name *</label>
            <Input id="seller-name" name="name" value={formData.name} onChange={handleChange}
              onFocus={() => setFocusedField("name")} onBlur={() => setFocusedField(null)}
              placeholder="John Doe" className={inputClass("name")} />
            {errors.name && <p className="text-destructive text-sm mt-2">{errors.name}</p>}
          </div>
          <div>
            <label htmlFor="seller-phone" className={labelClass("phone")}>Phone Number *</label>
            <Input id="seller-phone" name="phone" value={formData.phone} onChange={handleChange}
              onFocus={() => setFocusedField("phone")} onBlur={() => setFocusedField(null)}
              placeholder="077 XXX XXXX" className={inputClass("phone")} />
            {errors.phone && <p className="text-destructive text-sm mt-2">{errors.phone}</p>}
          </div>
        </div>

        {/* Row 2: Email, Property Title */}
        <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label htmlFor="seller-email" className={labelClass("email")}>Email Address *</label>
            <Input id="seller-email" name="email" type="email" value={formData.email} onChange={handleChange}
              onFocus={() => setFocusedField("email")} onBlur={() => setFocusedField(null)}
              placeholder="john@example.com" className={inputClass("email")} />
            {errors.email && <p className="text-destructive text-sm mt-2">{errors.email}</p>}
          </div>
          <div>
            <label htmlFor="seller-propertyTitle" className={labelClass("propertyTitle")}>Property Title *</label>
            <Input id="seller-propertyTitle" name="propertyTitle" value={formData.propertyTitle} onChange={handleChange}
              onFocus={() => setFocusedField("propertyTitle")} onBlur={() => setFocusedField(null)}
              placeholder="e.g. 3BR House in Colombo 7" className={inputClass("propertyTitle")} />
            {errors.propertyTitle && <p className="text-destructive text-sm mt-2">{errors.propertyTitle}</p>}
          </div>
        </div>

        {/* Row 3: Property Type, Location */}
        <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label className={labelClass("propertyType")}>Property Type *</label>
            <Select value={formData.propertyType} onValueChange={handleSelectChange}>
              <SelectTrigger className={cn("h-11 sm:h-12 rounded-xl border-2 transition-all duration-300",
                errors.propertyType ? "border-destructive" : "border-border")}>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {propertyTypes.map((type) => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.propertyType && <p className="text-destructive text-sm mt-2">{errors.propertyType}</p>}
          </div>
          <div>
            <label htmlFor="seller-location" className={labelClass("location")}>Location *</label>
            <Input id="seller-location" name="location" value={formData.location} onChange={handleChange}
              onFocus={() => setFocusedField("location")} onBlur={() => setFocusedField(null)}
              placeholder="e.g. Colombo 7, Sri Lanka" className={inputClass("location")} />
            {errors.location && <p className="text-destructive text-sm mt-2">{errors.location}</p>}
          </div>
        </div>

        {/* Row 4: Expected Price */}
        <div>
          <label htmlFor="seller-expectedPrice" className={labelClass("expectedPrice")}>Expected Price (LKR) *</label>
          <Input id="seller-expectedPrice" name="expectedPrice" value={formData.expectedPrice} onChange={handleChange}
            onFocus={() => setFocusedField("expectedPrice")} onBlur={() => setFocusedField(null)}
            placeholder="e.g. 25,000,000" className={inputClass("expectedPrice")} />
          {errors.expectedPrice && <p className="text-destructive text-sm mt-2">{errors.expectedPrice}</p>}
        </div>

        {/* Description */}
        <div>
          <label htmlFor="seller-description" className={labelClass("description")}>Property Description</label>
          <Textarea id="seller-description" name="description" value={formData.description} onChange={handleChange}
            onFocus={() => setFocusedField("description")} onBlur={() => setFocusedField(null)}
            placeholder="Describe your property — size, features, condition, etc."
            rows={4}
            className={cn("rounded-xl border-2 transition-all duration-300 resize-none",
              focusedField === "description" ? "border-accent" : "border-border")} />
        </div>

        {/* Photo Upload */}
        <div>
          <label className="block text-sm font-medium mb-2 sm:mb-3 text-foreground">
            Upload Photos <span className="text-muted-foreground font-normal">(max 4 images, 5MB each)</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {photoPreviews.map((src, i) => (
              <div key={i} className="relative aspect-square rounded-xl overflow-hidden border-2 border-border group">
                <img src={src} alt={`Property photo ${i + 1}`} className="w-full h-full object-cover" />
                <button type="button" onClick={() => removePhoto(i)}
                  className="absolute top-1.5 right-1.5 w-7 h-7 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
            {photos.length < 4 && (
              <button type="button" onClick={() => fileInputRef.current?.click()}
                className="aspect-square rounded-xl border-2 border-dashed border-border hover:border-accent/50 flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-accent transition-colors cursor-pointer">
                <ImagePlus className="h-6 w-6" />
                <span className="text-xs font-medium">Add Photo</span>
              </button>
            )}
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handlePhotoAdd} />
        </div>

        <Button type="submit" variant="gold" size="xl" className="w-full rounded-xl group btn-glow" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <motion.div className="w-5 h-5 border-2 border-accent-foreground/30 border-t-accent-foreground rounded-full mr-2"
                animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} />
              Submitting...
            </>
          ) : (
            <>
              Submit Property
              <Send className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </Button>
      </form>
    </motion.div>
  );
};

export default PropertySellerForm;
