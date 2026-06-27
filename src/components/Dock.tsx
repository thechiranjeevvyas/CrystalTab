import React, { useState, useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform, MotionValue, AnimatePresence, Reorder } from 'framer-motion';
import { 
  Search, 
  CheckSquare, 
  FileText, 
  Calendar as CalendarIcon, 
  CloudSun, 
  Compass,
  Settings as SettingsIcon,
  Plus,
  Trash,
  Menu,
  X,
  PlusCircle
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import type { DockShortcut } from '../context/SettingsContext';

// Predefined apps metadata
const PRESET_APPS = [
  { iconName: 'chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com' },
  { iconName: 'claude', name: 'Claude', url: 'https://claude.ai' },
  { iconName: 'gemini', name: 'Gemini', url: 'https://gemini.google.com' },
  { iconName: 'perplexity', name: 'Perplexity', url: 'https://perplexity.ai' },
  { iconName: 'github', name: 'GitHub', url: 'https://github.com' },
  { iconName: 'spotify', name: 'Spotify', url: 'https://open.spotify.com' },
  { iconName: 'linkedin', name: 'LinkedIn', url: 'https://linkedin.com' },
  { iconName: 'x', name: 'X', url: 'https://x.com' },
  { iconName: 'reddit', name: 'Reddit', url: 'https://reddit.com' },
  { iconName: 'notion', name: 'Notion', url: 'https://notion.so' },
  { iconName: 'drive', name: 'Google Drive', url: 'https://drive.google.com' },
  { iconName: 'calendar', name: 'Google Calendar', url: 'https://calendar.google.com' },
  { iconName: 'keep', name: 'Google Keep', url: 'https://keep.google.com' },
];

// Helper to get Google Favicon service URL
const getFaviconUrl = (url: string) => {
  try {
    const cleanUrl = url.trim();
    const domain = new URL(cleanUrl.startsWith('http') ? cleanUrl : `https://${cleanUrl}`).hostname;
    return `https://www.google.com/s2/favicons?sz=64&domain=${domain}`;
  } catch {
    return null;
  }
};

// Preset SVGs for clean brand representations
const getPresetIcon = (iconName: string) => {
  switch (iconName) {
    case 'google':
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12.24 10.285V13.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.53-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l2.427-2.334C17.955 2.192 15.34 1 12.24 1 6.033 1 1 6.033 1 12.24s5.033 11.24 11.24 11.24c6.478 0 10.793-4.537 10.793-10.986 0-.746-.08-1.32-.176-1.887l-10.617-.332z" />
        </svg>
      );
    case 'gmail':
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect width="20" height="16" x="2" y="4" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      );
    case 'youtube':
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
          <polygon points="10 15 15 12 10 9" fill="currentColor" />
        </svg>
      );
    case 'chatgpt':
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M20.1 10.2c.4-1.2.2-2.5-.5-3.5-.8-1.2-2.1-1.9-3.5-1.9-.3 0-.6.1-.9.2-.8-1.1-2.1-1.8-3.5-1.8-1.6 0-3 1-3.6 2.5-.5-.2-1-.3-1.6-.3-1.4 0-2.7.7-3.5 1.9-.8 1.1-1 2.5-.5 3.7C1.6 11.5 1 12.8 1 14.3c0 1.6.8 3 2.1 3.7.1.6.3 1.1.7 1.6.8 1.2 2.1 1.9 3.5 1.9.4 0 .8-.1 1.2-.2.6 1.1 1.8 1.8 3.1 1.8 1.6 0 3.1-1 3.7-2.6.5.2 1 .3 1.5.3 1.4 0 2.7-.7 3.5-1.9.8-1.1 1-2.5.5-3.7 1-.5 1.6-1.8 1.6-3.3 0-1.6-.8-3.1-2.2-3.8zm-9.3 11.6c-.7 0-1.4-.4-1.7-1.1l1.5-.9c.4.6.9 1 1.6 1 .9 0 1.6-.8 1.6-1.7v-2.3l.8.5c.9.5 2 .2 2.6-.7.5-.8.5-1.9 0-2.7l-.8-.5 2 1.2c.5.3 1.1.4 1.7.1.9-.5 1.3-1.6.8-2.6-.3-.6-.8-1-1.5-1.2l-1.7-.5 1.7-.5c.7-.2 1.2-.6 1.5-1.2.5-1 .1-2.1-.8-2.6-.6-.3-1.2-.2-1.7.1l-2 1.2.8-.5c.9-.5.9-1.9.5-2.7-.5-.9-1.6-1.2-2.6-.7l-.8.5v-2.3c0-.9-.7-1.7-1.6-1.7-.8 0-1.5.6-1.6 1.4L9 6.2l-.8-.5c-.8-.5-1.9-.2-2.6.7-.5.8-.5 1.9 0 2.7l.8.5-2-1.2c-.5-.3-1.1-.4-1.7-.1-.9.5-1.3 1.6-.8 2.6.3.6.8 1 1.5 1.2l1.7.5-1.7.5c-.7.2-1.2.6-1.5 1.2-.5 1-.1 2.1.8 2.6.6.3 1.2.2 1.7-.1l2-1.2-.8.5c-.9.5-.9 1.9-.5 2.7.5.9 1.6 1.2 2.6.7l.8-.5v2.3c0 .9.7 1.7 1.6 1.7z" />
        </svg>
      );
    case 'claude':
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19.7 14.1c-1.3-2.1-3.6-3.8-6.3-4.7 1.6-1 2.9-2.5 3.5-4.4.8.3 1.6.6 2.3 1.1 1.8 1.2 2.9 3.2 2.9 5.3v.1c.1.9-.5 2-1.4 2.4-.4.1-.8.2-1 .2zM4.3 14.1c-.2 0-.6-.1-1-.2-.9-.4-1.5-1.5-1.4-2.4v-.1c0-2.1 1.1-4.1 2.9-5.3.7-.5 1.5-.8 2.3-1.1.6 1.9 1.9 3.4 3.5 4.4-2.7.9-5 2.6-6.3 4.7zm7.7-10.4c-.6 0-1.1 0-1.7.1.3-.9.9-1.6 1.7-2.1.8.5 1.4 1.2 1.7 2.1-.6-.1-1.1-.1-1.7-.1zm.5 8c0 .2-.1.4-.2.5l-4.5 4.5c-.3.3-.3.8 0 1.1l3 3c.3.3.8.3 1.1 0l4.5-4.5c.3-.3.3-.8 0-1.1l-3-3c-.2-.2-.5-.3-.9-.3h-.1z" />
        </svg>
      );
    case 'gemini':
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2a1 1 0 0 0-1 1v1.62A7.38 7.38 0 0 0 5.62 11H4a1 1 0 0 0 0 2h1.62A7.38 7.38 0 0 0 11 18.38V20a1 1 0 0 0 2 0v-1.62A7.38 7.38 0 0 0 18.38 13H20a1 1 0 0 0 0-2h-1.62A7.38 7.38 0 0 0 13 4.62V3a1 1 0 0 0-1-1zm0 5.5a4.5 4.5 0 0 1 4.5 4.5 4.5 4.5 0 0 1-4.5 4.5 4.5 4.5 0 0 1-4.5-4.5 4.5 4.5 0 0 1 4.5-4.5zm0 2.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" />
        </svg>
      );
    case 'perplexity':
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="m12 8-4 4 4 4m-4-4h8" />
        </svg>
      );
    case 'github':
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.137 20.162 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
        </svg>
      );
    case 'spotify':
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424c-.18.295-.565.387-.86.207-2.377-1.454-5.37-1.783-8.893-1.007-.336.074-.67-.14-.744-.477-.074-.337.14-.67.477-.744 3.844-.877 7.14-.5 9.813 1.135.295.18.387.566.207.86zm1.222-2.72c-.226.367-.707.487-1.074.26-2.72-1.672-6.87-2.157-10.08-1.182-.413.125-.85-.107-.975-.52-.125-.413.107-.85.52-.975 3.673-1.114 8.243-.572 11.35 1.34.367.227.487.708.26 1.075zm.106-2.833C14.384 8.783 8.563 8.59 5.176 9.617c-.52.158-1.066-.14-1.224-.66-.158-.52.14-1.066.66-1.224 3.886-1.18 10.31-.96 14.4 1.47.468.278.62.883.342 1.35-.277.468-.883.62-1.35.342z" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      );
    case 'x':
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case 'reddit':
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M24 11.5c0-1.65-1.35-3-3-3-.96 0-1.86.48-2.42 1.24-1.64-1-3.85-1.64-6.23-1.72l1.36-4.32 3.71.79c.08.79.74 1.41 1.55 1.41 1.1 0 2-1 2-2.1a2 2 0 0 0-3.07-1.66l-4.13-.88c-.22-.05-.44.09-.5.31L8.83 7.02c-2.42.06-4.66.7-6.32 1.71A2.964 2.964 0 0 0 .08 10C.08 10.83.42 11.6.99 12.16c-.05.28-.08.57-.08.84 0 3.86 4.7 7 10.5 7s10.5-3.14 10.5-7c0-.27-.03-.56-.08-.84.57-.56.91-1.33.91-2.16zM5.38 12.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5-.67 1.5-1.5 1.5-1.5-.67-1.5-1.5zm11.23 3.66c-1.07 1.08-3.08 1.17-3.61 1.17-.53 0-2.54-.09-3.61-1.17a.512.512 0 0 1 .72-.73c.69.7 1.94.88 2.89.88.95 0 2.2-.18 2.89-.88.2-.2.52-.2.72 0 .2.2.2.53 0 .73zm-.12-2.16c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" />
        </svg>
      );
    case 'notion':
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M4.46 2.083c.12-.132.324-.2.612-.2h13.856c.276 0 .468.062.576.186a.835.835 0 0 1 .156.402l.744 8.78c.036.42-.048.744-.252.972l-.708.768a.959.959 0 0 1-.504.288 3.754 3.754 0 0 1-.72.06c-.348 0-.66-.084-.936-.252a1.866 1.866 0 0 1-.684-.708l-.516-.924c-.588-1.056-1.254-1.746-1.998-2.07-.636-.264-1.572-.396-2.808-.396h-1.98v9.98c0 .54.12.9.36 1.08.312.24.876.36 1.692.36h.744c.264 0 .45.066.552.198.102.132.12.336.054.612l-.228 1.488c-.024.168-.114.288-.27.36-.156.072-.414.108-.774.108H3.344c-.324 0-.558-.036-.702-.108a.389.389 0 0 1-.222-.36l-.24-1.488c-.048-.276-.012-.48.108-.612s.354-.198.702-.198h.816c.72 0 1.218-.114 1.494-.342.276-.228.414-.624.414-1.188V7.555c0-.708-.186-1.17-.558-1.386-.336-.192-.936-.288-1.8-.288h-.54c-.216 0-.372-.066-.468-.198a.747.747 0 0 1-.096-.462l.216-1.584c.024-.156.12-.276.288-.36.168-.084.432-.126.792-.126h2.202l-.084.468z" />
        </svg>
      );
    case 'drive':
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M7.71 3.5h8.58l5.43 9.42-4.29 7.42H3.42l4.29-7.42L7.71 3.5zm2.14 3.71l-2.86 4.96 5.86 10.14h5.72l-5.86-10.14-2.86-4.96z" />
        </svg>
      );
    case 'calendar':
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
          <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" />
        </svg>
      );
    case 'keep':
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .5 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
          <path d="M9 18h6M10 22h4" />
        </svg>
      );
    default:
      return (
        <svg className="w-5 h-5 text-white/80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      );
  }
};

