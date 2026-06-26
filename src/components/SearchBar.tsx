import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Sparkles, 
  ArrowRight, 
  Terminal, 
  ToggleLeft, 
  Settings as SettingsIcon,
  CheckSquare, 
  FileText,
  Flame,
  BrainCircuit,
  MessageSquareCode
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

interface ChromeIconProps {
  className?: string;
}

const ChromeIcon: React.FC<ChromeIconProps> = ({ className = '' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="4" />
    <line x1="21.17" y1="8" x2="12" y2="8" />
    <line x1="3.95" y1="6.06" x2="8.54" y2="14" />
    <line x1="10.88" y1="21.94" x2="15.46" y2="14" />
  </svg>
);

interface SearchBarProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSettings: () => void;
  onAddTodoDirectly: (text: string) => void;
  onAddNoteDirectly: (text: string) => void;
}

interface CommandItem {
  id: string;
  category: 'Search' | 'AI Shortcuts' | 'System Commands' | 'Navigation';
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  action: (query: string) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  isOpen,
  onClose,
  onOpenSettings,
  onAddTodoDirectly,
  onAddNoteDirectly
}) => {
  const { settings, updateSettings } = useSettings();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Focus input on mount
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 80);
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Handle outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen, onClose]);

  // Helper to open query in dynamic engines
  const searchInEngine = (engine: 'google' | 'duckduckgo' | 'bing', text: string) => {
    const q = encodeURIComponent(text);
    const urls = {
      google: `https://www.google.com/search?q=${q}`,
      duckduckgo: `https://duckduckgo.com/?q=${q}`,
      bing: `https://www.bing.com/search?q=${q}`
    };
    window.open(urls[engine], '_blank');
    onClose();
  };

  const askAI = (ai: 'chatgpt' | 'claude' | 'gemini' | 'perplexity', text: string) => {
    const q = encodeURIComponent(text);
    const urls = {
      chatgpt: `https://chatgpt.com/?q=${q}`,
      claude: `https://claude.ai/new?q=${q}`,
      gemini: `https://gemini.google.com/app?q=${q}`,
      perplexity: `https://www.perplexity.ai/search?q=${q}`
    };
    window.open(urls[ai], '_blank');
    onClose();
  };

  // Define commands palette list
  const getCommands = (): CommandItem[] => {
    const defaultEngine = settings.searchEngine;
    
    // Command lists when user starts typing query
    if (query.trim().length > 0) {
      return [
        {
          id: 'search-default',
          category: 'Search',
          title: `Search ${defaultEngine.toUpperCase()} for "${query}"`,
          subtitle: 'Default engine',
          icon: <Search className="w-4 h-4 text-blue-400" />,
          action: (q) => searchInEngine(defaultEngine, q)
        },
        {
          id: 'search-google',
          category: 'Search',
          title: `Google Search: "${query}"`,
          icon: <ChromeIcon className="w-4 h-4 text-red-400" />,
          action: (q) => searchInEngine('google', q)
        },
        {
          id: 'chatgpt',
          category: 'AI Shortcuts',
          title: `Ask ChatGPT: "${query}"`,
          icon: <MessageSquareCode className="w-4 h-4 text-[#10a37f]" />,
          action: (q) => askAI('chatgpt', q)
        },
        {
          id: 'perplexity',
          category: 'AI Shortcuts',
          title: `Search Perplexity AI: "${query}"`,
          icon: <Sparkles className="w-4 h-4 text-[#10a37f]" />,
          action: (q) => askAI('perplexity', q)
        },
        {
          id: 'claude',
          category: 'AI Shortcuts',
          title: `Ask Claude AI: "${query}"`,
          icon: <Flame className="w-4 h-4 text-amber-500" />,
          action: (q) => askAI('claude', q)
        },
        {
          id: 'gemini',
          category: 'AI Shortcuts',
          title: `Ask Gemini: "${query}"`,
          icon: <BrainCircuit className="w-4 h-4 text-sky-400" />,
          action: (q) => askAI('gemini', q)
        },
        {
          id: 'add-todo',
          category: 'System Commands',
          title: `Create task: "${query}"`,
          subtitle: 'Add to your Todo widget',
          icon: <CheckSquare className="w-4 h-4 text-emerald-400" />,
          action: (q) => {
            onAddTodoDirectly(q);
            onClose();
          }
        },
        {
          id: 'add-note',
          category: 'System Commands',
          title: `Create note: "${query}"`,
          subtitle: 'Add to your Notes widget',
          icon: <FileText className="w-4 h-4 text-rose-400" />,
          action: (q) => {
            onAddNoteDirectly(q);
            onClose();
          }
        }
      ];
    }

    // Default Quick Commands list when query is empty
    return [
      {
        id: 'cmd-todo',
        category: 'System Commands',
        title: 'Add Todo Task...',
        subtitle: 'Type a task name and press Enter to save',
        icon: <CheckSquare className="w-4 h-4 text-emerald-400" />,
        action: () => {
          inputRef.current?.focus();
        }
      },
      {
        id: 'cmd-theme',
        category: 'System Commands',
        title: `Switch Theme to ${settings.theme === 'dark' ? 'Light' : 'Dark'} Mode`,
        subtitle: 'Toggle light/dark appearance',
        icon: <ToggleLeft className="w-4 h-4 text-indigo-400" />,
        action: () => {
          updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
          onClose();
        }
      },
      {
        id: 'cmd-settings',
        category: 'System Commands',
        title: 'Open Settings Drawer',
        subtitle: 'Customize wallpapers, widgets, and accents',
        icon: <SettingsIcon className="w-4 h-4 text-slate-400" />,
        action: () => {
          onOpenSettings();
          onClose();
        }
      },
      {
        id: 'nav-github',
        category: 'Navigation',
        title: 'Go to GitHub',
        subtitle: 'github.com',
        icon: <Terminal className="w-4 h-4 text-white" />,
        action: () => {
          window.open('https://github.com', '_blank');
          onClose();
        }
      },
      {
        id: 'nav-gmail',
        category: 'Navigation',
        title: 'Go to Gmail Inbox',
        subtitle: 'mail.google.com',
        icon: <ChromeIcon className="w-4 h-4 text-red-400" />,
        action: () => {
          window.open('https://mail.google.com', '_blank');
          onClose();
        }
      }
    ];
  };

  const filteredCommands = getCommands();

  // Keyboard controls handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % filteredCommands.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredCommands.length) % filteredCommands.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
          filteredCommands[selectedIndex].action(query);
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, filteredCommands, query, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 overflow-hidden select-none">
          {/* Backdrop Blur overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-[8px]"
          />

          {/* Centered Command Bar */}
          <motion.div
            ref={containerRef}
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ type: 'spring', damping: 20, stiffness: 250 }}
            className="
              liquid-glass noise-overlay w-full max-w-2xl rounded-2xl overflow-hidden shadow-glass-deep
              border border-white/10 z-10 flex flex-col max-h-[460px]
            "
          >
            {/* Search Input Area */}
            <div className="flex items-center gap-3 px-4 py-4 border-b border-white/10 relative">
              <Search className="w-5 h-5 text-white/40" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Search Google, ask AI, or type command..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                className="
                  bg-transparent text-white placeholder-white/30 text-base outline-none flex-1 font-sans
                "
              />
              <div className="text-[10px] font-bold text-white/30 border border-white/10 bg-white/5 px-2 py-0.5 rounded-lg select-none">
                ESC
              </div>
            </div>

            {/* Suggestions / Command Items List */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1 bg-black/10">
              {filteredCommands.length > 0 ? (
                // Group by Category
                Object.entries(
                  filteredCommands.reduce((acc, item) => {
                    if (!acc[item.category]) acc[item.category] = [];
                    acc[item.category].push(item);
                    return acc;
                  }, {} as Record<string, CommandItem[]>)
                ).map(([category, items]) => (
                  <div key={category} className="space-y-1">
                    {/* Category Label */}
                    <div className="text-[10px] font-semibold text-white/30 tracking-wider uppercase px-3 pt-3 pb-1">
                      {category}
                    </div>

                    {/* Category Items */}
                    {items.map((item) => {
                      // Calculate overall index of item in flat array
                      const itemFlatIndex = filteredCommands.findIndex((fi) => fi.id === item.id);
                      const isSelected = itemFlatIndex === selectedIndex;

                      return (
                        <div
                          key={item.id}
                          onClick={() => item.action(query)}
                          className={`
                            flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer
                            transition-all duration-150 relative overflow-hidden group
                            ${isSelected 
                              ? 'bg-accent/20 border border-accent/30 text-white' 
                              : 'hover:bg-white/5 border border-transparent text-white/70 hover:text-white'}
                          `}
                        >
                          <div className="flex items-center gap-3 relative z-10">
                            <div className={`p-2 rounded-lg ${isSelected ? 'bg-accent/30 text-white' : 'bg-white/5 text-white/60'} transition-colors duration-150`}>
                              {item.icon}
                            </div>
                            <div>
                              <div className="text-sm font-semibold tracking-wide">
                                {item.title}
                              </div>
                              {item.subtitle && (
                                <div className="text-[11px] text-white/40 mt-0.5">
                                  {item.subtitle}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Quick selection arrow */}
                          {isSelected && (
                            <motion.div 
                              layoutId="arrow-right-cmd" 
                              className="text-accent pr-1"
                            >
                              <ArrowRight className="w-4 h-4" />
                            </motion.div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-sm text-white/30 font-medium">
                  No commands found. Try another search query.
                </div>
              )}
            </div>

            {/* Bottom Status bar */}
            <div className="px-4 py-2 border-t border-white/5 bg-black/20 flex justify-between items-center text-[10px] font-medium text-white/30 select-none">
              <div className="flex items-center gap-1.5">
                <span>Use</span>
                <span className="border border-white/10 bg-white/5 px-1 py-0.5 rounded text-[8px] font-bold">↑↓</span>
                <span>to navigate,</span>
                <span className="border border-white/10 bg-white/5 px-1 py-0.5 rounded text-[8px] font-bold">ENTER</span>
                <span>to select</span>
              </div>
              <div className="flex items-center gap-1">
                <span>Active Engine:</span>
                <span className="font-semibold text-white/60 capitalize">{settings.searchEngine}</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default SearchBar;
