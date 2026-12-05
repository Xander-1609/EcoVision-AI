import React from "react";
import { motion } from "motion/react";

interface TypewriterProps {
  text: string;
  className?: string;
  delay?: number;
  speed?: number; // Time in seconds between each character
  showCursor?: boolean;
  cursorClassName?: string;
}

export default function Typewriter({
  text,
  className = "",
  delay = 0,
  speed = 0.04,
  showCursor = true,
  cursorClassName = "bg-emerald-500"
}: TypewriterProps) {
  // Split string into an array of characters (preserving spaces)
  const characters = Array.from(text);

  // Parent container that staggers the children
  const containerVariants = {
    hidden: { opacity: 1 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: speed,
        delayChildren: delay,
      },
    },
  };

  // Individual character animations
  const childVariants = {
    hidden: { 
      opacity: 0,
      display: "none" 
    },
    visible: { 
      opacity: 1,
      display: "inline" 
    },
  };

  // Cursor blink animation
  const cursorVariants: any = {
    blink: {
      opacity: [1, 0, 1],
      transition: {
        duration: 0.8,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  return (
    <span className={`inline-block ${className}`} id="motion-typewriter-wrapper">
      <motion.span
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="inline"
      >
        {characters.map((char, idx) => (
          <motion.span
            key={`${char}-${idx}`}
            variants={childVariants}
            className="inline"
          >
            {char}
          </motion.span>
        ))}
      </motion.span>
      
      {showCursor && (
        <motion.span
          variants={cursorVariants}
          animate="blink"
          className={`inline-block w-[3px] h-[0.8em] ml-1 align-middle rounded-full ${cursorClassName}`}
          id="typewriter-cursor"
        />
      )}
    </span>
  );
}
