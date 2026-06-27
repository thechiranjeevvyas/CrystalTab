import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import { Wallpaper } from './components/base/Wallpaper';
import { Dock } from './components/Dock';
import { SearchBar } from './components/SearchBar';
import { Settings as SettingsDrawer } from './components/Settings';
import { Clock } from './components/widgets/Clock';
import { Weather } from './components/widgets/Weather';
import { TodoList } from './components/widgets/TodoList';
import { Notes } from './components/widgets/Notes';
import { Calendar } from './components/widgets/Calendar';
import { Bookmarks } from './components/widgets/Bookmarks';

const AppContent: React.FC = () => {
  const { settings, updateWidgetVisibility } = useSettings();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Global hotkeys listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle search bar with Cmd + K or Ctrl + K
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Direct append functions called from SearchBar quick actions
  const handleAddTodoDirectly = (text: string) => {
    const key = 'todo_items';
    const initTodos = [
      { id: '1', text: 'Design Liquid Glass layers', completed: true },
      { id: '2', text: 'Build magnifying Dock component', completed: true },
      { id: '3', text: 'Complete Raycast command search bar', completed: false },
      { id: '4', text: 'Add visionOS settings panel', completed: false }
    ];

    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(key, (result: any) => {
        const list = result[key] || initTodos;
        const updated = [...list, { id: Date.now().toString(), text, completed: false }];
        chrome.storage.local.set({ [key]: updated });
      });
    } else {
      const localKey = `chrome_mock_${key}`;
      const listStr = localStorage.getItem(localKey);
      const list = listStr ? JSON.parse(listStr) : initTodos;
      const updated = [...list, { id: Date.now().toString(), text, completed: false }];
      localStorage.setItem(localKey, JSON.stringify(updated));
      window.dispatchEvent(
        new CustomEvent('mock_storage_changed', {
          detail: { key, newValue: updated },
        })
      );
    }
  };

  const handleAddNoteDirectly = (text: string) => {
    const key = 'notes_content';
    const cleanText = text.trim();
    if (!cleanText) return;

    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(key, (result) => {
        const currentNote = result[key] || '';
        const updated = `${currentNote}\n- ${cleanText}`;
        chrome.storage.local.set({ [key]: updated });
      });
    } else {
      const localKey = `chrome_mock_${key}`;
      const currentNote = localStorage.getItem(localKey) ? JSON.parse(localStorage.getItem(localKey)!) : '';
      const updated = `${currentNote}\n- ${cleanText}`;
      localStorage.setItem(localKey, JSON.stringify(updated));
      window.dispatchEvent(
        new CustomEvent('mock_storage_changed', {
          detail: { key, newValue: updated },
        })
      );
    }
  };

  // Dock toggles to update visibility settings
  const activeWidgets = {
    todo: settings.widgetsVisible.todo,
    notes: settings.widgetsVisible.notes,
    calendar: settings.widgetsVisible.calendar,
    weather: settings.widgetsVisible.weather,
    bookmarks: settings.widgetsVisible.bookmarks,
  };

  const handleToggleWidget = (name: 'todo' | 'notes' | 'calendar' | 'weather' | 'bookmarks') => {
    updateWidgetVisibility(name, !settings.widgetsVisible[name]);
  };

  // Grid Stagger Animation Constants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { 
      opacity: 1, 
      y: 0,
      transition: {
        type: 'spring' as const,
        stiffness: 110,
        damping: 14
      }
    },
  };

  return (
    <div className="relative w-screen min-h-screen overflow-x-hidden overflow-y-auto bg-black flex flex-col items-center">
      {/* Background Wallpaper */}
      <Wallpaper />

      {/* Main Content Layout Container */}
      <main className={`w-full flex-1 flex flex-col items-center justify-start relative z-10 ${
        settings.dockPosition === 'left' ? 'pl-24 pr-6 sm:pl-28 pt-16 pb-16' :
        settings.dockPosition === 'right' ? 'pr-24 pl-6 sm:pr-28 pt-16 pb-16' :
        'px-6 pt-16 pb-44'
      }`}>
        
        {/* Dynamic Clock & Greeting */}
        {settings.widgetsVisible.clock && (
          <div className="mb-12">
            <Clock />
          </div>
        )}

        {/* Floating Quick Search Bar Button */}
        {settings.widgetsVisible.search && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 100, damping: 15 }}
            onClick={() => setIsSearchOpen(true)}
            className="
              liquid-glass px-4 py-2.5 rounded-2xl w-full max-w-md flex items-center justify-between
              cursor-pointer border border-white/5 hover:border-white/15 hover:bg-white/[0.04]
              transition-all duration-300 shadow-glass-outer mb-12 select-none group
            "
          >
            <div className="flex items-center gap-2.5 text-white/40 group-hover:text-white/60 transition-colors">
              <Search size={16} />
              <span className="text-xs font-semibold tracking-wide">Search or run command...</span>
            </div>
            <div className="flex items-center gap-1">
              <kbd className="text-[10px] font-bold text-white/30 bg-white/5 px-1.5 py-0.5 rounded border border-white/10 group-hover:border-white/20 transition-all">Ctrl</kbd>
              <span className="text-[10px] text-white/30 font-bold">+</span>
              <kbd className="text-[10px] font-bold text-white/30 bg-white/5 px-1.5 py-0.5 rounded border border-white/10 group-hover:border-white/20 transition-all">K</kbd>
            </div>
          </motion.div>
        )}

        {/* Dashboard Widgets Staggered Grid */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl w-full mx-auto"
        >
          {/* Column 1 items */}
          {settings.widgetsVisible.weather && (
            <motion.div variants={itemVariants} className="w-full">
              <Weather />
            </motion.div>
          )}

          {settings.widgetsVisible.bookmarks && (
            <motion.div variants={itemVariants} className="w-full">
              <Bookmarks />
            </motion.div>
          )}

          {/* Column 2 items */}
          {settings.widgetsVisible.todo && (
            <motion.div variants={itemVariants} className="w-full">
              <TodoList />
            </motion.div>
          )}

          {settings.widgetsVisible.notes && (
            <motion.div variants={itemVariants} className="w-full">
              <Notes />
            </motion.div>
          )}

          {/* Column 3 items */}
          {settings.widgetsVisible.calendar && (
            <motion.div variants={itemVariants} className="w-full">
              <Calendar />
            </motion.div>
          )}
        </motion.div>

      </main>

      {/* Floating System Dock */}
      <Dock 
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        activeWidgets={activeWidgets}
        toggleWidget={handleToggleWidget}
      />

      {/* Raycast Search Modal */}
      <SearchBar 
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onAddTodoDirectly={handleAddTodoDirectly}
        onAddNoteDirectly={handleAddNoteDirectly}
      />

      {/* visionOS Settings Drawer */}
      <SettingsDrawer 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
};

// Main entry wrapper injecting settings context
export const App: React.FC = () => {
  return (
    <SettingsProvider>
      <AppContent />
    </SettingsProvider>
  );
};

export default App;
