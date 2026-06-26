import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform, MotionValue } from 'framer-motion';
import { 
  Search, 
  CheckSquare, 
  FileText, 
  Calendar as CalendarIcon, 
  CloudSun, 
  Compass,
  Mail, 
  Music,
  Settings as SettingsIcon,
  MessageSquareCode,
  Flame,
  BrainCircuit
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

// Custom inline SVG replacements for brand icons missing from Lucide
const GithubIcon: React.FC = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const YoutubeIcon: React.FC = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
    <polygon points="10 15 15 12 10 9" fill="currentColor" />
  </svg>
);

// Define dock items structure
interface DockItemConfig {
  id: string;
  label: string;
  icon: React.ReactNode;
  action: () => void;
  color: string;
  badge?: boolean;
}

export const Dock: React.FC<{
  onOpenSettings: () => void;
  onOpenSearch: () => void;
  activeWidgets: {
    todo: boolean;
    notes: boolean;
    calendar: boolean;
    weather: boolean;
    bookmarks: boolean;
  };
  toggleWidget: (name: 'todo' | 'notes' | 'calendar' | 'weather' | 'bookmarks') => void;
}> = ({ onOpenSettings, onOpenSearch, activeWidgets, toggleWidget }) => {
  const { settings } = useSettings();
  const dockRef = useRef<HTMLDivElement>(null);
  
  // Motion values to track mouse coordinate
  const mousePosition = useMotionValue(Infinity);

  const isVertical = settings.dockPosition === 'left' || settings.dockPosition === 'right';

  // Handle mouse move over the dock
  const handleMouseMove = (e: React.MouseEvent) => {
    if (isVertical) {
      mousePosition.set(e.clientY);
    } else {
      mousePosition.set(e.clientX);
    }
  };

  const handleMouseLeave = () => {
    mousePosition.set(Infinity);
  };

  // Define dock item configs
  const dockItems: DockItemConfig[] = [
    {
      id: 'search',
      label: 'Search (Cmd + K)',
      icon: <Search className="w-6 h-6" />,
      action: onOpenSearch,
      color: 'from-[#3b82f6] to-[#1d4ed8]',
    },
    {
      id: 'weather',
      label: 'Toggle Weather',
      icon: <CloudSun className="w-6 h-6" />,
      action: () => toggleWidget('weather'),
      color: 'from-[#eab308] to-[#ca8a04]',
      badge: activeWidgets.weather,
    },
    {
      id: 'todo',
      label: 'Toggle Todo List',
      icon: <CheckSquare className="w-6 h-6" />,
      action: () => toggleWidget('todo'),
      color: 'from-[#10b981] to-[#047857]',
      badge: activeWidgets.todo,
    },
    {
      id: 'notes',
      label: 'Toggle Notes',
      icon: <FileText className="w-6 h-6" />,
      action: () => toggleWidget('notes'),
      color: 'from-[#f43f5e] to-[#be123c]',
      badge: activeWidgets.notes,
    },
    {
      id: 'calendar',
      label: 'Toggle Calendar',
      icon: <CalendarIcon className="w-6 h-6" />,
      action: () => toggleWidget('calendar'),
      color: 'from-[#8a2be2] to-[#6a0dad]',
      badge: activeWidgets.calendar,
    },
    {
      id: 'bookmarks',
      label: 'Toggle Bookmarks',
      icon: <Compass className="w-6 h-6" />,
      action: () => toggleWidget('bookmarks'),
      color: 'from-[#06b6d4] to-[#0891b2]',
      badge: activeWidgets.bookmarks,
    },
    // Divider represented by null config inside items iteration
    {
      id: 'spacer-1',
      label: '',
      icon: null,
      action: () => {},
      color: '',
    },
    // Quick Web Services
    {
      id: 'github',
      label: 'GitHub',
      icon: <GithubIcon />,
      action: () => window.open('https://github.com', '_blank'),
      color: 'from-gray-700 to-gray-900',
    },
    {
      id: 'gmail',
      label: 'Gmail',
      icon: <Mail className="w-6 h-6" />,
      action: () => window.open('https://mail.google.com', '_blank'),
      color: 'from-[#ea4335] to-[#c5221f]',
    },
    {
      id: 'youtube',
      label: 'YouTube',
      icon: <YoutubeIcon />,
      action: () => window.open('https://youtube.com', '_blank'),
      color: 'from-[#ff0000] to-[#cc0000]',
    },
    {
      id: 'spotify',
      label: 'Spotify',
      icon: <Music className="w-6 h-6" />,
      action: () => window.open('https://open.spotify.com', '_blank'),
      color: 'from-[#1db954] to-[#1aa34a]',
    },
    {
      id: 'spacer-2',
      label: '',
      icon: null,
      action: () => {},
      color: '',
    },
    // AI Launchers
    {
      id: 'chatgpt',
      label: 'ChatGPT',
      icon: <MessageSquareCode className="w-6 h-6" />,
      action: () => window.open('https://chatgpt.com', '_blank'),
      color: 'from-[#10a37f] to-[#0d7f62]',
    },
    {
      id: 'claude',
      label: 'Claude',
      icon: <Flame className="w-6 h-6" />,
      action: () => window.open('https://claude.ai', '_blank'),
      color: 'from-[#d97706] to-[#b45309]',
    },
    {
      id: 'gemini',
      label: 'Gemini',
      icon: <BrainCircuit className="w-6 h-6" />,
      action: () => window.open('https://gemini.google.com', '_blank'),
      color: 'from-[#1a73e8] to-[#1557b0]',
    },
    {
      id: 'spacer-3',
      label: '',
      icon: null,
      action: () => {},
      color: '',
    },
    // Settings
    {
      id: 'settings',
      label: 'Preferences',
      icon: <SettingsIcon className="w-6 h-6 animate-spin-slow hover:rotate-45" />,
      action: onOpenSettings,
      color: 'from-gray-500 to-gray-700',
    },
  ];

  // Positions based on config settings
  const positionClasses = 
    settings.dockPosition === 'left' ? 'left-6 top-1/2 -translate-y-1/2 flex-col' :
    settings.dockPosition === 'right' ? 'right-6 top-1/2 -translate-y-1/2 flex-col' :
    'bottom-6 left-1/2 -translate-x-1/2 flex-row';

  return (
    <div className={`fixed z-40 ${positionClasses}`}>
      <motion.div
        ref={dockRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={`
          liquid-glass noise-overlay px-4 py-3 rounded-full flex gap-3 items-center justify-center
          ${isVertical ? 'flex-col min-h-[400px]' : 'flex-row min-w-[400px]'}
        `}
        style={{
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), inset 0 1px 0 0 rgba(255,255,255,0.1)',
        }}
      >
        {dockItems.map((item) => {
          if (!item.icon) {
            // Divider
            return (
              <div 
                key={item.id} 
                className={`bg-white/10 rounded-full ${isVertical ? 'w-8 h-[1px] my-1' : 'h-8 w-[1px] mx-1'}`}
              />
            );
          }
          return (
            <DockIcon 
              key={item.id} 
              item={item} 
              mousePosition={mousePosition}
              isVertical={isVertical}
            />
          );
        })}
      </motion.div>
    </div>
  );
};

