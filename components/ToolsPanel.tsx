
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gem, Sparkles, RotateCcw, History, Star, CircleDot, X } from 'lucide-react';
import { GachaResult } from '../types';
import { GACHA_POOL } from '../constants';

interface ToolsPanelProps {
  onPull: (res: GachaResult[]) => void;
  onMeritAction?: (x: number, y: number) => void;
}

// --- Sound Engine (Web Audio API) ---
const playSound = (type: 'charge' | 'impact' | 'reveal5' | 'reveal4' | 'reveal3') => {
  if (typeof window === 'undefined') return;
  const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioContext) return;
  
  const ctx = new AudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  
  osc.connect(gain);
  gain.connect(ctx.destination);
  
  const now = ctx.currentTime;

  switch (type) {
    case 'charge':
      osc.type = 'sine';
      osc.frequency.setValueAtTime(200, now);
      osc.frequency.exponentialRampToValueAtTime(800, now + 1.8);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.linearRampToValueAtTime(0.3, now + 1.5);
      gain.gain.linearRampToValueAtTime(0, now + 1.8);
      osc.start(now);
      osc.stop(now + 1.8);
      break;
      
    case 'impact':
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(100, now);
      osc.frequency.exponentialRampToValueAtTime(10, now + 0.3);
      gain.gain.setValueAtTime(0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
      break;

    case 'reveal5':
      [0, 0.1, 0.2, 0.4].forEach((delay, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g);
        g.connect(ctx.destination);
        o.type = 'triangle';
        const freqs = [523.25, 659.25, 783.99, 1046.50]; 
        o.frequency.value = freqs[i];
        g.gain.setValueAtTime(0, now + delay);
        g.gain.linearRampToValueAtTime(0.2, now + delay + 0.05);
        g.gain.exponentialRampToValueAtTime(0.001, now + delay + 2);
        o.start(now + delay);
        o.stop(now + delay + 2);
      });
      break;

    case 'reveal4':
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.linearRampToValueAtTime(880, now + 0.1);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 1);
      osc.start(now);
      osc.stop(now + 1);
      break;
      
    case 'reveal3':
      osc.type = 'square';
      osc.frequency.setValueAtTime(220, now);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
      osc.start(now);
      osc.stop(now + 0.5);
      break;
  }
};

// --- Components ---

const PullingSequence = ({ rarity }: { rarity: 3 | 4 | 5 }) => {
  const getColor = () => {
    if (rarity === 5) return '#ffd700'; 
    if (rarity === 4) return '#bc13fe'; 
    return '#00f3ff'; 
  };

  const color = getColor();

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-black/80">
      <motion.div 
        className="absolute w-2 top-[-100%] rounded-full"
        style={{ 
          height: '50%', 
          background: `linear-gradient(to top, ${color}, transparent)`,
          boxShadow: `0 0 20px ${color}`
        }}
        animate={{ top: '50%', opacity: [0, 1, 0], height: ['50%', '0%'] }}
        transition={{ duration: 0.4, delay: 1.4, ease: "easeIn" }}
      />
      <motion.div 
         className="absolute inset-0 bg-white z-30 pointer-events-none"
         initial={{ opacity: 0 }}
         animate={{ opacity: [0, 0, 1] }} 
         transition={{ duration: 1.8, times: [0, 0.95, 1] }}
      />
      {[...Array(12)].map((_, i) => (
        <motion.div
          key={`p-${i}`}
          className="absolute w-1 h-1 bg-white rounded-full z-10"
          initial={{ x: Math.cos(i * 30) * 150, y: Math.sin(i * 30) * 150, opacity: 0, scale: 1 }}
          animate={{ x: 0, y: 0, opacity: [0, 1, 1, 0], scale: [0.5, 1.5, 0] }}
          transition={{ duration: 1.5, ease: "circIn", times: [0, 0.8, 0.9, 1] }}
          style={{ boxShadow: `0 0 8px ${color}` }}
        />
      ))}
      <motion.div
        className="absolute w-40 h-40 rounded-full border-2 border-dashed opacity-30"
        style={{ borderColor: color }}
        animate={{ rotate: 360, scale: [1.5, 0.1] }}
        transition={{ duration: 1.6, ease: "easeIn" }}
      />
      <motion.div
        className="absolute w-4 h-4 rounded-full z-20"
        style={{ background: color, boxShadow: `0 0 20px ${color}` }}
        initial={{ scale: 0 }}
        animate={{ scale: [0, 2, 0.1, 50] }} 
        transition={{ duration: 1.8, times: [0, 0.6, 0.95, 1] }}
      />
    </div>
  );
};

