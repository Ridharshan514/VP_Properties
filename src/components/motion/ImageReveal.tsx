import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { cn } from "@/lib/utils";

interface ImageRevealProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  delay?: number;
  direction?: "left" | "right" | "up" | "down";
}

const ImageReveal = ({
  src,
  alt,
  className = "",
  containerClassName = "",
  delay = 0,
  direction = "left",
}: ImageRevealProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  const clipPaths = {
    left: {
      hidden: "inset(0 100% 0 0)",
      visible: "inset(0 0% 0 0)",
    },
    right: {
      hidden: "inset(0 0 0 100%)",
      visible: "inset(0 0 0 0%)",
    },
    up: {
      hidden: "inset(100% 0 0 0)",
      visible: "inset(0% 0 0 0)",
    },
    down: {
      hidden: "inset(0 0 100% 0)",
      visible: "inset(0 0 0% 0)",
    },
  };

  return (
    <div ref={ref} className={cn("overflow-hidden", containerClassName)}>
      <motion.div
        initial={{ clipPath: clipPaths[direction].hidden }}
        animate={isInView ? { clipPath: clipPaths[direction].visible } : {}}
        transition={{
          duration: 1.2,
          delay,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        <motion.img
          src={src}
          alt={alt}
          className={cn("w-full h-full object-cover", className)}
          initial={{ scale: 1.2 }}
          animate={isInView ? { scale: 1 } : {}}
          transition={{
            duration: 1.4,
            delay: delay + 0.1,
            ease: [0.22, 1, 0.36, 1],
          }}
        />
      </motion.div>
    </div>
  );
};

export default ImageReveal;
