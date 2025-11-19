import React from 'react';
import { motion } from 'framer-motion';

interface GlitchTextProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'span' | 'p';
  className?: string;
}

export const GlitchText: React.FC<GlitchTextProps> = ({ text, as: Tag = 'span', className = '' }) => {
  return (
    <Tag className={`relative inline-block group ${className}`}>
      <span className="relative z-10">{text}</span>
      <motion.span
        className="absolute top-0 left-0 -z-10 text-neon-red opacity-0 group-hover:opacity-70"
        animate={{ x: [-2, 2, -1, 0], opacity: [0, 0.8, 0] }}
        transition={{ repeat: Infinity, duration: 0.3, repeatType: "mirror" }}
      >
        {text}
      </motion.span>
      <motion.span
        className="absolute top-0 left-0 -z-10 text-neon-blue opacity-0 group-hover:opacity-70"
        animate={{ x: [2, -2, 1, 0], opacity: [0, 0.8, 0] }}
        transition={{ repeat: Infinity, duration: 0.2, delay: 0.1 }}
      >
        {text}
      </motion.span>
    </Tag>
  );
};