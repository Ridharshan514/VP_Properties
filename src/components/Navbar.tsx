import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Phone, ArrowRight } from "lucide-react";
import logoImg from "@/assets/logo.png";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navLinks = [
  { name: "Home", path: "/" },
  { name: "About", path: "/about" },
  { name: "Properties", path: "/properties" },
  { name: "Services", path: "/services" },
  { name: "Blog", path: "/blog" },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const { scrollY } = useScroll();

  const navBackground = useTransform(
    scrollY,
    [0, 80],
    ["rgba(255,255,255,0)", "rgba(255,255,255,0.95)"]
  );

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const hasDarkHero =
    location.pathname === "/" ||
    location.pathname === "/services" ||
    location.pathname === "/about" ||
    location.pathname === "/contact";

  const showTransparent = hasDarkHero && !isScrolled;

  return (
    <>
      <motion.nav
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
          isScrolled && "shadow-elegant"
        )}
        style={{
          backgroundColor: showTransparent ? "transparent" : navBackground,
          backdropFilter: isScrolled ? "blur(20px) saturate(180%)" : "none",
          WebkitBackdropFilter: isScrolled ? "blur(20px) saturate(180%)" : "none",
        }}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          <div className="flex items-center justify-between h-16 sm:h-20 lg:h-22">
            {/* Logo */}
            <Link to="/" className="relative z-10 group">
              <div className="flex items-center gap-2.5">
                <img src={logoImg} alt="VP Properties" className="h-9 sm:h-10 w-auto object-contain" />
                <div className="flex flex-col">
                  <span
                    className={cn(
                      "font-display text-lg sm:text-xl font-bold tracking-tight transition-colors duration-300 leading-tight",
                      showTransparent ? "text-white" : "text-foreground"
                    )}
                  >
                    VP Properties
                  </span>
                  <span className={cn(
                    "text-[9px] tracking-[0.2em] uppercase font-medium transition-colors duration-300 leading-none",
                    showTransparent ? "text-white/50" : "text-muted-foreground"
                  )}>
                    Pvt Ltd
                  </span>
                </div>
              </div>
            </Link>

            {/* Desktop Navigation - Center */}
            <div className="hidden lg:flex items-center">
              <div
                className={cn(
                  "flex items-center gap-1 px-2 py-2 rounded-full transition-all duration-300",
                  showTransparent
                    ? "bg-white/10 backdrop-blur-md border border-white/15"
                    : "bg-secondary/80 border border-border/50"
                )}
              >
                {navLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={cn(
                      "relative px-5 py-2.5 text-base font-medium rounded-full transition-all duration-300",
                      location.pathname === link.path
                        ? showTransparent
                          ? "text-accent bg-white/10"
                          : "text-accent bg-accent/10"
                        : showTransparent
                        ? "text-white/70 hover:text-white hover:bg-white/10"
                        : "text-muted-foreground hover:text-foreground hover:bg-background"
                    )}
                  >
                    {location.pathname === link.path && (
                      <motion.span
                        layoutId="activeNavBg"
                        className="absolute inset-0 flex items-center"
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-accent mr-1 ml-2" />
                      </motion.span>
                    )}
                    <span className="relative z-10">{link.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* CTA - Right */}
            <div className="hidden lg:flex items-center gap-4">
              <a
                href="tel:0773711444"
                className={cn(
                  "flex items-center gap-2 text-sm font-medium transition-colors duration-300",
                  showTransparent
                    ? "text-white/60 hover:text-white"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center transition-colors",
                  showTransparent ? "bg-white/10" : "bg-secondary"
                )}>
                  <Phone className="h-3.5 w-3.5" />
                </div>
                <span className="hidden xl:inline">0773711444</span>
              </a>
              <Button
                variant="gold"
                size="default"
                className="rounded-full px-6 font-semibold shadow-md"
                asChild
              >
                <Link to="/contact">Contact Us</Link>
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <motion.button
              className={cn(
                "lg:hidden p-2.5 rounded-xl transition-colors",
                showTransparent
                  ? "text-white hover:bg-white/10"
                  : "text-foreground hover:bg-secondary"
              )}
              onClick={() => setIsOpen(!isOpen)}
              whileTap={{ scale: 0.95 }}
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </motion.button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 lg:hidden"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-primary/98 backdrop-blur-xl"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="relative h-full flex flex-col justify-center px-8"
            >
              <nav className="space-y-2">
                {navLinks.map((link, index) => (
                  <motion.div
                    key={link.path}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.08, duration: 0.4 }}
                  >
                    <Link
                      to={link.path}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        "flex items-center justify-between py-4 font-display text-3xl font-semibold transition-colors border-b border-white/5",
                        location.pathname === link.path
                          ? "text-accent"
                          : "text-white/60 hover:text-white"
                      )}
                    >
                      <span>{link.name}</span>
                      {location.pathname === link.path && (
                        <div className="w-2 h-2 rounded-full bg-accent" />
                      )}
                    </Link>
                  </motion.div>
                ))}
              </nav>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mt-10 pt-8 border-t border-white/10"
              >
                <a
                  href="tel:0773711444"
                  className="flex items-center gap-3 text-white/60 hover:text-white transition-colors mb-6"
                >
                  <Phone className="h-4 w-4 text-accent" />
                  <span className="text-base font-medium">0773711444</span>
                </a>
                <Button
                  variant="gold"
                  size="lg"
                  className="rounded-full w-full shadow-glow"
                  asChild
                  onClick={() => setIsOpen(false)}
                >
                  <Link to="/contact">
                    Contact Us
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
