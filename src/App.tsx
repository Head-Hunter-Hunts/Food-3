import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import FluidMenu from './components/FluidMenu';
import MirrorScreen from './screens/MirrorScreen';
import PantryScreen from './screens/PantryScreen';
import TimelineScreen from './screens/TimelineScreen';
import ZenScreen from './screens/ZenScreen';
import FloatingMacroCounter from './components/FloatingMacroCounter';
import { useAura } from './useAura';
import { auth, googleProvider, signInWithPopup } from './firebase';
import { LogIn, Activity } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('mirror');
  const { 
    healthData, 
    harvestedItems, 
    timeline, 
    isZenModeTriggered, 
    setIsZenModeTriggered, 
    user, 
    cravingPrediction, 
    dietPlan, 
    clinicalNudge, 
    setHealthData,
    reviews,
    addReview
  } = useAura();

  // Auto-switch to Zen mode if triggered
  React.useEffect(() => {
    if (isZenModeTriggered) {
      setActiveTab('zen');
      // Reset after some time or interaction
      setTimeout(() => setIsZenModeTriggered(false), 30000);
    }
  }, [isZenModeTriggered, setIsZenModeTriggered]);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const toggleRecoveryMode = () => {
    setHealthData(prev => ({
      ...prev,
      mood: prev.mood === 'recovery' ? 'calm' : 'recovery',
      stressLevel: prev.mood === 'recovery' ? 20 : 5,
    }));
  };

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass p-12 max-w-md w-full glow-mint"
        >
          <h1 className="text-4xl font-light tracking-tighter text-white/90 mb-4">
            Prana<span className="text-neon-mint font-medium">Link</span>
          </h1>
          <p className="text-white/60 text-sm mb-8 leading-relaxed">
            Connect your bio-digital twin to the ecosystem. Experience hyper-personalized clinical health insights.
          </p>
          <button
            onClick={handleLogin}
            className="w-full flex items-center justify-center gap-3 p-4 bg-neon-mint text-obsidian rounded-xl font-medium hover:scale-105 transition-transform"
          >
            <LogIn size={20} />
            Initialize with Google
          </button>
        </motion.div>
      </div>
    );
  }

  const renderScreen = () => {
    switch (activeTab) {
      case 'mirror': return (
        <div className="relative">
          <MirrorScreen healthData={healthData} />
          <FloatingMacroCounter healthData={healthData} />
          <button 
            onClick={toggleRecoveryMode}
            className={`absolute bottom-32 left-6 p-3 rounded-full glass border-neon-blue/20 transition-all ${healthData.mood === 'recovery' ? 'bg-neon-blue/20 text-neon-blue' : 'text-white/40'}`}
          >
            <Activity size={20} />
          </button>
        </div>
      );
      case 'pantry': return (
        <PantryScreen 
          items={harvestedItems} 
          dietPlan={dietPlan} 
          clinicalNudge={clinicalNudge} 
          reviews={reviews}
          addReview={addReview}
        />
      );
      case 'timeline': return <TimelineScreen events={timeline} cravingPrediction={cravingPrediction} />;
      case 'zen': return <ZenScreen />;
      default: return <MirrorScreen healthData={healthData} />;
    }
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* Background Ambience */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] rounded-full bg-neon-mint/5 blur-[120px]" />
        <div className="absolute -bottom-[20%] -right-[10%] w-[60%] h-[60%] rounded-full bg-neon-pink/5 blur-[120px]" />
      </div>

      <main className="relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            {renderScreen()}
          </motion.div>
        </AnimatePresence>
      </main>

      <FluidMenu activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}
