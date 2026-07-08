import React, { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Sun, 
  Moon, 
  Sparkles, 
  Upload, 
  RotateCcw, 
  Eye, 
  EyeOff, 
  Layout, 
  Sliders,
  Palette,
  Image as ImageIcon
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { GlassButton } from './base/GlassButton';

interface SettingsProps {
  isOpen: boolean;
  onClose: () => void;
}

const PRESET_ACCENTS = [
  { name: 'Purple Neon', color: '#8a2be2' },
  { name: 'Electric Blue', color: '#00d2ff' },
  { name: 'Emerald Forest', color: '#00f2fe' },
  { name: 'Rose Gold', color: '#ff007f' },
  { name: 'Nothing Grey', color: '#fafafa' },
];

const PRESET_WALLPAPERS = [
  { id: 'default-gradient', name: 'Liquid Glass Mesh' },
  { id: 'aurora-borealis', name: 'Aurora Borealis' },
  { id: 'tahoe-sunset', name: 'Tahoe Sunset' },
  { id: 'obsidian-noir', name: 'Obsidian Noir' },
];

export const Settings: React.FC<SettingsProps> = ({ isOpen, onClose }) => {
  const { settings, updateSettings, updateWidgetVisibility, resetSettings } = useSettings();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle custom wallpaper uploads with optimization/compression
  const handleWallpaperUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;
            
            // Limit resolution to 1920px width/height for fast loading & storage compliance
            const maxDimension = 1920;
            if (width > maxDimension || height > maxDimension) {
              if (width > height) {
                height = Math.round((height * maxDimension) / width);
                width = maxDimension;
              } else {
                width = Math.round((width * maxDimension) / height);
                height = maxDimension;
              }
            }
            
            canvas.width = width;
            canvas.height = height;
            
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(img, 0, 0, width, height);
              // Export as compressed jpeg (quality: 0.75) for small storage footprint
              const compressedBase64 = canvas.toDataURL('image/jpeg', 0.75);
              updateSettings({ wallpaper: compressedBase64 });
            } else {
              updateSettings({ wallpaper: reader.result as string });
            }
          };
          img.src = reader.result;
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end select-none">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45 backdrop-blur-[4px]"
          />

          {/* Settings Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 220 }}
            className="
              liquid-glass noise-overlay w-96 h-[96vh] rounded-3xl fixed right-4 top-[2vh] z-10 
              flex flex-col border border-white/10 shadow-glass-deep p-6 overflow-hidden
            "
          >
            {/* Header */}
            <div className="flex-shrink-0 flex justify-between items-center border-b border-white/10 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-accent" />
                <h2 className="text-xl font-bold text-white tracking-tight">Preferences</h2>
              </div>
              <button 
                onClick={onClose}
                className="text-white/40 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-all"
              >
                <X size={16} />
              </button>
            </div>

            {/* Scrollable Contents */}
            <div className="flex-1 overflow-y-auto pr-1 pb-8 space-y-5 custom-scrollbar">
              
              {/* Category: Theme & Colors */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-white/40 flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5" /> Appearance
                </h3>
                
                {/* Theme toggle */}
                <div className="flex justify-between items-center bg-white/5 border border-white/5 p-3 rounded-2xl">
                  <span className="text-xs font-bold text-white/80">Color Theme</span>
                  <div className="flex gap-1.5 bg-black/25 p-1 rounded-xl">
                    <button
                      onClick={() => updateSettings({ theme: 'dark' })}
                      className={`p-1.5 rounded-lg transition-all ${settings.theme === 'dark' ? 'bg-white/10 text-white shadow-sm' : 'text-white/40 hover:text-white/80'}`}
                    >
                      <Moon size={14} />
                    </button>
                    <button
                      onClick={() => updateSettings({ theme: 'light' })}
                      className={`p-1.5 rounded-lg transition-all ${settings.theme === 'light' ? 'bg-white/10 text-white shadow-sm' : 'text-white/40 hover:text-white/80'}`}
                    >
                      <Sun size={14} />
                    </button>
                  </div>
                </div>

                {/* Accent presets */}
                <div className="bg-white/5 border border-white/5 p-3 rounded-2xl space-y-2">
                  <span className="text-xs font-bold text-white/80 block">Accent Color</span>
                  <div className="flex flex-wrap gap-2">
                    {PRESET_ACCENTS.map((preset) => (
                      <button
                        key={preset.color}
                        onClick={() => updateSettings({ accentColor: preset.color })}
                        style={{ backgroundColor: preset.color }}
                        className={`w-6 h-6 rounded-full border transition-all ${settings.accentColor === preset.color ? 'ring-2 ring-white border-transparent scale-110' : 'border-white/20 hover:scale-105'}`}
                        title={preset.name}
                      />
                    ))}
                    {/* Custom Color Input */}
                    <div className="w-6 h-6 rounded-full border border-white/20 overflow-hidden relative cursor-pointer flex items-center justify-center hover:scale-105">
                      <input
                        type="color"
                        value={settings.accentColor}
                        onChange={(e) => updateSettings({ accentColor: e.target.value })}
                        className="absolute inset-0 opacity-0 w-full h-full cursor-pointer scale-[1.5]"
                      />
                      <Sparkles size={10} className="text-white/60 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Glass controls */}
                <div className="bg-white/5 border border-white/5 p-3 rounded-2xl space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold text-white/80">
                    <span>Glass Opacity</span>
                    <span className="text-white/40">{settings.glassIntensity}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="90"
                    value={settings.glassIntensity}
                    onChange={(e) => updateSettings({ glassIntensity: parseInt(e.target.value) })}
                    className="w-full accent-accent h-1 bg-white/10 rounded-lg cursor-pointer appearance-none"
                  />

                  <div className="flex justify-between items-center text-xs font-bold text-white/80 mt-2">
                    <span>Glass Blur</span>
                    <span className="text-white/40">{settings.blurAmount}px</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="40"
                    value={settings.blurAmount}
                    onChange={(e) => updateSettings({ blurAmount: parseInt(e.target.value) })}
                    className="w-full accent-accent h-1 bg-white/10 rounded-lg cursor-pointer appearance-none"
                  />
                </div>
              </div>

              {/* Category: Wallpaper */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-white/40 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5" /> Desktop Backdrop
                </h3>
                
                <div className="bg-white/5 border border-white/5 p-3 rounded-2xl space-y-3">
                  {/* Select Predefined */}
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-white/80">Preset Backgrounds</span>
                    <select
                      value={settings.wallpaper.startsWith('data:') ? 'custom' : settings.wallpaper}
                      onChange={(e) => {
                        if (e.target.value !== 'custom') {
                          updateSettings({ wallpaper: e.target.value });
                        }
                      }}
                      className="
                        w-full bg-black/45 text-xs text-white/80 rounded-xl px-2.5 py-2 outline-none
                        border border-white/10 transition-colors focus:border-accent/40
                      "
                    >
                      {PRESET_WALLPAPERS.map((wp) => (
                        <option key={wp.id} value={wp.id}>
                          {wp.name}
                        </option>
                      ))}
                      {settings.wallpaper.startsWith('data:') && (
                        <option value="custom">Custom Uploaded Image</option>
                      )}
                    </select>
                  </div>

                  {/* Custom File Upload */}
                  <div className="flex flex-col gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png, image/jpeg, image/jpg, image/webp"
                      onChange={handleWallpaperUpload}
                      className="hidden"
                    />
                    <div className="flex gap-2">
                      <GlassButton
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full py-1.5 text-xs font-bold flex items-center justify-center gap-1.5"
                      >
                        <Upload size={12} />
                        Upload Wallpaper
                      </GlassButton>
                      
                      {settings.wallpaper !== 'default-gradient' && (
                        <button
                          onClick={() => {
                            updateSettings({
                              wallpaper: 'default-gradient',
                              wallpaperBlur: 0,
                              wallpaperBrightness: 70,
                              wallpaperOverlayOpacity: 20,
                              wallpaperPosition: 'cover'
                            });
                          }}
                          className="
                            flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold
                            text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/15
                            border border-rose-500/20 rounded-xl transition-all cursor-pointer
                          "
                          title="Reset to default"
                        >
                          <RotateCcw size={12} />
                        </button>
                      )}
                    </div>

                    {/* Uploaded Wallpaper Preview */}
                    {(settings.wallpaper.startsWith('data:') || settings.wallpaper.startsWith('http') || settings.wallpaper.startsWith('blob:')) && (
                      <div className="relative w-full h-24 rounded-xl overflow-hidden border border-white/10 mt-1 bg-black/45">
                        <img 
                          src={settings.wallpaper} 
                          className="w-full h-full object-cover" 
                          alt="Wallpaper Preview" 
                        />
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center pointer-events-none">
                          <span className="text-[10px] font-semibold text-white/80 bg-black/60 px-2 py-1 rounded-md backdrop-blur-sm">
                            Custom Image Active
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Wallpaper Blur/Brightness/Position/Overlay */}
                  <div className="space-y-3 border-t border-white/5 pt-3 mt-2">
                    <div className="flex justify-between items-center text-xs font-bold text-white/80">
                      <span>Background Blur</span>
                      <span className="text-white/40">{settings.wallpaperBlur}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="40"
                      value={settings.wallpaperBlur}
                      onChange={(e) => updateSettings({ wallpaperBlur: parseInt(e.target.value) })}
                      className="w-full accent-accent h-1 bg-white/10 rounded-lg cursor-pointer appearance-none"
                    />

                    <div className="flex justify-between items-center text-xs font-bold text-white/80 mt-1">
                      <span>Background Brightness</span>
                      <span className="text-white/40">{settings.wallpaperBrightness}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={settings.wallpaperBrightness}
                      onChange={(e) => updateSettings({ wallpaperBrightness: parseInt(e.target.value) })}
                      className="w-full accent-accent h-1 bg-white/10 rounded-lg cursor-pointer appearance-none"
                    />

                    <div className="flex justify-between items-center text-xs font-bold text-white/80 mt-1">
                      <span>Background Overlay Opacity</span>
                      <span className="text-white/40">{settings.wallpaperOverlayOpacity ?? 20}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={settings.wallpaperOverlayOpacity ?? 20}
                      onChange={(e) => updateSettings({ wallpaperOverlayOpacity: parseInt(e.target.value) })}
                      className="w-full accent-accent h-1 bg-white/10 rounded-lg cursor-pointer appearance-none"
                    />

                    <div className="flex justify-between items-center mt-1">
                      <span className="text-xs font-bold text-white/80">Background Position</span>
                      <select
                        value={settings.wallpaperPosition || 'cover'}
                        onChange={(e) => updateSettings({ wallpaperPosition: e.target.value as 'cover' | 'contain' })}
                        className="
                          bg-black/45 text-xs text-white/80 rounded-xl px-2.5 py-1 outline-none
                          border border-white/10 transition-colors focus:border-accent/40
                        "
                      >
                        <option value="cover">Cover (Fill Screen)</option>
                        <option value="contain">Contain (Fit Image)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Category: System preferences */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-white/40 flex items-center gap-1.5">
                  <Layout className="w-3.5 h-3.5" /> Dashboard Options
                </h3>

                <div className="bg-white/5 border border-white/5 p-3 rounded-2xl space-y-3">
                  {/* Greeting Text */}
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-white/80">User Greeting Name</span>
                    <input
                      type="text"
                      value={settings.greeting}
                      onChange={(e) => updateSettings({ greeting: e.target.value })}
                      placeholder="e.g. Staff Engineer"
                      className="
                        w-full bg-black/45 text-xs text-white/80 rounded-xl px-2.5 py-1.5 outline-none
                        border border-white/10 transition-colors focus:border-accent/40
                      "
                    />
                  </div>

                  {/* Weather Location */}
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-white/80">Weather Location</span>
                    <input
                      type="text"
                      value={settings.weatherLocation}
                      onChange={(e) => updateSettings({ weatherLocation: e.target.value })}
                      placeholder="e.g. Cupertino"
                      className="
                        w-full bg-black/45 text-xs text-white/80 rounded-xl px-2.5 py-1.5 outline-none
                        border border-white/10 transition-colors focus:border-accent/40
                      "
                    />
                  </div>

                  {/* Search Engine */}
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-white/80">Search Engine</span>
                    <select
                      value={settings.searchEngine}
                      onChange={(e) => updateSettings({ searchEngine: e.target.value as any })}
                      className="
                        bg-black/45 text-xs text-white/80 rounded-xl px-2.5 py-1 outline-none
                        border border-white/10 transition-colors focus:border-accent/40
                      "
                    >
                      <option value="google">Google</option>
                      <option value="duckduckgo">DuckDuckGo</option>
                      <option value="bing">Bing</option>
                    </select>
                  </div>

                  {/* Dock alignment */}
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-white/80">Dock Position</span>
                    <select
                      value={settings.dockPosition}
                      onChange={(e) => updateSettings({ dockPosition: e.target.value as any })}
                      className="
                        bg-black/45 text-xs text-white/80 rounded-xl px-2.5 py-1 outline-none
                        border border-white/10 transition-colors focus:border-accent/40
                      "
                    >
                      <option value="bottom">Bottom Center</option>
                      <option value="left">Left Wing</option>
                      <option value="right">Right Wing</option>
                    </select>
                  </div>

                  {/* Clock Format */}
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-white/80">Time Format</span>
                    <div className="flex gap-1.5 bg-black/25 p-1 rounded-xl text-[10px] font-semibold">
                      <button
                        onClick={() => updateSettings({ clockFormat: '12h' })}
                        className={`px-2 py-1 rounded-lg transition-all ${settings.clockFormat === '12h' ? 'bg-white/10 text-white' : 'text-white/40'}`}
                      >
                        12h
                      </button>
                      <button
                        onClick={() => updateSettings({ clockFormat: '24h' })}
                        className={`px-2 py-1 rounded-lg transition-all ${settings.clockFormat === '24h' ? 'bg-white/10 text-white' : 'text-white/40'}`}
                      >
                        24h
                      </button>
                    </div>
                  </div>

                  {/* Animation Speed */}
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-white/80">Animation Speed</span>
                    <select
                      value={settings.animationSpeed}
                      onChange={(e) => updateSettings({ animationSpeed: e.target.value as any })}
                      className="
                        bg-black/45 text-xs text-white/80 rounded-xl px-2.5 py-1 outline-none
                        border border-white/10 transition-colors focus:border-accent/40
                      "
                    >
                      <option value="slow">Organic (Slow)</option>
                      <option value="normal">Default</option>
                      <option value="fast">Snappy (Fast)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Category: Widget Visibility */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-white/40 flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5" /> Widget Layout Grid
                </h3>
                
                <div className="bg-white/5 border border-white/5 p-3 rounded-2xl grid grid-cols-2 gap-2 text-xs font-medium text-white/70">
                  {Object.entries(settings.widgetsVisible).map(([widget, isVisible]) => (
                    <button
                      key={widget}
                      onClick={() => updateWidgetVisibility(widget as any, !isVisible)}
                      className={`
                        flex items-center gap-2 p-2 rounded-xl border text-left capitalize transition-all
                        ${isVisible 
                          ? 'bg-accent/15 border-accent/20 text-white font-semibold' 
                          : 'bg-black/20 border-white/5 text-white/30'}
                      `}
                    >
                      {isVisible ? <Eye size={12} /> : <EyeOff size={12} />}
                      <span>{widget.replace(/([A-Z])/g, ' $1')}</span>
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Footer Reset button */}
            <div className="flex-shrink-0 border-t border-white/10 pt-4 mt-4 flex items-center justify-between">
              <span className="text-[10px] font-semibold text-white/20">Version 1.0.0 (Staff Extension)</span>
              <button 
                onClick={resetSettings}
                className="
                  flex items-center gap-1 text-[10px] font-bold text-rose-400 hover:text-rose-300
                  bg-rose-500/10 hover:bg-rose-500/20 px-2.5 py-1.5 rounded-xl border border-rose-500/20
                  transition-all duration-150 cursor-pointer
                "
              >
                <RotateCcw size={10} />
                Reset Config
              </button>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default Settings;
