'use client';

import React from 'react';
import { useGame, STAGES, BADGES } from '@/context/GameContext';
import { BookOpen, Star, LogOut, ArrowLeft, Award } from 'lucide-react';

interface GameLayoutProps {
  children: React.ReactNode;
}

export const GameLayout: React.FC<GameLayoutProps> = ({ children }) => {
  const { playerName, playerClass, currentStage, goToStage, resetGame, totalStars, badges } = useGame();

  const activeStage = STAGES.find(s => s.num === currentStage);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors duration-300">
      {/* HEADER COMPONENT (Premium Apple style) */}
      <header className="sticky top-0 z-50 w-full apple-glass border-b border-border/40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo & Stage Info */}
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-red-flag/10 text-red-flag rounded-xl">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-semibold tracking-tight text-primary">
                Sân Trường Nghi Thức Đội
              </h1>
              {activeStage ? (
                <p className="text-xs text-muted-foreground font-medium">
                  Trạm {activeStage.num}: {activeStage.name}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground font-medium">
                  Bản đồ thử thách nghi thức Đội
                </p>
              )}
            </div>
          </div>

          {/* Player info & Badges & Stars */}
          <div className="flex items-center space-x-4">
            {/* Player details */}
            <div className="hidden md:flex flex-col text-right">
              <span className="text-sm font-semibold text-primary">{playerName}</span>
              <span className="text-xs text-muted-foreground font-medium">Lớp: {playerClass}</span>
            </div>

            {/* Badges Count */}
            <div className="flex items-center bg-secondary/60 hover:bg-secondary px-3 py-1.5 rounded-xl border border-border/40 transition-colors">
              <Award className="w-4 h-4 text-emerald-600 mr-1.5" />
              <span className="text-xs sm:text-sm font-bold text-primary">{badges.length} / 8</span>
            </div>

            {/* Stars Count */}
            <div className="flex items-center bg-amber-500/10 px-3 py-1.5 rounded-xl border border-amber-500/20">
              <Star className="w-4 h-4 fill-amber-500 text-amber-500 mr-1.5 animate-pulse" />
              <span className="text-xs sm:text-sm font-bold text-amber-600">{totalStars} Sao</span>
            </div>

            {/* Back to map Button */}
            {currentStage > 0 && (
              <button
                onClick={() => goToStage(0)}
                className="apple-button flex items-center justify-center p-2 bg-secondary hover:bg-secondary/80 text-primary rounded-xl border border-border/40 cursor-pointer"
                title="Quay lại Bản đồ"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline ml-1 text-xs font-semibold">Bản đồ</span>
              </button>
            )}

            {/* Reset Button */}
            <button
              onClick={() => {
                if (confirm('Bạn có chắc chắn muốn chơi lại từ đầu? Toàn bộ tiến trình sẽ bị xóa.')) {
                  resetGame();
                }
              }}
              className="apple-button p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl transition-colors cursor-pointer"
              title="Chơi lại từ đầu"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col justify-center items-center">
        {/* Mobile Player Info */}
        <div className="md:hidden w-full max-w-4xl mb-4 bg-card/50 px-4 py-2.5 rounded-xl border border-border/30 flex justify-between items-center">
          <span className="text-xs font-semibold text-muted-foreground">Đội viên: <strong className="text-primary">{playerName}</strong></span>
          <span className="text-xs font-semibold text-muted-foreground">Lớp: <strong className="text-primary">{playerClass}</strong></span>
        </div>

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
