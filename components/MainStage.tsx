import React, { useState } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { Zap, Triangle } from 'lucide-react';

interface MainStageProps {
  onStart: (e: React.MouseEvent) => void;
  primogems: number;
  chaosLevel: number;
}

export const MainStage: React.FC<MainStageProps> = ({ onStart, primogems, chaosLevel }) => {
  const controls = useAnimation();
  const [isHovered, setIsHovered] = useState(false);

  const handleStart = (e: React.MouseEvent) => {
    controls.start({
      scale: [1, 0.9, 1.1, 1],
      rotate: [0, -5, 5, 0],
      transition: { duration: 0.4 }
    });
    onStart(e);
  };

  return (
    <div className="relative h-full flex flex-col items-center justify-center p-6">
      {/* Floating Elements */}
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute w-[400px] h-[400px] border border-neon-blue/20 rounded-full border-dashed pointer-events-none" 
      />
       <motion.div 
        animate={{ rotate: -360 }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        className="absolute w-[350px] h-[350px] border border-neon-purple/20 rounded-full pointer-events-none" 
      />

      {/* Stats */}
      <motion.div 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="absolute top-10 flex flex-col items-center gap-2"
      >
        <div className="flex items-center gap-2 bg-black/60 px-6 py-2 rounded-full border border-neon-blue/50 shadow-[0_0_15px_rgba(0,243,255,0.3)] backdrop-blur-md">
          <Triangle fill="currentColor" className="text-white rotate-180" size={16} />
          <span className="text-neon-blue font-display font-bold text-xl tracking-wider">{primogems.toLocaleString()}</span>
        </div>
        <span className="text-[10px] text-gray-500 tracking-[0.2em]">当前原石 (PRIMOGEMS)</span>
      </motion.div>

      {/* THE BUTTON */}
      <motion.button
        animate={controls}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={handleStart}
        className="relative w-64 h-64 rounded-full group z-10 outline-none focus:outline-none cursor-none"
      >
        {/* Button Layers */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-b from-gray-800 to-black border-4 border-gray-600 shadow-2xl"></div>
        
        {/* Active Ring */}
        <div className={`absolute inset-2 rounded-full border-4 transition-all duration-300 ${isHovered ? 'border-neon-gold shadow-[0_0_30px_rgba(255,215,0,0.6)]' : 'border-white/10'}`}></div>
        
        {/* Inner Core */}
        <div className="absolute inset-4 rounded-full bg-gradient-to-br from-white to-gray-300 overflow-hidden flex items-center justify-center shadow-inner">
          {/* Element Icon */}
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
          <motion.div
            animate={isHovered ? { scale: 1.1, opacity: 1 } : { scale: 1, opacity: 0.8 }}
            className="relative z-20 text-center"
          >
            <div className="flex justify-center mb-2 text-gray-800">
               <Zap size={48} fill="currentColor" />
            </div>
            <h1 className="font-display font-black text-3xl text-gray-900 leading-none tracking-wider">
              原神<br/>启动
            </h1>
          </motion.div>
        </div>

        {/* Glitch Overlay when chaotic */}
        {chaosLevel > 2 && (
          <motion.div 
            className="absolute inset-0 rounded-full bg-neon-red mix-blend-overlay opacity-0"
            animate={{ opacity: [0, 0.5, 0] }}
            transition={{ duration: 0.2, repeat: Infinity, repeatDelay: Math.random() * 2 }}
          />
        )}
      </motion.button>

      {/* Chaos Meter */}
      <div className="absolute bottom-10 w-64">
        <div className="flex justify-between text-xs text-gray-500 mb-1 font-mono">
          <span>系统理智值 (SANITY)</span>
          <span>{Math.max(100 - chaosLevel * 5, 0)}%</span>
        </div>
        <div className="h-1 w-full bg-gray-800 rounded overflow-hidden">
          <motion.div 
            className="h-full bg-gradient-to-r from-neon-blue to-neon-red"
            initial={{ width: '100%' }}
            animate={{ width: `${Math.max(100 - chaosLevel * 5, 0)}%` }}
          />
        </div>
      </div>
    </div>
  );
};