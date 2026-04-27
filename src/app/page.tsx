"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Skull, Zap, Trophy, Play, Info, RotateCcw } from "lucide-react";
import CameraView from "@/components/CameraView";
import GameTimer from "@/components/GameTimer";
import ScoreBoard from "@/components/ScoreBoard";

type GameState = "landing" | "setup" | "playing" | "ended";
type TimeMode = 10 | 20 | 30;

export default function Home() {
  const [gameState, setGameState] = useState<GameState>("landing");
  const [timeMode, setTimeMode] = useState<TimeMode>(20);
  const [timeLeft, setTimeLeft] = useState<number>(20);
  const [score, setScore] = useState(0);

  // Timer logic
  useEffect(() => {
    let timerId: NodeJS.Timeout;
    
    if (gameState === "playing" && timeLeft > 0) {
      timerId = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 0.1) {
            clearInterval(timerId);
            setGameState("ended");
            return 0;
          }
          return prev - 0.1;
        });
      }, 100);
    } else if (timeLeft <= 0 && gameState === "playing") {
      setGameState("ended");
    }

    return () => {
      if (timerId) clearInterval(timerId);
    };
  }, [gameState, timeLeft]);

  const handleStartSetup = () => {
    setGameState("setup");
  };

  const handleStartGame = () => {
    setScore(0);
    setTimeLeft(timeMode);
    setGameState("playing");
  };

  const handleGestureDetected = () => {
    if (gameState === "playing") {
      setScore((prev) => prev + 1);
    }
  };

  const handlePlayAgain = () => {
    setGameState("setup");
    setScore(0);
  };

  const getPerformanceMessage = (finalScore: number, time: number) => {
    // Score per second logic
    const scorePerSec = finalScore / time;
    
    if (scorePerSec > 1.5) return "Ultimate 6-7 Master 👑";
    if (scorePerSec >= 0.8) return "Certified Brainrot User 🧠";
    return "Brainrot Beginner 👶";
  };

  return (
    <main className="min-h-screen relative flex flex-col items-center justify-center p-4 overflow-hidden">
      {/* Dynamic Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-neon-purple/20 blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-neon-cyan/20 blur-[120px]" />
      </div>

      <div className="z-10 w-full max-w-4xl mx-auto flex flex-col items-center gap-8">
        
        {/* Header - Always visible unless playing full screen */}
        <div className="text-center mb-4">
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight glitch-text mb-2 text-transparent bg-clip-text bg-gradient-to-r from-neon-purple via-neon-pink to-neon-cyan drop-shadow-2xl">
            Brainrot Count Challenge
          </h1>
          <p className="text-zinc-400 font-medium tracking-wide">Are you a certified 6-7 master?</p>
        </div>

        <AnimatePresence mode="wait">
          {/* LANDING PAGE */}
          {gameState === "landing" && (
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center gap-6"
            >
              <div className="flex gap-4">
                <button
                  onClick={handleStartSetup}
                  className="flex items-center gap-2 px-8 py-4 bg-neon-purple hover:bg-neon-pink text-white rounded-full font-bold text-xl transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(176,38,255,0.4)]"
                >
                  <Play className="w-6 h-6" />
                  Start Game
                </button>
                <button
                  onClick={() => alert("Show '6-7' hand gestures to the camera (or tap the camera feed) as fast as you can before the time runs out!")}
                  className="flex items-center gap-2 px-8 py-4 bg-zinc-800 hover:bg-zinc-700 text-white rounded-full font-bold text-xl transition-all hover:scale-105 active:scale-95 border border-zinc-700"
                >
                  <Info className="w-6 h-6" />
                  How to Play
                </button>
              </div>
              <div className="mt-12 opacity-50 flex items-center gap-2">
                <Skull className="w-5 h-5 animate-bounce" />
                <span className="text-sm font-mono uppercase">Warning: Highly Addictive</span>
                <Skull className="w-5 h-5 animate-bounce" />
              </div>
            </motion.div>
          )}

          {/* SETUP SCREEN */}
          {gameState === "setup" && (
            <motion.div
              key="setup"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="w-full flex flex-col items-center gap-8"
            >
              <div className="flex flex-col items-center gap-4 bg-zinc-900/50 p-8 rounded-3xl border border-zinc-800 backdrop-blur-sm w-full max-w-2xl">
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                  <Zap className="w-6 h-6 text-neon-cyan" />
                  Select Time Mode
                </h2>
                
                <div className="flex flex-wrap justify-center gap-4 w-full">
                  {[
                    { time: 10, label: "Hard", color: "border-red-500 text-red-500" },
                    { time: 20, label: "Normal", color: "border-neon-purple text-neon-purple" },
                    { time: 30, label: "Easy / Warm-up", color: "border-neon-cyan text-neon-cyan" }
                  ].map((mode) => (
                    <button
                      key={mode.time}
                      onClick={() => setTimeMode(mode.time as TimeMode)}
                      className={`flex-1 min-w-[120px] p-4 rounded-xl border-2 transition-all ${
                        timeMode === mode.time 
                          ? `${mode.color.split(' ')[0]} bg-zinc-800 scale-105 shadow-[0_0_15px_currentColor]` 
                          : "border-zinc-700 text-zinc-400 hover:border-zinc-500"
                      }`}
                    >
                      <div className="text-3xl font-black">{mode.time}s</div>
                      <div className="text-xs uppercase tracking-widest mt-1 opacity-80">{mode.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="w-full max-w-2xl text-center">
                <p className="text-zinc-400 mb-4 text-sm uppercase tracking-wider">Camera Preview</p>
                <CameraView isPlaying={false} onGestureDetected={() => {}} />
                
                <button
                  onClick={handleStartGame}
                  className="mt-8 w-full py-5 bg-gradient-to-r from-neon-purple to-neon-cyan hover:from-neon-pink hover:to-neon-purple text-white rounded-2xl font-black text-2xl uppercase tracking-widest transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl"
                >
                  Ready? Start!
                </button>
              </div>
            </motion.div>
          )}

          {/* PLAYING SCREEN */}
          {gameState === "playing" && (
            <motion.div
              key="playing"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full flex flex-col items-center gap-8"
            >
              <div className="flex flex-col md:flex-row items-center justify-between w-full max-w-4xl gap-8">
                <div className="flex-1 w-full">
                  <GameTimer timeLeft={timeLeft} totalTime={timeMode} />
                </div>
                <div className="flex-1 w-full">
                  <ScoreBoard score={score} />
                </div>
              </div>

              <div className="w-full mt-4">
                <CameraView isPlaying={true} onGestureDetected={handleGestureDetected} />
              </div>
            </motion.div>
          )}

          {/* ENDED SCREEN */}
          {gameState === "ended" && (
            <motion.div
              key="ended"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center gap-8 bg-zinc-900/80 p-12 rounded-3xl border-2 border-neon-cyan shadow-[0_0_50px_rgba(0,240,255,0.2)] backdrop-blur-md w-full max-w-2xl"
            >
              <Trophy className="w-24 h-24 text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.5)] animate-bounce" />
              
              <div className="text-center">
                <h2 className="text-3xl font-bold text-white mb-2">Time's Up!</h2>
                <div className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-neon-pink to-neon-cyan my-6 drop-shadow-lg">
                  {score}
                </div>
                <p className="text-xl text-zinc-300 uppercase tracking-widest">Total 6-7s counted</p>
              </div>

              <div className="py-4 px-8 bg-zinc-800 rounded-xl border border-zinc-700 w-full text-center">
                <p className="text-sm text-zinc-400 uppercase mb-1">Your Rank:</p>
                <p className="text-2xl font-black text-neon-purple drop-shadow-md">
                  {getPerformanceMessage(score, timeMode)}
                </p>
              </div>

              <button
                onClick={handlePlayAgain}
                className="flex items-center gap-2 px-10 py-5 bg-white text-black hover:bg-zinc-200 rounded-full font-black text-xl uppercase tracking-wider transition-all hover:scale-105 active:scale-95 shadow-xl mt-4"
              >
                <RotateCcw className="w-6 h-6" />
                Play Again
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
