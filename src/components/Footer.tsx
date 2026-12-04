import { forwardRef } from "react";
import { Link } from "react-router-dom";
import { MapPin, Phone, Mail, ArrowUpRight } from "lucide-react";
import logoImg from "@/assets/logo.png";

const footerLinks = {
  explore: [
    { name: "Properties", path: "/properties" },
    { name: "Services", path: "/services" },
    { name: "About Us", path: "/about" },
    { name: "Contact", path: "/contact" },
  ],
  services: [
    { name: "Buy & Sell", path: "/services" },
    { name: "Rentals", path: "/services" },
    { name: "Investment", path: "/services" },
    { name: "Management", path: "/services" },
  ],
};

const Footer = forwardRef<HTMLElement>((_props, ref) => {
  return (
    <footer ref={ref} className="bg-primary relative overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-12 relative">
        {/* Main Footer */}
        <div className="py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-8 lg:gap-6">
            {/* Brand */}
            <div className="col-span-2 lg:col-span-4 mb-2 lg:mb-0">
              <Link to="/" className="inline-block mb-4">
                <div className="flex items-center gap-2.5">
                  <img src={logoImg} alt="VP Properties" width="36" height="36" className="h-9 w-auto object-contain" />
                  <div>
                    <span className="font-display text-lg font-bold text-white block leading-tight">
                      VP Properties
                    </span>
                    <span className="text-white/60 text-[10px] tracking-[0.15em] uppercase">
                      Pvt Ltd
                    </span>
                  </div>
                </div>
              </Link>
              <p className="text-white/75 leading-relaxed text-sm max-w-xs">
                Your trusted partner for everything property in Sri Lanka — buy, rent, sell, manage, or get expert advice. Since 2025.
              </p>
            </div>

            {/* Explore */}
            <div className="col-span-1 lg:col-span-2">
              <h4 className="text-xs font-semibold text-white/85 mb-3 sm:mb-4 uppercase tracking-wider">
                Explore
              </h4>
              <ul className="space-y-2.5">
                {footerLinks.explore.map((link) => (
                  <li key={link.name}>
                    <Link
                      to={link.path}
                      className="text-white/70 hover:text-accent transition-colors duration-300 inline-flex items-center gap-1 group text-sm"
                    >
                      {link.name}
                      <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Services */}
            <div className="col-span-1 lg:col-span-2">
              <h4 className="text-xs font-semibold text-white/85 mb-3 sm:mb-4 uppercase tracking-wider">
                Services
              </h4>
              <ul className="space-y-2.5">
                {footerLinks.services.map((link) => (
                  <li key={link.name}>
                    <Link
                      to={link.path}
                      className="text-white/70 hover:text-accent transition-colors duration-300 inline-flex items-center gap-1 group text-sm"
                    >
                      {link.name}
                      <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div className="col-span-2 lg:col-span-4">
              <h4 className="text-xs font-semibold text-white/85 mb-3 sm:mb-4 uppercase tracking-wider">
                Contact
              </h4>
              <ul className="space-y-2.5">
                <li className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                  <span className="text-white/70 text-sm leading-relaxed">
                    No 81, Nawala Road,<br />Nugegoda, Sri Lanka
                  </span>
                </li>
                <li>
                  <a
                    href="tel:0773711444"
                    className="flex items-center gap-2.5 text-white/70 hover:text-accent transition-colors text-sm"
                  >
                    <Phone className="h-4 w-4 text-accent shrink-0" />
                    0773711444
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:viraj@vpproperties.lk"
                    className="flex items-center gap-2.5 text-white/70 hover:text-accent transition-colors text-sm"
                  >
                    <Mail className="h-4 w-4 text-accent shrink-0" />
                    <span className="truncate">viraj@vpproperties.lk</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-5 border-t border-white/[0.1] pb-20 sm:pb-5">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 sm:gap-3">
            <p className="text-white/60 text-xs text-center sm:text-left order-2 sm:order-1">
              © {new Date().getFullYear()} VP Properties Pvt Ltd. All rights reserved.
            </p>
            <div className="flex items-center gap-5 sm:gap-6 text-xs text-white/60 order-1 sm:order-2">
              <Link to="/privacy" className="hover:text-accent transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-accent transition-colors">
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
});

Footer.displayName = "Footer";

export default Footer;
