import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Globe } from 'lucide-react';
import { useChromeStorage } from '../../hooks/useChromeStorage';
import { GlassCard } from '../base/GlassCard';
import { GlassButton } from '../base/GlassButton';

interface Shortcut {
  id: string;
  title: string;
  url: string;
}

export const Bookmarks: React.FC = () => {
  const [topSites, setTopSites] = useState<chrome.topSites.MostVisitedURL[]>([]);
  const [customShortcuts, setCustomShortcuts] = useChromeStorage<Shortcut[]>('custom_shortcuts', [
    { id: '1', title: 'ChatGPT', url: 'https://chatgpt.com' },
    { id: '2', title: 'Claude', url: 'https://claude.ai' },
    { id: '3', title: 'Gemini', url: 'https://gemini.google.com' },
    { id: '4', title: 'Perplexity', url: 'https://www.perplexity.ai' },
  ]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');

  // Fetch top sites from chrome API
  useEffect(() => {
    if (typeof chrome !== 'undefined' && chrome.topSites && chrome.topSites.get) {
      chrome.topSites.get((sites) => {
        // Take top 4 most visited sites
        setTopSites(sites.slice(0, 4));
      });
    }
  }, []);

  const handleAddShortcut = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newUrl.trim()) return;

    let formattedUrl = newUrl.trim();
    if (!/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = `https://${formattedUrl}`;
    }

    const newShortcut: Shortcut = {
      id: Date.now().toString(),
      title: newTitle.trim(),
      url: formattedUrl
    };

    setCustomShortcuts([...customShortcuts, newShortcut]);
    setNewTitle('');
    setNewUrl('');
    setShowAddForm(false);
  };

  const handleDeleteShortcut = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent launching url
    setCustomShortcuts(customShortcuts.filter((s) => s.id !== id));
  };

  // Get site favicon URL helper
  const getFaviconUrl = (urlStr: string) => {
    try {
      const url = new URL(urlStr);
      return `https://www.google.com/s2/favicons?domain=${url.hostname}&sz=32`;
    } catch {
      return '';
    }
  };

  return (
    <GlassCard className="h-full flex flex-col justify-between min-h-[220px] max-h-[300px]">
      {/* Header */}
      <div className="flex justify-between items-center mb-2 select-none">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-white/40 font-display">
            Favorites
          </span>
          <h2 className="text-lg font-bold text-white leading-tight">
            Launchpad
          </h2>
        </div>
        
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="text-white/40 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-all duration-200"
          title="Add Custom Shortcut"
        >
          {showAddForm ? <X size={14} /> : <Plus size={14} />}
        </button>
      </div>

      {/* Main Grid Area */}
      <div className="flex-1 relative overflow-hidden max-h-[200px]">
        <AnimatePresence mode="wait">
          {showAddForm ? (
            /* Add Shortcut Form */
            <motion.form
              key="add-form"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onSubmit={handleAddShortcut}
              className="space-y-2 py-2 flex flex-col justify-between h-full"
            >
              <div className="space-y-1.5">
                <input
                  type="text"
                  placeholder="Shortcut Title (e.g. GitHub)"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="
                    w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xs text-white placeholder-white/30
                    outline-none transition-all duration-150 focus:border-accent/40
                  "
                  required
                />
                <input
                  type="text"
                  placeholder="URL (e.g. github.com)"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  className="
                    w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xs text-white placeholder-white/30
                    outline-none transition-all duration-150 focus:border-accent/40
                  "
                  required
                />
              </div>
              <GlassButton type="submit" className="w-full py-1 text-xs font-semibold">
                Add Shortcut
              </GlassButton>
            </motion.form>
          ) : (
            /* Bookmarks / Most Visited list */
            <motion.div
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-4 gap-2.5 h-full items-center p-0.5 overflow-y-auto custom-scrollbar"
            >
              {/* Combine Top Sites and Custom Shortcuts */}
              {[...topSites.map(site => ({ id: site.url, title: site.title, url: site.url, isTopSite: true })), ...customShortcuts].slice(0, 8).map((shortcut) => (
                <div
                  key={shortcut.id}
                  onClick={() => window.open(shortcut.url, '_blank')}
                  className="
                    flex flex-col items-center justify-center p-2 rounded-xl cursor-pointer relative group
                    border border-white/5 hover:border-accent/30 bg-white/[0.03] hover:bg-accent/10 transition-all duration-200
                    h-[66px] w-full text-center overflow-hidden
                  "
                >
                  {/* Shortcut icon */}
                  <div className="w-6 h-6 rounded-lg bg-white/5 flex items-center justify-center mb-1 overflow-hidden transition-transform duration-200 group-hover:scale-105">
                    {getFaviconUrl(shortcut.url) ? (
                      <img
                        src={getFaviconUrl(shortcut.url)}
                        alt=""
                        onError={(e) => {
                          // Fallback to Globe icon if image fails to load
                          e.currentTarget.style.display = 'none';
                          e.currentTarget.parentElement?.querySelector('svg')?.removeAttribute('class');
                        }}
                        className="w-4 h-4 object-contain"
                      />
                    ) : null}
                    <Globe size={12} className="text-white/40 hidden" />
                  </div>

                  {/* Title overlay */}
                  <span className="text-[10px] font-semibold text-white/70 group-hover:text-white truncate max-w-full font-display">
                    {shortcut.title || 'Link'}
                  </span>

                  {/* Delete Badge (Only for custom ones) */}
                  {!(shortcut as any).isTopSite && (
                    <button
                      onClick={(e) => handleDeleteShortcut(shortcut.id, e)}
                      className="
                        absolute -top-1 -right-1 p-0.5 rounded-full bg-black/60 border border-white/10
                        text-white/40 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-20
                      "
                    >
                      <X size={8} />
                    </button>
                  )}
                </div>
              ))}

              {customShortcuts.length === 0 && topSites.length === 0 && (
                <div className="col-span-4 text-center text-xs text-white/30 py-6 italic font-medium">
                  No bookmarks. Click + to add.
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </GlassCard>
  );
};

export default Bookmarks;
