import React from 'react';
import { motion } from 'motion/react';
import { Wind, Heart, Shield } from 'lucide-react';

export default function ZenScreen() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 pb-32">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-64 h-64 rounded-full glass flex items-center justify-center relative"
      >
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 rounded-full bg-neon-mint/10 blur-xl"
        />
        <Wind size={64} className="text-neon-mint animate-pulse" />
      </motion.div>

      <div className="mt-12 text-center">
        <h2 className="text-2xl font-light text-white/90">Emergency <span className="text-neon-mint">Zen Mode</span></h2>
        <p className="text-white/40 text-sm mt-2 max-w-xs">
          Stress-eating pattern detected via HRV. Let's stabilize your cortisol.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 mt-12 w-full max-w-xs">
        <button className="glass p-4 flex items-center gap-4 hover:bg-white/10 transition-colors">
          <Heart className="text-neon-pink" size={20} />
          <div className="text-left">
            <div className="text-sm font-medium">4-7-8 Breathing</div>
            <div className="text-[10px] text-white/40 uppercase">3 Minutes • High Impact</div>
          </div>
        </button>
        <button className="glass p-4 flex items-center gap-4 hover:bg-white/10 transition-colors">
          <Shield className="text-neon-blue" size={20} />
          <div className="text-left">
            <div className="text-sm font-medium">Vagus Nerve Reset</div>
            <div className="text-[10px] text-white/40 uppercase">1 Minute • Quick Fix</div>
          </div>
        </button>
      </div>
    </div>
  );
}
