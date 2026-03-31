import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Home, Package, Clock, ShieldAlert, Settings, Menu, X } from 'lucide-react';

interface FluidMenuProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function FluidMenu({ activeTab, onTabChange }: FluidMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { id: 'mirror', icon: Home, label: 'Mirror' },
    { id: 'pantry', icon: Package, label: 'Pantry' },
    { id: 'timeline', icon: Clock, label: 'Timeline' },
    { id: 'zen', icon: ShieldAlert, label: 'Zen' },
  ];

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="absolute bottom-20 left-1/2 -translate-x-1/2 flex gap-4 p-4 glass glow-mint"
          >
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  onTabChange(item.id);
                  setIsOpen(false);
                }}
                className={`p-3 rounded-full transition-all ${
                  activeTab === item.id 
                    ? 'bg-neon-mint text-obsidian scale-110' 
                    : 'text-white/60 hover:text-white hover:bg-white/10'
                }`}
              >
                <item.icon size={20} />
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-16 h-16 rounded-full glass glow-mint flex items-center justify-center text-neon-mint hover:scale-105 active:scale-95 transition-transform"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>
    </div>
  );
}
