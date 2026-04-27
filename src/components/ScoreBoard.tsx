"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

interface ScoreBoardProps {
  score: number;
}

export default function ScoreBoard({ score }: ScoreBoardProps) {
  return (
    <div className="flex flex-col items-center justify-center p-6 bg-zinc-900/80 backdrop-blur-md rounded-3xl border border-zinc-800 shadow-2xl relative overflow-hidden group">
      <div className="absolute inset-0 bg-gradient-to-br from-neon-purple/20 via-transparent to-neon-cyan/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      <div className="flex items-center gap-2 mb-2 text-zinc-400 font-semibold tracking-widest uppercase text-sm">
        <Sparkles className="w-4 h-4 text-neon-pink" />
        <span>Brainrot Count</span>
        <Sparkles className="w-4 h-4 text-neon-pink" />
      </div>

      <motion.div
        key={score}
        initial={{ scale: 1.5, opacity: 0, y: -20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-neon-purple via-neon-pink to-neon-cyan drop-shadow-lg"
      >
        {score}
      </motion.div>
    </div>
  );
}
