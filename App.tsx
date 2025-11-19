
import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BackgroundEffects } from './components/BackgroundEffects';
import { TerminalPanel } from './components/TerminalPanel';
import { MainStage } from './components/MainStage';
import { ToolsPanel } from './components/ToolsPanel';
import { XPError } from './components/XPError';
import { BIBLE_QUOTES, SYSTEM_LOGS, XP_ERROR_QUOTES } from './constants';
import { LogEntry, GachaResult } from './types';
import { Maximize2, Power, Wifi, AlertTriangle } from 'lucide-react';

interface XPErrorItem {
    id: number;
    x: number;
    y: number;
    message: string;
}

const App: React.FC = () => {
  // State
  const [primogems, setPrimogems] = useState(0);
  const [chaosLevel, setChaosLevel] = useState(0);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [clickEffects, setClickEffects] = useState<{id: number, x: number, y: number, text: string, color: string}[]>([]);
  
  // XP Error State
  const [xpErrors, setXpErrors] = useState<XPErrorItem[]>([]);

  // Audio synth
  const synth = window.speechSynthesis;

  // Play simple beep for error
  const playErrorSound = () => {
     const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
     const osc = ctx.createOscillator();
     const gain = ctx.createGain();
     osc.type = 'sawtooth';
     osc.frequency.setValueAtTime(150, ctx.currentTime);
     osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.2);
     gain.gain.setValueAtTime(0.5, ctx.currentTime);
     gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
     osc.connect(gain);
     gain.connect(ctx.destination);
     osc.start();
     osc.stop(ctx.currentTime + 0.2);
  };

  // Helper to add logs
  const addLog = useCallback((msg: string, type: LogEntry['type'] = 'info') => {
    const newLog: LogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      message: msg,
      type
    };
    setLogs(prev => [newLog, ...prev].slice(0, 50)); // Keep last 50
  }, []);

  // Initial Logs
  useEffect(() => {
    SYSTEM_LOGS.forEach((log, i) => {
      setTimeout(() => addLog(log), i * 800);
    });
  }, [addLog]);

  // Text-to-speech helper
  const speak = (text: string, rate = 1.2, pitch = 0.8) => {
    if (synth.speaking) synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = rate;
    u.pitch = pitch;
    u.volume = 0.8;
    // Try to use a Chinese voice if available
    const voices = synth.getVoices();
    const zhVoice = voices.find(v => v.lang.includes('zh'));
    if (zhVoice) u.voice = zhVoice;
    
    synth.speak(u);
  };

  // Floating Text Effect
  const spawnEffect = (x: number, y: number, text: string, color: string) => {
    const id = Date.now();
    setClickEffects(prev => [...prev, { id, x, y, text, color }]);
    setTimeout(() => {
      setClickEffects(prev => prev.filter(e => e.id !== id));
    }, 1000);
  };

  // Spawn XP Error
  const spawnXPError = (count = 1) => {
     for(let i = 0; i < count; i++) {
         setTimeout(() => {
             const id = Date.now() + Math.random();
             const x = Math.random() * (window.innerWidth - 320) + 10;
             const y = Math.random() * (window.innerHeight - 200) + 10;
             const message = XP_ERROR_QUOTES[Math.floor(Math.random() * XP_ERROR_QUOTES.length)];
             setXpErrors(prev => [...prev, { id, x, y, message }]);
             playErrorSound();
         }, i * 100);
     }
  };

  const closeXPError = (id: number) => {
      setXpErrors(prev => prev.filter(e => e.id !== id));
      // Hydra effect: 30% chance to spawn 2 more when closing 1
      if (Math.random() > 0.7 && xpErrors.length < 20) {
          spawnXPError(2);
      }
  };

  // --- Handlers ---

  const handleStartImpact = (e: React.MouseEvent) => {
    setPrimogems(prev => prev + 1600);
    setChaosLevel(prev => prev + 1);
    addLog("系统警告：正在覆盖底层协议...", 'warning');
    spawnEffect(e.clientX, e.clientY, "原石 +1600", "#00f3ff");
    speak("原神，启动！");
    
    // Spawn initial errors
    spawnXPError(3);

    // Random background speech
    if (Math.random() > 0.7) {
        setTimeout(() => {
            speak("异世相遇，尽享美味", 1.5, 0.5);
        }, 1000);
    }
  };

  const handleGenerateBible = () => {
    const quote = BIBLE_QUOTES[Math.floor(Math.random() * BIBLE_QUOTES.length)];
    addLog(`[圣经]: ${quote}`, 'success');
    // 30% chance to speak
    if (Math.random() < 0.4) speak(quote.substring(0, 20)); 
  };

  const handleGachaPull = (results: GachaResult[]) => {
    const cost = results.length * 160;
    setPrimogems(prev => Math.max(0, prev - cost));

    // Logic for multiple pulls (10x)
    if (results.length > 1) {
        const fiveStars = results.filter(r => r.rarity === 5);
        const fourStars = results.filter(r => r.rarity === 4);
        const bestRarity = Math.max(...results.map(r => r.rarity));

        if (fiveStars.length > 0) {
            const names = fiveStars.map(r => r.name.split(' ')[0]).join(', ');
            addLog(`十连祈愿: 🌟 欧气爆发！获得 ${fiveStars.length} 个五星！(${names})`, 'success');
            speak(`出金了！${names}`, 1.2, 1.2);
            spawnEffect(window.innerWidth / 2, window.innerHeight / 2, `十连 ${fiveStars.length} 金！`, "#ffd700");
        } else if (fourStars.length > 0) {
            addLog(`十连祈愿: 获得 ${fourStars.length} 个四星保底。`, 'info');
            speak("十连紫光，勉强接受", 1.1, 1);
        } else {
            // Fallback (shouldn't happen with guarantee logic)
            addLog(`十连祈愿: 运气一般。`, 'error');
        }
        return;
    }

    // Logic for single pull
    const result = results[0];
    if (result.rarity === 5) {
        addLog(`祈愿: 🌟 欧皇降临！获得 5★ ${result.name} !!!`, 'success');
        
        // Special Check for Qiqi
        if (result.name.includes("七七")) {
             speak("啊！怎么又是七七！救命啊！", 1.3, 1.5); // High pitch panic
             spawnEffect(window.innerWidth / 2, window.innerHeight / 2, "痛苦面具", "#bc13fe");
             spawnXPError(2); // Spawn error on Qiqi
        } else {
             speak(`获得五星角色，${result.name}`, 1.1, 1.1);
             spawnEffect(window.innerWidth / 2, window.innerHeight / 2, "欧气爆发！", "#ffd700");
        }
    } else if (result.rarity === 4) {
        addLog(`祈愿: 获得 4★ ${result.name}`, 'info');
        speak("紫光，还行吧", 1.1, 1);
    } else {
        addLog(`祈愿: 获得 3★ 破烂 (${result.name})`, 'error');
        // Random annoyed speech for trash
        const trashTalk = ["三星垃圾", "非酋附体", "别抽了", "退钱"];
        speak(trashTalk[Math.floor(Math.random() * trashTalk.length)], 1.5, 0.5);
    }
  };

  const handleMeritAction = (x: number, y: number) => {
    spawnEffect(x, y, "功德 +1", "#00ff41");
    if (Math.random() > 0.8) {
        speak("功德加一", 2, 1.5);
    }
  };

  return (
    <div className="flex flex-col w-full h-screen text-white font-sans selection:bg-neon-green selection:text-black overflow-hidden bg-dark-bg">
      <BackgroundEffects />

      {/* Top Header */}
      <header className="h-14 shrink-0 bg-black/50 backdrop-blur-md border-b border-white/10 flex items-center justify-between px-6 z-50 relative">
        <div className="flex items-center gap-4">
           <Power size={20} className="text-neon-green animate-pulse" />
           <h1 className="font-display font-bold text-lg tracking-widest">
             提瓦特脑机切除终端 <span className="text-neon-green text-xs align-top">v6.4.8</span>
           </h1>
        </div>
        
        <div className="hidden md:flex items-center gap-8 font-mono text-xs text-gray-400">
            <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-neon-green rounded-full animate-pulse"></div>
                <span>系统状态：稳定</span>
            </div>
            <div className="flex items-center gap-2">
                <Wifi size={14} />
                <span>天理网络：已连接</span>
            </div>
            <div className="flex items-center gap-2 text-neon-red animate-pulse font-bold">
                <AlertTriangle size={14} />
                <span>警告：浓度超标</span>
            </div>
        </div>

        <div className="flex items-center gap-4">
            <span className="font-mono text-neon-blue">{new Date().toLocaleTimeString()}</span>
            <Maximize2 size={18} className="text-gray-500 cursor-pointer hover:text-white transition-colors" />
        </div>
      </header>

      {/* Main Grid Layout */}
      <main className="flex-1 overflow-hidden p-4 w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-full">
            
            {/* Left: Terminal */}
            <div className="hidden lg:block lg:col-span-3 h-full min-h-0">
                <TerminalPanel logs={logs} onGenerateBible={handleGenerateBible} />
            </div>

            {/* Center: Main Stage */}
            <div className="col-span-1 lg:col-span-6 h-full min-h-0 bg-panel-bg/50 border border-white/5 rounded-lg relative overflow-hidden backdrop-blur-sm flex flex-col">
                <div className="flex-1 relative">
                    <MainStage 
                        onStart={handleStartImpact} 
                        primogems={primogems}
                        chaosLevel={chaosLevel}
                    />
                </div>
                
                {/* Mobile only log view overlay */}
                <div className="lg:hidden absolute bottom-0 w-full h-32 bg-black/80 p-2 overflow-hidden text-xs font-mono pointer-events-none">
                    {logs.slice(0, 3).map(l => <div key={l.id} className="text-neon-green">{`> ${l.message}`}</div>)}
                </div>
            </div>

            {/* Right: Tools (Gacha & Muyu) */}
            <div className="lg:col-span-3 h-full min-h-0 hidden lg:block">
                <ToolsPanel 
                    onPull={handleGachaPull}
                    onMeritAction={handleMeritAction}
                />
            </div>
        </div>
      </main>

      {/* XP Error Layer */}
      <AnimatePresence>
          {xpErrors.map((err, index) => (
              <XPError 
                 key={err.id} 
                 {...err} 
                 onClose={closeXPError}
                 zIndex={150 + index}
              />
          ))}
      </AnimatePresence>

      {/* Global Click Effects Layer */}
      <div className="fixed inset-0 pointer-events-none z-[100]">
        <AnimatePresence>
            {clickEffects.map(effect => (
                <motion.div
                    key={effect.id}
                    initial={{ opacity: 1, y: effect.y - 20, x: effect.x }}
                    animate={{ opacity: 0, y: effect.y - 100 }}
                    exit={{ opacity: 0 }}
                    className="absolute font-display font-bold text-xl whitespace-nowrap"
                    style={{ color: effect.color, textShadow: `0 0 10px ${effect.color}` }}
                >
                    {effect.text}
                </motion.div>
            ))}
        </AnimatePresence>
      </div>
      
      {/* Custom Cursor */}
      <CursorFollower />
    </div>
  );
};

const CursorFollower = () => {
    const [pos, setPos] = useState({x: -100, y: -100});
    
    useEffect(() => {
        const move = (e: MouseEvent) => setPos({x: e.clientX, y: e.clientY});
        window.addEventListener('mousemove', move);
        return () => window.removeEventListener('mousemove', move);
    }, []);

    return (
        <div 
            className="fixed w-8 h-8 border border-neon-green rounded-full pointer-events-none z-[9999] transition-transform duration-75 mix-blend-difference flex items-center justify-center"
            style={{ left: pos.x - 16, top: pos.y - 16 }}
        >
            <div className="w-1 h-1 bg-neon-green rounded-full"></div>
        </div>
    );
};

export default App;
