import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { MapPin, Phone, Mail, Clock, Send, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MotionWrapper from "@/components/motion/MotionWrapper";
import PageMeta from "@/components/PageMeta";
import PropertySellerForm from "@/components/PropertySellerForm";
import { z } from "zod";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";

const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name must be less than 100 characters"),
  email: z.string().trim().email("Invalid email address").max(255, "Email must be less than 255 characters"),
  phone: z.string().trim().max(20, "Phone must be less than 20 characters").optional(),
  subject: z.string().trim().min(1, "Subject is required").max(200, "Subject must be less than 200 characters"),
  message: z.string().trim().min(1, "Message is required").max(2000, "Message must be less than 2000 characters"),
});

const contactInfo = [
  {
    icon: MapPin,
    label: "Visit Us",
    value: "No 81, Nawala Road,\nNugegoda, Sri Lanka",
    href: null,
  },
  {
    icon: Phone,
    label: "Call Us",
    value: "0773711444",
    href: "tel:0773711444",
  },
  {
    icon: Mail,
    label: "Email Us",
    value: "viraj@vpproperties.lk",
    href: "mailto:viraj@vpproperties.lk",
  },
  {
    icon: Clock,
    label: "Business Hours",
    value: "Mon - Fri: 9:00 AM - 6:00 PM\nSat: 9:00 AM - 2:00 PM",
    href: null,
  },
];

