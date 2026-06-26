import React from 'react';
import { motion } from 'framer-motion';
import type { HTMLMotionProps } from 'framer-motion';
import { useMousePosition } from '../../hooks/useMousePosition';

interface GlassButtonProps extends HTMLMotionProps<'button'> {
  children: React.ReactNode;
  active?: boolean;
  className?: string;
}

export const GlassButton: React.FC<GlassButtonProps> = ({
  children,
  active = false,
  className = '',
  ...props
}) => {
  const mouseRef = useMousePosition<HTMLButtonElement>();

  return (
    <motion.button
      ref={mouseRef}
      whileHover={{ scale: 1.04, y: -1 }}
      whileTap={{ scale: 0.96, y: 0 }}
      className={`
        liquid-glass specular-layer noise-overlay
        px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200
        flex items-center justify-center gap-2 cursor-pointer
        ${active ? 'glass-btn-active text-white' : 'text-gray-300 hover:text-white'}
        ${className}
      `}
      {...props}
    >
      {children}
    </motion.button>
  );
};

export default GlassButton;
