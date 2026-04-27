"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Camera, CameraOff, Activity } from "lucide-react";

interface CameraViewProps {
  isPlaying: boolean;
  onGestureDetected: () => void;
}

export default function CameraView({ isPlaying, onGestureDetected }: CameraViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  
  // Motion detection state
  const previousFrameRef = useRef<Uint8ClampedArray | null>(null);
  const lastCountTimeRef = useRef<number>(0);
  const motionHistoryRef = useRef<number[]>([]);
  const isMovingRef = useRef<boolean>(false);

  // Setup Camera
  useEffect(() => {
    let stream: MediaStream | null = null;
    const setupCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: 320, height: 240 },
          audio: false,
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setHasPermission(true);
      } catch (err) {
        console.error("Error accessing camera:", err);
        setHasPermission(false);
      }
    };
    setupCamera();
    return () => {
      if (stream) stream.getTracks().forEach((track) => track.stop());
    };
  }, []);

  // Motion Tracking loop (Fast Pixel Differencing)
  useEffect(() => {
    if (!isPlaying || !hasPermission || !videoRef.current || !canvasRef.current) return;

    let requestId: number;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    
    if (!ctx) return;

    // We process at a low resolution for extreme speed
    canvas.width = 64;
    canvas.height = 48;

    const detectMotion = () => {
      if (video.readyState >= 2) {
        // Draw current frame to canvas
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const currentImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const currentPixels = currentImageData.data;
        
        let motionScore = 0;

        if (previousFrameRef.current) {
          const prevPixels = previousFrameRef.current;
          
          // Calculate pixel differences (we only check the green channel for speed)
          for (let i = 1; i < currentPixels.length; i += 4) {
            const diff = Math.abs(currentPixels[i] - prevPixels[i]);
            if (diff > 30) { // Threshold for change
              motionScore++;
            }
          }
        }

        // Save current frame for next comparison
        previousFrameRef.current = new Uint8ClampedArray(currentPixels);

        // Analyze motion rhythm
        // The 6-7 gesture is rhythmic. High motion (moving), low motion (stops at peak/bottom).
        const history = motionHistoryRef.current;
        history.push(motionScore);
        if (history.length > 10) history.shift();

        // Calculate average recent motion
        const avgMotion = history.reduce((a, b) => a + b, 0) / history.length;
        const motionThreshold = (canvas.width * canvas.height) * 0.05; // 5% of pixels moving

        const now = performance.now();
        
        if (avgMotion > motionThreshold) {
          if (!isMovingRef.current) {
            // Started moving
            isMovingRef.current = true;
          }
        } else {
          if (isMovingRef.current) {
            // Stopped moving (completed one stroke of the up/down motion)
            isMovingRef.current = false;
            
            // If it's been a little bit since the last count, count it!
            if (now - lastCountTimeRef.current > 250) { // Max 4 counts per second
              onGestureDetected();
              lastCountTimeRef.current = now;
            }
          }
        }
      }
      
      requestId = requestAnimationFrame(detectMotion);
    };

    detectMotion();

    return () => {
      cancelAnimationFrame(requestId);
    };
  }, [isPlaying, hasPermission, onGestureDetected]);

  return (
    <div className="relative w-full max-w-2xl mx-auto rounded-2xl overflow-hidden border-4 border-neon-purple shadow-[0_0_20px_rgba(176,38,255,0.5)]">
      {hasPermission === false ? (
        <div className="flex flex-col items-center justify-center h-64 bg-zinc-900 text-center p-6">
          <CameraOff className="w-12 h-12 text-red-500 mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">Camera Access Denied</h3>
          <p className="text-gray-400">Please allow camera access to play.</p>
        </div>
      ) : (
        <div className="relative aspect-video bg-zinc-900 flex items-center justify-center">
          {hasPermission === null && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Camera className="w-12 h-12 text-neon-cyan animate-pulse" />
            </div>
          )}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover ${isPlaying ? "" : "opacity-50 blur-sm"} transition-all duration-500 transform scale-x-[-1]`}
          />
          
          {/* Hidden canvas for fast pixel processing */}
          <canvas ref={canvasRef} className="hidden" />
          
          {/* Status Overlay */}
          <div className="absolute top-4 left-4 bg-black/60 px-3 py-1.5 rounded-full border border-zinc-700 backdrop-blur-sm flex items-center gap-2">
            <Activity className="w-4 h-4 text-neon-cyan animate-pulse" />
            <span className="text-xs font-mono text-zinc-300">Fast Motion Tracking Active</span>
          </div>

          {isPlaying && (
            <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-end pb-8">
              <span className="text-white/80 font-black text-2xl uppercase tracking-widest drop-shadow-md bg-black/30 px-6 py-2 rounded-full backdrop-blur-sm border border-white/10 animate-bounce">
                Do the 6-7 motion!
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