const Contact = () => {
  const { toast } = useToast();
  const location = useLocation();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const { scrollY } = useScroll();
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0]);
  const heroScale = useTransform(scrollY, [0, 400], [1, 1.1]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const shouldScrollToSell = params.get("sell") === "true" || location.hash === "#sell" || location.hash === "#sell-property";
    if (shouldScrollToSell) {
      setTimeout(() => {
        const element = document.getElementById("sell") || document.getElementById("sell-property");
        element?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 300);
    }
  }, [location.search, location.hash]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = contactSchema.safeParse(formData);

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((error) => {
        if (error.path[0]) {
          fieldErrors[error.path[0] as string] = error.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }
    if (honeypot) {
      toast({ title: "Message Sent Successfully!", description: "Thank you for reaching out." });
      return;
    }

    setIsSubmitting(true);

    try {
      const enquiryId = crypto.randomUUID();
      const { error } = await supabase.from("enquiries").insert({
        id: enquiryId,
        name: formData.name,
        email: formData.email,
        phone: formData.phone || null,
        message: `Subject: ${formData.subject}\n\n${formData.message}`,
      });

      if (error) throw error;

      // Optional fire-and-forget automation webhook
      const makeWebhookUrl = import.meta.env.VITE_MAKE_WEBHOOK_URL;
      if (makeWebhookUrl) {
        fetch(makeWebhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            message: formData.message,
            subject: formData.subject,
          }),
        }).catch(err => console.error("Automation webhook error:", err));
      }

      supabase.functions.invoke('send-enquiry-notification', {
        body: {
          enquiryId,
          name: formData.name,
          email: formData.email,
          phone: formData.phone || null,
          message: formData.message,
          propertyTitle: null,
        },
      }).catch(err => console.error('Email notification error:', err));

      toast({
        title: "Message Sent Successfully!",
        description: "Thank you for reaching out. We'll get back to you within 24 hours.",
      });

      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
    } catch (error) {
      console.error("Error submitting enquiry:", error);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <PageMeta
        title="Contact VP Properties | Get in Touch"
        description="Contact VP Properties for expert real estate assistance. Visit our Nugegoda office or call 0773711444. We respond within 24 hours."
        canonical="https://vpproperties.lk/contact"
      />
      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-[60vh] lg:min-h-[70vh] flex items-center justify-center overflow-hidden">
        <motion.div 
          className="absolute inset-0"
          style={{ scale: heroScale }}
        >
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1423666639041-f56000c27a9a?ixlib=rb-4.0.3&auto=format&fit=crop&w=2074&q=80')`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/45 to-black/80" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-black/20" />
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
              className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white font-semibold leading-[1.05] mb-6"
            >
              Let's Start a
              <br />
              <span className="text-gradient-gold inline-block">Conversation</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg sm:text-xl text-white/60 leading-relaxed max-w-2xl mx-auto"
            >
              Have questions about our services or ready to begin your property journey? 
              We're here to help every step of the way.
            </motion.p>
          </div>
        </motion.div>
      </section>

      {/* Contact Content */}
      <section className="py-20 sm:py-28 lg:py-36 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          <div className="grid lg:grid-cols-5 gap-12 lg:gap-16">
            {/* Contact Information */}
            <div className="lg:col-span-2">
              <MotionWrapper>
                <h2 className="font-display text-2xl sm:text-3xl text-foreground mb-8">
                  Visit Our Office
                </h2>

                <div className="space-y-6">
                  {contactInfo.map((item, index) => (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: index * 0.08 }}
                      className="group"
                    >
                      {item.href ? (
                        <a href={item.href} className="flex items-start gap-4">
                          <div className="w-11 h-11 rounded-xl bg-accent/10 flex items-center justify-center shrink-0 group-hover:bg-accent/15 transition-colors duration-300">
                            <item.icon className="h-5 w-5 text-accent" />
                          </div>
                          <div>
                            <span className="text-xs text-muted-foreground uppercase tracking-wider">
                              {item.label}
                            </span>
                            <p className="text-base text-foreground mt-0.5 group-hover:text-accent transition-colors whitespace-pre-line font-medium">
                              {item.value}
                            </p>
                          </div>
                        </a>
                      ) : (
                        <div className="flex items-start gap-4">
                          <div className="w-11 h-11 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
                            <item.icon className="h-5 w-5 text-accent" />
                          </div>
                          <div>
                            <span className="text-xs text-muted-foreground uppercase tracking-wider">
                              {item.label}
                            </span>
                            <p className="text-base text-foreground mt-0.5 whitespace-pre-line font-medium">{item.value}</p>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>

                {/* Google Maps Embed */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                  className="mt-8 rounded-2xl overflow-hidden border border-border/50 h-48 sm:h-56"
                  style={{ boxShadow: "var(--shadow-soft)" }}
                >
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3961.0!2d79.8873!3d6.8720!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNsKwNTInMjAuMCJOIDc5wrA1MycxNC4zIkU!5e0!3m2!1sen!2slk!4v1700000000000!5m2!1sen!2slk"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="VP Properties Office Location"
                  />
                </motion.div>
              </MotionWrapper>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-3">
              <MotionWrapper delay={0.15}>
                <motion.div
                  className="bg-card rounded-2xl border border-border/50 p-6 sm:p-8 md:p-10"
                  style={{ boxShadow: "var(--shadow-soft)" }}
                >
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-foreground mb-2">
                    Send Us a Message
                  </h2>
                  <p className="text-muted-foreground mb-8 text-base">
                    Fill out the form below and our team will respond within 24 hours.
                  </p>

                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Honeypot */}
                    <div className="absolute opacity-0 pointer-events-none" aria-hidden="true" tabIndex={-1}>
                      <input
                        type="text"
                        name="website_url"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                        tabIndex={-1}
                        autoComplete="off"
                      />
                    </div>
                    <div className="grid md:grid-cols-2 gap-4 sm:gap-5">
                      <div>
                        <label
                          htmlFor="name"
                          className={cn(
                            "block text-sm font-medium mb-2 transition-colors",
                            focusedField === "name" ? "text-accent" : "text-foreground"
                          )}
                        >
                          Full Name *
                        </label>
                        <Input
                          id="name"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          onFocus={() => setFocusedField("name")}
                          onBlur={() => setFocusedField(null)}
                          placeholder="John Doe"
                          className={cn(
                            "h-11 rounded-xl border-2 transition-all duration-300",
                            errors.name
                              ? "border-destructive"
                              : focusedField === "name"
                              ? "border-accent"
                              : "border-border"
                          )}
                        />
                        {errors.name && <p className="text-destructive text-sm mt-1.5">{errors.name}</p>}
                      </div>
                      <div>
                        <label
                          htmlFor="email"
                          className={cn(
                            "block text-sm font-medium mb-2 transition-colors",
                            focusedField === "email" ? "text-accent" : "text-foreground"
                          )}
                        >
                          Email Address *
                        </label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleChange}
                          onFocus={() => setFocusedField("email")}
                          onBlur={() => setFocusedField(null)}
                          placeholder="john@example.com"
                          className={cn(
                            "h-11 rounded-xl border-2 transition-all duration-300",
                            errors.email
                              ? "border-destructive"
                              : focusedField === "email"
                              ? "border-accent"
                              : "border-border"
                          )}
                        />
                        {errors.email && <p className="text-destructive text-sm mt-1.5">{errors.email}</p>}
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 sm:gap-5">
                      <div>
                        <label
                          htmlFor="phone"
                          className={cn(
                            "block text-sm font-medium mb-2 transition-colors",
                            focusedField === "phone" ? "text-accent" : "text-foreground"
                          )}
                        >
                          Phone Number
                        </label>
                        <Input
                          id="phone"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          onFocus={() => setFocusedField("phone")}
                          onBlur={() => setFocusedField(null)}
                          placeholder="077 XXX XXXX"
                          className={cn(
                            "h-11 rounded-xl border-2 transition-all duration-300",
                            focusedField === "phone" ? "border-accent" : "border-border"
                          )}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="subject"
                          className={cn(
                            "block text-sm font-medium mb-2 transition-colors",
                            focusedField === "subject" ? "text-accent" : "text-foreground"
                          )}
                        >
                          Subject *
                        </label>
                        <Input
                          id="subject"
                          name="subject"
                          value={formData.subject}
                          onChange={handleChange}
                          onFocus={() => setFocusedField("subject")}
                          onBlur={() => setFocusedField(null)}
                          placeholder="How can we help?"
                          className={cn(
                            "h-11 rounded-xl border-2 transition-all duration-300",
                            errors.subject
                              ? "border-destructive"
                              : focusedField === "subject"
                              ? "border-accent"
                              : "border-border"
                          )}
                        />
                        {errors.subject && <p className="text-destructive text-sm mt-1.5">{errors.subject}</p>}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="message"
                        className={cn(
                          "block text-sm font-medium mb-2 transition-colors",
                          focusedField === "message" ? "text-accent" : "text-foreground"
                        )}
                      >
                        Message *
                      </label>
                      <Textarea
                        id="message"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        onFocus={() => setFocusedField("message")}
                        onBlur={() => setFocusedField(null)}
                        placeholder="Tell us about your requirements..."
                        rows={5}
                        className={cn(
                          "rounded-xl border-2 transition-all duration-300 resize-none",
                          errors.message
                            ? "border-destructive"
                            : focusedField === "message"
                            ? "border-accent"
                            : "border-border"
                        )}
                      />
                      {errors.message && <p className="text-destructive text-sm mt-1.5">{errors.message}</p>}
                    </div>

                    <Button
                      type="submit"
                      variant="gold"
                      size="xl"
                      className="w-full rounded-xl group btn-glow"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <motion.div
                            className="w-5 h-5 border-2 border-accent-foreground/30 border-t-accent-foreground rounded-full mr-2"
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          />
                          Sending...
                        </>
                      ) : (
                        <>
                          Send Message
                          <Send className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                        </>
                      )}
                    </Button>
                  </form>
                </motion.div>
              </MotionWrapper>
            </div>
          </div>
        </div>
      </section>

      {/* Sell Your Property Form */}
      <section id="sell" className="py-20 sm:py-28 lg:py-36 bg-secondary scroll-mt-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          <div className="max-w-4xl mx-auto">
            <MotionWrapper>
              <PropertySellerForm />
            </MotionWrapper>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-20 sm:py-28 lg:py-36 overflow-hidden">
        <div className="absolute inset-0" style={{ background: 'var(--gradient-hero)' }} />
        <div className="container mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
          <MotionWrapper className="max-w-3xl mx-auto text-center">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-white mb-6 leading-tight">
              Prefer a <span className="text-accent">Direct Call?</span>
            </h2>
            <p className="text-white/50 text-lg mb-10 leading-relaxed">
              Our team is available during business hours to assist you with any enquiries.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="gold" size="xl" className="rounded-full group btn-glow" asChild>
                <a href="tel:0773711444">
                  Call 0773711444
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </a>
              </Button>
              <Button variant="hero-outline" size="xl" className="rounded-full" asChild>
                <a href="https://wa.me/94773711444" target="_blank" rel="noopener noreferrer">
                  WhatsApp Us
                </a>
              </Button>
            </div>
          </MotionWrapper>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Contact;
