import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Zap,
  ShieldCheck,
  TrendingDown,
  HeartHandshake,
  BedDouble,
  Bath,
  Maximize2,
  MapPin,
  Phone,
  ChevronDown,
  Loader2,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { cn } from "@/lib/utils";
import logoImg from "@/assets/logo.png";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";

const inquirySchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  phone: z.string().trim().min(7, "Valid phone is required").max(20),
  email: z.string().trim().email("Invalid email").max(255),
  area: z.string().trim().min(1, "Pick an area").max(100),
  budget: z.string().trim().min(1, "Select a budget").max(100),
  bedrooms: z.string().trim().min(1, "Select bedrooms").max(20),
  timeline: z.string().trim().min(1, "Select a timeline").max(50),
  notes: z.string().trim().max(1000).optional(),
});

/* ───── Scroll to inline inquiry form ───── */
declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}
const scrollToForm = (e?: React.MouseEvent) => {
  e?.preventDefault();
  e?.stopPropagation();
  window.dataLayer?.push({ event: "cta_click", form: "colombo_apartments" });
  const el = document.getElementById("inquiry-form");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => {
      const first = el.querySelector<HTMLInputElement>('input[name="name"]');
      first?.focus({ preventScroll: true });
    }, 700);
  }
};

/* ───────────────────────── Types ───────────────────────── */

interface DbListing {
  id: string;
  title: string;
  location: string;
  price: number;
  bedrooms: number | null;
  bathrooms: number | null;
  area_sqft: number | null;
  image_url: string | null;
  price_suffix: string | null;
}

const formatLKR = (price: number, suffix?: string | null) => {
  if (!price || price <= 0) return "Price on Request";
  let formatted: string;
  if (price >= 10000000) formatted = `LKR ${(price / 10000000).toFixed(price % 10000000 === 0 ? 0 : 1)} Cr`;
  else if (price >= 100000) formatted = `LKR ${(price / 1000000).toFixed(price % 1000000 === 0 ? 0 : 1)} Mn`;
  else formatted = `LKR ${price.toLocaleString()}`;
  return suffix ? `${formatted} ${suffix}` : formatted;
};

/* ───────────────────────── Data ───────────────────────── */

const trustBullets = [
  "10+ years of Colombo real estate expertise",
  "Verified listings across Colombo & key suburbs",
  "We negotiate the price down before you sign",
];

const whyTiles = [
  {
    icon: Zap,
    title: "We Move Fast",
    body: "Tell us your requirements in 5 minutes. Get 3 matched listings the same day. Skip weeks of scrolling and dead-end inquiries.",
  },
  {
    icon: ShieldCheck,
    title: "Verified, Not Random",
    body: "Every apartment we show you has been inspected, fairly priced, and documented. No surprises at the viewing. No outdated listings.",
  },
  {
    icon: TrendingDown,
    title: "We Negotiate For You",
    body: "With 10+ years of Colombo market data, we know what each apartment is actually worth. We bring the price down before you sign.",
  },
  {
    icon: HeartHandshake,
    title: "Built Around You",
    body: "We don't match by budget alone. We understand your family, commute, lifestyle, and long-term plans before recommending a single unit.",
  },
];

// Listings are fetched live from the database (apartments for sale).

const areas = [
  "Colombo 3 (Kollupitiya)",
  "Colombo 4 (Bambalapitiya)",
  "Colombo 5 (Havelock Town)",
  "Colombo 6 (Wellawatte)",
  "Colombo 7 (Cinnamon Gardens)",
  "Colombo 8 (Borella)",
  "Colombo 13 (Kotahena)",
  "Colombo 15 (Mutwal)",
  "Nugegoda",
  "Dehiwala",
  "Mount Lavinia",
  "Kirulapone",
];

const steps = [
  {
    n: "01",
    title: "Tell us what you want",
    body: "Fill out the form. Budget, preferred area, bedrooms, timeline. Takes 2 minutes.",
  },
  {
    n: "02",
    title: "We send you 3 matches",
    body: "Within the same day. Each comes with photos, area notes, our honest take, and a side-by-side comparison.",
  },
  {
    n: "03",
    title: "Tour the shortlist",
    body: "We coordinate viewings on your schedule. Most of our clients shortlist within their first three tours.",
  },
  {
    n: "04",
    title: "We close the deal",
    body: "Negotiation, paperwork, bank loan coordination if needed. You sign. You move in.",
  },
];

