'use client';

import React, { useState, useEffect } from 'react';
import { useGame, STAGES } from '@/context/GameContext';
import { GameHUD } from './GameHUD';
import { Sparkles, Check, AlertCircle } from 'lucide-react';

interface TargetPostures {
  command: string;
  desc: string;
  targetHeels: number; // Góc gót chữ V (Chuẩn: 60 độ)
  targetArm: number;   // Góc xoay cánh tay phải chào (Chuẩn: 245 độ cho Chào, 180 độ cho Nghiêm)
  targetHead: number;  // Hướng mắt xoay đầu (Chuẩn: 0 độ - nhìn thẳng)
}

const COMMAND_SEQUENCE: TargetPostures[] = [
  {
    command: '“NGHIÊM!”',
    desc: 'Học sinh thẳng người, mắt nhìn thẳng, hai gót chân chạm nhau tạo góc chữ V 60 độ, tay dọc thân mình.',
    targetHeels: 60,
    targetArm: 180,
    targetHead: 0
  },
  {
    command: '“CHÀO!”',
    desc: 'Tay phải giơ lên chào góc 45 độ, các ngón tay khép sát đặt cách trán khoảng 5cm, hai gót chân chữ V 60 độ.',
    targetHeels: 60,
    targetArm: 245,
    targetHead: 0
  }
];

