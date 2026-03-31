import React from 'react';
import { motion } from 'motion/react';
import { HealthData } from '../types';

export default function FloatingMacroCounter({ healthData }: { healthData: HealthData }) {
  const macros = healthData.lastMeal?.macros || { p: 0, c: 0, f: 0 };
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="absolute top-4 right-4 glass p-4 border-neon-mint/20 z-10 w-48"
    >
      <h4 className="text-[10px] uppercase tracking-widest text-white/40 mb-3">Real-time Macros</h4>
      <div className="space-y-3">
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] text-white/60">
            <span>PROTEIN</span>
            <span>{healthData.proteinGoal}%</span>
          </div>
          <div className="h-1 bg-white/5 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${healthData.proteinGoal}%` }}
              className="h-full bg-neon-mint shadow-[0_0_10px_#00FFCC]"
            />
          </div>
        </div>
        
        <div className="flex justify-between gap-2">
          <div className="flex-1 text-center">
            <div className="text-[9px] text-white/30 uppercase">Carbs</div>
            <div className="text-xs font-mono text-neon-blue">{macros.c}g</div>
          </div>
          <div className="flex-1 text-center">
            <div className="text-[9px] text-white/30 uppercase">Fat</div>
            <div className="text-xs font-mono text-neon-pink">{macros.f}g</div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
