
import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Skull } from 'lucide-react';
import { LogEntry } from '../types';
import { GlitchText } from './GlitchText';

interface TerminalPanelProps {
  logs: LogEntry[];
  onGenerateBible: () => void;
}

export const TerminalPanel: React.FC<TerminalPanelProps> = ({ logs, onGenerateBible }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="h-full flex flex-col bg-panel-bg border border-neon-green/30 backdrop-blur-sm overflow-hidden relative rounded-lg">
      <div className="p-3 border-b border-neon-green/30 flex items-center justify-between bg-neon-green/5 shrink-0">
        <div className="flex items-center gap-2 text-neon-green">
          <Terminal size={18} />
          <h3 className="font-display text-sm tracking-widest font-bold">圣经咏唱终端_LOGS</h3>
        </div>
        <div className="flex gap-1">
            <span className="w-3 h-3 rounded-full bg-red-500/50"></span>
            <span className="w-3 h-3 rounded-full bg-yellow-500/50"></span>
            <span className="w-3 h-3 rounded-full bg-green-500/50"></span>
        </div>
      </div>

      {/* Logs Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 font-mono text-xs space-y-2 scroll-smooth min-h-0"
      >
        <AnimatePresence mode='popLayout'>
          {logs.map((log) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className={`border-l-2 pl-2 py-1 break-all ${
                log.type === 'error' ? 'border-neon-red text-red-400' :
                log.type === 'warning' ? 'border-neon-gold text-yellow-200' :
                log.type === 'success' ? 'border-neon-blue text-cyan-300' :
                'border-gray-500 text-gray-400'
              }`}
            >
              <span className="opacity-50 text-[10px] mr-2">[{log.timestamp}]</span>
              <span>{log.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Control Area */}
      <div className="p-4 border-t border-neon-green/30 bg-black/40 shrink-0">
         <button 
            onClick={onGenerateBible}
            className="w-full group relative overflow-hidden px-4 py-3 bg-neon-green/10 hover:bg-neon-green/20 border border-neon-green/50 transition-all duration-200 flex items-center justify-center gap-2"
         >
            <div className="absolute inset-0 w-1 bg-neon-green group-hover:w-full transition-all duration-300 opacity-10"></div>
            <Skull className="text-neon-green group-hover:animate-pulse" size={18} />
            <GlitchText text="生成暴论 (GENERATE)" className="text-neon-green font-bold tracking-wider" />
         </button>
      </div>
    </div>
  );
};
