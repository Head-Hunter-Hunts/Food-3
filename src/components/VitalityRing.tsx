import React from 'react';
import { motion } from 'motion/react';

interface VitalityRingProps {
  value: number;
  label: string;
  color: string;
  icon: React.ReactNode;
}

export default function VitalityRing({ value, label, color, icon }: VitalityRingProps) {
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, value) / 100) * circumference;
  const isGoalMet = value >= 100;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-24 h-24">
        {isGoalMet && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1.2, opacity: [0, 0.5, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute inset-0 rounded-full blur-md"
            style={{ backgroundColor: color }}
          />
        )}
        <svg className="w-full h-full -rotate-90">
          {/* Background Ring */}
          <circle
            cx="48"
            cy="48"
            r={radius}
            fill="transparent"
            stroke="currentColor"
            strokeWidth="4"
            className="text-white/10"
          />
          {/* Progress Ring */}
          <motion.circle
            cx="48"
            cy="48"
            r={radius}
            fill="transparent"
            stroke={color}
            strokeWidth={isGoalMet ? "6" : "4"}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            strokeLinecap="round"
            className={isGoalMet ? "drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" : ""}
          />
        </svg>
        <div className={`absolute inset-0 flex items-center justify-center transition-colors ${isGoalMet ? 'text-white' : 'text-white/80'}`}>
          {icon}
        </div>
      </div>
      <span className={`text-[10px] uppercase tracking-widest font-medium transition-colors ${isGoalMet ? 'text-white' : 'text-white/40'}`}>
        {label}
      </span>
      <span className={`text-sm font-mono transition-colors ${isGoalMet ? 'text-white font-bold' : 'text-white/80'}`}>
        {value}% {isGoalMet && "✓"}
      </span>
    </div>
  );
}
