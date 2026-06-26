import React from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import type { HTMLMotionProps } from 'framer-motion';
import { useMousePosition } from '../../hooks/useMousePosition';

interface GlassCardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  tilt?: boolean;
  hoverGlow?: boolean;
  className?: string;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  tilt = true,
  hoverGlow = true,
  className = '',
  ...props
}) => {
  // Use our custom mouse hook for lighting offsets
  const mouseRef = useMousePosition<HTMLDivElement>();
  
  // Motion values for 3D tilt effect
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);

  const rotateX = useTransform(y, [0, 1], [6, -6]);
  const rotateY = useTransform(x, [0, 1], [-6, 6]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = mouseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    
    // Calculate normalized mouse positions from 0 to 1
    const mouseX = (e.clientX - rect.left) / width;
    const mouseY = (e.clientY - rect.top) / height;
    
    x.set(mouseX);
    y.set(mouseY);
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    // Reset rotation smoothly
    x.set(0.5);
    y.set(0.5);
    
    if (props.onMouseLeave) {
      props.onMouseLeave(e);
    }
  };

  return (
    <div className="perspective-[1000px] w-full h-full">
      <motion.div
        ref={mouseRef}
        className={`
          liquid-glass specular-layer noise-overlay
          rounded-3xl p-5 overflow-hidden relative select-none
          ${hoverGlow ? 'hover-glow-accent' : ''}
          ${className}
        `}
        style={{
          rotateX: tilt ? rotateX : 0,
          rotateY: tilt ? rotateY : 0,
          transformStyle: 'preserve-3d',
          ...props.style,
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        {...props}
      >
        {/* Specular layer and noise are applied via index.css classes to keep render clean */}
        <div style={{ transform: 'translateZ(15px)' }} className="relative z-10 w-full h-full">
          {children}
        </div>
      </motion.div>
    </div>
  );
};

export default GlassCard;
