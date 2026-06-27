import React, { useEffect } from 'react';
import { motion, useSpring, AnimatePresence } from 'framer-motion';
import { useSettings } from '../../context/SettingsContext';

export const Wallpaper: React.FC = () => {
  const { settings } = useSettings();

  // Spring animations for smooth parallax shifts
  const springConfig = { damping: 30, stiffness: 80, mass: 1 };
  const parallaxX = useSpring(0, springConfig);
  const parallaxY = useSpring(0, springConfig);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      // Calculate normalized mouse positions (-0.5 to 0.5)
      const x = (e.clientX / innerWidth) - 0.5;
      const y = (e.clientY / innerHeight) - 0.5;
      
      // Scale down movement for subtle parallax (-25px to 25px max)
      parallaxX.set(x * -25);
      parallaxY.set(y * -25);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [parallaxX, parallaxY]);

  // Render wallpaper based on setting
  const renderWallpaperContent = () => {
    const wp = settings.wallpaper;
    
    // Check if it's a custom uploaded image (base64 or URL)
    if (wp.startsWith('data:') || wp.startsWith('http') || wp.startsWith('blob:')) {
      return (
        <motion.img
          key={wp}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          src={wp}
          alt="Custom Wallpaper"
          className="w-[105%] h-[105%] absolute inset-[-2.5%]"
          style={{
            objectFit: settings.wallpaperPosition || 'cover',
            filter: `blur(${settings.wallpaperBlur}px) brightness(${settings.wallpaperBrightness}%)`,
          }}
        />
      );
    }

    // Handcrafted mesh wallpapers using CSS gradients and animations
    switch (wp) {
      case 'aurora-borealis':
        return (
          <motion.div 
            key="aurora-borealis"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="w-[105%] h-[105%] absolute inset-[-2.5%] overflow-hidden bg-[#050B14]"
            style={{
              filter: `blur(${settings.wallpaperBlur}px) brightness(${settings.wallpaperBrightness}%)`,
            }}
          >
            {/* Animated Light Nodes */}
            <motion.div 
              animate={{
                x: [0, 40, -20, 0],
                y: [0, -50, 30, 0],
                scale: [1, 1.2, 0.9, 1],
              }}
              transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-[20%] -left-[10%] w-[60%] h-[70%] rounded-full bg-gradient-to-br from-[#0d9488]/30 to-[#10b981]/20 blur-[120px]"
            />
            <motion.div 
              animate={{
                x: [0, -30, 50, 0],
                y: [0, 40, -40, 0],
                scale: [1, 0.8, 1.1, 1],
              }}
              transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-[30%] -right-[10%] w-[50%] h-[60%] rounded-full bg-gradient-to-br from-[#3b82f6]/20 to-[#6366f1]/20 blur-[130px]"
            />
            <motion.div 
              animate={{
                x: [0, 60, -40, 0],
                y: [0, 30, -50, 0],
              }}
              transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-[20%] left-[20%] w-[60%] h-[50%] rounded-full bg-gradient-to-tr from-[#0284c7]/20 to-[#0d9488]/10 blur-[110px]"
            />
          </motion.div>
        );

      case 'tahoe-sunset':
        return (
          <motion.div 
            key="tahoe-sunset"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="w-[105%] h-[105%] absolute inset-[-2.5%] overflow-hidden bg-[#0f0a1c]"
            style={{
              filter: `blur(${settings.wallpaperBlur}px) brightness(${settings.wallpaperBrightness}%)`,
            }}
          >
            <motion.div 
              animate={{
                x: [0, -20, 30, 0],
                y: [0, 40, -20, 0],
              }}
              transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-[-10%] left-[10%] w-[50%] h-[60%] rounded-full bg-[#f43f5e]/15 blur-[120px]"
            />
            <motion.div 
              animate={{
                x: [0, 40, -30, 0],
                y: [0, -30, 40, 0],
              }}
              transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
              className="absolute bottom-[-10%] right-[10%] w-[60%] h-[60%] rounded-full bg-[#ec4899]/15 blur-[140px]"
            />
            <motion.div 
              animate={{
                x: [0, -40, 20, 0],
                y: [0, -20, 30, 0],
              }}
              transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-[20%] right-[30%] w-[45%] h-[45%] rounded-full bg-[#ea580c]/15 blur-[100px]"
            />
          </motion.div>
        );

      case 'obsidian-noir':
        return (
          <motion.div 
            key="obsidian-noir"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="w-[105%] h-[105%] absolute inset-[-2.5%] bg-gradient-to-tr from-[#08080c] via-[#121217] to-[#1c1c24]"
            style={{
              filter: `blur(${settings.wallpaperBlur}px) brightness(${settings.wallpaperBrightness}%)`,
            }}
          />
        );

      case 'default-gradient':
      default:
        // Premium liquid mesh gradient
        return (
          <motion.div 
            key="default-gradient"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="w-[105%] h-[105%] absolute inset-[-2.5%] overflow-hidden bg-[#030108]"
            style={{
              filter: `blur(${settings.wallpaperBlur}px) brightness(${settings.wallpaperBrightness}%)`,
            }}
          >
            {/* Liquid Mesh Drops */}
            <motion.div 
              animate={{
                x: [0, 50, -50, 0],
                y: [0, -30, 40, 0],
                rotate: [0, 180, 360],
              }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute -top-[10%] -left-[10%] w-[55%] h-[55%] rounded-full bg-gradient-to-br from-[#8a2be2]/25 to-[#4b0082]/10 blur-[130px]"
            />
            <motion.div 
              animate={{
                x: [0, -40, 60, 0],
                y: [0, 50, -30, 0],
                rotate: [360, 180, 0],
              }}
              transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
              className="absolute top-[20%] -right-[15%] w-[60%] h-[60%] rounded-full bg-gradient-to-br from-[#d8b4fe]/15 to-[#3b82f6]/20 blur-[140px]"
            />
            <motion.div 
              animate={{
                x: [0, 30, -30, 0],
                y: [0, 40, -40, 0],
              }}
              transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
              className="absolute bottom-[-15%] left-[15%] w-[50%] h-[50%] rounded-full bg-gradient-to-tr from-[#ff007f]/15 to-[#8a2be2]/10 blur-[120px]"
            />
          </motion.div>
        );
    }
  };

  return (
    <motion.div
      style={{
        x: parallaxX,
        y: parallaxY,
      }}
      className="fixed inset-0 w-full h-full z-[-1] overflow-hidden pointer-events-none scale-[1.05]"
    >
      <AnimatePresence mode="popLayout">
        {renderWallpaperContent()}
      </AnimatePresence>
      
      {/* Background Overlay */}
      <div 
        className="absolute inset-0 bg-black pointer-events-none transition-opacity duration-300"
        style={{ opacity: (settings.wallpaperOverlayOpacity ?? 20) / 100 }}
      />

      {/* Fine noise layer overlaid on background */}
      <div className="absolute inset-0 noise-overlay opacity-[0.035] pointer-events-none" />
      
      {/* Soft dark vignette */}
      <div className="absolute inset-0 bg-radial-vignette pointer-events-none" 
           style={{ 
             background: 'radial-gradient(circle, transparent 20%, rgba(0,0,0,0.45) 100%)' 
           }} 
      />
    </motion.div>
  );
};

export default Wallpaper;