// Sub-component for individual magnifying Dock Icon
const DockIcon: React.FC<{
  item: DockItemConfig;
  mousePosition: MotionValue<number>;
  isVertical: boolean;
}> = ({ item, mousePosition, isVertical }) => {
  const ref = useRef<HTMLDivElement>(null);

  // Compute distance from mouse to icon center
  const distance = useTransform(mousePosition, (val) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return Infinity;
    
    const center = isVertical 
      ? rect.top + rect.height / 2 
      : rect.left + rect.width / 2;
      
    return val - center;
  });

  // Calculate icon size based on mouse distance
  // Peak size: 68px, normal size: 48px
  const sizeSync = useTransform(distance, [-120, 0, 120], [46, 64, 46]);
  
  // Spring settings for super fluid scaling bounce
  const size = useSpring(sizeSync, {
    mass: 0.12,
    stiffness: 220,
    damping: 14,
  });

  return (
    <div className="relative group flex items-center justify-center">
      {/* Dynamic scaled container */}
      <motion.div
        ref={ref}
        onClick={item.action}
        style={{ width: size, height: size }}
        className={`
          rounded-2xl flex items-center justify-center relative cursor-pointer
          liquid-glass shadow-inner overflow-hidden border border-white/10
          transition-colors duration-200 hover:border-accent/40
        `}
      >
        {/* Glow overlay gradient */}
        <div className={`absolute inset-0 bg-gradient-to-br ${item.color} opacity-0 group-hover:opacity-15 transition-opacity duration-300`} />
        
        {/* Specular layer */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/15 pointer-events-none" />
        
        {/* Icon */}
        <div className="relative z-10 text-gray-300 group-hover:text-white transition-colors duration-200 scale-95 group-hover:scale-105 transform">
          {item.icon}
        </div>

        {/* Selected State indicator */}
        {item.badge && (
          <div className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
        )}
      </motion.div>

      {/* Floating Glass Tooltip */}
      <div 
        className={`
          absolute pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200
          liquid-glass py-1 px-3 rounded-lg text-xs whitespace-nowrap text-white z-50 font-medium
          ${isVertical 
            ? 'top-1/2 -translate-y-1/2 left-20' 
            : 'bottom-20 left-1/2 -translate-x-1/2'}
        `}
      >
        {item.label}
      </div>
    </div>
  );
};
export default Dock;
