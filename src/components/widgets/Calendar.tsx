import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { useChromeStorage } from '../../hooks/useChromeStorage';
import { GlassCard } from '../base/GlassCard';

interface CalendarEvent {
  id: string;
  dateStr: string; // YYYY-MM-DD
  title: string;
}

export const Calendar: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  
  const [events, setEvents] = useChromeStorage<CalendarEvent[]>('calendar_events', [
    { id: '1', dateStr: new Date().toISOString().split('T')[0], title: 'Pair Programming review' },
    { id: '2', dateStr: new Date().toISOString().split('T')[0], title: 'Refine Specular lighting' }
  ]);
  const [newEventTitle, setNewEventTitle] = useState('');

  // Date maths
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Change Month
  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };
  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Generate calendar grid days
  const calendarDays = [];
  // Empty slots for start of month
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDays.push(null);
  }
  // Days of the month
  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push(new Date(year, month, i));
  }

  const selectedDateStr = selectedDate.toISOString().split('T')[0];
  const dayEvents = events.filter((e) => e.dateStr === selectedDateStr);

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim()) return;

    const newEvent: CalendarEvent = {
      id: Date.now().toString(),
      dateStr: selectedDateStr,
      title: newEventTitle.trim()
    };

    setEvents([...events, newEvent]);
    setNewEventTitle('');
  };

  const handleDeleteEvent = (id: string) => {
    setEvents(events.filter((e) => e.id !== id));
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const isSelected = (date: Date) => {
    return (
      date.getDate() === selectedDate.getDate() &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getFullYear() === selectedDate.getFullYear()
    );
  };

  return (
    <GlassCard className="h-full flex flex-col justify-between min-h-[220px] max-h-[300px]">
      <div className="flex justify-between items-center mb-2 select-none">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-white/40 font-display">
            Schedule
          </span>
          <h2 className="text-lg font-bold text-white leading-tight">
            Calendar
          </h2>
        </div>

        {/* Month Selector Buttons */}
        <div className="flex items-center gap-1">
          <button onClick={prevMonth} className="p-1 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-all">
            <ChevronLeft size={14} />
          </button>
          <span className="text-xs font-bold text-white/80 w-20 text-center font-display">
            {monthNames[month].slice(0, 3)} {year}
          </span>
          <button onClick={nextMonth} className="p-1 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-all">
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-2 gap-3 items-stretch max-h-[190px]">
        {/* Left Side: Calendar Grid */}
        <div className="flex flex-col justify-between text-[10px] select-none">
          <div className="grid grid-cols-7 gap-0.5 font-bold text-white/40 text-center uppercase mb-1">
            <span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span>
          </div>
          <div className="grid grid-cols-7 gap-1 flex-1 items-center text-center">
            {calendarDays.map((day, idx) => {
              if (!day) return <div key={`empty-${idx}`} />;
              const activeToday = isToday(day);
              const activeSelected = isSelected(day);

              return (
                <button
                  key={idx}
                  onClick={() => setSelectedDate(day)}
                  className={`
                    w-5 h-5 rounded-full flex items-center justify-center font-semibold transition-all duration-150
                    ${activeToday ? 'bg-white/20 text-white border border-white/30' : ''}
                    ${activeSelected ? '!bg-accent !text-white' : 'text-white/60 hover:text-white hover:bg-white/5'}
                  `}
                >
                  {day.getDate()}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side: Agenda & Event Planner */}
        <div className="flex flex-col justify-between max-h-[175px]">
          {/* Selected day events */}
          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-1 mb-2">
            <div className="text-[10px] font-bold text-white/35 uppercase border-b border-white/5 pb-1 mb-1">
              Events for {selectedDate.getDate()} {monthNames[month].slice(0, 3)}
            </div>
            
            <AnimatePresence initial={false}>
              {dayEvents.map((evt) => (
                <motion.div
                  key={evt.id}
                  initial={{ opacity: 0, x: 5 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -5 }}
                  className="flex items-center justify-between p-1.5 rounded-lg bg-white/5 border border-white/5 group"
                >
                  <span className="text-[10px] text-white/80 font-medium truncate max-w-[70px]">
                    {evt.title}
                  </span>
                  <button
                    onClick={() => handleDeleteEvent(evt.id)}
                    className="opacity-0 group-hover:opacity-100 text-white/40 hover:text-rose-400 p-0.5 rounded transition-all duration-150"
                  >
                    <Trash2 size={10} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>

            {dayEvents.length === 0 && (
              <div className="text-[10px] text-center text-white/20 py-4 italic">
                No events scheduled
              </div>
            )}
          </div>

          {/* Add event form */}
          <form onSubmit={handleAddEvent} className="flex gap-1">
            <input
              type="text"
              placeholder="Add event..."
              value={newEventTitle}
              onChange={(e) => setNewEventTitle(e.target.value)}
              className="
                flex-1 bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-[10px] text-white placeholder-white/30
                outline-none transition-all duration-150 focus:border-accent/40
              "
            />
            <button
              type="submit"
              className="p-1.5 rounded-lg bg-white/10 border border-white/15 text-white/60 hover:text-white hover:bg-white/25 transition-all"
            >
              <Plus size={10} />
            </button>
          </form>
        </div>
      </div>
    </GlassCard>
  );
};

export default Calendar;
