'use client';

import React, { useEffect, useState } from 'react';
import { useGame, STAGES } from '@/context/GameContext';
import { Play, Sparkles } from 'lucide-react';

interface TransitionScreenProps {
  onTransitionEnd: () => void;
}

export const TransitionScreen: React.FC<TransitionScreenProps> = ({ onTransitionEnd }) => {
  const { nextStageNum, playerName } = useGame();
  const [countdown, setCountdown] = useState(3);
  
  const nextStage = STAGES.find(s => s.num === nextStageNum);

  // Phát hiệu ứng âm thanh chuyển trạm bằng Web Audio API
  useEffect(() => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      // Tạo hiệu ứng tiếng còi giục giã hoặc tiếng vút nhanh
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.4);
      
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch (e) {
      console.warn('Audio is blocked by browser policies until user interaction.');
    }
  }, []);

  useEffect(() => {
    // Đếm ngược từ 3 về 1
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (countdown === 0) {
      onTransitionEnd();
    }
  }, [countdown, onTransitionEnd]);

  if (!nextStage) return null;

  return (
    <div className="w-full max-w-2xl bg-card border border-border/40 rounded-3xl apple-shadow p-8 flex flex-col items-center justify-between text-center relative overflow-hidden min-h-[350px] sm:min-h-[420px] animate-fade-in">
      {/* Hiệu ứng tia sáng búp măng non chuyển trạm */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-red-flag/5 rounded-full blur-3xl pointer-events-none animate-pulse"></div>

      <div className="w-full space-y-1">
        <span className="text-[10px] font-extrabold text-red-600 uppercase tracking-widest block bg-red-500/10 px-3 py-1 rounded-full w-max mx-auto">
          Xuất sắc, Chi Đội Trưởng {playerName}!
        </span>
        <h2 className="text-xl sm:text-2xl font-black text-primary mt-4">
          Di chuyển sang Trạm {nextStage.num}
        </h2>
        <p className="text-xs text-muted-foreground max-w-sm mx-auto font-medium">
          {nextStage.name} • {nextStage.skills}
        </p>
      </div>

      {/* Mascot Măng Non & Hoạt Ảnh Di Chuyển Chân */}
      <div className="my-6 flex flex-col items-center relative">
        <div className="w-24 h-24 bg-gradient-to-tr from-green-bamboo to-emerald-400 rounded-3xl apple-shadow flex items-center justify-center relative animate-bounce">
          {/* Vẽ búp măng non đại diện */}
          <svg width="60" height="60" viewBox="0 0 24 24" fill="none" className="text-white">
            <path d="M12 2C8 6 8 18 12 22C16 18 16 6 12 2Z" fill="currentColor" />
            <path d="M12 6C10 9 10 17 12 20C14 17 14 9 12 6Z" fill="#ffffff" opacity="0.4" />
          </svg>
          <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-[8px] font-bold text-white items-center justify-center">!</span>
          </span>
        </div>
        
        {/* Đường chạy nhỏ phía dưới chân mascot */}
        <div className="w-48 h-2 bg-secondary/80 rounded-full border border-border/20 mt-4 overflow-hidden relative flex items-center">
          <div className="h-full bg-gradient-to-r from-red-flag to-amber-500 rounded-full animate-progress-trans" style={{ width: '100%' }}></div>
        </div>
        
        <p className="text-xs font-bold text-emerald-700 italic mt-3 flex items-center justify-center space-x-1.5 bg-emerald-500/10 px-3.5 py-1.5 rounded-2xl border border-emerald-500/20">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600 animate-spin" />
          <span>Bạn Măng Non đang mở cửa trạm mới...</span>
        </p>
      </div>

      {/* Countdown To Start */}
      <div className="w-full flex flex-col items-center">
        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Trận đấu bắt đầu sau:</span>
        <div className="text-4xl sm:text-5xl font-black text-red-flag animate-scale-in my-1">
          {countdown}
        </div>
        <p className="text-[10px] text-muted-foreground max-w-xs leading-normal">
          Hãy chuẩn bị sẵn tinh thần! Điểm số tốc độ sẽ đếm lùi ngay khi trạm mở cửa.
        </p>
      </div>

      <style jsx>{`
        @keyframes progress-trans {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(0%); }
        }
        .animate-progress-trans {
          animation: progress-trans 3s linear forwards;
        }
      `}</style>
    </div>
  );
};
