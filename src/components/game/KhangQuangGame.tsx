'use client';

import React, { useState, useEffect } from 'react';
import { useGame, STAGES } from '@/context/GameContext';
import { GameHUD } from './GameHUD';
import { HelpCircle, Check, AlertCircle, Sparkles } from 'lucide-react';

export const KhangQuangGame: React.FC = () => {
  const { completeStageWithScore, setTransitionalState } = useGame();
  
  // Trạng thái chơi game
  const [currentStep, setCurrentStep] = useState(1); // 1 to 6
  const [score, setScore] = useState(1000);
  const [timeRemaining, setTimeRemaining] = useState(40);
  const [errors, setErrors] = useState(0);
  const [rank, setRank] = useState<'S' | 'A' | 'B' | 'C'>('S');
  const [isGameOver, setIsGameOver] = useState(false);
  const [feedback, setFeedback] = useState('Bước 1: Nhấp vào cổ áo của bạn đội viên để bẻ dựng đứng lên.');

  // Các biến phụ phục vụ tương tác kéo thả
  const [collarFoldedUp, setCollarFoldedUp] = useState(false);
  const [scarfFoldedClicks, setScarfFoldedClicks] = useState(0); // Cần nhấp 3 lần để xếp nếp
  const [scarfPosition, setScarfPosition] = useState<'table' | 'neck'>('table');
  const [scarfLengthsEqual, setScarfLengthsEqual] = useState(false);
  const [leftVatPull, setLeftVatPull] = useState(0); // Lực kéo vạt trái (0-100)
  const [rightVatPull, setRightVatPull] = useState(0); // Lực kéo vạt phải (0-100)
  const [scarfTied, setScarfTied] = useState(false);
  const [collarFoldedDown, setCollarFoldedDown] = useState(false);

  const maxTime = 40;

  // Tính Rank dựa trên điểm số hiện tại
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
        handleTimeout();
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        // Mỗi giây trừ 10 điểm tốc độ (nếu quá thời gian vàng 10s đầu)
        if (prev <= 30) {
          setScore(s => Math.max(100, s - 10));
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining, isGameOver]);

  const handleTimeout = () => {
    setIsGameOver(true);
    setFeedback('Hết thời gian! Bạn chưa thắt kịp khăn rồi. Hãy thử thách lại!');
  };

  const playSynthesizedSound = (type: 'success' | 'click' | 'error' | 'complete') => {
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
        osc.frequency.setValueAtTime(400, ctx.currentTime);
        osc.frequency.setValueAtTime(600, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      } else if (type === 'click') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(250, ctx.currentTime);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
        osc.start();
        osc.stop(ctx.currentTime + 0.08);
      } else if (type === 'error') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(100, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } else if (type === 'complete') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.setValueAtTime(554, ctx.currentTime + 0.15);
        osc.frequency.setValueAtTime(659, ctx.currentTime + 0.3);
        osc.frequency.setValueAtTime(880, ctx.currentTime + 0.45);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);
        osc.start();
        osc.stop(ctx.currentTime + 0.8);
      }
    } catch (e) {}
  };

  const triggerError = (msg: string) => {
    setErrors(prev => prev + 1);
    setScore(prev => Math.max(100, prev - 100)); // Phạt trừ 100 điểm
    setFeedback(`Sai thao tác! ${msg}`);
    playSynthesizedSound('error');
  };

  // Bước 1: Nhấp bẻ cổ áo lên
  const handleCollarClick = () => {
    if (currentStep !== 1) {
      triggerError('Bẻ cổ áo chỉ thực hiện ở Bước 1 thôi nhé!');
      return;
    }
    setCollarFoldedUp(true);
    playSynthesizedSound('success');
    setCurrentStep(2);
    setFeedback('Bước 2: Click liên tục vào dải khăn đỏ trên bàn để xếp nếp gọn gàng (Cần nhấp 3 lần).');
  };

  // Bước 2: Nhấp xếp nếp khăn quàng
  const handleScarfFoldClick = () => {
    if (currentStep !== 2) {
      triggerError('Xếp nếp khăn phải làm ở Bước 2!');
      return;
    }
    const nextClicks = scarfFoldedClicks + 1;
    setScarfFoldedClicks(nextClicks);
    playSynthesizedSound('click');
    
    if (nextClicks >= 3) {
      playSynthesizedSound('success');
      setCurrentStep(3);
      setFeedback('Bước 3: Nhấp vào dải khăn quàng đã xếp nếp để đặt khăn vào cổ của bạn Đội viên.');
    }
  };

  // Bước 3: Đặt khăn vào cổ
  const handlePlaceScarfOnNeck = () => {
    if (currentStep !== 3) {
      triggerError('Hãy làm theo đúng quy trình từ bước 1 đến 6!');
      return;
    }
    setScarfPosition('neck');
    playSynthesizedSound('success');
    setCurrentStep(4);
    setFeedback('Bước 4: So hai đầu vạt khăn quàng. Nhấp vào vạt khăn ngắn để kéo cho cân bằng.');
  };

  // Bước 4: So hai đầu vạt khăn
  const handleSoDauKhan = () => {
    if (currentStep !== 4) {
      triggerError('So hai đầu khăn được làm sau khi đã quàng khăn lên vai.');
      return;
    }
    setScarfLengthsEqual(true);
    playSynthesizedSound('success');
    setCurrentStep(5);
    setFeedback('Bước 5: Thắt nút khăn quàng. Nhấp kéo thanh trượt bên dưới để vắt chéo và thắt nút.');
  };

  // Bước 5: Thắt nút
  const handleTieScarf = () => {
    if (currentStep !== 5) {
      triggerError('Thắt nút sau khi hai vạt khăn đã so bằng nhau.');
      return;
    }
    setScarfTied(true);
    playSynthesizedSound('success');
    setCurrentStep(6);
    setFeedback('Bước 6: Bẻ cổ áo phẳng phiu xuống bên ngoài nút thắt khăn quàng.');
  };

  // Bước 6: Bẻ cổ áo xuống -> Hoàn thành
  const handleCollarDown = () => {
    if (currentStep !== 6) {
      triggerError('Chỉ bẻ cổ áo xuống sau khi đã hoàn thành nút thắt khăn quàng.');
      return;
    }
    setCollarFoldedDown(true);
    playSynthesizedSound('complete');
    setIsGameOver(true);
    
    // Hoàn thành trạm
    setTimeout(() => {
      completeStageWithScore('stage1', score, rank);
      setTransitionalState(true, 2); // Tự động chuyển tiếp sang Trạm 2
    }, 1200);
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
        <h2 className="text-xl font-bold text-primary">Trạm 1: Khăn Quàng Sẵn Sàng</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Quy trình đeo khăn quàng đỏ Nghi thức Đội Thiếu niên Tiền phong.
        </p>
      </div>

      <div className="flex-1 flex flex-col md:flex-row items-center justify-around gap-6 py-2">
        {/* KHU VỰC TRỰC QUAN HỌC SINH & KHĂN */}
        <div className="relative border-4 border-slate-700/25 rounded-2xl bg-sky-100/40 p-4 w-full max-w-sm aspect-[4/3.5] flex items-center justify-center overflow-hidden apple-shadow">
          <svg width="240" height="240" viewBox="0 0 200 200" className="select-none overflow-visible">
            {/* 1. Nền & Đầu nhân vật */}
            <circle cx="100" cy="180" r="45" fill="rgba(0, 0, 0, 0.05)" />
            <circle cx="100" cy="65" r="28" fill="#fed7aa" stroke="#334155" strokeWidth="2.5" />
            
            {/* Tóc & Mũ calo */}
            <path d="M 72 65 C 72 45, 128 45, 128 65" fill="#1e293b" />
            <polygon points="85,38 115,36 108,24 92,25" fill="#ffffff" stroke="#334155" strokeWidth="2" />
            <line x1="85" y1="38" x2="115" y2="36" stroke="#ef4444" strokeWidth="2" />
            
            {/* Khuôn mặt cười */}
            <circle cx="90" cy="63" r="2" fill="#334155" />
            <circle cx="110" cy="63" r="2" fill="#334155" />
            <path d="M 94 72 Q 100 78, 106 72" fill="none" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
            
            {/* Thân mình áo đồng phục */}
            <rect x="74" y="98" width="52" height="85" rx="8" fill="#ffffff" stroke="#334155" strokeWidth="2.5" />

            {/* CỔ ÁO ĐỘNG */}
            {currentStep === 1 && !collarFoldedUp ? (
              /* Cổ áo bẻ gập mặc định -> Cần Click */
              <g 
                onClick={handleCollarClick}
                className="cursor-pointer hover:opacity-85 animate-pulse"
              >
                <polygon points="76,98 88,112 100,98" fill="#ffffff" stroke="#ef4444" strokeWidth="2" />
                <polygon points="124,98 112,112 100,98" fill="#ffffff" stroke="#ef4444" strokeWidth="2" />
                <circle cx="88" cy="112" r="3" fill="#dc2626" />
                <circle cx="112" cy="112" r="3" fill="#dc2626" />
              </g>
            ) : collarFoldedUp && !collarFoldedDown ? (
              /* Cổ áo dựng đứng -> Đúng kỹ thuật */
              <g className="transition-all duration-300">
                <polygon points="78,98 84,80 100,98" fill="#ffffff" stroke="#334155" strokeWidth="2" />
                <polygon points="122,98 116,80 100,98" fill="#ffffff" stroke="#334155" strokeWidth="2" />
              </g>
            ) : collarFoldedDown ? (
              /* Cổ áo bẻ nằm phẳng phiu đè lên khăn quàng */
              <g className="transition-all duration-300">
                <polygon points="76,98 88,114 100,98" fill="#ffffff" stroke="#334155" strokeWidth="2" />
                <polygon points="124,98 112,114 100,98" fill="#ffffff" stroke="#334155" strokeWidth="2" />
              </g>
            ) : null}

            {/* KHĂN QUÀNG ĐỎ ĐỘNG */}
            {scarfPosition === 'neck' && (
              <g className="transition-all duration-300 overflow-visible">
                {/* Vòng khăn ôm quanh cổ */}
                <path d="M 80 98 Q 100 86, 120 98" fill="none" stroke="#ef4444" strokeWidth="8" strokeLinecap="round" />
                
                {/* Vạt trái */}
                <polygon 
                  points={`82,98 86,102 90,${scarfLengthsEqual ? '155' : '125'} 80,${scarfLengthsEqual ? '150' : '120'}`} 
                  fill="#ef4444" 
                  stroke="#334155" 
                  strokeWidth="1.5" 
                />

                {/* Vạt phải */}
                <polygon 
                  points={`118,98 114,102 110,155 120,150`} 
                  fill="#ef4444" 
                  stroke="#334155" 
                  strokeWidth="1.5" 
                  onClick={currentStep === 4 ? handleSoDauKhan : undefined}
                  className={currentStep === 4 ? 'cursor-pointer hover:fill-red-500 animate-pulse' : ''}
                />

                {/* Nút thắt khi đã hoàn tất thắt nút */}
                {scarfTied && (
                  <g className="animate-scale-in">
                    {/* Đầu khăn vắt chéo thắt chéo */}
                    <polygon points="98,103 103,103 100,165 96,160" fill="#dc2626" />
                    <polygon points="98,103 103,103 105,160 101,165" fill="#dc2626" />
                    {/* Nút thắt màu vàng cam */}
                    <circle cx="100" cy="103" r="4.5" fill="#f59e0b" stroke="#334155" strokeWidth="1.5" />
                  </g>
                )}
              </g>
            )}

            {/* Bước 6: Cổ áo đè lên nút thắt để kết thúc (Bấm bẻ xuống) */}
            {currentStep === 6 && (
              <g 
                onClick={handleCollarDown}
                className="cursor-pointer hover:opacity-85 animate-pulse"
              >
                <polygon points="78,98 84,80 100,98" fill="#ffffff" stroke="#ef4444" strokeWidth="1.5" />
                <polygon points="122,98 116,80 100,98" fill="#ffffff" stroke="#ef4444" strokeWidth="1.5" />
                <circle cx="84" cy="80" r="3" fill="#ef4444" />
                <circle cx="116" cy="80" r="3" fill="#ef4444" />
              </g>
            )}
          </svg>

          {/* Dải khăn thắt nút nằm trên bàn (Trạng thái bàn chờ) */}
          {scarfPosition === 'table' && (
            <div 
              onClick={currentStep === 2 ? handleScarfFoldClick : currentStep === 3 ? handlePlaceScarfOnNeck : undefined}
              className={`absolute bottom-4 left-1/2 -translate-x-1/2 w-40 h-10 border-2 rounded-2xl flex items-center justify-center cursor-pointer transition-all duration-300 ${
                currentStep === 2
                  ? 'border-red-flag/40 bg-red-flag/5 animate-pulse'
                  : currentStep === 3
                  ? 'border-emerald-600/40 bg-emerald-600/10 hover:bg-emerald-600/20'
                  : 'border-border bg-secondary/50'
              }`}
            >
              {currentStep === 2 ? (
                <span className="text-[10px] font-bold text-red-600">
                  {scarfFoldedClicks === 0 ? 'Xếp nếp dải khăn (Click 3 lần)' : `Đang xếp nếp... (${scarfFoldedClicks}/3)`}
                </span>
              ) : currentStep === 3 ? (
                <span className="text-[10px] font-extrabold text-emerald-700">
                  Đặt khăn lên vai (Click đây)
                </span>
              ) : (
                <span className="text-[10px] font-bold text-muted-foreground">Khăn chưa chuẩn bị</span>
              )}
            </div>
          )}
        </div>

        {/* HƯỚNG DẪN CHI TIẾT TỪNG BƯỚC */}
        <div className="w-full max-w-sm bg-secondary/35 p-5 rounded-2xl border border-border/30 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-extrabold text-primary uppercase tracking-wider mb-2.5">
              Quy trình thao tác:
            </h3>

            <div className="space-y-2.5">
              {[
                { s: 1, txt: 'Bẻ dựng cổ áo lên thẳng thắn.' },
                { s: 2, txt: 'Xếp nếp dải khăn gọn gàng (Nhấp 3 lần).' },
                { s: 3, txt: 'Quàng khăn lên vai dưới cổ áo.' },
                { s: 4, txt: 'So hai đầu vạt khăn quàng cân bằng.' },
                { s: 5, txt: 'Thắt nút vạt trái đè lên vạt phải.' },
                { s: 6, txt: 'Bẻ cổ áo ngoài khăn ngay ngắn.' }
              ].map((stepObj) => (
                <div 
                  key={stepObj.s}
                  className={`flex items-center space-x-2.5 p-2 rounded-xl text-xs font-bold transition-all ${
                    currentStep === stepObj.s
                      ? 'bg-red-flag/10 text-red-flag border border-red-flag/20 scale-102 shadow-sm'
                      : currentStep > stepObj.s
                      ? 'bg-emerald-600/10 text-emerald-700 line-through opacity-60'
                      : 'bg-card border border-border/20 text-muted-foreground opacity-45'
                  }`}
                >
                  <span className={`w-5 h-5 rounded-lg flex items-center justify-center text-[10px] font-black ${
                    currentStep === stepObj.s
                      ? 'bg-red-flag text-white'
                      : currentStep > stepObj.s
                      ? 'bg-emerald-600 text-white'
                      : 'bg-secondary text-muted-foreground'
                  }`}>
                    {stepObj.s}
                  </span>
                  <span>{stepObj.txt}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Hộp thắt nút thủ công của bước 5 */}
          {currentStep === 5 && (
            <div className="mt-4 pt-3 border-t border-border/35 flex flex-col items-center animate-scale-in">
              <span className="text-[10px] font-bold text-red-600 uppercase tracking-widest block mb-2">
                Hộp cơ chế thắt nút:
              </span>
              <button
                onClick={handleTieScarf}
                className="apple-button w-full py-2 bg-red-flag text-white font-extrabold rounded-xl apple-shadow text-xs cursor-pointer"
              >
                Vắt vạt trái lên vạt phải & thắt nút
              </button>
            </div>
          )}
        </div>
      </div>

      {/* FEEDBACK CỦA BẠN MĂNG NON */}
      <div className="border-t border-border/30 pt-4 mt-4 flex items-center justify-between">
        <div className={`flex items-center space-x-2.5 px-4 py-2.5 rounded-2xl text-xs font-bold w-full ${
          feedback.includes('Sai thao tác') 
            ? 'bg-destructive/10 text-destructive border border-destructive/20 animate-shake' 
            : 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20'
        }`}>
          {feedback.includes('Sai thao tác') ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 animate-spin" />
          )}
          <span>{feedback}</span>
        </div>
      </div>
    </div>
  );
};
