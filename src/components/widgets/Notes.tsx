import React, { useState, useEffect } from 'react';
import { useChromeStorage } from '../../hooks/useChromeStorage';
import { GlassCard } from '../base/GlassCard';
import { Check } from 'lucide-react';

export const Notes: React.FC = () => {
  const [noteText, setNoteText] = useChromeStorage<string>('notes_content', 
    `## Notes\n- Press Ctrl+K to open Raycast search.\n- Use the bottom Dock to toggle views.\n- Customize themes and glass layers in Settings.`
  );
  
  const [savingStatus, setSavingStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  // Debounced status effect
  useEffect(() => {
    if (savingStatus === 'saving') {
      const timer = setTimeout(() => {
        setSavingStatus('saved');
      }, 500);
      return () => clearTimeout(timer);
    } else if (savingStatus === 'saved') {
      const timer = setTimeout(() => {
        setSavingStatus('idle');
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [savingStatus]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setNoteText(e.target.value);
    setSavingStatus('saving');
  };

  return (
    <GlassCard className="h-full flex flex-col justify-between min-h-[220px] max-h-[300px]">
      {/* Header */}
      <div className="flex justify-between items-center mb-3 select-none">
        <div className="flex items-center gap-2">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-white/40 font-display">
              Scratchpad
            </span>
            <h2 className="text-lg font-bold text-white leading-tight flex items-center gap-1.5">
              Quick Notes
            </h2>
          </div>
        </div>

        {/* Dynamic Saving Indicator */}
        <div className="text-[10px] font-semibold flex items-center gap-1 transition-all duration-300">
          {savingStatus === 'saving' && (
            <span className="text-white/40 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-ping" />
              Saving...
            </span>
          )}
          {savingStatus === 'saved' && (
            <span className="text-emerald-400 flex items-center gap-0.5">
              <Check size={11} />
              Saved
            </span>
          )}
          {savingStatus === 'idle' && (
            <span className="text-white/20 flex items-center gap-1">
              Autosaved
            </span>
          )}
        </div>
      </div>

      {/* Textarea note editor */}
      <div className="flex-1 relative">
        <textarea
          value={noteText}
          onChange={handleChange}
          placeholder="Jot down details here..."
          className="
            w-full h-full min-h-[140px] max-h-[200px] bg-transparent text-xs text-white/90 placeholder-white/30
            outline-none resize-none font-mono leading-relaxed custom-scrollbar p-1
          "
          style={{
            lineHeight: '1.6'
          }}
        />
      </div>
    </GlassCard>
  );
};

export default Notes;
