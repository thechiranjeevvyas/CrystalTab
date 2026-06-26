import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useSettings } from '../../context/SettingsContext';

export const Clock: React.FC = () => {
  const { settings } = useSettings();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Format Hours and Minutes
  const formatTime = () => {
    let hours = time.getHours();
    const minutes = time.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';

    if (settings.clockFormat === '12h') {
      hours = hours % 12;
      hours = hours ? hours : 12; // the hour '0' should be '12'
      return {
        timeString: `${hours}:${minutes}`,
        ampm: ampm
      };
    }

    const hoursStr = hours.toString().padStart(2, '0');
    return {
      timeString: `${hoursStr}:${minutes}`,
      ampm: ''
    };
  };

  // Get dynamic greeting based on current time
  const getGreeting = () => {
    const hours = time.getHours();
    const name = settings.greeting || 'Staff Engineer';
    
    if (hours < 12) {
      return `Good morning, ${name}.`;
    } else if (hours < 17) {
      return `Good afternoon, ${name}.`;
    } else {
      return `Good evening, ${name}.`;
    }
  };

  // Format Date: e.g. "Friday, June 26"
  const formatDate = () => {
    return time.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric'
    });
  };

  const { timeString, ampm } = formatTime();

  return (
    <div className="flex flex-col items-center justify-center text-center py-4 select-none">
      {/* Large Glowing Clock Display */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 100, damping: 15 }}
        className="flex items-baseline justify-center relative"
      >
        <span className="font-display font-bold text-8xl md:text-9xl tracking-tight text-white drop-shadow-[0_10px_35px_rgba(255,255,255,0.06)]">
          {timeString}
        </span>
        {ampm && (
          <span className="text-xl md:text-2xl font-semibold uppercase tracking-wider text-white/50 ml-3 font-display">
            {ampm}
          </span>
        )}
      </motion.div>

      {/* Date Banner */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.7 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="text-lg font-medium text-white/95 mt-2 tracking-wide uppercase font-display"
      >
        {formatDate()}
      </motion.div>

      {/* Dynamic Animated Greeting with Text Gradient */}
      <motion.h1
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 100, damping: 15, delay: 0.1 }}
        className="text-3xl md:text-5xl font-extrabold mt-6 tracking-tight font-display bg-clip-text text-transparent bg-gradient-to-r from-white via-white via-[70%] to-accent animate-pulse-slow"
        style={{
          textShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}
      >
        {getGreeting()}
      </motion.h1>
    </div>
  );
};

export default Clock;
