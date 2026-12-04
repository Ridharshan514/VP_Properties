import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Award, Users, Target, Gem } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MotionWrapper from "@/components/motion/MotionWrapper";
import CountUp from "@/components/motion/CountUp";
import PageMeta from "@/components/PageMeta";
import BlogTeaser from "@/components/BlogTeaser";

const values = [
  {
    icon: Award,
    title: "Excellence",
    description:
      "We strive for excellence in every transaction, ensuring our clients receive the highest standard of service.",
  },
  {
    icon: Users,
    title: "Client-Centric",
    description:
      "Your needs come first. We listen, understand, and deliver solutions tailored to your aspirations.",
  },
  {
    icon: Target,
    title: "Integrity",
    description:
      "Transparency and honesty are at the core. We build lasting relationships based on trust.",
  },
  {
    icon: Gem,
    title: "Innovation",
    description:
      "We embrace modern technologies to provide you with cutting-edge real estate solutions.",
  },
];

const stats = [
  { value: 100, suffix: "+", label: "Properties Listed" },
  { value: 50, suffix: "+", label: "Clients Served" },
  { value: 4, suffix: "", label: "Services Offered" },
  { value: 5, suffix: "+", label: "Years of Experience" },
];

const About = () => {
  const { scrollY } = useScroll();
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0]);
  const heroScale = useTransform(scrollY, [0, 400], [1, 1.1]);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <PageMeta
        title="About VP Properties | Trusted Real Estate Partner in Sri Lanka"
        description="Learn about VP Properties Pvt Ltd - our mission, vision, and commitment to delivering excellence in Sri Lanka's real estate market since 2025."
        canonical="https://vpproperties.lk/about"
      />
      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-[70vh] lg:min-h-[85vh] flex items-center justify-center overflow-hidden">
        <motion.div 
          className="absolute inset-0"
          style={{ scale: heroScale }}
        >
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1497366216548-37526070297c?ixlib=rb-4.0.3&auto=format&fit=crop&w=2069&q=80')`,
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
              <span className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white/[0.08] backdrop-blur-xl border border-white/[0.12] text-white/90 text-sm sm:text-base font-medium tracking-wide">
                Established 2025
              </span>
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white font-semibold leading-[1.05] mb-6"
            >
              Building Trust,
              <br />
              <span className="text-gradient-gold inline-block">Delivering Excellence</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="text-lg sm:text-xl text-white/60 leading-relaxed max-w-2xl mx-auto mb-10"
            >
              Your trusted partner in navigating Sri Lanka's dynamic real estate 
              landscape with expertise, integrity, and personalized service.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              <Button variant="gold" size="xl" className="rounded-full group btn-glow" asChild>
                <Link to="/contact">
                  Get in Touch
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="relative py-14 sm:py-20 overflow-hidden" style={{ background: 'var(--gradient-hero)' }}>
        <div className="container mx-auto px-4 sm:px-6 lg:px-12 relative">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 lg:gap-16">
            {stats.map((stat, index) => (
              <MotionWrapper key={stat.label} delay={index * 0.1} className="text-center">
                <div>
                  <div className="font-numeric text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-accent mb-2">
                    <CountUp value={stat.value} suffix={stat.suffix} />
                  </div>
                  <p className="text-white/50 text-sm sm:text-base font-medium tracking-wide uppercase">{stat.label}</p>
                </div>
              </MotionWrapper>
            ))}
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-20 sm:py-28 lg:py-36 bg-background relative">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12 relative">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-24 items-center">
            <MotionWrapper>
              <span className="text-accent text-sm font-semibold uppercase tracking-[0.2em] mb-4 block">
                Our Story
              </span>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-display-sm text-foreground mb-8 leading-tight">
                Built Deal by Deal, <span className="text-gradient-gold">Trust by Trust</span>
              </h2>
              <div className="space-y-6 text-lg text-muted-foreground leading-relaxed">
                <p>
                  While our official registration marks 2025 as our founding year, the roots of 
                  VP Properties run far deeper.
                </p>
                <p>
                  It all started in 2020 with a simple invitation. A close friend, who was 
                  developing a residential apartment project, asked our founder to help market 
                  the properties. That one conversation sparked something that would grow well 
                  beyond anyone's expectations.
                </p>
                <p>
                  With no formal company in place yet — just genuine expertise and a passion for 
                  connecting people with the right properties — our founder got to work. What 
                  began as supporting a single project soon proved to be the foundation of 
                  something much bigger.
                </p>
                <p>
                  Over the next five years, the experience and reputation built around that first 
                  project opened doors to more properties, more clients, and a wider vision for 
                  what a real estate business could be. The work spoke for itself — and the 
                  growth followed naturally.
                </p>
                <p>
                  By early 2025, the journey had matured into a full-service real estate business, 
                  and VP Properties was formally established to carry that momentum forward.
                </p>
                <p>
                  Today, we bring over five years of real, hands-on experience to everything we do. 
                  VP Properties was not built overnight — it was built deal by deal, trust by trust.
                </p>
              </div>
              <div className="mt-10">
                <Button variant="outline" size="lg" className="rounded-full group border-2" asChild>
                  <Link to="/properties">
                    View Our Properties
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
              </div>
            </MotionWrapper>

            <MotionWrapper delay={0.2} variant="slideLeft">
              <div className="relative rounded-2xl overflow-hidden aspect-[4/5]">
                <img
                  src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
                  alt="Modern luxury interior"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                <div className="absolute bottom-8 left-8 right-8">
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/15 p-6">
                    <div className="font-display text-3xl font-bold text-accent mb-1">2020</div>
                    <p className="text-white/80 text-sm font-medium">Where the journey began — five years before our official launch</p>
                  </div>
                </div>
              </div>
            </MotionWrapper>
          </div>
        </div>
      </section>

      {/* Quote Section */}
      <section className="py-16 sm:py-24 lg:py-32 bg-secondary relative overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12 relative">
          <MotionWrapper className="max-w-3xl mx-auto text-center">
            <blockquote className="font-display text-xl sm:text-2xl md:text-3xl lg:text-4xl text-foreground leading-relaxed mb-8 italic">
              "At VP Properties, we don't just deal in property — we help people find a place 
              to call their own. Every client, every deal, and every relationship is built on 
              trust, honesty, and the promise to always do right by you."
            </blockquote>
            <div className="flex items-center justify-center gap-2">
              <span className="font-semibold text-foreground text-sm">Viraj Paththamperuma</span>
              <span className="text-muted-foreground text-sm">· Founder, VP Properties</span>
            </div>
          </MotionWrapper>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 sm:py-28 lg:py-36 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          <div className="grid md:grid-cols-2 gap-6 lg:gap-10">
            <MotionWrapper>
              <div
                className="bg-card p-8 lg:p-12 rounded-2xl border border-border/40 h-full relative overflow-hidden group hover:border-accent/20 transition-all duration-500"
                style={{ boxShadow: "var(--shadow-soft)" }}
              >
                <div className="absolute top-0 left-0 right-0 h-0.5 bg-accent scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
                <span className="text-accent text-xs font-semibold uppercase tracking-[0.2em] mb-6 block">
                  Purpose
                </span>
                <h3 className="font-display text-2xl lg:text-3xl font-semibold text-foreground mb-6">
                  Our Mission
                </h3>
                <p className="text-muted-foreground leading-relaxed text-base lg:text-lg">
                  At VP Properties, we're here to help people find spaces they truly love. Every 
                  client we work with is a partnership, not just a sale — and we make sure they 
                  feel valued, looked after, and at home through every step of the journey.
                </p>
              </div>
            </MotionWrapper>

            <MotionWrapper delay={0.1}>
              <div
                className="bg-card p-8 lg:p-12 rounded-2xl border border-border/40 h-full relative overflow-hidden group hover:border-accent/20 transition-all duration-500"
                style={{ boxShadow: "var(--shadow-soft)" }}
              >
                <div className="absolute top-0 left-0 right-0 h-0.5 bg-accent scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
                <span className="text-accent text-xs font-semibold uppercase tracking-[0.2em] mb-6 block">
                  Aspiration
                </span>
                <h3 className="font-display text-2xl lg:text-3xl font-semibold text-foreground mb-6">
                  Our Vision
                </h3>
                <p className="text-muted-foreground leading-relaxed text-base lg:text-lg">
                  We want to do more than just build property portfolios. We want to help create 
                  communities where people genuinely thrive — where every home isn't just a 
                  purchase, but the start of something better and lasting.
                </p>
              </div>
            </MotionWrapper>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 sm:py-28 lg:py-36 bg-secondary relative overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          <MotionWrapper className="text-center mb-12 lg:mb-16 max-w-2xl mx-auto">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-display-sm text-foreground mb-4">Our Core Values</h2>
            <p className="text-base sm:text-lg text-muted-foreground">
              The principles that guide everything we do and every relationship we build.
            </p>
          </MotionWrapper>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {values.map((value, index) => (
              <MotionWrapper key={value.title} delay={index * 0.08}>
                <div
                  className="bg-card p-6 lg:p-8 rounded-2xl border border-border/40 text-center h-full relative overflow-hidden group hover:border-accent/20 transition-all duration-500"
                  style={{ boxShadow: "var(--shadow-soft)" }}
                >
                  <div className="absolute top-0 left-0 right-0 h-0.5 bg-accent scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
                  <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mx-auto mb-4 sm:mb-5 group-hover:bg-accent/15 transition-colors duration-300">
                    <value.icon className="h-5 w-5 text-accent" />
                  </div>
                  <h3 className="font-display text-base sm:text-lg font-semibold text-foreground mb-2 sm:mb-3 group-hover:text-accent transition-colors duration-300">
                    {value.title}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {value.description}
                  </p>
                </div>
              </MotionWrapper>
            ))}
          </div>
        </div>
      </section>

      <BlogTeaser />

      {/* CTA Section */}
      <section className="relative py-20 sm:py-28 lg:py-36 overflow-hidden">
        <div className="absolute inset-0" style={{ background: 'var(--gradient-hero)' }} />
        <div className="container mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
          <MotionWrapper className="max-w-3xl mx-auto text-center">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-display-sm text-white mb-6 leading-tight">
              Ready to Begin Your <span className="text-accent">Journey?</span>
            </h2>
            <p className="text-lg text-white/50 mb-10 leading-relaxed max-w-2xl mx-auto">
              Whether you're buying, selling, or investing, our team is ready to guide you every step of the way.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="gold" size="xl" className="rounded-full group btn-glow" asChild>
                <Link to="/contact">
                  Start a Conversation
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

export default About;
