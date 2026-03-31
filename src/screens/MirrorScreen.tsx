import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Droplets, Activity, Brain, Beef, PartyPopper } from 'lucide-react';
import AuraAvatar from '../components/AuraAvatar';
import VitalityRing from '../components/VitalityRing';
import { HealthData } from '../types';

export default function MirrorScreen({ healthData }: { healthData: HealthData }) {
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationMsg, setCelebrationMsg] = useState('');

  useEffect(() => {
    if (healthData.hydration >= 100) {
      setCelebrationMsg('Hydration Goal Achieved!');
      setShowCelebration(true);
      const timer = setTimeout(() => setShowCelebration(false), 5000);
      return () => clearTimeout(timer);
    }
    if (healthData.proteinGoal >= 100) {
      setCelebrationMsg('Protein Target Reached!');
      setShowCelebration(true);
      const timer = setTimeout(() => setShowCelebration(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [healthData.hydration, healthData.proteinGoal]);

  return (
    <div className="flex flex-col items-center pt-12 px-6 pb-32 min-h-screen relative overflow-hidden">
      <AnimatePresence>
        {showCelebration && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute top-24 z-50 glass px-6 py-3 border-neon-mint flex items-center gap-3 glow-mint"
          >
            <PartyPopper className="text-neon-mint" size={20} />
            <span className="text-sm font-medium text-white">{celebrationMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h1 className="text-4xl font-light tracking-tighter text-white/90">
          Aura <span className="text-neon-mint font-medium">Mirror</span>
        </h1>
        <p className="text-white/40 text-xs uppercase tracking-[0.2em] mt-2">
          Bio-Digital Twin Active
        </p>
      </motion.div>

      <div className="relative w-full max-w-md aspect-square flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border border-white/5 animate-pulse-glow" />
        <AuraAvatar healthData={healthData} />
      </div>

      <div className="grid grid-cols-2 gap-8 mt-12 w-full max-w-sm">
        <VitalityRing 
          value={Math.round(healthData.hydration)} 
          label="Hydration" 
          color="#00FFCC" 
          icon={<Droplets size={20} />} 
        />
        <VitalityRing 
          value={healthData.glucose} 
          label="Glucose" 
          color="#FFB300" 
          icon={<Activity size={20} />} 
        />
        <VitalityRing 
          value={healthData.stressLevel} 
          label="Stress" 
          color="#FF007F" 
          icon={<Brain size={20} />} 
        />
        <VitalityRing 
          value={healthData.proteinGoal} 
          label="Protein" 
          color="#00E5FF" 
          icon={<Beef size={20} />} 
        />
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="mt-12 glass p-4 w-full max-w-sm text-center"
      >
        <p className="text-xs text-white/60 italic">
          "Your skin texture indicates slight dehydration. Fluid intake recommended before the 2 PM meeting."
        </p>
      </motion.div>
    </div>
  );
}
