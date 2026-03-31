import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingCart, Utensils, Watch, Leaf, Heart, Zap, ShieldCheck, Star, MessageSquare, Plus } from 'lucide-react';
import { HarvestedItem, DietPlan, FoodReview } from '../types';
import { calculateSustainabilityScore, getEcoNudge } from '../utils/sustainability';

export default function PantryScreen({ 
  items, 
  dietPlan, 
  clinicalNudge, 
  reviews, 
  addReview 
}: { 
  items: HarvestedItem[], 
  dietPlan: DietPlan | null, 
  clinicalNudge: string,
  reviews: FoodReview[],
  addReview: (review: Omit<FoodReview, 'id' | 'userId' | 'timestamp'>) => Promise<void>
}) {
  const [activeTab, setActiveTab] = useState<'pantry' | 'healing' | 'forge'>('pantry');
  const [reviewingItem, setReviewingItem] = useState<string | null>(null);
  const [newReview, setNewReview] = useState({ rating: 5, energyLevel: 'stable' as const, comment: '' });
  
  const score = calculateSustainabilityScore(items);
  const nudge = getEcoNudge(score);
  
  const getIcon = (source: string) => {
    switch (source) {
      case 'UberEats': return <Utensils size={16} />;
      case 'DoorDash': return <Utensils size={16} />;
      case 'Grocery': return <ShoppingCart size={16} />;
      case 'Wearable': return <Watch size={16} />;
      default: return <Leaf size={16} />;
    }
  };

  const handleAddReview = async (itemId: string) => {
    await addReview({ itemId, ...newReview });
    setReviewingItem(null);
    setNewReview({ rating: 5, energyLevel: 'stable', comment: '' });
  };

  return (
    <div className="pt-12 px-6 pb-32 min-h-screen">
      <div className="mb-8">
        <h2 className="text-3xl font-light text-white/90 tracking-tighter">Prana<span className="text-neon-mint font-medium">Link</span></h2>
        <p className="text-white/40 text-[10px] uppercase tracking-[0.2em] mt-1">Clinical & Culinary Intelligence</p>
      </div>

      <div className="flex gap-6 mb-10 overflow-x-auto no-scrollbar">
        {['pantry', 'healing', 'forge'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`text-xs uppercase tracking-[0.2em] pb-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === tab ? 'text-neon-mint border-neon-mint' : 'text-white/20 border-transparent'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'pantry' && (
          <motion.div
            key="pantry"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-4"
          >
            {items.map((item, index) => {
              const itemReviews = reviews.filter(r => r.itemId === item.id);
              const avgRating = itemReviews.length > 0 
                ? (itemReviews.reduce((acc, r) => acc + r.rating, 0) / itemReviews.length).toFixed(1)
                : null;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="glass p-5 flex flex-col gap-4 group hover:border-neon-mint/30 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="p-3 rounded-2xl bg-white/5 text-neon-mint group-hover:bg-neon-mint/10 transition-colors">
                        {getIcon(item.source)}
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-white/90">{item.title}</h3>
                        <p className="text-[10px] text-white/40 uppercase tracking-wider">{item.source} • {new Date(item.timestamp).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-mono text-neon-mint">{item.value}</div>
                      {avgRating && (
                        <div className="flex items-center justify-end gap-1 text-[10px] text-neon-pink">
                          <Star size={10} fill="currentColor" />
                          {avgRating}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/5">
                    <div className="flex gap-3">
                      {item.macros && (
                        <div className="flex gap-2">
                          <span className="text-[9px] text-neon-mint/60">P:{item.macros.protein}g</span>
                          <span className="text-[9px] text-neon-blue/60">C:{item.macros.carbs}g</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1 text-[9px] text-white/20">
                        <Leaf size={8} />
                        {item.carbonFootprint}kg
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => setReviewingItem(reviewingItem === item.id ? null : item.id)}
                      className="text-[10px] uppercase tracking-widest text-white/40 hover:text-neon-mint flex items-center gap-1 transition-colors"
                    >
                      <MessageSquare size={12} />
                      {itemReviews.length > 0 ? `${itemReviews.length} Reviews` : 'Review'}
                    </button>
                  </div>

                  <AnimatePresence>
                    {reviewingItem === item.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden space-y-4 pt-4"
                      >
                        <div className="space-y-3 p-3 bg-white/5 rounded-xl border border-white/5">
                          <div className="flex justify-between items-center">
                            <div className="flex gap-1">
                              {[1, 2, 3, 4, 5].map(s => (
                                <Star 
                                  key={s} 
                                  size={14} 
                                  className={s <= newReview.rating ? 'text-neon-pink' : 'text-white/10'}
                                  fill={s <= newReview.rating ? 'currentColor' : 'none'}
                                  onClick={() => setNewReview(prev => ({ ...prev, rating: s }))}
                                />
                              ))}
                            </div>
                            <select 
                              className="bg-transparent text-[10px] text-white/60 outline-none"
                              value={newReview.energyLevel}
                              onChange={(e) => setNewReview(prev => ({ ...prev, energyLevel: e.target.value as any }))}
                            >
                              <option value="low">Low Energy</option>
                              <option value="stable">Stable Energy</option>
                              <option value="high">High Energy</option>
                            </select>
                          </div>
                          <textarea 
                            placeholder="How did you feel after eating this?"
                            className="w-full bg-transparent border-none text-xs text-white/80 placeholder:text-white/20 resize-none outline-none h-16"
                            value={newReview.comment}
                            onChange={(e) => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
                          />
                          <button 
                            onClick={() => handleAddReview(item.id)}
                            className="w-full py-2 bg-neon-mint/10 text-neon-mint text-[10px] uppercase tracking-widest rounded-lg hover:bg-neon-mint/20 transition-colors"
                          >
                            Post Review
                          </button>
                        </div>

                        <div className="space-y-3">
                          {itemReviews.map(r => (
                            <div key={r.id} className="flex gap-3 items-start">
                              <div className={`w-1 h-8 rounded-full ${r.energyLevel === 'high' ? 'bg-neon-mint' : r.energyLevel === 'low' ? 'bg-neon-pink' : 'bg-neon-blue'}`} />
                              <div className="flex-1">
                                <div className="flex justify-between items-center mb-1">
                                  <div className="flex gap-0.5">
                                    {Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={8} fill="currentColor" className="text-neon-pink" />)}
                                  </div>
                                  <span className="text-[8px] text-white/20 uppercase tracking-tighter">{r.energyLevel} Energy</span>
                                </div>
                                <p className="text-[10px] text-white/60 leading-relaxed">{r.comment}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
            
            <div className="mt-8 p-8 glass border-dashed border-white/10 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center text-neon-mint mb-4 shadow-[0_0_20px_rgba(0,255,204,0.1)]">
                <Leaf size={32} />
              </div>
              <h4 className="text-sm font-medium text-white/90 mb-1">Sustainability Score: {score}/10</h4>
              <p className="text-[10px] text-white/40 max-w-[200px] leading-relaxed">
                {nudge}
              </p>
            </div>
          </motion.div>
        )}

        {activeTab === 'healing' && (
          <motion.div
            key="healing"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            <div className="glass p-8 border-neon-blue/20 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-neon-pink/5 blur-[40px] rounded-full -mr-16 -mt-16" />
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 rounded-2xl bg-neon-pink/10 text-neon-pink">
                  <Heart size={24} />
                </div>
                <h3 className="text-xl font-light text-white/90">Food as Medicine</h3>
              </div>
              <p className="text-base text-white/80 italic leading-relaxed font-serif">
                "{clinicalNudge || "Harvesting clinical insights..."}"
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6">
              <div className="glass p-6 border-neon-mint/20 hover:bg-white/5 transition-colors">
                <div className="flex items-center gap-3 mb-3">
                  <ShieldCheck className="text-neon-mint" size={18} />
                  <h4 className="text-xs uppercase tracking-widest text-neon-mint">Ayurvedic Protocol</h4>
                </div>
                <p className="text-sm text-white/70 leading-relaxed">Focus on fermented Indian foods (Idli, Curd) to restore gut microbiome and stabilize digestion.</p>
              </div>
              <div className="glass p-6 border-neon-blue/20 hover:bg-white/5 transition-colors">
                <div className="flex items-center gap-3 mb-3">
                  <Zap className="text-neon-blue" size={18} />
                  <h4 className="text-xs uppercase tracking-widest text-neon-blue">Hormonal Balance</h4>
                </div>
                <p className="text-sm text-white/70 leading-relaxed">Prioritize Walnuts and Flax seeds for Omega-3 fatty acids and low-GI stabilization during high-stress cycles.</p>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'forge' && (
          <motion.div
            key="forge"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-light text-white/90 tracking-tight">Diet-Forge <span className="text-neon-mint font-medium">24h</span></h3>
              <div className="px-4 py-1.5 rounded-full bg-neon-mint/10 border border-neon-mint/20 text-[10px] text-neon-mint uppercase tracking-[0.2em]">
                {dietPlan?.date || 'Active Cycle'}
              </div>
            </div>

            <div className="glass p-6 border-neon-blue/20 flex items-center gap-6 group">
              <div className="p-4 rounded-2xl bg-neon-blue/10 text-neon-blue group-hover:scale-110 transition-transform">
                <Zap size={28} />
              </div>
              <div>
                <h4 className="text-[10px] uppercase tracking-[0.2em] text-white/40 mb-1">Ojas Boost Protocol</h4>
                <p className="text-lg text-white/90 font-light">{dietPlan?.ojasBoost || 'Soaked Almonds & Walnuts'}</p>
              </div>
            </div>

            <div className="space-y-6">
              {dietPlan?.meals.map((meal, i) => (
                <motion.div 
                  key={i} 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="glass overflow-hidden group hover:border-white/20 transition-all"
                >
                  <div className="h-32 overflow-hidden relative">
                    <img 
                      src={`https://picsum.photos/seed/${meal.type.toLowerCase()}${i}/600/400`} 
                      alt={meal.type}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-60"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian to-transparent" />
                    <div className="absolute bottom-4 left-4">
                      <h4 className="text-xs uppercase tracking-[0.3em] text-neon-mint font-medium">{meal.type}</h4>
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="flex justify-between items-center mb-3">
                      <p className="text-base text-white/90 font-light leading-snug">{meal.recommendation}</p>
                      <div className="flex gap-3 shrink-0">
                        <div className="text-center">
                          <div className="text-[8px] text-white/30 uppercase">P</div>
                          <div className="text-xs font-mono text-white/60">{meal.macros.p}g</div>
                        </div>
                        <div className="text-center">
                          <div className="text-[8px] text-white/30 uppercase">C</div>
                          <div className="text-xs font-mono text-white/60">{meal.macros.c}g</div>
                        </div>
                      </div>
                    </div>
                    {meal.clinicalNote && (
                      <div className="flex items-center gap-2 py-2 px-3 rounded-lg bg-neon-pink/5 border border-neon-pink/10 text-[10px] text-neon-pink/90">
                        <ShieldCheck size={12} />
                        {meal.clinicalNote}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