// Render icon wrapper incorporating Chrome favicon fallback
const renderAppIcon = (iconName: string, url?: string) => {
  if (iconName === 'custom' && url) {
    const fav = getFaviconUrl(url);
    if (fav) {
      return (
        <div className="relative flex items-center justify-center w-5 h-5">
          <img 
            src={fav} 
            className="w-5 h-5 rounded object-contain" 
            alt="Favicon" 
            onError={(e) => {
              // Hide image and show fallback Globe SVG on load error
              (e.target as HTMLImageElement).style.display = 'none';
              const fallback = (e.target as HTMLImageElement).nextElementSibling;
              if (fallback) (fallback as HTMLElement).style.display = 'block';
            }} 
          />
          <div style={{ display: 'none' }}>
            {getPresetIcon('custom')}
          </div>
        </div>
      );
    }
  }
  return getPresetIcon(iconName);
};

// App accent gradient maps
const getAppGlowColor = (iconName: string) => {
  switch (iconName) {
    case 'google':
      return 'from-[#4285f4] to-[#34a853]';
    case 'gmail':
      return 'from-[#ea4335] to-[#c5221f]';
    case 'youtube':
      return 'from-[#ff0000] to-[#cc0000]';
    case 'chatgpt':
      return 'from-[#10a37f] to-[#0d7f62]';
    case 'claude':
      return 'from-[#d97706] to-[#b45309]';
    case 'gemini':
      return 'from-[#1a73e8] to-[#1557b0]';
    case 'perplexity':
      return 'from-[#13c2c2] to-[#08979c]';
    case 'github':
      return 'from-gray-500 to-gray-800';
    case 'spotify':
      return 'from-[#1db954] to-[#1aa34a]';
    case 'linkedin':
      return 'from-[#0077b5] to-[#00598a]';
    case 'x':
      return 'from-gray-700 to-black';
    case 'reddit':
      return 'from-[#ff4500] to-[#ff5722]';
    case 'notion':
      return 'from-gray-600 to-gray-800';
    case 'drive':
      return 'from-[#ffba00] to-[#00832d]';
    case 'calendar':
      return 'from-[#4285f4] to-[#1a73e8]';
    case 'keep':
      return 'from-[#fbbc04] to-[#f5a623]';
    default:
      return 'from-[#8a2be2] to-[#6a0dad]';
  }
};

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
  const { settings, updateSettings } = useSettings();
  const dockRef = useRef<HTMLDivElement>(null);
  
  // Track mobile layout and responsive sizing
  const [isMobile, setIsMobile] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customUrl, setCustomUrl] = useState('');

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Motion values to track mouse coordinate
  const mousePosition = useMotionValue(Infinity);

  const isVertical = settings.dockPosition === 'left' || settings.dockPosition === 'right';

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

  // Check if preset is already active in user shortcuts
  const isAlreadyAdded = (iconName: string) => {
    return (settings.dockShortcuts || []).some(s => s.iconName === iconName);
  };

  // Add custom URL shortcut handler
  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim() || !customUrl.trim()) return;

    let formattedUrl = customUrl.trim();
    if (!/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = `https://${formattedUrl}`;
    }

    const newShortcut: DockShortcut = {
      id: `custom-${Date.now()}`,
      name: customName.trim(),
      url: formattedUrl,
      iconName: 'custom',
    };

    updateSettings({ dockShortcuts: [...(settings.dockShortcuts || []), newShortcut] });
    setCustomName('');
    setCustomUrl('');
  };

  // Reorder callback for Reorder.Group
  const handleReorder = (newOrder: DockShortcut[]) => {
    updateSettings({ dockShortcuts: newOrder });
  };

  // Define structured dock items dynamically
  const systemItems: DockItemConfig[] = [
    {
      id: 'search',
      label: 'Search (Cmd + K)',
      icon: <Search className="w-5 h-5" />,
      action: onOpenSearch,
      color: 'from-[#3b82f6] to-[#1d4ed8]',
    },
    {
      id: 'weather',
      label: 'Toggle Weather',
      icon: <CloudSun className="w-5 h-5" />,
      action: () => toggleWidget('weather'),
      color: 'from-[#eab308] to-[#ca8a04]',
      badge: activeWidgets.weather,
    },
    {
      id: 'todo',
      label: 'Toggle Todo List',
      icon: <CheckSquare className="w-5 h-5" />,
      action: () => toggleWidget('todo'),
      color: 'from-[#10b981] to-[#047857]',
      badge: activeWidgets.todo,
    },
    {
      id: 'notes',
      label: 'Toggle Notes',
      icon: <FileText className="w-5 h-5" />,
      action: () => toggleWidget('notes'),
      color: 'from-[#f43f5e] to-[#be123c]',
      badge: activeWidgets.notes,
    },
    {
      id: 'calendar',
      label: 'Toggle Calendar',
      icon: <CalendarIcon className="w-5 h-5" />,
      action: () => toggleWidget('calendar'),
      color: 'from-[#8a2be2] to-[#6a0dad]',
      badge: activeWidgets.calendar,
    },
    {
      id: 'bookmarks',
      label: 'Toggle Bookmarks',
      icon: <Compass className="w-5 h-5" />,
      action: () => toggleWidget('bookmarks'),
      color: 'from-[#06b6d4] to-[#0891b2]',
      badge: activeWidgets.bookmarks,
    },
  ];

  const appItems: DockItemConfig[] = (settings.dockShortcuts || []).map((sh) => ({
    id: sh.id,
    label: sh.name,
    icon: renderAppIcon(sh.iconName, sh.url),
    action: () => window.open(sh.url.startsWith('http') ? sh.url : `https://${sh.url}`, '_blank'),
    color: getAppGlowColor(sh.iconName),
  }));

  const addAppItem: DockItemConfig = {
    id: 'add-app',
    label: 'Add App Shortcut...',
    icon: <Plus className="w-5 h-5 text-emerald-400 group-hover:rotate-90 transition-transform duration-300" />,
    action: () => setIsAddModalOpen(true),
    color: 'from-[#10b981] to-[#059669]',
  };

  const settingsItem: DockItemConfig = {
    id: 'settings',
    label: 'Preferences',
    icon: <SettingsIcon className="w-5 h-5 animate-spin-slow hover:rotate-45" />,
    action: onOpenSettings,
    color: 'from-gray-500 to-gray-700',
  };

  // Intertwine dividers representing visual groups
  const dockItems: (DockItemConfig | { id: string; divider: true })[] = [
    ...systemItems,
    { id: 'div-1', divider: true },
    ...appItems,
    addAppItem,
    { id: 'div-2', divider: true },
    settingsItem
  ];

  // Positions based on config settings
  const positionClasses = 
    settings.dockPosition === 'left' ? 'left-6 top-1/2 -translate-y-1/2 flex-col' :
    settings.dockPosition === 'right' ? 'right-6 top-1/2 -translate-y-1/2 flex-col' :
    'bottom-6 left-1/2 -translate-x-1/2 flex-row';

  return (
    <>
      <div className={`fixed z-40 ${positionClasses}`}>
        <motion.div
          ref={dockRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className={`
            liquid-glass noise-overlay px-4 py-0 rounded-full flex gap-3 items-center justify-center transition-all duration-300
            ${isVertical ? 'flex-col py-4 px-0 min-h-[360px] w-[58px] sm:w-[68px]' : 'flex-row min-w-[300px] h-[58px] sm:h-[68px]'}
          `}
          style={{
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), inset 0 1px 0 0 rgba(255,255,255,0.1)',
          }}
        >
          {dockItems.map((item) => {
            if ('divider' in item) {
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
                isMobile={isMobile}
              />
            );
          })}
        </motion.div>
      </div>

      {/* Add Shortcut Manager Glass Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddModalOpen(false)}
              className="fixed inset-0 bg-black/55 backdrop-blur-[6px]"
            />

            {/* Modal Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', stiffness: 220, damping: 20 }}
              className="
                liquid-glass noise-overlay w-full max-w-3xl rounded-3xl z-10 border border-white/10
                shadow-glass-deep p-6 flex flex-col md:flex-row gap-6 max-h-[85vh] overflow-hidden
              "
            >
              {/* Left Column: Preset list & Custom Form */}
              <div className="flex-1 flex flex-col min-w-[280px]">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-sm font-bold text-white tracking-wide">Add Apps</h3>
                  <button 
                    onClick={() => setIsAddModalOpen(false)} 
                    className="text-white/40 hover:text-white md:hidden"
                  >
                    <X size={16} />
                  </button>
                </div>
                
                <div className="flex-1 overflow-y-auto pr-1 space-y-4 custom-scrollbar">
                  {/* Presets Grid */}
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {PRESET_APPS.map((preset) => {
                      const added = isAlreadyAdded(preset.iconName);
                      return (
                        <button
                          key={preset.iconName}
                          disabled={added}
                          onClick={() => {
                            const newShortcut: DockShortcut = {
                              id: `${preset.iconName}-${Date.now()}`,
                              name: preset.name,
                              url: preset.url,
                              iconName: preset.iconName,
                            };
                            updateSettings({ dockShortcuts: [...(settings.dockShortcuts || []), newShortcut] });
                          }}
                          className={`
                            flex flex-col items-center justify-center p-2 rounded-xl border text-center transition-all duration-150 gap-1.5
                            ${added 
                              ? 'bg-white/5 border-white/5 text-white/30 cursor-not-allowed opacity-50' 
                              : 'bg-black/20 border-white/5 text-white/70 hover:bg-white/5 hover:border-white/15 hover:text-white hover:scale-105 active:scale-95 cursor-pointer'}
                          `}
                        >
                          <div className="p-1 rounded bg-black/25">
                            {renderAppIcon(preset.iconName)}
                          </div>
                          <span className="text-[10px] font-semibold truncate w-full">{preset.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom URL form */}
                  <form onSubmit={handleAddCustom} className="border-t border-white/5 pt-3 space-y-2">
                    <span className="text-[11px] font-bold text-white/50 block uppercase tracking-wider">Custom Shortcut</span>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="App Name"
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value)}
                        className="bg-black/35 text-xs text-white placeholder-white/30 border border-white/10 rounded-xl px-3 py-2 outline-none focus:border-accent/40"
                      />
                      <input
                        type="text"
                        placeholder="URL (e.g. drive.google.com)"
                        value={customUrl}
                        onChange={(e) => setCustomUrl(e.target.value)}
                        className="bg-black/35 text-xs text-white placeholder-white/30 border border-white/10 rounded-xl px-3 py-2 outline-none focus:border-accent/40"
                      />
                    </div>
                    <button
                      type="submit"
                      className="
                        w-full py-1.5 rounded-xl bg-accent text-white text-xs font-bold hover:bg-accent/80
                        active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-1
                      "
                    >
                      <PlusCircle size={13} />
                      Add Custom Shortcut
                    </button>
                  </form>
                </div>
              </div>

              {/* Vertical divider on desktop */}
              <div className="hidden md:block w-[1px] bg-white/5 self-stretch" />

              {/* Right Column: Manage & Drag Reorder */}
              <div className="w-full md:w-[320px] flex flex-col">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-sm font-bold text-white tracking-wide">Active Shortcuts</h3>
                  <span className="text-[10px] text-white/40 font-semibold">{(settings.dockShortcuts || []).length} apps</span>
                </div>

                <div className="flex-1 overflow-hidden flex flex-col justify-between">
                  {(settings.dockShortcuts || []).length > 0 ? (
                    <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar">
                      <Reorder.Group axis="y" values={settings.dockShortcuts || []} onReorder={handleReorder} className="space-y-2">
                        {(settings.dockShortcuts || []).map((shortcut) => (
                          <Reorder.Item
                            key={shortcut.id}
                            value={shortcut}
                            className="flex items-center gap-3 bg-white/5 border border-white/10 p-2 rounded-xl text-white select-none active:scale-[0.98] transition-transform duration-100"
                          >
                            <div className="cursor-grab active:cursor-grabbing text-white/30 hover:text-white/60 p-1">
                              <Menu size={14} />
                            </div>
                            
                            <div className="w-8 h-8 rounded-lg bg-black/25 border border-white/5 flex items-center justify-center overflow-hidden">
                              {renderAppIcon(shortcut.iconName, shortcut.url)}
                            </div>

                            <input
                              type="text"
                              value={shortcut.name}
                              onChange={(e) => {
                                const updated = (settings.dockShortcuts || []).map((s) =>
                                  s.id === shortcut.id ? { ...s, name: e.target.value } : s
                                );
                                updateSettings({ dockShortcuts: updated });
                              }}
                              className="bg-transparent border-b border-transparent focus:border-white/15 outline-none text-[11px] text-white font-semibold flex-1 px-1 rounded transition-all focus:bg-black/20"
                            />

                            <button
                              type="button"
                              onClick={() => {
                                const updated = (settings.dockShortcuts || []).filter((s) => s.id !== shortcut.id);
                                updateSettings({ dockShortcuts: updated });
                              }}
                              className="text-white/40 hover:text-rose-400 hover:bg-rose-500/10 p-1 rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash size={12} />
                            </button>
                          </Reorder.Item>
                        ))}
                      </Reorder.Group>
                      <div className="text-[10px] text-white/20 mt-3 text-center font-semibold">
                        Drag handle <Menu className="inline w-3 h-3 mx-0.5" /> to reorder shortcuts
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-white/5 rounded-2xl p-6 text-center text-white/30 text-xs">
                      <span>No shortcuts in dock.</span>
                      <span className="mt-1 text-[10px] text-white/20">Click on any app on the left to add it.</span>
                    </div>
                  )}

                  <button
                    onClick={() => setIsAddModalOpen(false)}
                    className="
                      mt-4 w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-bold
                      border border-white/10 hover:border-white/20 active:scale-[0.98] transition-all cursor-pointer
                    "
                  >
                    Done
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

// Sub-component for individual magnifying Dock Icon
const DockIcon: React.FC<{
  item: DockItemConfig;
  mousePosition: MotionValue<number>;
  isVertical: boolean;
  isMobile: boolean;
}> = ({ item, mousePosition, isVertical, isMobile }) => {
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

  // Calculate icon size based on mouse distance and mobile scaling
  const normalSize = isMobile ? 38 : 46;
  const peakSize = isMobile ? 50 : 64;
  const sizeSync = useTransform(distance, [-100, 0, 100], [normalSize, peakSize, normalSize]);
  
  // Spring settings for super fluid scaling bounce
  const size = useSpring(sizeSync, {
    mass: 0.12,
    stiffness: 220,
    damping: 14,
  });

  const { settings } = useSettings();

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
        <div className="relative z-10 text-gray-300 group-hover:text-white transition-colors duration-200 scale-95 group-hover:scale-105 transform flex items-center justify-center">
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
          liquid-glass py-1 px-3 rounded-lg text-xs whitespace-nowrap text-white z-50 font-medium shadow-glass-outer
          ${settings.dockPosition === 'left' 
            ? 'top-1/2 -translate-y-1/2 left-20' 
            : settings.dockPosition === 'right'
              ? 'top-1/2 -translate-y-1/2 right-20'
              : 'bottom-20 left-1/2 -translate-x-1/2'}
        `}
      >
        {item.label}
      </div>
    </div>
  );
};
export default Dock;
