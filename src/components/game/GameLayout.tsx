'use client';

import React from 'react';
import { useGame, STAGES, BADGES } from '@/context/GameContext';
import { BookOpen, Star, LogOut, ArrowLeft, Award } from 'lucide-react';

interface GameLayoutProps {
  children: React.ReactNode;
}

export const GameLayout: React.FC<GameLayoutProps> = ({ children }) => {
  const { playerName, playerClass, currentStage, goToStage, resetGame, totalScore, badges, completedStages } = useGame();

  const activeStage = STAGES.find(s => s.num === currentStage);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors duration-300">
      {/* HEADER COMPONENT (Premium Apple style) */}
      <header className="sticky top-0 z-50 w-full apple-glass border-b border-border/40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo & Stage Info */}
          <div className="flex items-center space-x-1.5 sm:space-x-2.5">
            <div className="p-1 sm:p-1.5 bg-red-flag/10 text-red-flag rounded-lg">
              <BookOpen className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
            </div>
            <div>
              <h1 className="text-xs sm:text-base font-bold tracking-tight text-primary">
                <span className="hidden xs:inline">Sân Trường </span>Nghi Thức Đội
              </h1>
              {activeStage ? (
                <p className="text-[9px] sm:text-[10px] text-muted-foreground font-medium leading-none mt-0.5">
                  Trạm {activeStage.num}: {activeStage.name}
                </p>
              ) : (
                <p className="text-[9px] sm:text-[10px] text-muted-foreground font-medium leading-none mt-0.5">
                  Bản đồ thử thách Đội viên
                </p>
              )}
            </div>
          </div>

          {/* Player info & Badges & Stars */}
          <div className="flex items-center space-x-1.5 sm:space-x-3">
            {/* Player details */}
            <div className="hidden md:flex flex-col text-right">
              <span className="text-sm font-semibold text-primary">{playerName || 'Đội viên nhí'}</span>
              <span className="text-xs text-muted-foreground font-medium">Lớp: {playerClass || 'Chi đội mẫu'}</span>
            </div>

            {/* Badges Count */}
            <div className="flex items-center bg-secondary/60 hover:bg-secondary px-1.5 py-1 sm:px-2 md:px-3 md:py-1.5 rounded-xl border border-border/40 transition-colors">
              <Award className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-600 mr-0.5 sm:mr-1 md:mr-1.5" />
              <span className="text-[10px] sm:text-sm font-bold text-primary">{badges.length}/8</span>
            </div>

            {/* Score Count */}
            <div className="flex items-center bg-amber-500/10 px-1.5 py-1 sm:px-2 md:px-3 md:py-1.5 rounded-xl border border-amber-500/20">
              <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-amber-500 text-amber-500 mr-0.5 sm:mr-1 md:mr-1.5 animate-pulse" />
              <span className="text-[10px] sm:text-sm font-bold text-amber-600">{totalScore}đ</span>
            </div>

            {/* Reset Button (Ẩn hoàn toàn trên di động) */}
            <button
              onClick={() => {
                if (confirm('Bạn có chắc chắn muốn chơi lại từ đầu? Toàn bộ tiến trình sẽ bị xóa.')) {
                  resetGame();
                }
              }}
              className="apple-button hidden sm:flex p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl transition-colors cursor-pointer"
              title="Chơi lại từ đầu"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-2.5 xs:p-4 sm:p-6 lg:p-8 flex flex-col justify-start lg:justify-center items-center py-3 xs:py-4 lg:py-8 min-w-0">
        {/* Mobile Player Info */}
        <div className="md:hidden w-full max-w-4xl mb-3 bg-card/50 px-3 py-2 rounded-xl border border-border/30 flex justify-between items-center">
          <span className="text-[11px] font-semibold text-muted-foreground">Đội viên: <strong className="text-primary">{playerName || 'Đội viên nhí'}</strong></span>
          <span className="text-[11px] font-semibold text-muted-foreground">Lớp: <strong className="text-primary">{playerClass || 'Chi đội mẫu'}</strong></span>
        </div>

        {/* HUD Tiến trình Nghi thức Đội (Progress Bar) */}
        {currentStage > 0 && currentStage <= 8 && (
          <div className="w-full max-w-4xl mb-4 sm:mb-6 bg-card border border-border/40 rounded-2xl p-2.5 sm:p-4 apple-shadow flex flex-col space-y-1.5 animate-scale-in">
            <div className="flex justify-between items-center text-[10px] sm:text-xs font-bold text-muted-foreground uppercase tracking-wider">
              <span>Đường chạy Hội thi</span>
              <span className="text-red-flag">Trạm {currentStage}/8: {STAGES[currentStage - 1]?.name}</span>
            </div>
            <div className="relative pt-2 pb-1">
              {/* Thanh nền xám */}
              <div className="absolute top-1/2 left-0 -translate-y-1/2 w-full h-1 bg-secondary rounded-full"></div>
              {/* Thanh tiến trình đỏ cờ */}
              <div 
                className="absolute top-1/2 left-0 -translate-y-1/2 h-1 bg-gradient-to-r from-red-flag to-amber-500 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${currentStage > 1 ? ((currentStage - 1) / 7) * 100 : 0}%` }}
              ></div>
              
              {/* 8 Điểm tròn Trạm */}
              <div className="relative flex justify-between">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => {
                  const isCompleted = completedStages.includes(`stage${num}`);
                  const isCurrent = currentStage === num;
                  
                  return (
                    <div 
                      key={num}
                      className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-black text-[10px] sm:text-xs border transition-all duration-300 z-10 ${
                        isCurrent
                          ? 'bg-red-flag text-white border-transparent ring-4 ring-red-500/25 scale-110'
                          : isCompleted
                          ? 'bg-emerald-600 border-transparent text-white'
                          : 'bg-card border-border text-muted-foreground'
                      }`}
                      title={STAGES[num - 1]?.name}
                    >
                      {isCompleted ? '✓' : num}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {children}
      </main>

      {/* FOOTER */}
      <footer className="w-full py-4 border-t border-border/30 text-center text-xs text-muted-foreground">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 Sân Trường Nghi Thức Đội. Thiết kế theo tiêu chuẩn Premium Apple.</p>
        </div>
      </footer>
    </div>
  );
};
