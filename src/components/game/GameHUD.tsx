'use client';

import React from 'react';
import { Star, Clock, AlertTriangle, ShieldAlert } from 'lucide-react';

interface GameHUDProps {
  score: number;
  timeRemaining: number;
  maxTime: number;
  errors: number;
  rank: 'S' | 'A' | 'B' | 'C';
}

export const GameHUD: React.FC<GameHUDProps> = ({
  score,
  timeRemaining,
  maxTime,
  errors,
  rank
}) => {
  // Tính tỷ lệ phần trăm thời gian còn lại
  const timePercent = Math.max(0, Math.min(100, (timeRemaining / maxTime) * 100));

  const getRankColor = (r: 'S' | 'A' | 'B' | 'C') => {
    switch (r) {
      case 'S': return 'bg-amber-500 text-white shadow-amber-500/35 ring-amber-500/20';
      case 'A': return 'bg-blue-600 text-white shadow-blue-600/35 ring-blue-600/20';
      case 'B': return 'bg-purple-600 text-white shadow-purple-600/35 ring-purple-600/20';
      case 'C': return 'bg-slate-500 text-white shadow-slate-500/35 ring-slate-500/20';
    }
  };

  return (
    <div className="w-full bg-secondary/40 border border-border/40 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3 mb-6">
      
      {/* 1. Điểm số tích lũy & Hạng */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-1.5 bg-card px-3 py-1.5 rounded-xl border border-border/50 shadow-sm">
          <Star className="w-4 h-4 fill-amber-500 text-amber-500 animate-pulse" />
          <span className="text-sm font-bold text-primary">{score} <span className="text-[10px] text-muted-foreground">Điểm</span></span>
        </div>

        <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-sm shadow-md ring-4 transition-all duration-300 ${getRankColor(rank)}`}>
          {rank}
        </div>
      </div>

      {/* 2. Thanh thời gian đếm lùi */}
      <div className="flex-1 min-w-[150px] flex items-center space-x-2.5">
        <Clock className={`w-4 h-4 ${timeRemaining < 10 ? 'text-destructive animate-bounce' : 'text-muted-foreground'}`} />
        <div className="flex-1 h-3 bg-secondary rounded-full border border-border/30 relative overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-200 ${
              timePercent > 50 
                ? 'bg-emerald-600' 
                : timePercent > 20 
                ? 'bg-amber-500' 
                : 'bg-destructive animate-pulse'
            }`}
            style={{ width: `${timePercent}%` }}
          ></div>
        </div>
        <span className={`text-xs font-bold ${timeRemaining < 10 ? 'text-destructive font-black' : 'text-primary'}`}>
          {timeRemaining}s
        </span>
      </div>

      {/* 3. Đếm lỗi */}
      <div className="flex items-center space-x-1.5 bg-card px-3 py-1.5 rounded-xl border border-border/50 shadow-sm">
        <ShieldAlert className={`w-4 h-4 ${errors > 0 ? 'text-destructive animate-shake' : 'text-muted-foreground'}`} />
        <span className="text-xs font-bold text-muted-foreground">Lỗi: <strong className={errors > 0 ? 'text-destructive font-extrabold' : 'text-primary'}>{errors}</strong></span>
      </div>
    </div>
  );
};
