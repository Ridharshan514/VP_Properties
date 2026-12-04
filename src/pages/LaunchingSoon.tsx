import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Instagram, Facebook } from "lucide-react";
import logo from "@/assets/logo.png";
import PageMeta from "@/components/PageMeta";

// Launch target: tomorrow 6:00 AM Sri Lanka time (UTC+5:30 → 00:30 UTC)
const now = new Date();
const LAUNCH_DATE = new Date(
  Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 30, 0)
);

const LaunchingSoon = () => {
  const [time, setTime] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const tick = () => {
      const diff = Math.max(0, LAUNCH_DATE.getTime() - Date.now());
      const hours = Math.floor(diff / 1000 / 60 / 60);
      const minutes = Math.floor((diff / 1000 / 60) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setTime({ hours, minutes, seconds });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const pad = (n: number) => n.toString().padStart(2, "0");

  return (
    <div className="relative min-h-screen overflow-hidden bg-[hsl(220,15%,8%)] text-white">
      <PageMeta
        title="Launching Soon | VP Properties"
        description="VP Properties Pvt Ltd — Sri Lanka's premier luxury real estate experience launches soon."
      />

      {/* Ambient gradients */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-[hsl(36,92%,50%)]/10 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 h-[600px] w-[600px] rounded-full bg-[hsl(36,92%,50%)]/5 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(hsl(36,92%,50%) 1px, transparent 1px), linear-gradient(90deg, hsl(36,92%,50%) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        {/* Header */}
        <header className="px-6 pt-8 sm:px-12 sm:pt-10">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-3"
          >
            <img src={logo} alt="VP Properties" className="h-10 w-auto sm:h-12" />
          </motion.div>
        </header>

        {/* Main */}
        <main className="flex flex-1 items-center justify-center px-6 py-12 sm:px-12">
          <div className="mx-auto w-full max-w-4xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-[hsl(36,92%,50%)]/30 bg-[hsl(36,92%,50%)]/5 px-4 py-1.5 backdrop-blur-sm"
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[hsl(36,92%,50%)]" />
              <span className="text-xs font-medium uppercase tracking-[0.2em] text-[hsl(36,92%,60%)]">
                Coming Soon
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              style={{ fontFamily: "'Playfair Display', serif" }}
              className="mb-6 text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl md:text-7xl lg:text-8xl"
            >
              Real Estate,
              <br />
              <span className="bg-gradient-to-r from-[hsl(36,92%,55%)] via-[hsl(40,95%,65%)] to-[hsl(36,92%,55%)] bg-clip-text text-transparent">
                Reimagined.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="mx-auto mb-12 max-w-xl text-base leading-relaxed text-white/60 sm:text-lg"
            >
              VP Properties is preparing an extraordinary digital experience for
              Sri Lanka's most discerning buyers, sellers, and investors.
            </motion.p>

            {/* Countdown */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="mb-14 flex items-center justify-center gap-3 sm:gap-6"
            >
              {[
                { label: "Hours", value: time.hours },
                { label: "Minutes", value: time.minutes },
                { label: "Seconds", value: time.seconds },
              ].map((unit) => (
                <div key={unit.label} className="flex flex-col items-center">
                  <div className="relative w-20 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-4 backdrop-blur-sm sm:w-28 sm:px-5 sm:py-6">
                    <div
                      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                      className="text-3xl font-light tabular-nums text-white sm:text-5xl"
                    >
                      {pad(unit.value)}
                    </div>
                  </div>
                  <span className="mt-2 text-[10px] font-medium uppercase tracking-[0.2em] text-white/40 sm:text-xs">
                    {unit.label}
                  </span>
                </div>
              ))}
            </motion.div>

            {/* Contact strip */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="mx-auto flex max-w-3xl flex-col items-center justify-center gap-4 border-t border-white/10 pt-8 text-sm text-white/60 sm:flex-row sm:gap-8"
            >
              <a
                href="tel:0773711444"
                className="group flex items-center gap-2 transition-colors hover:text-[hsl(36,92%,60%)]"
              >
                <Phone className="h-4 w-4" />
                <span>0773711444</span>
              </a>
              <span className="hidden h-1 w-1 rounded-full bg-white/20 sm:block" />
              <a
                href="mailto:viraj@vpproperties.lk"
                className="group flex items-center gap-2 transition-colors hover:text-[hsl(36,92%,60%)]"
              >
                <Mail className="h-4 w-4" />
                <span>viraj@vpproperties.lk</span>
              </a>
              <span className="hidden h-1 w-1 rounded-full bg-white/20 sm:block" />
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span>Nugegoda, Sri Lanka</span>
              </div>
            </motion.div>
          </div>
        </main>

        {/* Footer */}
        <footer className="px-6 pb-8 sm:px-12 sm:pb-10">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row">
            <p className="text-xs text-white/40">
              © {new Date().getFullYear()} VP Properties Pvt Ltd. All rights reserved.
            </p>
            <div className="flex items-center gap-4 text-white/40">
              <a
                href="#"
                aria-label="Instagram"
                className="transition-colors hover:text-[hsl(36,92%,60%)]"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="#"
                aria-label="Facebook"
                className="transition-colors hover:text-[hsl(36,92%,60%)]"
              >
                <Facebook className="h-4 w-4" />
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default LaunchingSoon;
