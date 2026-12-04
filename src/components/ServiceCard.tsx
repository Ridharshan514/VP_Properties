import { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ServiceCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  className?: string;
  index?: number;
}

const ServiceCard = ({ icon: Icon, title, description, className, index = 0 }: ServiceCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{
        duration: 0.5,
        delay: index * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn(
        "group relative p-5 sm:p-7 lg:p-8 bg-card rounded-2xl border border-border/40 overflow-hidden transition-all duration-500",
        "hover:border-accent/20",
        className
      )}
      style={{ boxShadow: "var(--shadow-soft)" }}
    >
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-accent scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />

      <div className="relative z-10">
        <div className="mb-4 sm:mb-6">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-accent/10 flex items-center justify-center group-hover:bg-accent/15 transition-colors duration-300">
            <Icon className="h-5 w-5 text-accent" />
          </div>
        </div>
        <h3 className="font-display text-base sm:text-lg font-semibold text-foreground mb-2 sm:mb-3 group-hover:text-accent transition-colors duration-300">
          {title}
        </h3>
        <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed line-clamp-3 sm:line-clamp-none">
          {description}
        </p>
      </div>
    </motion.div>
  );
};

export default ServiceCard;
