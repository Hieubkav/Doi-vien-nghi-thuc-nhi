'use client';

import React, { useState } from 'react';
import { useGame } from '@/context/GameContext';
import { GameLayout } from '@/components/game/GameLayout';
import { SchoolMap } from '@/components/game/SchoolMap';
import { KhangQuangGame } from '@/components/game/KhangQuangGame';
import { TuTheDoiGame } from '@/components/game/TuTheDoiGame';
import { TrongDoiGame } from '@/components/game/TrongDoiGame';
import { DoiHinhGame } from '@/components/game/DoiHinhGame';
import { KhauLenhGame } from '@/components/game/KhauLenhGame';
import { LeChaoCoGame } from '@/components/game/LeChaoCoGame';
import { SuaLoiNghiThucGame } from '@/components/game/SuaLoiNghiThucGame';
import { SemaphoreGame } from '@/components/game/SemaphoreGame';
import { Certificate } from '@/components/game/Certificate';
import { Award, BookOpen, User, Play, Sparkles } from 'lucide-react';

export default function Home() {
  const { isGameStarted, currentStage, startGame, playerName, playerClass } = useGame();
  
  // Local state cho form nhập liệu ban đầu
  const [nameInput, setNameInput] = useState('');
  const [classInput, setClassInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleStartGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) {
      setErrorMsg('Vui lòng nhập tên của em nhé!');
      return;
    }
    if (!classInput.trim()) {
      setErrorMsg('Vui lòng nhập lớp học của em nhé!');
      return;
    }
    setErrorMsg('');
    startGame(nameInput.trim(), classInput.trim());
  };

  // Điều phối render dựa trên stage hiện tại
  const renderStageComponent = () => {
    switch (currentStage) {
      case 0:
        return <SchoolMap />;
      case 1:
        return <KhangQuangGame />;
      case 2:
        return <TuTheDoiGame />;
      case 3:
        return <TrongDoiGame />;
      case 4:
        return <DoiHinhGame />;
      case 5:
        return <KhauLenhGame />;
      case 6:
        return <LeChaoCoGame />;
      case 7:
        return <SuaLoiNghiThucGame />;
      case 8:
        return <SemaphoreGame />;
      case 9:
        return <Certificate />;
      default:
        return <SchoolMap />;
    }
  };

  // 1. GIAO DIỆN ĐĂNG NHẬP / CHÀO MỪNG BAN ĐẦU
  if (!isGameStarted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 py-12 relative overflow-hidden transition-colors duration-300">
        
        {/* Nền ánh sáng gradient mịn kiểu Apple */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-red-flag/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-1/4 left-1/3 w-[400px] h-[400px] bg-amber-500/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="w-full max-w-lg flex flex-col items-center text-center z-10">
          
          {/* Logo Đội viên nhí (SVG búp măng non & lá cờ) */}
          <div className="w-24 h-24 bg-gradient-to-tr from-red-flag to-amber-400 rounded-3xl apple-shadow flex items-center justify-center mb-6 animate-pulse">
            <svg width="55" height="55" viewBox="0 0 100 100" fill="none" className="text-white">
              {/* Vẽ búp măng non đơn giản */}
              <path d="M50,12 C35,35 35,75 50,88 C65,75 65,35 50,12 Z" fill="#15803d" />
              <path d="M50,25 C42,42 42,72 50,82 C58,72 58,42 50,25 Z" fill="#ffffff" opacity="0.3" />
              {/* Nền cờ đỏ sao vàng phía sau măng non */}
              <circle cx="50" cy="50" r="45" stroke="#ffffff" strokeWidth="2.5" />
            </svg>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-primary">
            Sân Trường Nghi Thức Đội
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground font-medium mt-2 max-w-md">
            Học tập và rèn luyện nghi thức Đội Thiếu niên Tiền phong Hồ Chí Minh qua 8 trạm tương tác vui tươi, chuẩn bị sẵn sàng cho Hội thi nghi thức!
          </p>

          {/* Form nhập thông tin */}
          <form onSubmit={handleStartGame} className="w-full mt-10 bg-card border border-border/40 rounded-3xl p-6 sm:p-8 apple-shadow space-y-5">
            <h3 className="text-sm font-bold text-primary text-left border-b border-border/30 pb-2">
              Điền thông tin đội viên:
            </h3>

            {errorMsg && (
              <div className="flex items-center space-x-1.5 px-3 py-2 bg-destructive/10 text-destructive text-xs font-semibold rounded-xl text-left">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-1.5 text-left">
              <label htmlFor="name" className="text-xs font-bold text-muted-foreground">
                Họ và tên học sinh:
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/50">
                  <User className="w-4 h-4" />
                </span>
                <input
                  id="name"
                  type="text"
                  placeholder="Ví dụ: Nguyễn Văn A"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-secondary/40 focus:bg-card border border-border/60 focus:border-primary focus:ring-2 focus:ring-primary/10 rounded-xl text-sm font-semibold text-primary transition-all outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5 text-left">
              <label htmlFor="class" className="text-xs font-bold text-muted-foreground">
                Lớp học:
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/50">
                  <BookOpen className="w-4 h-4" />
                </span>
                <input
                  id="class"
                  type="text"
                  placeholder="Ví dụ: Lớp 4B"
                  value={classInput}
                  onChange={(e) => setClassInput(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-secondary/40 focus:bg-card border border-border/60 focus:border-primary focus:ring-2 focus:ring-primary/10 rounded-xl text-sm font-semibold text-primary transition-all outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="apple-button w-full py-3.5 bg-primary text-primary-foreground hover:opacity-90 font-bold rounded-2xl apple-shadow flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>BẮT ĐẦU THỬ THÁCH</span>
            </button>
          </form>

          {/* Quy định & Hướng dẫn cơ bản */}
          <div className="mt-8 text-[11px] text-muted-foreground max-w-sm">
            Trò chơi được thiết kế theo tiêu chuẩn công nghệ Next.js 15, tối ưu hóa giao diện cảm ứng di động và thân thiện với trẻ em.
          </div>
        </div>
      </div>
    );
  }

  // 2. GIAO DIỆN GAME CHÍNH (ĐÃ BẮT ĐẦU CHƠI)
  return (
    <GameLayout>
      {renderStageComponent()}
    </GameLayout>
  );
}

// Icon helper cho thông báo lỗi
const AlertCircle = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);
