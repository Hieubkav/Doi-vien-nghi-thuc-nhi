'use client';

import React, { useState, useEffect } from 'react';
import { useGame, STAGES } from '@/context/GameContext';
import { GameHUD } from './GameHUD';
import { Sparkles, Check, AlertCircle } from 'lucide-react';

export const LeChaoCoGame: React.FC = () => {
  const { completeStageWithScore, setTransitionalState } = useGame();

  // Trạng thái chơi game
  const [score, setScore] = useState(1000);
  const [timeRemaining, setTimeRemaining] = useState(45);
  const [errors, setErrors] = useState(0);
  const [rank, setRank] = useState<'S' | 'A' | 'B' | 'C'>('S');
  const [isGameOver, setIsGameOver] = useState(false);
  const [feedback, setFeedback] = useState('Bước 1: Nhấp vào chiếc Micro để phát thanh tập hợp toàn Liên đội!');

  // Các bước nghi lễ
  const [ceremonyStep, setCeremonyStep] = useState(1); // 1 to 4
  const [microClicked, setMicroClicked] = useState(false);
  const [commanderSaluted, setCommanderSaluted] = useState(false);
  const [flagHeight, setFlagHeight] = useState(0); // 0 đến 100% khi kéo dây cờ
  const [sloganWords, setSloganWords] = useState<string[]>([]); // Gõ ghép từ "SẴN SÀNG!"

  const maxTime = 45;

  // Đếm ngược thời gian
  useEffect(() => {
    if (isGameOver || timeRemaining <= 0) {
      if (timeRemaining <= 0 && !isGameOver) {
        setIsGameOver(true);
        setFeedback('Hết thời gian cử hành nghi lễ! Hãy thực hiện nhanh tay hơn.');
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 35) {
          setScore(s => Math.max(100, s - 10));
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining, isGameOver]);

  // Đánh giá Rank
  useEffect(() => {
    if (score >= 950) setRank('S');
    else if (score >= 800) setRank('A');
    else if (score >= 600) setRank('B');
    else setRank('C');
  }, [score]);

  const playSound = (type: 'beep' | 'march' | 'whistle' | 'anthem' | 'complete' | 'error' | 'success') => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'beep' || type === 'success') {
        osc.frequency.setValueAtTime(450, ctx.currentTime);
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
      } else if (type === 'whistle') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(659, ctx.currentTime);
        osc.frequency.setValueAtTime(880, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      } else if (type === 'anthem') {
        // Một đoạn nhạc Tổ Quốc ngắn giả lập
        osc.type = 'sine';
        osc.frequency.setValueAtTime(261.63, ctx.currentTime); // C4
        osc.frequency.setValueAtTime(293.66, ctx.currentTime + 0.2); // D4
        osc.frequency.setValueAtTime(329.63, ctx.currentTime + 0.4); // E4
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
        osc.start();
        osc.stop(ctx.currentTime + 0.6);
      } else if (type === 'complete') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523, ctx.currentTime);
        osc.frequency.setValueAtTime(659, ctx.currentTime + 0.1);
        osc.frequency.setValueAtTime(784, ctx.currentTime + 0.2);
        osc.frequency.setValueAtTime(1046, ctx.currentTime + 0.35);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.7);
        osc.start();
        osc.stop(ctx.currentTime + 0.7);
      } else if (type === 'error') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(130, ctx.currentTime);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      }
    } catch (e) {}
  };

  const triggerError = (msg: string) => {
    playSound('error');
    setErrors(prev => prev + 1);
    setScore(prev => Math.max(100, prev - 100)); // Phạt trừ 100đ
    setFeedback(`Sai trình tự! ${msg}`);
  };

  // Bước 1: Bấm micro tập hợp
  const handleMicroClick = () => {
    if (ceremonyStep !== 1) {
      triggerError('Tập hợp Liên đội phải là bước đầu tiên!');
      return;
    }
    setMicroClicked(true);
    playSound('beep');
    setFeedback('Đã tập hợp xong! Bước 2: Bấm vào bạn Chỉ huy để phát hiệu lệnh "Chào cờ - Chào!".');
    setCeremonyStep(2);
  };

  // Bước 2: Chỉ huy phát hiệu lệnh chào cờ
  const handleCommanderSaluteClick = () => {
    if (ceremonyStep !== 2) {
      triggerError('Hãy tập hợp hàng ngũ trước khi chào cờ.');
      return;
    }
    setCommanderSaluted(true);
    playSound('whistle');
    setFeedback('Nghiêm trang! Bước 3: Kéo thanh trượt bên dưới để kéo lá cờ Tổ Quốc từ từ lên đỉnh cột cờ.');
    setCeremonyStep(3);
  };

  // Bước 3: Kéo cờ lên đỉnh
  const handleFlagDrag = (value: number) => {
    if (ceremonyStep !== 3) return;
    setFlagHeight(value);
    
    // Phát nhạc nhẹ khi đang kéo cờ
    if (value % 25 === 0 && value > 0 && value < 100) {
      playSound('anthem');
    }

    if (value >= 100) {
      playSound('success');
      setFeedback('Lá cờ đã lên đỉnh! Bước 4: Nhấp chọn khối chữ để hoàn thành khẩu hiệu Đội: "Vì tổ quốc xã hội chủ nghĩa, vì lý tưởng của Bác Hồ vĩ đại - ...!"');
      setCeremonyStep(4);
    }
  };

  // Bước 4: Hoàn thành khẩu hiệu
  const handleSloganSelect = (word: string) => {
    if (ceremonyStep !== 4) return;
    playSound('beep');
    const newWords = [...sloganWords, word];
    setSloganWords(newWords);

    if (word === 'SẴN SÀNG!') {
      playSound('complete');
      setIsGameOver(true);
      setFeedback('Khẩu hiệu chuẩn xác! Lễ Chào cờ cử hành trang nghiêm kết thúc xuất sắc.');
      
      setTimeout(() => {
        completeStageWithScore('stage6', score, rank);
        setTransitionalState(true, 7); // Chuyển sang trạm 7
      }, 1500);
    } else {
      // Chọn nhầm khẩu hiệu khác
      playSound('error');
      setErrors(prev => prev + 1);
      setScore(prev => Math.max(100, prev - 100)); // Phạt trừ 100đ
      setSloganWords([]);
      setFeedback('Khẩu hiệu đáp sai rồi! Lễ Chào cờ yêu cầu toàn đội hô to đáp lại: "SẴN SÀNG!". Hãy nhấp chọn lại.');
    }
  };

  return (
    <div className="w-full max-w-4xl bg-card border border-border/40 rounded-3xl apple-shadow p-4 sm:p-8 flex flex-col justify-between min-h-auto animate-fade-in">
      {/* HUD Giao diện điểm, thời gian */}
      <GameHUD 
        score={score} 
        timeRemaining={timeRemaining} 
        maxTime={maxTime} 
        errors={errors} 
        rank={rank} 
      />

      <div className="mb-4 text-center">
        <h2 className="text-xl font-bold text-primary">Trạm 6: Lễ Chào Cờ Hoàn Chỉnh</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Conductor nghi lễ chào cờ đầu tuần: Bấm micro, kéo cờ và hô vang khẩu hiệu Đội.
        </p>
      </div>

      <div className="flex-1 flex flex-col md:flex-row items-center justify-around gap-6 my-2">
        {/* KHU VỰC SVG KHUNG SÂN CỘT CỜ */}
        <div className="relative border-4 border-slate-700/25 rounded-2xl bg-sky-200/50 p-4 w-full max-w-sm aspect-[4/3.5] flex items-center justify-center overflow-hidden apple-shadow">
          <svg width="240" height="210" viewBox="0 0 200 170" className="select-none overflow-visible">
            {/* Background Sân trường */}
            <rect x="0" y="130" width="200" height="40" fill="#a3a3a3" />

            {/* CỘT CỜ CHÍNH VÀ LÁ CỜ ĐỘNG */}
            <g stroke="#334155" strokeWidth="3">
              <line x1="100" y1="140" x2="100" y2="20" /> {/* Thân cột cờ */}
              {/* Đế cột */}
              <polygon points="90,140 110,140 115,150 85,150" fill="#475569" strokeWidth="1.5" />
            </g>

            {/* LÁ CỜ ĐỎ SAO VÀNG DYNAMIC (Trượt dọc cột cờ dựa trên flagHeight) */}
            {/* Tọa độ y từ 115 (dưới cùng) lên 22 (trên cùng) */}
            {(() => {
              const yPos = 115 - (flagHeight / 100) * 93;
              return (
                <g transform={`translate(102, ${yPos})`} className="transition-transform duration-200">
                  <rect x="0" y="0" width="24" height="16" fill="#ef4444" stroke="#334155" strokeWidth="1" />
                  <polygon points="12,5 13,8 16,8 14,10 15,13 12,11 9,13 10,10 8,8 11,8" fill="#f59e0b" />
                </g>
              );
            })()}

            {/* MICRO PHÁT THANH (Trạm 1 click) */}
            <g 
              onClick={handleMicroClick}
              className={`cursor-pointer ${ceremonyStep === 1 ? 'animate-pulse hover:scale-105' : 'opacity-65'}`}
              transform="translate(35, 120)"
            >
              {/* Vòng đế micro */}
              <ellipse cx="0" cy="15" rx="10" ry="3" fill="#334155" />
              {/* Thân Micro */}
              <line x1="0" y1="15" x2="0" y2="0" stroke="#334155" strokeWidth="2.5" />
              {/* Củ mic */}
              <circle cx="0" cy="0" r="4" fill={microClicked ? '#059669' : '#ef4444'} />
            </g>
            {ceremonyStep === 1 && (
              <text x="35" y="110" fill="#ef4444" fontSize="8" fontWeight="black" textAnchor="middle" className="animate-bounce">Tập hợp!</text>
            )}

            {/* CHỈ HUY HÔ (Trạm 2 click) */}
            <g 
              onClick={handleCommanderSaluteClick}
              className={`cursor-pointer ${ceremonyStep === 2 ? 'animate-pulse hover:scale-105' : 'opacity-65'}`}
              transform="translate(160, 115)"
            >
              <circle cx="0" cy="0" r="8" fill="#fed7aa" stroke="#334155" strokeWidth="1.5" />
              <rect x="-6" y="8" width="12" height="24" rx="2" fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
              {/* Tay chào bẻ nghiêng */}
              {commanderSaluted ? (
                <path d="M 6 12 L 12 6 L 4 0" fill="none" stroke="#fed7aa" strokeWidth="2.5" strokeLinecap="round" />
              ) : (
                <line x1="6" y1="12" x2="6" y2="24" stroke="#fed7aa" strokeWidth="2.5" />
              )}
            </g>
            {ceremonyStep === 2 && (
              <text x="160" y="103" fill="#ef4444" fontSize="8" fontWeight="black" textAnchor="middle" className="animate-bounce">Hô Chào!</text>
            )}
          </svg>
        </div>

        {/* BẢNG ĐIỀU KHIỂN & LỰA CHỌN KHẨU HIỆU */}
        <div className="w-full max-w-sm bg-secondary/35 p-5 rounded-2xl border border-border/30 flex flex-col justify-between min-h-[160px]">
          
          <div>
            <h3 className="text-xs font-extrabold text-primary uppercase tracking-wider mb-2.5">
              Hành động của Conductor:
            </h3>

            {/* Giao diện kéo cờ ở bước 3 */}
            {ceremonyStep === 3 ? (
              <div className="space-y-2.5 animate-scale-in">
                <div className="flex justify-between text-[11px] font-bold text-muted-foreground">
                  <span>Trực quan: Kéo dây cáp cột cờ</span>
                  <span className="text-red-flag font-extrabold">{flagHeight}% (Đỉnh: 100%)</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="100" 
                  value={flagHeight}
                  onChange={(e) => handleFlagDrag(parseInt(e.target.value, 10))}
                  className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-red-flag"
                />
                <p className="text-[10px] text-muted-foreground italic">
                  *Kéo thanh trượt lên mức 100% để lá cờ vươn tới đỉnh cột cờ Tổ quốc trang nghiêm.
                </p>
              </div>
            ) : ceremonyStep === 4 ? (
              /* Giao diện chọn khẩu hiệu ở bước 4 */
              <div className="space-y-3 animate-scale-in">
                <span className="text-[10px] font-bold text-red-600 uppercase tracking-widest block">
                  Đội viên đáp lại khẩu hiệu:
                </span>
                
                <div className="grid grid-cols-2 gap-2">
                  {['SẴN SÀNG!', 'QUYẾT TÂM!', 'TIẾN LÊN!', 'CỐ GẮNG!'].map((word) => (
                    <button
                      key={word}
                      onClick={() => handleSloganSelect(word)}
                      className="apple-button py-2.5 bg-card hover:bg-red-flag hover:text-white text-primary text-xs font-extrabold rounded-xl border border-border/60 shadow-sm cursor-pointer"
                    >
                      {word}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2 text-xs font-bold text-muted-foreground">
                <p className={ceremonyStep === 1 ? 'text-primary' : 'line-through opacity-45'}>
                  1. Phát thanh tập hợp Liên đội qua Micro.
                </p>
                <p className={ceremonyStep === 2 ? 'text-primary' : 'opacity-45'}>
                  2. Báo hiệu Chỉ huy hô lệnh chào cờ.
                </p>
                <p className="opacity-45">
                  3. Kéo lá cờ thăng tiến lên đỉnh cột cờ Tổ Quốc.
                </p>
                <p className="opacity-45">
                  4. Đáp khẩu hiệu Đội kết thúc nghi lễ.
                </p>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* FEEDBACK CỦA BẠN MĂNG NON */}
      <div className="border-t border-border/30 pt-4 mt-4 flex items-center justify-between">
        <div className={`flex items-center space-x-2.5 px-4 py-2.5 rounded-2xl text-xs font-bold w-full ${
          feedback.includes('Sai trình tự') || feedback.includes('sai rồi') 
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