const testimonials = [
  {
    quote:
      "VP Properties cut weeks off our search. They understood what we wanted better than we did.",
    name: "Priya R.",
    location: "moved to Colombo 5",
  },
  {
    quote:
      "We'd been searching for four months. VP found us the right apartment in under two weeks.",
    name: "Dinesh & Ayesha K.",
    location: "moved to Colombo 7",
  },
];

const faqs = [
  {
    q: "How long does the apartment search process usually take?",
    a: "Most of our clients shortlist within their first 3 tours and close within 4–6 weeks of their first inquiry. The biggest variable is bank loan approval if you need one, which we help coordinate.",
  },
  {
    q: "Do you handle paperwork and bank loans?",
    a: "Yes. We coordinate property documentation, legal verification, and bank loan applications with our partner banks. You sign. We handle the rest.",
  },
  {
    q: "Can I see the apartments before deciding?",
    a: "Of course. We arrange viewings on your schedule, usually within 48 hours of shortlisting. No obligation to buy.",
  },
  {
    q: "How is VP Properties different from ikman.lk?",
    a: "On classifieds, you scroll through hundreds of listings, most outdated, mispriced, or already sold. We do that work for you. Every apartment we show has been inspected, verified, and priced. You see only what matches your needs.",
  },
  {
    q: "What if I'm not ready to buy right now?",
    a: "Many of our clients reach out 3–6 months before they're ready to move. We keep your requirements on file and reach out only when an apartment matches.",
  },
  {
    q: "Which areas of Colombo do you cover?",
    a: "All of Colombo (1 through 15) plus key suburbs including Nugegoda, Dehiwala, Mount Lavinia, and Kirulapone.",
  },
];

/* ───────────────────────── Helpers ───────────────────────── */

