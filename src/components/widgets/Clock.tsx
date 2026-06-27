import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useSettings } from '../../context/SettingsContext';

export const Clock: React.FC = () => {
  const { settings, updateSettings } = useSettings();
  const [time, setTime] = useState(new Date());
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(settings.greeting);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync editor state if greeting is updated elsewhere (like settings panel)
  useEffect(() => {
    setEditValue(settings.greeting);
  }, [settings.greeting]);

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

  // Get greeting prefix (phrase)
  const getGreetingPrefix = () => {
    const hours = time.getHours();
    if (hours < 12) {
      return `Good morning, `;
    } else if (hours < 17) {
      return `Good afternoon, `;
    } else {
      return `Good evening, `;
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

  const handleStartEdit = () => {
    setIsEditing(true);
    setEditValue(settings.greeting);
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
        inputRef.current.select();
      }
    }, 80);
  };

  const handleSave = () => {
    const trimmed = editValue.trim();
    updateSettings({ greeting: trimmed });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditValue(settings.greeting);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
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

      {/* Dynamic Animated Greeting with Inline Name Editing */}
      <motion.h1
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 100, damping: 15, delay: 0.1 }}
        className="text-3xl md:text-5xl font-extrabold mt-6 tracking-tight font-display text-white flex items-center justify-center flex-wrap gap-x-1"
        style={{
          textShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}
      >
        <span>{getGreetingPrefix()}</span>
        {isEditing ? (
          <motion.input
            ref={inputRef}
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleSave}
            onKeyDown={handleKeyDown}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 180, damping: 16 }}
            className="
              bg-white/10 text-white border-b border-accent outline-none px-2 rounded-lg
              font-extrabold text-3xl md:text-5xl tracking-tight font-display text-center
              shadow-glass-inner backdrop-blur-md max-w-[260px] sm:max-w-[380px]
            "
          />
        ) : (
          <motion.span
            onClick={handleStartEdit}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`
              cursor-pointer border-b border-dashed border-white/20 hover:border-white/80 hover:text-white
              transition-all duration-150 px-1 rounded-lg hover:bg-white/5 inline-block
              ${!settings.greeting ? 'text-white/40 italic font-medium' : 'text-transparent bg-clip-text bg-gradient-to-r from-white via-white via-[70%] to-accent'}
            `}
          >
            {settings.greeting || 'Click to set your name'}
          </motion.span>
        )}
        <span>.</span>
      </motion.h1>
    </div>
  );
};

export default Clock;
