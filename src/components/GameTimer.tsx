"use client";

import { motion } from "framer-motion";
import { Timer } from "lucide-react";

interface GameTimerProps {
  timeLeft: number;
  totalTime: number;
}

export default function GameTimer({ timeLeft, totalTime }: GameTimerProps) {
  const percentage = (timeLeft / totalTime) * 100;
  
  // Change color based on time remaining
  const getColor = () => {
    if (percentage > 50) return "text-neon-cyan";
    if (percentage > 20) return "text-neon-purple";
    return "text-red-500 animate-pulse";
  };

  const getBgColor = () => {
    if (percentage > 50) return "bg-neon-cyan";
    if (percentage > 20) return "bg-neon-purple";
    return "bg-red-500";
  };

  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center gap-4">
      <div className="flex items-center gap-3">
        <Timer className={`w-8 h-8 ${getColor()}`} />
        <span className={`text-5xl font-black tabular-nums tracking-tighter ${getColor()} drop-shadow-[0_0_8px_currentColor]`}>
          {timeLeft.toFixed(1)}s
        </span>
      </div>
      
      <div className="w-full h-4 bg-zinc-800 rounded-full overflow-hidden border border-zinc-700">
        <motion.div 
          className={`h-full ${getBgColor()}`}
          initial={{ width: "100%" }}
          animate={{ width: `${percentage}%` }}
          transition={{ ease: "linear", duration: 0.1 }}
        />
      </div>
    </div>
  );
}