const ApartmentsForSaleColombo = () => {
  const { toast } = useToast();
  const [scrolled, setScrolled] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [listings, setListings] = useState<DbListing[]>([]);
  const [listingsLoading, setListingsLoading] = useState(true);

  /* Inquiry form state */
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    area: "",
    budget: "",
    bedrooms: "",
    timeline: "",
    notes: "",
  });
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [inquirySubject, setInquirySubject] = useState("");

  const updateField = (field: keyof typeof formData, value: string) => {
    setFormData((p) => ({ ...p, [field]: value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: "" }));
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = inquirySchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((err) => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    if (honeypot) {
      setSubmitted(true);
      return;
    }

    setSubmitting(true);
    try {
      const gclid =
        new URLSearchParams(window.location.search).get("gclid") ||
        sessionStorage.getItem("gclid") ||
        "";

      const message =
        `Source: Colombo Apartments Landing Page\n` +
        (inquirySubject ? `Property: ${inquirySubject}\n` : "") +
        `Preferred Area: ${formData.area}\n` +
        `Budget: ${formData.budget}\n` +
        `Bedrooms: ${formData.bedrooms}\n` +
        `Timeline: ${formData.timeline}\n` +
        (gclid ? `gclid: ${gclid}\n` : "") +
        (formData.notes ? `\nNotes:\n${formData.notes}` : "");

      const enquiryId = crypto.randomUUID();
      const { error } = await supabase.from("enquiries").insert({
        id: enquiryId,
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        message,
      });
      if (error) throw error;

      // Fire-and-forget email notification
      supabase.functions
        .invoke("send-enquiry-notification", {
          body: {
            enquiryId,
            name: formData.name.trim(),
            email: formData.email.trim(),
            phone: formData.phone.trim(),
            message,
            propertyTitle: inquirySubject
              ? inquirySubject
              : `Apartment for Sale · ${formData.area}`,
          },
        })
        .catch((err) => console.error("Email notification error:", err));

      // Optional fire-and-forget Google Sheets webhook (Apps Script)
      const sheetsWebhookUrl = import.meta.env.VITE_SHEETS_WEBHOOK_URL;
      if (sheetsWebhookUrl) {
        try {
          fetch(sheetsWebhookUrl, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({
              enquiryId,
              source: "Colombo Apartments Landing Page",
              name: formData.name.trim(),
              email: formData.email.trim(),
              phone: formData.phone.trim(),
              area: formData.area,
              budget: formData.budget,
              bedrooms: formData.bedrooms,
              timeline: formData.timeline,
              notes: formData.notes || "",
              property: inquirySubject || "",
              gclid,
              submittedAt: new Date().toISOString(),
            }),
          }).catch((err) => console.error("Sheets webhook error:", err));
        } catch (err) {
          console.error("Sheets webhook error:", err);
        }
      }

      window.dataLayer?.push({
        event: "form_submit",
        form: "colombo_apartments",
        budget: formData.budget,
        area: formData.area,
      });

      setSubmitted(true);
      setInquirySubject("");
      setFormData({
        name: "",
        phone: "",
        email: "",
        area: "",
        budget: "",
        bedrooms: "",
        timeline: "",
        notes: "",
      });
      toast({
        title: "Inquiry received",
        description: "We'll send your matched apartments within a few hours.",
      });
    } catch (err) {
      console.error("Inquiry submit error:", err);
      toast({
        title: "Something went wrong",
        description: "Please try again or call us on 0773711444.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  /* Fetch apartments for sale in Colombo (read-only — uses same DB as main site) */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from("properties")
        .select("id,title,location,price,bedrooms,bathrooms,area_sqft,image_url,price_suffix,category,property_type,status,featured,created_at")
        .eq("category", "apartments")
        .eq("property_type", "buy")
        .eq("status", "available")
        .ilike("location", "%colombo%")
        .order("featured", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(6);
      if (cancelled) return;
      if (!error && data) setListings(data as unknown as DbListing[]);
      setListingsLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  /* Meta tags: title, description, robots noindex, canonical */
  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Apartments for Sale in Colombo | VP Properties";

    const setMeta = (attr: string, val: string, content: string) => {
      let el = document.querySelector(`meta[${attr}="${val}"]`) as HTMLMetaElement | null;
      const created = !el;
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, val);
        document.head.appendChild(el);
      }
      const prev = el.getAttribute("content");
      el.setAttribute("content", content);
      return () => {
        if (created) el?.remove();
        else if (prev !== null) el?.setAttribute("content", prev);
      };
    };

    const cleanups = [
      setMeta(
        "name",
        "description",
        "Curated apartments for sale in Colombo — handpicked by a team placing families in Colombo's best buildings for over a decade."
      ),
      setMeta("name", "robots", "noindex, follow"),
    ];

    // Canonical
    let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    const prevHref = link?.href ?? null;
    const createdLink = !link;
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = "https://vpproperties.lk/apartments-for-sale-colombo";

    return () => {
      document.title = prevTitle;
      cleanups.forEach((c) => c());
      if (createdLink) link?.remove();
      else if (prevHref) link!.href = prevHref;
    };
  }, []);

  /* gclid capture (stored in sessionStorage so Tally hidden field gets it) */
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const gclid = params.get("gclid");
      if (gclid) sessionStorage.setItem("gclid", gclid);
    } catch {
      /* ignore */
    }
  }, []);




  /* Sticky nav background */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);


  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* ═══════════ STICKY NAV ═══════════ */}
      <nav
        className={cn(
          "fixed top-0 inset-x-0 z-50 transition-all duration-300",
          scrolled
            ? "bg-white/95 backdrop-blur-md shadow-[0_4px_20px_-4px_rgba(34,40,52,0.08)]"
            : "bg-white/80 backdrop-blur-sm"
        )}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          <div className="flex items-center justify-between h-16 sm:h-20">
            <Link to="/" className="flex items-center gap-2.5">
              <img src={logoImg} alt="VP Properties" className="h-9 sm:h-10 w-auto object-contain" />
              <div className="flex flex-col leading-none">
                <span className="font-display text-lg sm:text-xl font-bold text-foreground tracking-tight">
                  VP Properties
                </span>
                <span className="text-[9px] tracking-[0.2em] uppercase text-muted-foreground font-medium mt-0.5">
                  Pvt Ltd
                </span>
              </div>
            </Link>

            <div className="hidden md:flex items-center gap-7 text-sm font-medium text-muted-foreground">
              <a href="#how-it-works" className="hover:text-foreground transition-colors">How It Works</a>
              <a href="#listings" className="hover:text-foreground transition-colors">Listings</a>
              <a href="#areas" className="hover:text-foreground transition-colors">Areas</a>
              <a href="#faq" className="hover:text-foreground transition-colors">FAQ</a>
            </div>

            <Button
              variant="gold"
              size="sm"
              className="rounded-full px-4 sm:px-5"
              onClick={scrollToForm}
            >
              Find My Apartment
            </Button>
          </div>
        </div>
      </nav>

      {/* ═══════════ HERO ═══════════ */}
      <section className="relative min-h-[100svh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/og-image.jpg"
            alt="Luxury Colombo apartment building at twilight"
            className="w-full h-full object-cover"
            fetchPriority="high"
            width={1920}
            height={1080}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/80" />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-12 relative z-10 pt-28 pb-16 sm:pt-32 sm:pb-24">
          <div className="max-w-4xl mx-auto text-center">
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white/[0.08] backdrop-blur-xl border border-white/[0.15] text-white/85 text-xs sm:text-sm font-medium tracking-wide mb-6"
            >
              Curated Apartments · Colombo & Suburbs
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white font-semibold leading-[1.05] mb-6"
            >
              Find Your Colombo Apartment{" "}
              <span className="text-gradient-gold">Without Scrolling Ikman for Hours.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="text-base sm:text-lg md:text-xl text-white/75 max-w-2xl mx-auto leading-relaxed mb-8"
            >
              Tell us what you're looking for. We'll send you luxury apartments worth viewing —
              handpicked by a team that's been placing families in Colombo for over a decade.
            </motion.p>

            <motion.ul
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 mb-10 text-white/85"
            >
              {trustBullets.map((b) => (
                <li key={b} className="flex items-center gap-2 text-sm">
                  <span className="w-5 h-5 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center shrink-0">
                    <Check className="h-3 w-3 text-accent" strokeWidth={3} />
                  </span>
                  <span>{b}</span>
                </li>
              ))}
            </motion.ul>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.45 }}
              className="flex flex-col items-center gap-3"
            >
              <Button
                variant="hero"
                size="xl"
                className="rounded-full btn-glow group"
                onClick={scrollToForm}
              >
                Find My Apartment
                <ArrowRight className="ml-1 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Button>
              <p className="text-white/60 text-xs sm:text-sm">
                No commitment. We respond within 1 hour.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════ WHY VP ═══════════ */}
      <section className="py-20 sm:py-28 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          <div className="max-w-3xl mx-auto text-center mb-14 sm:mb-20">
            <span className="text-accent text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] mb-4 block">
              Why VP Properties
            </span>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl text-foreground leading-tight">
              Buying an Apartment in Colombo Shouldn't Feel Like a{" "}
              <span className="text-gradient-gold">Second Job.</span>
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-5 sm:gap-7 max-w-5xl mx-auto">
            {whyTiles.map((t, i) => (
              <motion.div
                key={t.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="card-luxury p-7 sm:p-9"
              >
                <div className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center mb-5">
                  <t.icon className="h-6 w-6 text-accent" />
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-semibold text-foreground mb-3">
                  {t.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">{t.body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ FEATURED LISTINGS ═══════════ */}
      <section id="listings" className="py-20 sm:py-28 bg-secondary">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          <div className="max-w-3xl mx-auto text-center mb-14">
            <span className="text-accent text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] mb-4 block">
              Featured Listings
            </span>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl text-foreground leading-tight mb-4">
              A Few Apartments We're Showing This Week
            </h2>
            <p className="text-muted-foreground text-base sm:text-lg leading-relaxed">
              These are some of the apartments currently in our portfolio. Inquire to see the full
              list of verified properties matching your specific needs.
            </p>
          </div>

          {listingsLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="card-luxury overflow-hidden">
                  <div className="aspect-[4/3] bg-secondary animate-pulse" />
                  <div className="p-5 sm:p-6 space-y-3">
                    <div className="h-4 bg-secondary rounded animate-pulse w-2/3" />
                    <div className="h-6 bg-secondary rounded animate-pulse w-1/2" />
                    <div className="h-10 bg-secondary rounded animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : listings.length === 0 ? (
            <p className="text-center text-muted-foreground">
              New apartments are added every week — get in touch and we'll send you fresh matches.
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
              {listings.map((l, i) => (
                <motion.article
                  key={l.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
                  className="card-luxury overflow-hidden flex flex-col"
                >
                  <Link to={`/properties/${l.id}`} className="relative aspect-[4/3] overflow-hidden block">
                    {l.image_url ? (
                      <img
                        src={l.image_url}
                        alt={l.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-secondary" />
                    )}
                    <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/55 backdrop-blur-md text-white text-[11px] font-medium tracking-wide flex items-center gap-1.5">
                      <MapPin className="h-3 w-3 text-accent" />
                      {l.location}
                    </div>
                  </Link>
                  <div className="p-5 sm:p-6 flex flex-col gap-4 flex-1">
                    <h3 className="font-display text-lg text-foreground line-clamp-2">{l.title}</h3>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                      {l.bedrooms ? <span className="flex items-center gap-1.5"><BedDouble className="h-4 w-4 text-accent" />{l.bedrooms} Bed</span> : null}
                      {l.bathrooms ? <span className="flex items-center gap-1.5"><Bath className="h-4 w-4 text-accent" />{l.bathrooms} Bath</span> : null}
                      {l.area_sqft ? <span className="flex items-center gap-1.5"><Maximize2 className="h-4 w-4 text-accent" />{l.area_sqft.toLocaleString()} sqft</span> : null}
                    </div>
                    <div className="font-price text-xl sm:text-2xl text-foreground">{formatLKR(Number(l.price), l.price_suffix)}</div>
                    <Button
                      variant="gold"
                      className="rounded-full mt-auto"
                      onClick={(e) => {
                        e.stopPropagation();
                        setInquirySubject(l.title);
                        scrollToForm(e);
                      }}
                    >
                      Inquire About This Unit
                    </Button>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══════════ AREAS ═══════════ */}
      <section id="areas" className="py-20 sm:py-28 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <span className="text-accent text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] mb-4 block">
              Areas We Cover
            </span>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl text-foreground leading-tight mb-4">
              Apartments in Every Pocket of <span className="text-gradient-gold">Colombo</span>
            </h2>
            <p className="text-muted-foreground text-base sm:text-lg leading-relaxed">
              Our network spans the entire city and key suburbs. Wherever you want to live in
              Colombo, we've placed families there before.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2.5 sm:gap-3 max-w-4xl mx-auto">
            {areas.map((a) => (
              <button
                key={a}
                onClick={scrollToForm}
                className="px-4 sm:px-5 py-2.5 rounded-full bg-secondary border border-border/60 text-sm font-medium text-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-all hover:-translate-y-0.5"
              >
                {a}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ HOW IT WORKS ═══════════ */}
      <section id="how-it-works" className="py-20 sm:py-28 bg-secondary">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          <div className="max-w-3xl mx-auto text-center mb-14">
            <span className="text-accent text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] mb-4 block">
              How It Works
            </span>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl text-foreground leading-tight">
              From <span className="italic text-muted-foreground">"I want to buy"</span> to{" "}
              <span className="italic text-muted-foreground">"I have the keys"</span> — in 4 steps.
            </h2>
          </div>

          <div className="grid md:grid-cols-4 gap-5 max-w-6xl mx-auto">
            {steps.map((s, i) => (
              <motion.div
                key={s.n}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="relative bg-background rounded-2xl p-6 sm:p-7 border border-border/40"
              >
                <div className="font-numeric text-5xl font-bold text-gradient-gold mb-3 leading-none">
                  {s.n}
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                  {s.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ CREDIBILITY ═══════════ */}
      <section className="py-20 sm:py-28 relative overflow-hidden" style={{ background: "var(--gradient-hero)" }}>
        <div className="container mx-auto px-4 sm:px-6 lg:px-12 relative">
          <div className="max-w-3xl mx-auto text-center mb-14">
            <span className="text-accent text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] mb-4 block">
              Credibility
            </span>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl text-white leading-tight">
              A Decade of Placing Families in Colombo's{" "}
              <span className="text-gradient-gold">Best Buildings</span>
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-10 max-w-4xl mx-auto mb-12">
            {[
              { val: "10+", label: "Years in Colombo real estate", small: false },
              { val: "500+", label: "Families placed", small: false },
              { val: "A→Z", label: "From inquiry to handover", small: false },
            ].map((s) => (
              <div key={s.label} className="text-center min-w-0">
                <div
                  className={`font-numeric font-bold text-accent mb-2 leading-none whitespace-nowrap ${
                    s.small
                      ? "text-2xl sm:text-4xl md:text-5xl"
                      : "text-3xl sm:text-5xl md:text-6xl"
                  }`}
                >
                  {s.val}
                </div>
                <p className="text-white/60 text-[10px] sm:text-sm font-medium uppercase tracking-wide break-words">
                  {s.label}
                </p>
              </div>
            ))}
          </div>

          <p className="max-w-3xl mx-auto text-center text-white/75 text-base sm:text-lg leading-relaxed">
            VP Properties has been part of Colombo's real estate story for over a decade. We're not
            a listings site. We're not an algorithm. We're a team that personally knows the
            buildings, the developers, and what each apartment is actually worth — so you don't
            have to figure it out alone.
          </p>
        </div>
      </section>

      {/* ═══════════ TESTIMONIALS ═══════════ */}
      <section className="py-20 sm:py-28 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          <div className="max-w-3xl mx-auto text-center mb-14">
            <span className="text-accent text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] mb-4 block">
              Testimonials
            </span>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl text-foreground leading-tight">
              What Our Clients Say
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6 sm:gap-8 max-w-5xl mx-auto">
            {testimonials.map((t, i) => (
              <motion.blockquote
                key={i}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="card-luxury p-7 sm:p-9"
              >
                <div className="font-display text-5xl text-accent/30 leading-none mb-3">"</div>
                <p className="font-display text-xl sm:text-2xl text-foreground leading-snug mb-6 italic">
                  {t.quote}
                </p>
                <footer className="text-sm">
                  <span className="font-semibold text-foreground">{t.name}</span>
                  <span className="text-muted-foreground"> — {t.location}</span>
                </footer>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ INQUIRY FORM ═══════════ */}
      <section id="inquiry-form" className="py-20 sm:py-28 bg-secondary scroll-mt-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-10">
              <span className="text-accent text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] mb-4 block">
                Inquiry Form
              </span>
              <h2 className="font-display text-3xl sm:text-4xl md:text-5xl text-foreground leading-tight mb-4">
                Tell Us What You're Looking For
              </h2>
              <p className="text-muted-foreground text-base sm:text-lg">
                Three apartments worth viewing. Sent to your phone today.
              </p>
              {inquirySubject && (
                <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-medium">
                  <span>Inquiring about:</span>
                  <span className="font-semibold">{inquirySubject}</span>
                  <button
                    type="button"
                    onClick={() => setInquirySubject("")}
                    className="ml-1 hover:text-accent/70"
                    aria-label="Clear selection"
                  >
                    ×
                  </button>
                </div>
              )}
            </div>

            {submitted ? (
              <div className="bg-background rounded-2xl p-8 sm:p-10 border border-accent/30 shadow-[0_12px_40px_-8px_rgba(34,40,52,0.08)] text-center">
                <div className="w-14 h-14 rounded-full bg-accent/15 border border-accent/30 flex items-center justify-center mx-auto mb-5">
                  <Check className="h-7 w-7 text-accent" strokeWidth={3} />
                </div>
                <h3 className="font-display text-2xl sm:text-3xl text-foreground mb-3">
                  Inquiry received
                </h3>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  Our team will WhatsApp you 3 matched apartments within a few hours. If it's urgent, call us on{" "}
                  <a href="tel:0773711444" className="text-accent font-semibold">0773711444</a>.
                </p>
                <Button
                  variant="outline"
                  className="rounded-full"
                  onClick={() => {
                    setSubmitted(false);
                    setInquirySubject("");
                  }}
                >
                  Send another inquiry
                </Button>
              </div>
            ) : (
              <form
                onSubmit={handleInquirySubmit}
                noValidate
                className="bg-background rounded-2xl p-5 sm:p-8 border border-border/40 shadow-[0_12px_40px_-8px_rgba(34,40,52,0.08)] space-y-4 sm:space-y-5"
              >
                {/* Honeypot */}
                <div className="absolute opacity-0 pointer-events-none -z-10" aria-hidden="true">
                  <input
                    type="text"
                    name="company_url"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="lp-name" className="block text-sm font-medium text-foreground mb-1.5">Full Name *</label>
                    <Input
                      id="lp-name"
                      name="name"
                      value={formData.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      placeholder="Your full name"
                      className={cn("h-12 rounded-xl", errors.name && "border-destructive")}
                      autoComplete="name"
                    />
                    {errors.name && <p className="text-destructive text-xs mt-1.5">{errors.name}</p>}
                  </div>
                  <div>
                    <label htmlFor="lp-phone" className="block text-sm font-medium text-foreground mb-1.5">Phone (WhatsApp) *</label>
                    <Input
                      id="lp-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      value={formData.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                      placeholder="077 XXX XXXX"
                      className={cn("h-12 rounded-xl", errors.phone && "border-destructive")}
                      autoComplete="tel"
                    />
                    {errors.phone && <p className="text-destructive text-xs mt-1.5">{errors.phone}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="lp-email" className="block text-sm font-medium text-foreground mb-1.5">Email *</label>
                  <Input
                    id="lp-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    value={formData.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    placeholder="you@example.com"
                    className={cn("h-12 rounded-xl", errors.email && "border-destructive")}
                    autoComplete="email"
                  />
                  {errors.email && <p className="text-destructive text-xs mt-1.5">{errors.email}</p>}
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Preferred Area *</label>
                    <Select value={formData.area} onValueChange={(v) => updateField("area", v)}>
                      <SelectTrigger className={cn("h-12 rounded-xl", errors.area && "border-destructive")}>
                        <SelectValue placeholder="Select an area" />
                      </SelectTrigger>
                      <SelectContent className="max-h-72">
                        {areas.map((a) => (
                          <SelectItem key={a} value={a}>{a}</SelectItem>
                        ))}
                        <SelectItem value="Open to suggestions">Open to suggestions</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.area && <p className="text-destructive text-xs mt-1.5">{errors.area}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Budget (LKR) *</label>
                    <Select value={formData.budget} onValueChange={(v) => updateField("budget", v)}>
                      <SelectTrigger className={cn("h-12 rounded-xl", errors.budget && "border-destructive")}>
                        <SelectValue placeholder="Select your budget" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="50–75 Mn">50 – 75 Mn</SelectItem>
                        <SelectItem value="75–100 Mn">75 – 100 Mn</SelectItem>
                        <SelectItem value="100–150 Mn">100 – 150 Mn</SelectItem>
                        <SelectItem value="150–250 Mn">150 – 250 Mn</SelectItem>
                        <SelectItem value="250 Mn+">250 Mn+</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.budget && <p className="text-destructive text-xs mt-1.5">{errors.budget}</p>}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Bedrooms *</label>
                    <Select value={formData.bedrooms} onValueChange={(v) => updateField("bedrooms", v)}>
                      <SelectTrigger className={cn("h-12 rounded-xl", errors.bedrooms && "border-destructive")}>
                        <SelectValue placeholder="Select bedrooms" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1 BR">1 Bedroom</SelectItem>
                        <SelectItem value="2 BR">2 Bedrooms</SelectItem>
                        <SelectItem value="3 BR">3 Bedrooms</SelectItem>
                        <SelectItem value="4 BR">4 Bedrooms</SelectItem>
                        <SelectItem value="5+ BR">5+ Bedrooms</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.bedrooms && <p className="text-destructive text-xs mt-1.5">{errors.bedrooms}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Timeline *</label>
                    <Select value={formData.timeline} onValueChange={(v) => updateField("timeline", v)}>
                      <SelectTrigger className={cn("h-12 rounded-xl", errors.timeline && "border-destructive")}>
                        <SelectValue placeholder="When are you buying?" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Immediately">Immediately</SelectItem>
                        <SelectItem value="1–3 months">1 – 3 months</SelectItem>
                        <SelectItem value="3–6 months">3 – 6 months</SelectItem>
                        <SelectItem value="6+ months">6+ months</SelectItem>
                        <SelectItem value="Just exploring">Just exploring</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.timeline && <p className="text-destructive text-xs mt-1.5">{errors.timeline}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="lp-notes" className="block text-sm font-medium text-foreground mb-1.5">Anything specific? <span className="text-muted-foreground font-normal">(optional)</span></label>
                  <Textarea
                    id="lp-notes"
                    name="notes"
                    rows={3}
                    value={formData.notes}
                    onChange={(e) => updateField("notes", e.target.value)}
                    placeholder="E.g. sea-facing, gym, near schools, parking for 2 cars…"
                    className="rounded-xl resize-none"
                  />
                </div>

                <Button
                  type="submit"
                  variant="gold"
                  size="xl"
                  disabled={submitting}
                  className="w-full rounded-full btn-glow group"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Sending…
                    </>
                  ) : (
                    <>
                      Send My Inquiry
                      <Send className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
                    </>
                  )}
                </Button>

                <p className="text-xs text-muted-foreground text-center">
                  No commitment. We respond within 1 hour during business hours.
                </p>
              </form>
            )}

            <div className="mt-6 text-center">
              <a
                href="tel:0773711444"
                onClick={() =>
                  window.dataLayer?.push({ event: "phone_click", source: "colombo_apartments" })
                }
                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-accent transition-colors"
              >
                <Phone className="h-4 w-4" /> Prefer to call? 0773711444
              </a>
            </div>
          </div>
        </div>
      </section>


      {/* ═══════════ FAQ ═══════════ */}
      <section id="faq" className="py-20 sm:py-28 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <span className="text-accent text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] mb-4 block">
                FAQ
              </span>
              <h2 className="font-display text-3xl sm:text-4xl md:text-5xl text-foreground leading-tight">
                Common Questions
              </h2>
            </div>

            <div className="space-y-3">
              {faqs.map((f, i) => {
                const open = openFaq === i;
                return (
                  <div
                    key={i}
                    className={cn(
                      "rounded-2xl border transition-all",
                      open
                        ? "border-accent/40 bg-secondary/60"
                        : "border-border/50 bg-background hover:bg-secondary/40"
                    )}
                  >
                    <button
                      onClick={() => setOpenFaq(open ? null : i)}
                      className="w-full flex items-center justify-between gap-4 text-left px-5 sm:px-7 py-5"
                      aria-expanded={open}
                    >
                      <span className="font-display text-base sm:text-lg font-semibold text-foreground">
                        {f.q}
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-5 w-5 shrink-0 text-accent transition-transform duration-300",
                          open && "rotate-180"
                        )}
                      />
                    </button>
                    <div
                      className={cn(
                        "grid transition-all duration-300 ease-out",
                        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      )}
                    >
                      <div className="overflow-hidden">
                        <p className="px-5 sm:px-7 pb-5 text-muted-foreground leading-relaxed">
                          {f.a}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════ CLOSING CTA ═══════════ */}
      <section className="py-20 sm:py-28 relative overflow-hidden" style={{ background: "var(--gradient-hero)" }}>
        <div className="container mx-auto px-4 sm:px-6 lg:px-12 relative text-center">
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl text-white leading-tight mb-5">
            Stop Scrolling. <span className="text-gradient-gold">Start Viewing.</span>
          </h2>
          <p className="max-w-2xl mx-auto text-white/70 text-base sm:text-lg leading-relaxed mb-9">
            The right apartment for your family is already out there. We'll help you find it
            without the noise of 500 classified listings.
          </p>
          <Button
            variant="hero"
            size="xl"
            className="rounded-full btn-glow group"
            onClick={scrollToForm}
          >
            Find My Apartment
            <ArrowRight className="ml-1 h-5 w-5 transition-transform group-hover:translate-x-1" />
          </Button>
        </div>
      </section>

      <Footer />
    </div>
  );
};


export default ApartmentsForSaleColombo;
