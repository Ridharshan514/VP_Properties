import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { Building2, Key, TrendingUp, Briefcase, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MotionWrapper from "@/components/motion/MotionWrapper";
import CountUp from "@/components/motion/CountUp";
import PageMeta from "@/components/PageMeta";

const services = [
  {
    icon: Building2,
    title: "Buy / Sell",
    subtitle: "Smooth, Transparent Transactions",
    description:
      "Whether you're looking to buy your dream property or sell your current one, we guide you through every step of the process. From the first viewing to the final handover, we make sure the experience is smooth, transparent, and stress-free.",
    features: [
      "Personalised property search and viewings",
      "Honest pricing and market guidance",
      "Expert negotiation on your behalf",
      "Clear documentation and legal support",
      "End-to-end handover assistance",
    ],
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
  },
  {
    icon: Key,
    title: "Rentals",
    subtitle: "The Right Match, Every Time",
    description:
      "Finding the right rental — or the right tenant — takes more than just a listing. We match landlords and tenants carefully, ensuring both parties are comfortable, protected, and satisfied with the arrangement.",
    features: [
      "Careful tenant and landlord matching",
      "Thorough background and reference checks",
      "Clear, fair lease agreements",
      "Property marketing and viewings",
      "Ongoing support after move-in",
    ],
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
  },
  {
    icon: TrendingUp,
    title: "Investment",
    subtitle: "Confident Decisions, Real Growth",
    description:
      "Not sure where to put your money in property? We help you identify the right opportunities, understand the market, and make informed decisions that grow your portfolio with confidence.",
    features: [
      "Tailored investment opportunities",
      "Honest market and area insights",
      "Yield and long-term growth analysis",
      "Portfolio planning guidance",
      "Ongoing advice as the market evolves",
    ],
    image: "https://images.unsplash.com/photo-1460472178825-e5240623afd5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
  },
  {
    icon: Briefcase,
    title: "Property Management",
    subtitle: "Your Property, In Safe Hands",
    description:
      "Owning a property is one thing — managing it is another. We handle the day-to-day so you don't have to, from tenant relations to maintenance coordination, keeping your property in the best hands.",
    features: [
      "Day-to-day tenant communication",
      "Maintenance and repair coordination",
      "Regular property check-ins",
      "Rent collection and reporting",
      "Quick response to issues and emergencies",
    ],
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
  },
];

const stats = [
  { value: 4, suffix: "", label: "Core Services" },
  { value: 500, suffix: "+", label: "Transactions" },
  { value: 24, suffix: "/7", label: "Support" },
  { value: 100, suffix: "%", label: "Commitment" },
];

const Services = () => {
  const { scrollY } = useScroll();
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0]);
  const heroScale = useTransform(scrollY, [0, 400], [1, 1.1]);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <PageMeta
        title="Our Services | VP Properties - Real Estate Solutions"
        description="Comprehensive real estate services: buy & sell, rentals, investment advisory, and property management across Sri Lanka."
        canonical="https://vpproperties.lk/services"
      />
      <Navbar />

      {/* Hero */}
      <section className="relative min-h-[70vh] lg:min-h-[85vh] flex items-center justify-center overflow-hidden">
        <motion.div 
          className="absolute inset-0"
          style={{ scale: heroScale }}
        >
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?ixlib=rb-4.0.3&auto=format&fit=crop&w=2053&q=80')`,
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
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-6"
            >
              <span className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white/[0.08] backdrop-blur-xl border border-white/[0.12] text-white/90 text-sm sm:text-base font-medium tracking-wide">
                What We Do
              </span>
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white font-semibold leading-[1.05] mb-6"
            >
              Everything Property,
              <br />
              <span className="text-gradient-gold inline-block">Under One Roof</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="text-lg sm:text-xl text-white/60 leading-relaxed max-w-2xl mx-auto mb-10"
            >
              Buying, selling, renting, investing or managing — whatever you need from your
              property, we handle it properly, honestly, and from start to finish.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              <Button variant="gold" size="xl" className="rounded-full group btn-glow" asChild>
                <Link to="/contact">
                  Start Your Journey
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Stats */}
      <section className="relative py-14 sm:py-20 overflow-hidden" style={{ background: 'var(--gradient-hero)' }}>
        <div className="container mx-auto px-4 sm:px-6 lg:px-12 relative">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 lg:gap-16">
            {stats.map((stat, index) => (
              <MotionWrapper key={stat.label} delay={index * 0.1} className="text-center">
                <div>
                  <div className="font-numeric text-3xl sm:text-4xl md:text-5xl font-bold text-accent mb-2">
                    <CountUp value={stat.value} suffix={stat.suffix} />
                  </div>
                  <p className="text-white/50 text-sm sm:text-base font-medium tracking-wide uppercase">{stat.label}</p>
                </div>
              </MotionWrapper>
            ))}
          </div>
        </div>
      </section>

      {/* Services Detail */}
      <section className="py-20 sm:py-28 lg:py-36 bg-background relative overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          <MotionWrapper className="text-center mb-16 lg:mb-20 max-w-2xl mx-auto">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-display-sm text-foreground mb-4">
              Four Things We Do, Done Properly
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground">
              Whether it's your first home, your next investment, or a property that needs looking after — here's how we help.
            </p>
          </MotionWrapper>

          <div className="space-y-16 lg:space-y-28">
            {services.map((service, index) => (
              <MotionWrapper key={service.title}>
                <div
                  className={`flex flex-col ${
                    index % 2 === 1 ? "lg:flex-row-reverse" : "lg:flex-row"
                  } gap-8 lg:gap-16 items-center`}
                >
                  {/* Image */}
                  <div className="lg:w-1/2">
                    <div className="relative rounded-2xl overflow-hidden aspect-[4/3]">
                      <img 
                        src={service.image} 
                        alt={service.title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
                      <div className="absolute bottom-5 left-5">
                        <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center">
                          <service.icon className="h-5 w-5 text-white" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="lg:w-1/2">
                    <span className="text-accent text-xs font-semibold uppercase tracking-[0.2em] mb-2 block">
                      {service.subtitle}
                    </span>
                    <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-foreground mb-5">
                      {service.title}
                    </h2>
                    <p className="text-muted-foreground leading-relaxed text-base lg:text-lg mb-6">
                      {service.description}
                    </p>
                    
                    <div className="bg-secondary/60 p-5 lg:p-6 rounded-xl border border-border/30 mb-6">
                      <h3 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wide">
                        What's Included
                      </h3>
                      <ul className="space-y-2.5">
                        {service.features.map((feature) => (
                          <li
                            key={feature}
                            className="flex items-start gap-2.5"
                          >
                            <div className="w-4 h-4 rounded-full bg-accent/15 flex items-center justify-center shrink-0 mt-0.5">
                              <Check className="h-2.5 w-2.5 text-accent" />
                            </div>
                            <span className="text-muted-foreground text-sm lg:text-base">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Button variant="gold" size="lg" className="btn-glow group rounded-full" asChild>
                      <Link to="/contact">
                        Enquire Now
                        <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </MotionWrapper>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-20 sm:py-28 lg:py-36 overflow-hidden">
        <div className="absolute inset-0" style={{ background: 'var(--gradient-hero)' }} />
        <div className="container mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
          <MotionWrapper className="max-w-3xl mx-auto text-center">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-display-sm text-white mb-6 leading-tight">
              Not Sure Where to <span className="text-accent">Start?</span>
            </h2>
            <p className="text-lg text-white/50 mb-10 leading-relaxed max-w-2xl mx-auto">
              That's perfectly fine. Tell us what you're thinking — buying, selling, renting or just exploring —
              and we'll talk it through honestly. No commitment, no pressure.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="gold" size="xl" className="btn-glow group rounded-full" asChild>
                <Link to="/contact">
                  Schedule a Consultation
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button variant="hero-outline" size="xl" className="rounded-full" asChild>
                <Link to="/properties">View Properties</Link>
              </Button>
            </div>
          </MotionWrapper>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Services;
