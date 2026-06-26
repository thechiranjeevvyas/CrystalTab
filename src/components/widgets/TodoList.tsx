import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, CheckCircle2, Circle } from 'lucide-react';
import { useChromeStorage } from '../../hooks/useChromeStorage';
import { GlassCard } from '../base/GlassCard';
import { GlassButton } from '../base/GlassButton';

interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
}

export const TodoList: React.FC = () => {
  const [todos, setTodos] = useChromeStorage<TodoItem[]>('todo_items', [
    { id: '1', text: 'Design Liquid Glass layers', completed: true },
    { id: '2', text: 'Build magnifying Dock component', completed: true },
    { id: '3', text: 'Complete Raycast command search bar', completed: false },
    { id: '4', text: 'Add visionOS settings panel', completed: false }
  ]);
  const [newTodo, setNewTodo] = useState('');

  const addTodo = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!newTodo.trim()) return;

    const newItem: TodoItem = {
      id: Date.now().toString(),
      text: newTodo.trim(),
      completed: false,
    };

    setTodos([...todos, newItem]);
    setNewTodo('');
  };

  const toggleTodo = (id: string) => {
    setTodos(
      todos.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter((t) => t.id !== id));
  };

  const completedCount = todos.filter((t) => t.completed).length;

  return (
    <GlassCard className="h-full flex flex-col justify-between min-h-[220px] max-h-[300px]">
      {/* Header */}
      <div className="flex justify-between items-center mb-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-white/40 font-display">
            Productivity
          </span>
          <h2 className="text-lg font-bold text-white leading-tight">
            Todo List
          </h2>
        </div>
        <span className="text-xs font-semibold px-2 py-0.5 rounded-lg bg-white/5 border border-white/15 text-white/60">
          {completedCount}/{todos.length} Done
        </span>
      </div>

      {/* List Container */}
      <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 mb-3 space-y-1.5 max-h-[170px]">
        <AnimatePresence initial={false}>
          {todos.map((todo) => (
            <motion.div
              key={todo.id}
              initial={{ opacity: 0, height: 0, y: -4 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: 4 }}
              transition={{ type: 'spring', damping: 18, stiffness: 200 }}
              className={`
                flex items-center justify-between p-2 rounded-xl group border
                transition-all duration-200 select-none
                ${todo.completed 
                  ? 'bg-white/[0.02] border-white/5 opacity-60' 
                  : 'bg-white/5 border-white/10 hover:border-white/20'}
              `}
            >
              <div 
                onClick={() => toggleTodo(todo.id)}
                className="flex items-center gap-2.5 flex-1 cursor-pointer"
              >
                <button className="text-white/40 hover:text-white transition-colors duration-150">
                  {todo.completed ? (
                    <CheckCircle2 size={16} className="text-accent" />
                  ) : (
                    <Circle size={16} />
                  )}
                </button>
                <span className={`text-xs font-medium text-white/95 truncate max-w-[160px] ${todo.completed ? 'line-through text-white/30' : ''}`}>
                  {todo.text}
                </span>
              </div>

              {/* Action Buttons */}
              <button 
                onClick={() => deleteTodo(todo.id)}
                className="opacity-0 group-hover:opacity-100 text-white/40 hover:text-rose-400 p-1 rounded-md hover:bg-white/5 transition-all duration-150"
              >
                <Trash2 size={12} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {todos.length === 0 && (
          <div className="text-center py-6 text-xs text-white/30 font-medium">
            No tasks found. Add one below!
          </div>
        )}
      </div>

      {/* Input Form */}
      <form onSubmit={addTodo} className="flex gap-2">
        <input
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          placeholder="New task..."
          className="
            flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder-white/35
            outline-none transition-all duration-200 focus:border-accent/40 focus:bg-white/[0.08]
          "
        />
        <GlassButton
          type="submit"
          className="p-2 !rounded-xl"
        >
          <Plus size={14} className="text-white" />
        </GlassButton>
      </form>
    </GlassCard>
  );
};

export default TodoList;