// 全屏结果展示组件 (支持单抽和十连)
const GachaResultsModal = ({ results, onClose }: { results: GachaResult[], onClose: () => void }) => {
    const bestRarity = Math.max(...results.map(r => r.rarity));
    const isSingle = results.length === 1;
    
    return (
        <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/95 flex flex-col items-center justify-center p-4 backdrop-blur-xl overflow-hidden"
        >
            {/* Background Ambience */}
            <div className={`absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] pointer-events-none ${
                bestRarity === 5 ? 'from-neon-gold via-transparent to-transparent' : 
                bestRarity === 4 ? 'from-neon-purple via-transparent to-transparent' : 
                'from-neon-blue via-transparent to-transparent'
            }`} />
            
            {/* Fullscreen Border Animation */}
            <div className={`absolute inset-0 border-[4px] pointer-events-none opacity-50 ${
                bestRarity === 5 ? 'border-neon-gold animate-pulse' : 
                bestRarity === 4 ? 'border-neon-purple' : 'border-neon-blue'
            }`} />

            {/* Close Button */}
            <button 
                onClick={onClose}
                className="absolute top-6 right-6 p-2 text-white/50 hover:text-white hover:scale-110 transition-all z-50"
            >
                <X size={32} />
            </button>
            
            <h2 className="text-3xl font-display font-bold mb-8 tracking-[0.5em] text-white drop-shadow-lg relative z-10 mt-4">
                {isSingle ? '祈愿成功' : '十连结果'}
            </h2>
            
            {/* Content Container */}
            <div className="relative z-10 flex items-center justify-center w-full h-full max-h-[80vh]">
                {isSingle ? (
                    // --- Single Pull View ---
                    <motion.div
                        initial={{ scale: 0.5, opacity: 0, rotateX: 90 }}
                        animate={{ scale: 1, opacity: 1, rotateX: 0 }}
                        transition={{ type: "spring", damping: 12, stiffness: 100 }}
                        className={`relative w-72 h-[28rem] md:w-80 md:h-[32rem] flex flex-col items-center justify-center rounded-xl shadow-[0_0_50px_rgba(0,0,0,0.5)] bg-gradient-to-b overflow-hidden group hover:scale-105 transition-transform duration-500 ${
                            bestRarity === 5 ? 'from-yellow-900/90 to-black border-2 border-neon-gold shadow-[0_0_40px_rgba(255,215,0,0.4)]' :
                            bestRarity === 4 ? 'from-purple-900/90 to-black border-2 border-neon-purple shadow-[0_0_30px_rgba(188,19,254,0.4)]' :
                            'from-blue-900/90 to-black border-2 border-neon-blue shadow-[0_0_20px_rgba(0,243,255,0.4)]'
                        }`}
                    >
                        {/* Particle Background within card */}
                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 animate-pulse"></div>
                        
                        <div className="text-8xl mb-6 drop-shadow-2xl transform group-hover:scale-110 transition-transform duration-300">
                            {results[0].type === 'character' ? '👤' : '⚔️'}
                        </div>
                        
                        <div className={`text-3xl font-bold text-center px-4 mb-4 font-display tracking-wider drop-shadow-md ${
                             bestRarity === 5 ? 'text-neon-gold' :
                             bestRarity === 4 ? 'text-neon-purple' : 'text-neon-blue'
                        }`}>
                            {results[0].name}
                        </div>

                        <div className="flex gap-1 mb-8">
                             {[...Array(results[0].rarity)].map((_, i) => (
                                 <Star key={i} size={24} fill="currentColor" className={`${
                                     bestRarity === 5 ? 'text-neon-gold' :
                                     bestRarity === 4 ? 'text-neon-purple' : 'text-neon-blue'
                                 } filter drop-shadow-lg`} />
                             ))}
                        </div>
                        
                        <div className="absolute bottom-0 w-full h-1/3 bg-gradient-to-t from-black to-transparent opacity-80"></div>
                        <div className="absolute bottom-4 font-mono text-xs text-white/50 tracking-widest">
                            TEYVAT_CONTRABAND
                        </div>
                    </motion.div>
                ) : (
                    // --- 10x Grid View ---
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4 w-full max-w-5xl px-4">
                        {results.map((res, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, scale: 0.5, y: 50 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                transition={{ delay: idx * 0.08, type: "spring", stiffness: 200 }}
                                className={`aspect-[3/4] flex flex-col items-center justify-center text-center p-2 rounded border shadow-lg relative overflow-hidden group hover:z-20 hover:scale-110 transition-all duration-300 bg-black/60 backdrop-blur-sm ${
                                    res.rarity === 5 ? 'border-neon-gold shadow-[inset_0_0_20px_rgba(255,215,0,0.2)]' :
                                    res.rarity === 4 ? 'border-neon-purple shadow-[inset_0_0_15px_rgba(188,19,254,0.2)]' : 
                                    'border-neon-blue/30 bg-blue-900/10'
                                }`}
                            >
                                {/* Background Rarity Glow */}
                                <div className={`absolute inset-0 opacity-20 ${
                                     res.rarity === 5 ? 'bg-neon-gold' : res.rarity === 4 ? 'bg-neon-purple' : 'bg-neon-blue'
                                }`} />
                                
                                <div className="relative z-10 transform group-hover:-translate-y-2 transition-transform">
                                    <div className={`text-3xl md:text-4xl font-bold mb-2 ${
                                        res.rarity === 5 ? 'text-neon-gold drop-shadow-md' : 
                                        res.rarity === 4 ? 'text-neon-purple' : 'text-gray-300'
                                    }`}>
                                        {res.type === 'character' ? '👤' : '⚔️'}
                                    </div>
                                    <div className="text-[10px] md:text-xs font-bold leading-tight line-clamp-2 h-8 flex items-center justify-center px-1">
                                        {res.name.split('(')[0]}
                                    </div>
                                    <div className="text-[10px] mt-1 opacity-70 font-mono">
                                        {'★'.repeat(res.rarity)}
                                    </div>
                                </div>
                                
                                {/* Shine Effect */}
                                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>

            <motion.button 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                onClick={onClose}
                className="mt-8 px-10 py-3 bg-white/5 hover:bg-white/10 border border-white/20 text-white text-sm font-bold tracking-[0.2em] transition-all hover:scale-105 active:scale-95 flex items-center gap-2 rounded-full hover:border-white/50"
            >
                <span className="text-neon-green mr-2">>></span> 
                确认收货 (ACCEPT) 
                <span className="text-neon-green ml-2">&lt;&lt;</span>
            </motion.button>
        </motion.div>
    );
};

// --- Main Component ---

export const ToolsPanel: React.FC<ToolsPanelProps> = ({ onPull, onMeritAction }) => {
  const [activeTab, setActiveTab] = useState<'gacha' | 'muyu'>('gacha');
  const [history, setHistory] = useState<GachaResult[]>([]);
  const [isPulling, setIsPulling] = useState(false);
  const [pullRarity, setPullRarity] = useState<3 | 4 | 5>(3);
  
  // Modal State
  const [showResultsModal, setShowResultsModal] = useState(false);
  const [currentPullResults, setCurrentPullResults] = useState<GachaResult[]>([]);

  // Muyu State
  const [merit, setMerit] = useState(0);

  const generateResult = (): GachaResult => {
      const roll = Math.random();
      if (roll > 0.85) { // 15% 5 Star
         const pool = GACHA_POOL.filter(i => i.rarity === 5);
         return pool[Math.floor(Math.random() * pool.length)];
      } else if (roll > 0.60) { // 4 Star
         const pool = GACHA_POOL.filter(i => i.rarity === 4);
         return pool[Math.floor(Math.random() * pool.length)];
      } else { // 3 Star
         const pool = GACHA_POOL.filter(i => i.rarity === 3);
         return pool[Math.floor(Math.random() * pool.length)];
      }
  };

  const handleGacha = (count: number) => {
    if (isPulling) return;
    setIsPulling(true);
    setShowResultsModal(false);
    
    playSound('charge');
    
    // Generate Results
    let results: GachaResult[] = [];
    
    if (count === 1) {
        results.push(generateResult());
    } else {
        // 10x Logic
        for (let i = 0; i < 10; i++) results.push(generateResult());
        // 4-star Guarantee logic (Simulated Pity)
        const has4StarOrBetter = results.some(r => r.rarity >= 4);
        if (!has4StarOrBetter) {
            // Force the last one to be at least 4 star
            const pool4 = GACHA_POOL.filter(i => i.rarity === 4);
            results[9] = pool4[Math.floor(Math.random() * pool4.length)];
        }
    }

    // Determine max rarity for animation color
    const maxRarity = Math.max(...results.map(r => r.rarity)) as 3 | 4 | 5;
    setPullRarity(maxRarity);

    // Animation Sequence
    setTimeout(() => {
       playSound('impact');
       setTimeout(() => playSound(maxRarity === 5 ? 'reveal5' : maxRarity === 4 ? 'reveal4' : 'reveal3'), 200);

       // Update State
       setHistory(prev => [...results.reverse(), ...prev].slice(0, 50));
       setCurrentPullResults(results);
       onPull(results); // Notify Parent
       
       setIsPulling(false);
       setShowResultsModal(true); // Open Unified Modal

    }, 1800);
  };

  const handleKnock = (e: React.MouseEvent) => {
      setMerit(prev => prev + 1);
      const target = e.currentTarget as HTMLElement;
      target.classList.add('scale-95');
      setTimeout(() => target.classList.remove('scale-95'), 100);
      if (onMeritAction) onMeritAction(e.clientX, e.clientY);
  };

  // Get the last result for the small preview box (if needed, or just show idle/history)
  const lastResult = history.length > 0 ? history[0] : null;

  return (
    <div className="h-full flex flex-col bg-panel-bg border border-neon-purple/30 rounded-lg overflow-hidden relative shadow-[0_0_20px_rgba(188,19,254,0.1)]">
       <div className="absolute inset-0 bg-gradient-to-b from-neon-purple/5 to-transparent pointer-events-none" />
       
       {/* Tab Header */}
       <div className="flex border-b border-neon-purple/30 bg-black/40 shrink-0">
           <button 
               onClick={() => setActiveTab('gacha')}
               className={`flex-1 py-3 flex items-center justify-center gap-2 text-xs font-bold tracking-wider transition-all ${
                   activeTab === 'gacha' 
                   ? 'bg-neon-purple/10 text-neon-purple border-b-2 border-neon-purple' 
                   : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
               }`}
           >
               <Gem size={14} />
               <span>祈愿 (WISH)</span>
           </button>
           <button 
               onClick={() => setActiveTab('muyu')}
               className={`flex-1 py-3 flex items-center justify-center gap-2 text-xs font-bold tracking-wider transition-all ${
                   activeTab === 'muyu' 
                   ? 'bg-neon-green/10 text-neon-green border-b-2 border-neon-green' 
                   : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
               }`}
           >
               <CircleDot size={14} />
               <span>木鱼 (ATONE)</span>
           </button>
       </div>

       {/* GACHA VIEW */}
       {activeTab === 'gacha' && (
         <>
            {/* Main Animation/Preview Area */}
            <div className="h-[45%] shrink-0 flex flex-col items-center justify-center p-4 relative border-b border-neon-purple/20 bg-black/40 overflow-hidden">
                <div className="absolute top-2 right-2 text-[10px] text-gray-600 font-mono z-20">RATE UP: 15.0%</div>
                <AnimatePresence mode="wait">
                    {isPulling ? (
                        <motion.div 
                            key="animation"
                            className="absolute inset-0 z-20"
                            exit={{ opacity: 0, transition: { duration: 0.05 } }}
                        >
                            <PullingSequence rarity={pullRarity} />
                        </motion.div>
                    ) : lastResult ? (
                        <motion.div
                            key="preview"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center opacity-60 grayscale hover:grayscale-0 transition-all duration-500"
                        >
                            <div className="text-4xl mb-2">{lastResult.type === 'character' ? '👤' : '⚔️'}</div>
                            <div className="text-xs font-mono text-gray-400">LAST PULL: {lastResult.name}</div>
                        </motion.div>
                    ) : (
                        <motion.div key="idle" className="text-center space-y-2 opacity-50">
                            <RotateCcw className="w-12 h-12 mx-auto text-neon-purple/50" />
                            <div className="text-xs font-mono">SYSTEM READY</div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Controls */}
            <div className="p-4 z-10 shrink-0 bg-gradient-to-t from-black/40 to-transparent flex gap-2">
                <button 
                    onClick={() => handleGacha(1)}
                    disabled={isPulling}
                    className="flex-1 py-4 bg-gradient-to-r from-neon-purple to-blue-600 hover:from-neon-purple/80 hover:to-blue-500 text-white font-bold tracking-widest transition-all disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden group shadow-[0_0_15px_rgba(188,19,254,0.3)] active:scale-[0.98] text-xs md:text-sm"
                >
                    <span className="relative z-10 flex items-center justify-center gap-2">
                        <Sparkles size={14} className={isPulling ? "animate-spin" : ""} />
                        {isPulling ? '祈愿...' : '单抽 (160)'}
                    </span>
                    <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1s_infinite]" />
                </button>
                
                 <button 
                    onClick={() => handleGacha(10)}
                    disabled={isPulling}
                    className="flex-1 py-4 bg-gradient-to-r from-neon-gold/80 to-orange-600 hover:from-neon-gold hover:to-orange-500 text-white font-bold tracking-widest transition-all disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden group shadow-[0_0_15px_rgba(255,215,0,0.3)] active:scale-[0.98] text-xs md:text-sm"
                >
                    <span className="relative z-10 flex items-center justify-center gap-2">
                        <Star size={14} fill="currentColor" className={isPulling ? "animate-spin" : ""} />
                        {isPulling ? '祈愿...' : '十连 (1600)'}
                    </span>
                    <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1s_infinite]" />
                </button>
            </div>

            {/* History Log */}
            <div className="flex-1 overflow-hidden flex flex-col border-t border-white/10 bg-black/20 min-h-0">
                <div className="p-2 px-4 bg-black/40 text-[10px] text-gray-500 flex items-center gap-2 font-mono uppercase tracking-wider shrink-0">
                    <History size={10} />
                    Recent Acquisitions
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1 min-h-0 scroll-smooth custom-scrollbar">
                    <AnimatePresence initial={false}>
                        {history.map((item, idx) => (
                            <motion.div 
                                key={`${item.name}-${idx}`}
                                initial={{ opacity: 0, x: -10, height: 0 }}
                                animate={{ opacity: 1, x: 0, height: 'auto' }}
                                className={`flex items-center justify-between px-3 py-2 rounded border text-xs group hover:brightness-110 transition-all ${
                                    item.rarity === 5 ? 'bg-yellow-900/20 border-yellow-500/30 shadow-[inset_0_0_10px_rgba(255,215,0,0.1)]' : 
                                    item.rarity === 4 ? 'bg-purple-900/20 border-purple-500/30' : 'bg-white/5 border-white/5'
                                }`}
                            >
                                <span className={`${
                                    item.rarity === 5 ? 'text-neon-gold font-bold' : 
                                    item.rarity === 4 ? 'text-neon-purple' : 'text-gray-400'
                                }`}>{item.name}</span>
                                <span className="opacity-50 text-[10px] font-mono">{item.rarity}★</span>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            </div>
         </>
       )}

       {/* MUYU VIEW */}
       {activeTab === 'muyu' && (
           <div className="flex-1 flex flex-col items-center justify-center p-6 bg-black/40 relative overflow-hidden">
               <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-neon-green/20 via-transparent to-transparent" />
               
               <div className="text-center mb-12 relative z-10">
                   <div className="text-xs font-mono text-neon-green mb-2 tracking-widest">ELECTRONIC_MERIT</div>
                   <div className="text-6xl font-display font-bold text-white drop-shadow-[0_0_10px_rgba(0,255,65,0.5)]">
                       {merit}
                   </div>
                   <div className="text-[10px] text-gray-500 mt-2">赛博佛祖保佑你</div>
               </div>

               <button 
                   onClick={handleKnock}
                   className="relative group w-48 h-48 rounded-full flex items-center justify-center outline-none transition-transform duration-100 active:scale-95"
               >
                   <div className="absolute inset-0 rounded-full border-2 border-neon-green/30 group-hover:border-neon-green/60 transition-colors shadow-[0_0_30px_rgba(0,255,65,0.1)]" />
                   <div className="absolute inset-4 rounded-full border border-dashed border-neon-green/20 animate-spin-slow" />
                   <div className="absolute inset-8 rounded-full bg-gradient-to-br from-gray-900 to-black border border-gray-700 flex items-center justify-center group-hover:shadow-[0_0_50px_rgba(0,255,65,0.2)] transition-shadow">
                       <span className="text-4xl select-none group-hover:scale-110 transition-transform duration-200">🥁</span>
                   </div>
                   <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-full">
                       <motion.div 
                          key={merit}
                          initial={{ scale: 0, opacity: 0.8 }}
                          animate={{ scale: 2, opacity: 0 }}
                          transition={{ duration: 0.5 }}
                          className="absolute inset-0 rounded-full border-2 border-neon-green"
                       />
                   </div>
               </button>
               <div className="mt-12 text-center space-y-1">
                   <p className="text-xs text-gray-400">点击积攒功德</p>
                   <p className="text-[10px] text-red-400">*玩原神将自动扣除功德</p>
               </div>
           </div>
       )}

       {/* Unified Full Screen Result Modal */}
       <AnimatePresence>
           {showResultsModal && (
               <GachaResultsModal 
                   results={currentPullResults} 
                   onClose={() => setShowResultsModal(false)} 
               />
           )}
       </AnimatePresence>
    </div>
  );
};
