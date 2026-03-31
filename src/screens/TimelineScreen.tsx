import React from 'react';
import { motion } from 'motion/react';
import { TrendingUp, TrendingDown, Zap, Coffee, ShieldAlert } from 'lucide-react';
import { TimelineEvent } from '../types';

export default function TimelineScreen({ events, cravingPrediction }: { events: TimelineEvent[], cravingPrediction?: string }) {
  return (
    <div className="pt-12 px-6 pb-32 min-h-screen">
      <div className="mb-8">
        <h2 className="text-2xl font-light text-white/90">Predictive <span className="text-neon-mint">Timeline</span></h2>
        <p className="text-white/40 text-xs mt-1">Anticipating your bio-needs for the next 6 hours</p>
      </div>

      <div className="relative">
        {/* Timeline Line */}
        <div className="absolute left-4 top-0 bottom-0 w-[1px] bg-white/10" />

        <div className="space-y-12">
          {events.map((event, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.2 }}
              className="relative pl-12"
            >
              {/* Timeline Dot */}
              <div className={`absolute left-[13px] top-1 w-2 h-2 rounded-full ${index === 0 ? 'bg-neon-pink shadow-[0_0_10px_#FF007F]' : 'bg-neon-mint'}`} />
              
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-mono text-white/40">{event.time}</span>
                {event.avatarState.stressLevel && event.avatarState.stressLevel > 50 ? (
                  <ShieldAlert size={12} className="text-neon-pink" />
                ) : (
                  <Zap size={12} className="text-neon-mint" />
                )}
              </div>

              <div className="glass p-4 relative overflow-hidden">
                {/* Background Glow */}
                <div className={`absolute -right-4 -top-4 w-16 h-16 blur-2xl opacity-20 ${event.avatarState.stressLevel && event.avatarState.stressLevel > 50 ? 'bg-neon-pink' : 'bg-neon-mint'}`} />
                
                <p className="text-sm text-white/80 leading-relaxed">
                  {event.prediction}
                </p>

                <div className="mt-3 flex gap-4">
                  {event.avatarState.stressLevel && (
                    <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-white/40">
                      <TrendingUp size={10} className="text-neon-pink" />
                      Stress: {event.avatarState.stressLevel}%
                    </div>
                  )}
                  {event.avatarState.hydration && (
                    <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-white/40">
                      <TrendingDown size={10} className="text-neon-blue" />
                      Hydration: {event.avatarState.hydration}%
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {cravingPrediction && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-12 glass p-6 border-neon-amber/20 bg-neon-amber/5"
        >
          <div className="flex items-center gap-3 mb-3">
            <Coffee className="text-neon-amber" size={20} />
            <h3 className="text-sm font-medium text-neon-amber">Predictive Craving Alert</h3>
          </div>
          <p className="text-xs text-white/70 leading-relaxed">
            {cravingPrediction}
          </p>
        </motion.div>
      )}
    </div>
  );
}
