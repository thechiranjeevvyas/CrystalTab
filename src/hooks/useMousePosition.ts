import { useRef, useEffect } from 'react';

/**
 * Tracks the cursor position relative to the element bounding box
 * and updates CSS variables `--mouse-x` and `--mouse-y` on the element.
 * Perfect for cursor-reactive specular highlights and hover glow borders.
 */
export const useMousePosition = <T extends HTMLElement = HTMLDivElement>() => {
  const elementRef = useRef<T>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = element.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      element.style.setProperty('--mouse-x', `${x}px`);
      element.style.setProperty('--mouse-y', `${y}px`);
    };

    element.addEventListener('mousemove', handleMouseMove);
    return () => {
      element.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return elementRef;
};
