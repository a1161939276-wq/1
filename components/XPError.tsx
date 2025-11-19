
import React from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';

interface XPErrorProps {
  id: number;
  x: number;
  y: number;
  message: string;
  onClose: (id: number) => void;
  zIndex: number;
}

export const XPError: React.FC<XPErrorProps> = ({ id, x, y, message, onClose, zIndex }) => {
  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.8, opacity: 0 }}
      transition={{ duration: 0.1 }}
      className="fixed w-[300px] bg-[#ECE9D8] border-t-2 border-l-2 border-white border-r-2 border-b-2 border-black shadow-xl font-sans select-none"
      style={{ 
        left: x, 
        top: y, 
        zIndex: zIndex,
        boxShadow: "4px 4px 10px rgba(0,0,0,0.5)"
      }}
    >
      {/* Title Bar */}
      <div className="h-8 bg-gradient-to-r from-[#0058EE] via-[#3A93FF] to-[#0058EE] flex items-center justify-between px-1 py-1 select-none">
        <div className="text-white font-bold text-xs ml-1 tracking-wide drop-shadow-md flex items-center gap-1">
           <span>Error</span>
        </div>
        <button 
          onClick={() => onClose(id)}
          className="w-5 h-5 bg-[#DA3610] border border-white/50 rounded-[2px] flex items-center justify-center hover:bg-[#ff5533] active:bg-[#aa2200]"
        >
          <X size={14} color="white" strokeWidth={3} />
        </button>
      </div>

      {/* Content */}
      <div className="p-4 flex gap-4 items-start">
        <div className="shrink-0">
            {/* Custom red X icon drawn with div/css to look retro */}
            <div className="w-8 h-8 bg-white border border-red-600 rounded-full flex items-center justify-center shadow-sm">
                <X size={20} className="text-red-600" strokeWidth={3} />
            </div>
        </div>
        <div className="flex flex-col gap-4 w-full">
            <p className="text-black text-xs leading-relaxed font-[Tahoma] antialiased">
                {message}
            </p>
        </div>
      </div>

      {/* Footer Buttons */}
      <div className="flex justify-end px-4 pb-4">
         <button 
            onClick={() => onClose(id)}
            className="px-6 py-1 bg-[#ECE9D8] border-t-2 border-white border-l-2 border-white border-r-2 border-black border-b-2 border-black text-black text-xs active:border-t-black active:border-l-black active:border-white active:bg-gray-300 outline outline-1 outline-black/50"
         >
            OK
         </button>
      </div>
    </motion.div>
  );
};
