import React, { createContext, useContext, useState, useEffect } from 'react';

export interface WidgetsVisibility {
  clock: boolean;
  weather: boolean;
  search: boolean;
  calendar: boolean;
  todo: boolean;
  notes: boolean;
  bookmarks: boolean;
  quickLinks: boolean;
  aiShortcuts: boolean;
}

export interface DockShortcut {
  id: string;
  name: string;
  url: string;
  iconName: string;
}

const DEFAULT_SHORTCUTS: DockShortcut[] = [
  { id: 'google', name: 'Google', url: 'https://google.com', iconName: 'google' },
  { id: 'gmail', name: 'Gmail', url: 'https://mail.google.com', iconName: 'gmail' },
  { id: 'youtube', name: 'YouTube', url: 'https://youtube.com', iconName: 'youtube' },
];

export interface Settings {
  theme: 'dark' | 'light';
  accentColor: string;
  glassIntensity: number; // 0 to 100
  blurAmount: number; // 0 to 40
  greeting: string;
  clockFormat: '12h' | '24h';
  weatherLocation: string;
  dockPosition: 'bottom' | 'left' | 'right';
  searchEngine: 'google' | 'duckduckgo' | 'bing';
  wallpaper: string; // URL, Base64 or local identifier
  wallpaperBlur: number; // 0 to 40
  wallpaperBrightness: number; // 0 to 100
  wallpaperOverlayOpacity: number; // 0 to 100
  wallpaperPosition: 'cover' | 'contain';
  dockShortcuts: DockShortcut[];
  animationSpeed: 'slow' | 'normal' | 'fast';
  widgetsVisible: WidgetsVisibility;
}

const DEFAULT_SETTINGS: Settings = {
  theme: 'dark',
  accentColor: '#8a2be2', // High-end purple default
  glassIntensity: 50,
  blurAmount: 24,
  greeting: '', // Empty on first launch, will show 'Click to set your name'
  clockFormat: '12h',
  weatherLocation: 'Cupertino',
  dockPosition: 'bottom',
  searchEngine: 'google',
  wallpaper: 'default-gradient',
  wallpaperBlur: 0,
  wallpaperBrightness: 70,
  wallpaperOverlayOpacity: 20,
  wallpaperPosition: 'cover',
  dockShortcuts: DEFAULT_SHORTCUTS,
  animationSpeed: 'normal',
  widgetsVisible: {
    clock: true,
    weather: true,
    search: true,
    calendar: true,
    todo: true,
    notes: true,
    bookmarks: true,
    quickLinks: true,
    aiShortcuts: true,
  },
};

interface SettingsContextType {
  settings: Settings;
  updateSettings: (newSettings: Partial<Settings>) => void;
  updateWidgetVisibility: (widget: keyof WidgetsVisibility, visible: boolean) => void;
  resetSettings: () => void;
  isLoading: boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

// Helper to convert hex to RGB for glow variables
const hexToRgb = (hex: string): string => {
  const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
  const fullHex = hex.replace(shorthandRegex, (_, r, g, b) => r + r + g + g + b + b);
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(fullHex);
  return result
    ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
    : '138, 43, 226';
};

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  // Load settings on mount
  useEffect(() => {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get('settings', (result: any) => {
        if (result.settings) {
          // Merge loaded settings with default settings to prevent issues with new fields
          setSettings({
            ...DEFAULT_SETTINGS,
            ...result.settings,
            widgetsVisible: {
              ...DEFAULT_SETTINGS.widgetsVisible,
              ...(result.settings.widgetsVisible || {}),
            },
          });
        }
        setIsLoading(false);
      });
    } else {
      setIsLoading(false);
    }
  }, []);

  // Apply settings to DOM side effects
  useEffect(() => {
    const root = document.documentElement;

    // Apply Theme (dark/light)
    if (settings.theme === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }

    // Apply Accent Color Custom Properties
    root.style.setProperty('--accent-color', settings.accentColor);
    const rgb = hexToRgb(settings.accentColor);
    root.style.setProperty('--accent-color-rgb', rgb);
    root.style.setProperty('--accent-glow', `rgba(${rgb}, 0.15)`);
    root.style.setProperty('--accent-glow-strong', `rgba(${rgb}, 0.3)`);

    // Apply Glass Variables
    root.style.setProperty('--glass-intensity', `${settings.glassIntensity / 100}`);
    root.style.setProperty('--glass-blur', `${settings.blurAmount}px`);
    
    // Apply Animation Speed multiplier
    const speedMultiplier = 
      settings.animationSpeed === 'slow' ? '1.5' : 
      settings.animationSpeed === 'fast' ? '0.6' : '1';
    root.style.setProperty('--anim-speed-multiplier', speedMultiplier);

  }, [settings]);

  // Update Settings utility
  const updateSettings = (newSettings: Partial<Settings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set({ settings: updated });
      }
      return updated;
    });
  };

  // Update specific widget visibility
  const updateWidgetVisibility = (widget: keyof WidgetsVisibility, visible: boolean) => {
    setSettings((prev) => {
      const updated = {
        ...prev,
        widgetsVisible: {
          ...prev.widgetsVisible,
          [widget]: visible,
        },
      };
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set({ settings: updated });
      }
      return updated;
    });
  };

  // Reset settings
  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({ settings: DEFAULT_SETTINGS });
    }
  };

  return (
    <SettingsContext.Provider
      value={{
        settings,
        updateSettings,
        updateWidgetVisibility,
        resetSettings,
        isLoading,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