export const TuTheDoiGame: React.FC = () => {
  const { completeStageWithScore, setTransitionalState } = useGame();
  
  const [currentIdx, setCurrentIdx] = useState(0);
  const currentPost = COMMAND_SEQUENCE[currentIdx];

  // Trạng thái chơi game
  const [score, setScore] = useState(1000);
  const [timeRemaining, setTimeRemaining] = useState(40);
  const [errors, setErrors] = useState(0);
  const [rank, setRank] = useState<'S' | 'A' | 'B' | 'C'>('S');
  const [isGameOver, setIsGameOver] = useState(false);
  const [feedback, setFeedback] = useState('Kéo các thanh trượt bên dưới để chỉnh góc gót chân, góc cánh tay và hướng xoay đầu của đội viên!');

  // Góc độ hiện tại do học sinh tinh chỉnh
  const [heelsAngle, setHeelsAngle] = useState(0); // 0 đến 120 độ
  const [armAngle, setArmAngle] = useState(90);    // 90 đến 270 độ (180 là xuôi tay, 245 là chào)
  const [headAngle, setHeadAngle] = useState(-30);  // -60 đến 60 độ (0 là nhìn thẳng)

  const maxTime = 40;

  // Tính toán Rank chữ
  useEffect(() => {
    if (score >= 950) setRank('S');
    else if (score >= 800) setRank('A');
    else if (score >= 600) setRank('B');
    else setRank('C');
  }, [score]);

  // Bộ đếm thời gian
  useEffect(() => {
    if (isGameOver || timeRemaining <= 0) {
      if (timeRemaining <= 0 && !isGameOver) {
        setIsGameOver(true);
        setFeedback('Hết giờ rồi! Hãy nhấp thử thách lại để phá kỷ lục.');
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 30) {
          setScore(s => Math.max(100, s - 12));
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining, isGameOver]);

  const playSound = (type: 'success' | 'complete' | 'error') => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      if (type === 'success') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(450, ctx.currentTime);
        osc.frequency.setValueAtTime(600, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else if (type === 'complete') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523, ctx.currentTime); // C5
        osc.frequency.setValueAtTime(659, ctx.currentTime + 0.1); // E5
        osc.frequency.setValueAtTime(784, ctx.currentTime + 0.2); // G5
        osc.frequency.setValueAtTime(1046, ctx.currentTime + 0.3); // C6
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
        osc.start();
        osc.stop(ctx.currentTime + 0.6);
      } else if (type === 'error') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      }
    } catch (e) {}
  };

  const handleCheckPose = () => {
    // Độ sai lệch cho phép là ±10 độ
    const isHeelsCorrect = Math.abs(heelsAngle - currentPost.targetHeels) <= 12;
    const isArmCorrect = Math.abs(armAngle - currentPost.targetArm) <= 15;
    const isHeadCorrect = Math.abs(headAngle - currentPost.targetHead) <= 15;

    if (isHeelsCorrect && isArmCorrect && isHeadCorrect) {
      playSound('success');
      setFeedback(`Tuyệt vời! Tư thế ${currentPost.command} đã được điều chỉnh hoàn toàn đúng chuẩn.`);
      
      if (currentIdx < COMMAND_SEQUENCE.length - 1) {
        setTimeout(() => {
          setCurrentIdx(prev => prev + 1);
          setFeedback('Bước tiếp theo: Hãy điều chỉnh tư thế mới!');
          // Reset slider về sai lệch để chỉnh tiếp
          setHeelsAngle(20);
          setArmAngle(130);
          setHeadAngle(45);
        }, 1200);
      } else {
        playSound('complete');
        setIsGameOver(true);
        setTimeout(() => {
          completeStageWithScore('stage2', score, rank);
          setTransitionalState(true, 3); // Chuyển sang trạm 3
        }, 1500);
      }
    } else {
      playSound('error');
      setErrors(prev => prev + 1);
      setScore(prev => Math.max(100, prev - 100)); // Phạt trừ 100 điểm
      
      // Gợi ý chỗ sai
      let hint = '';
      if (!isHeelsCorrect) hint += 'Gót chân chữ V chưa chuẩn 60 độ. ';
      if (!isArmCorrect) hint += 'Cánh tay phải chưa đặt đúng góc quy chuẩn. ';
      if (!isHeadCorrect) hint += 'Đầu và hướng nhìn chưa hướng thẳng về phía trước.';
      
      setFeedback(`Chưa chính xác! ${hint}`);
    }
  };

  return (
    <div className="w-full max-w-4xl bg-card border border-border/40 rounded-3xl apple-shadow p-4 sm:p-8 flex flex-col justify-between min-h-auto">
      {/* HUD Giao diện điểm, thời gian */}
      <GameHUD 
        score={score} 
        timeRemaining={timeRemaining} 
        maxTime={maxTime} 
        errors={errors} 
        rank={rank} 
      />

      <div className="mb-4 text-center">
        <h2 className="text-xl font-bold text-primary">Trạm 2: Tư Thế Chào Đội</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Chỉnh khớp tư thế: Lắp ghép chính xác góc cánh tay, gót chân và hướng mắt.
        </p>
      </div>

      {/* Hiệu lệnh chỉ huy */}
      <div className="text-center bg-secondary/50 py-3.5 px-6 rounded-2xl border border-border/30 max-w-md mx-auto mb-6 w-full">
        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Hiệu lệnh chỉ huy:</span>
        <h3 className="text-xl font-black text-red-600 mt-0.5">{currentPost.command}</h3>
        <p className="text-[11px] text-muted-foreground mt-1 leading-normal">
          {currentPost.desc}
        </p>
      </div>

      <div className="flex-1 flex flex-col md:flex-row items-center justify-around gap-6 py-2">
        {/* KHU VỰC VẼ NHÂN VẬT DYNAMIC SVG */}
        <div className="relative border-4 border-slate-700/25 rounded-2xl bg-sky-100/40 p-4 w-full max-w-xs aspect-[4/4.5] flex items-center justify-center overflow-hidden apple-shadow">
          <svg width="220" height="240" viewBox="0 0 120 150" xmlns="http://www.w3.org/2000/svg" className="select-none overflow-visible">
            <ellipse cx="60" cy="138" rx="25" ry="4" fill="rgba(0, 0, 0, 0.08)" />
            
            {/* KHỚP CHÂN & GIÀY GÓC HEELS DYNAMIC */}
            <g stroke="#334155" strokeWidth="3" strokeLinecap="round">
              {/* Chân trái */}
              <line x1="56" y1="95" x2="56" y2="135" />
              {/* Chân phải */}
              <line x1="64" y1="95" x2="64" y2="135" />
              
              {/* Giày trái xoay theo góc heelsAngle / 2 */}
              <g transform={`rotate(${-heelsAngle / 2}, 56, 135)`}>
                <path d="M 56 135 L 44 139 C 43 138, 55 133, 56 135" fill="#1e293b" />
              </g>
              {/* Giày phải xoay ngược lại */}
              <g transform={`rotate(${heelsAngle / 2}, 64, 135)`}>
                <path d="M 64 135 L 76 139 C 77 138, 65 133, 64 135" fill="#1e293b" />
              </g>
            </g>

            {/* THÂN NGƯỜI */}
            <rect x="48" y="50" width="24" height="45" rx="5" fill="#ffffff" stroke="#334155" strokeWidth="2.5" />
            <polygon points="53,50 57,55 60,50 63,55 67,50" fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
            <polygon points="55,50 65,50 60,55" fill="#ef4444" />
            <circle cx="60" cy="56" r="1.5" fill="#f59e0b" />
            <rect x="48" y="85" width="24" height="10" fill="#1e3a8a" stroke="#334155" strokeWidth="2.5" />

            {/* ĐẦU DYNAMIC (Xoay theo headAngle) */}
            <g transform={`rotate(${headAngle}, 60, 34)`} className="transition-transform duration-200">
              <circle cx="60" cy="34" r="13" fill="#fed7aa" stroke="#334155" strokeWidth="2.5" />
              
              {/* Khuôn mặt cười */}
              <circle cx="56" cy="32" r="1.2" fill="#334155" />
              <circle cx="64" cy="32" r="1.2" fill="#334155" />
              <path d="M 57 39 Q 60 42, 63 39" fill="none" stroke="#334155" strokeWidth="1" strokeLinecap="round" />

              {/* Mũ ca-lô */}
              <polygon points="48,22 72,21 66,12 54,13" fill="#ffffff" stroke="#334155" strokeWidth="2" />
              <line x1="48" y1="22" x2="72" y2="21" stroke="#ef4444" strokeWidth="2" />
            </g>

            {/* TAY TRÁI DỌC THÂN */}
            <line x1="46" y1="52" x2="44" y2="85" stroke="#fed7aa" strokeWidth="4.5" strokeLinecap="round" />
            <rect x="42" y="48" width="6" height="10" rx="1" fill="#ffffff" stroke="#334155" strokeWidth="2" />

            {/* TAY PHẢI DYNAMIC (Khớp vai phải ở (74, 52), xoay góc armAngle) */}
            <g transform={`rotate(${armAngle - 180}, 74, 52)`} className="transition-transform duration-200">
              {/* Cánh tay trên */}
              <line x1="74" y1="52" x2="74" y2="85" stroke="#fed7aa" strokeWidth="4.5" strokeLinecap="round" />
              <rect x="71" y="48" width="6" height="10" rx="1" fill="#ffffff" stroke="#334155" strokeWidth="2" />
              
              {/* Nếu gập tay chào ở tư thế ArmAngle cao */}
              {armAngle > 200 && (
                <g transform="translate(0, 0)">
                  {/* Cùi chỏ gập chào */}
                  <line x1="74" y1="85" x2="58" y2="92" stroke="#fed7aa" strokeWidth="4.5" strokeLinecap="round" />
                </g>
              )}
            </g>
          </svg>
        </div>

        {/* PHÒNG ĐIỀU CHỈNH KHỚP - CÁC THANH SLIDERS */}
        <div className="w-full max-w-sm bg-secondary/35 p-5 rounded-2xl border border-border/30 space-y-4">
          <h3 className="text-xs font-extrabold text-primary uppercase tracking-wider mb-2">
            Thanh trượt góc độ khớp xương:
          </h3>

          {/* 1. Slider Gót Chân */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-bold text-muted-foreground">
              <span>Góc hai gót chân (hình chữ V)</span>
              <span className="text-red-flag font-extrabold">{heelsAngle}° (Chuẩn: 60°)</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="120" 
              value={heelsAngle}
              onChange={(e) => setHeelsAngle(parseInt(e.target.value, 10))}
              className="w-full h-1.5 bg-secondary rounded-lg appearance-none cursor-pointer accent-red-flag"
            />
          </div>

          {/* 2. Slider Cánh Tay */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-bold text-muted-foreground">
              <span>Góc nâng cánh tay phải chào</span>
              <span className="text-red-flag font-extrabold">
                {armAngle}° (Chuẩn: {currentPost.command === '“NGHIÊM!”' ? '180°' : '245°'})
              </span>
            </div>
            <input 
              type="range" 
              min="90" 
              max="270" 
              value={armAngle}
              onChange={(e) => setArmAngle(parseInt(e.target.value, 10))}
              className="w-full h-1.5 bg-secondary rounded-lg appearance-none cursor-pointer accent-red-flag"
            />
          </div>

          {/* 3. Slider Xoay Đầu */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-bold text-muted-foreground">
              <span>Hướng xoay đầu & mắt nhìn</span>
              <span className="text-red-flag font-extrabold">{headAngle}° (Chuẩn: 0°)</span>
            </div>
            <input 
              type="range" 
              min="-60" 
              max="60" 
              value={headAngle}
              onChange={(e) => setHeadAngle(parseInt(e.target.value, 10))}
              className="w-full h-1.5 bg-secondary rounded-lg appearance-none cursor-pointer accent-red-flag"
            />
          </div>

          {/* Nút kiểm tra tư thế */}
          <button
            onClick={handleCheckPose}
            disabled={isGameOver}
            className="apple-button w-full py-3 bg-primary text-primary-foreground hover:opacity-90 font-extrabold rounded-2xl apple-shadow flex items-center justify-center space-x-1.5 cursor-pointer text-xs sm:text-sm"
          >
            <Sparkles className="w-4 h-4 fill-current text-amber-400 animate-spin" />
            <span>KIỂM TRA TƯ THẾ ĐỘI VIÊN</span>
          </button>
        </div>
      </div>

      {/* FEEDBACK MĂNG NON */}
      <div className="border-t border-border/30 pt-4 mt-4 flex items-center justify-between">
        <div className={`flex items-center space-x-2.5 px-4 py-2.5 rounded-2xl text-xs font-bold w-full ${
          feedback.includes('Chưa chính xác') 
            ? 'bg-destructive/10 text-destructive border border-destructive/20 animate-shake' 
            : 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20'
        }`}>
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      </div>
    </div>
  );
};
