'use client';

import React, { useState, useEffect } from 'react';
import { useGame, STAGES } from '@/context/GameContext';
import { GameHUD } from './GameHUD';
import { Sparkles, Check, AlertCircle, Volume2 } from 'lucide-react';

interface Scenario {
  id: number;
  situation: string;
  wordBlocks: string[]; // Các khối từ xáo trộn để lựa chọn
  correctCombination: string[]; // Sự kết hợp các khối từ đúng thứ tự
  explanation: string;
  actionType: 'nghiem' | 'chao' | 'dung-lai';
}

const SCENARIOS: Scenario[] = [
  {
    id: 1,
    situation: 'Toàn chi đội đang đứng tự do lộn xộn. Cô Tổng phụ trách muốn em đưa toàn đội về tư thế nghiêm chỉnh chuẩn bị chào cờ. Hãy hô khẩu lệnh đầu tiên:',
    wordBlocks: ['Nghiêm!', 'Nghỉ!', 'Chào cờ', 'Chào!', 'Đứng lại', '-'],
    correctCombination: ['Nghiêm!'],
    explanation: 'Khẩu lệnh "Nghiêm!" kéo sự chú ý và đưa toàn đội về tư thế đứng nghiêm chỉnh tức thì.',
    actionType: 'nghiem'
  },
  {
    id: 2,
    situation: 'Toàn chi đội đang trong tiến trình đi đều bước trên sân trường. Hãy hô khẩu lệnh đúng chuẩn để toàn đội đứng lại đồng loạt:',
    wordBlocks: ['Đứng lại', 'Đứng!', 'Nghiêm!', 'Chào!', 'Giải tán!', '-'],
    correctCombination: ['Đứng lại', '-', 'Đứng!'],
    explanation: 'Khẩu lệnh chuẩn Nghi thức Đội là "Đứng lại - Đứng!". Dự lệnh là "Đứng lại" và động lệnh là "Đứng!".',
    actionType: 'dung-lai'
  },
  {
    id: 3,
    situation: 'Trước cột cờ chính, toàn đội đã xếp hàng nghiêm chỉnh. Hãy hô khẩu lệnh bắt đầu nghi lễ chào cờ Tổ Quốc:',
    wordBlocks: ['Chào cờ', 'Chào!', 'Nghiêm!', 'Giải tán!', 'Đứng!', '-'],
    correctCombination: ['Chào cờ', '-', 'Chào!'],
    explanation: 'Khẩu lệnh thực hành Chào cờ là "Chào cờ - Chào!". Trong đó, dự lệnh là "Chào cờ" và động lệnh là "Chào!".',
    actionType: 'chao'
  }
];

export const KhauLenhGame: React.FC = () => {
  const { completeStageWithScore, setTransitionalState } = useGame();
  
  const [currentIdx, setCurrentIdx] = useState(0);
  const scenario = SCENARIOS[currentIdx];

  // Trạng thái chơi game
  const [score, setScore] = useState(1000);
  const [timeRemaining, setTimeRemaining] = useState(40);
  const [errors, setErrors] = useState(0);
  const [rank, setRank] = useState<'S' | 'A' | 'B' | 'C'>('S');
  const [isGameOver, setIsGameOver] = useState(false);
  const [feedback, setFeedback] = useState('Hãy nhấp chọn các khối chữ bên dưới để xếp vào thanh khẩu lệnh phía trên theo thứ tự chuẩn xác!');

  // Trạng thái các khối từ ghép của người chơi
  const [assembledWords, setAssembledWords] = useState<string[]>([]);
  const [commanderAction, setCommanderAction] = useState<'casual' | 'shouting' | 'saluting'>('casual');
  const [squadAction, setSquadAction] = useState<'casual' | 'nghiem' | 'chao' | 'confused' | 'dung-lai'>('casual');
  const [soundwavePulse, setSoundwavePulse] = useState(false);

  const maxTime = 40;

  // Đếm ngược thời gian
  useEffect(() => {
    if (isGameOver || timeRemaining <= 0) {
      if (timeRemaining <= 0 && !isGameOver) {
        setIsGameOver(true);
        setFeedback('Hết giờ hô khẩu lệnh! Hãy thách thức lại.');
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

  // Đánh giá Rank
  useEffect(() => {
    if (score >= 950) setRank('S');
    else if (score >= 800) setRank('A');
    else if (score >= 600) setRank('B');
    else setRank('C');
  }, [score]);

  const playSound = (type: 'soundwave' | 'success' | 'error' | 'click') => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'click') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, ctx.currentTime);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
        osc.start();
        osc.stop(ctx.currentTime + 0.05);
      } else if (type === 'soundwave') {
        // Tiếng hô của chỉ huy (âm vang sawtooth)
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(320, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(450, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      } else if (type === 'success') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523, ctx.currentTime);
        osc.frequency.setValueAtTime(659, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } else if (type === 'error') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(120, ctx.currentTime);
        gain.gain.setValueAtTime(0.18, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      }
    } catch (e) {}
  };

  const handleWordBlockClick = (word: string) => {
    if (isGameOver) return;
    playSound('click');
    setAssembledWords([...assembledWords, word]);
  };

  const handleRemoveWordClick = (index: number) => {
    if (isGameOver) return;
    playSound('click');
    setAssembledWords(assembledWords.filter((_, idx) => idx !== index));
  };

  const handleClearWords = () => {
    if (isGameOver) return;
    playSound('click');
    setAssembledWords([]);
  };

  const handleShoutCommand = () => {
    if (assembledWords.length === 0) return;

    // Hiệu ứng sóng âm hô khẩu lệnh
    setCommanderAction('shouting');
    setSoundwavePulse(true);
    playSound('soundwave');

    setTimeout(() => {
      setSoundwavePulse(false);
    }, 400);

    // Kiểm tra khẩu lệnh đã lắp ghép
    const correctSeq = scenario.correctCombination;
    const isCorrect = 
      assembledWords.length === correctSeq.length &&
      assembledWords.every((word, idx) => word === correctSeq[idx]);

    setTimeout(() => {
      if (isCorrect) {
        playSound('success');
        setFeedback(`Chính xác! ${scenario.explanation}`);
        
        // Hoạt ảnh Đội viên thực thi
        setCommanderAction(scenario.actionType === 'chao' ? 'saluting' : 'casual');
        setSquadAction(scenario.actionType);

        if (currentIdx < SCENARIOS.length - 1) {
          setTimeout(() => {
            setCurrentIdx(prev => prev + 1);
            setAssembledWords([]);
            setCommanderAction('casual');
            setSquadAction('casual');
            setFeedback('Tình huống mới! Hãy lắp ráp khẩu lệnh chỉ huy tiếp theo.');
          }, 2000);
        } else {
          // Hoàn thành trạm 5!
          setIsGameOver(true);
          setTimeout(() => {
            completeStageWithScore('stage5', score, rank);
            setTransitionalState(true, 6); // Chuyển sang trạm 6
          }, 1500);
        }
      } else {
        playSound('error');
        setErrors(prev => prev + 1);
        setScore(prev => Math.max(100, prev - 100)); // Phạt trừ 100đ
        setFeedback('Khẩu lệnh sai rồi! Các đội viên đang ngơ ngác không biết thực thi hành động nào.');
        setCommanderAction('casual');
        setSquadAction('confused');
        
        // Tắt ngơ ngác sau 1.5s
        setTimeout(() => {
          setSquadAction('casual');
        }, 1500);
      }
    }, 500);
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
        <h2 className="text-xl font-bold text-primary">Trạm 5: Chỉ Huy Đội Tài Ba</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Ghép từ khẩu lệnh: Điều binh khiển tướng bằng khẩu hiệu và hiệu lệnh chuẩn xác.
        </p>
      </div>

      {/* Tình huống từ cô Tổng phụ trách */}
      <div className="flex items-start space-x-2.5 sm:space-x-4 mb-6 max-w-2xl mx-auto w-full">
        <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center font-black text-xs shrink-0 apple-shadow animate-pulse">
          TPT
        </div>
        <div className="bg-secondary/50 p-3.5 rounded-2xl border border-border/30 relative flex-1">
          <span className="text-[9px] font-bold text-purple-600 uppercase tracking-widest block mb-0.5">
            Tình huống chỉ chỉ huy {scenario.id}/3:
          </span>
          <p className="text-xs sm:text-sm font-bold text-primary leading-relaxed">
            {scenario.situation}
          </p>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row items-center justify-around gap-6 my-2">
        
        {/* KHU VỰC SVG TRẠM CHỈ HUY VÀ TIỂU ĐỘI */}
        <div className="relative border-4 border-slate-700/25 rounded-2xl bg-sky-100/40 p-4 w-full max-w-sm aspect-[4/3.5] flex items-center justify-center overflow-hidden apple-shadow">
          <svg width="240" height="200" viewBox="0 0 200 150" className="select-none overflow-visible">
            {/* Background Sân trường */}
            <rect x="0" y="110" width="200" height="40" fill="#a3a3a3" />

            {/* A. CHỈ HUY ĐỘI (Bên Trái) */}
            <g transform="translate(40, 65)">
              <circle cx="0" cy="0" r="11" fill="#fed7aa" stroke="#334155" strokeWidth="2" />
              {/* Thân mình Chỉ huy (áo trắng có băng đỏ nếu đang đeo) */}
              <rect x="-8" y="11" width="16" height="36" rx="3" fill="#ffffff" stroke="#334155" strokeWidth="2" />
              {/* Băng Liên đội trưởng đỏ trên tay */}
              <rect x="-8" y="15" width="3" height="8" fill="#ef4444" />
              
              {/* Mũ Calo */}
              <polygon points="-6,-6 6,-7 3,-14 -3,-13" fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
              <line x1="-6" y1="-6" x2="6" y2="-7" stroke="#ef4444" strokeWidth="1.5" />

              {/* Miệng khi hô có soundwave */}
              {commanderAction === 'shouting' ? (
                <ellipse cx="6" cy="2" rx="2" ry="3.5" fill="#ef4444" />
              ) : (
                <path d="M -3 3 Q 0 5, 3 3" fill="none" stroke="#334155" strokeWidth="1" />
              )}
              {/* Mắt chỉ huy */}
              <circle cx="4" cy="-2" r="1" fill="#334155" />

              {/* Cánh tay hô khẩu lệnh */}
              {commanderAction === 'shouting' ? (
                <line x1="8" y1="15" x2="18" y2="5" stroke="#fed7aa" strokeWidth="3" strokeLinecap="round" />
              ) : commanderAction === 'saluting' ? (
                <g>
                  {/* Tay chào */}
                  <line x1="8" y1="15" x2="16" y2="7" stroke="#fed7aa" strokeWidth="3" strokeLinecap="round" />
                  <line x1="16" y1="7" x2="8" y2="0" stroke="#fed7aa" strokeWidth="3" strokeLinecap="round" />
                </g>
              ) : (
                <line x1="8" y1="15" x2="8" y2="35" stroke="#fed7aa" strokeWidth="3" strokeLinecap="round" />
              )}
            </g>

            {/* SÓNG ÂM HÔ KHẨU LỆNH (Visual Soundwave) */}
            {soundwavePulse && (
              <g stroke="#ef4444" strokeWidth="2" fill="none" className="animate-pulse">
                <path d="M 60 70 Q 75 60, 75 80" />
                <path d="M 65 65 Q 85 50, 85 90" strokeWidth="1.5" />
                <path d="M 70 60 Q 95 40, 95 100" strokeWidth="1" />
              </g>
            )}

            {/* B. TIỂU ĐỘI ĐỘI VIÊN PHÍA DƯỚI (Xếp hàng đứng bên phải) */}
            
            {/* Đội viên 1 */}
            <g transform="translate(110, 75)">
              <circle cx="0" cy="0" r="9" fill="#fed7aa" stroke="#334155" strokeWidth="1.5" />
              <rect x="-6" y="9" width="12" height="28" rx="2" fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
              {/* Nút thắt khăn quàng */}
              <polygon points="-3,9 3,9 0,14" fill="#ef4444" />
              
              {/* Tay chào */}
              {squadAction === 'chao' ? (
                <path d="M 6 12 L 12 5 L 4 0" fill="none" stroke="#fed7aa" strokeWidth="2.5" strokeLinecap="round" />
              ) : (
                <line x1="6" y1="12" x2="6" y2="28" stroke="#fed7aa" strokeWidth="2.5" strokeLinecap="round" />
              )}
              {/* Hỏi ngơ ngác khi confused */}
              {squadAction === 'confused' && (
                <text x="0" y="-12" fill="#ef4444" fontSize="10" fontWeight="black" textAnchor="middle" className="animate-bounce">?</text>
              )}
            </g>

            {/* Đội viên 2 */}
            <g transform="translate(145, 75)">
              <circle cx="0" cy="0" r="9" fill="#fed7aa" stroke="#334155" strokeWidth="1.5" />
              <rect x="-6" y="9" width="12" height="28" rx="2" fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
              <polygon points="-3,9 3,9 0,14" fill="#ef4444" />
              
              {/* Tay chào */}
              {squadAction === 'chao' ? (
                <path d="M 6 12 L 12 5 L 4 0" fill="none" stroke="#fed7aa" strokeWidth="2.5" strokeLinecap="round" />
              ) : (
                <line x1="6" y1="12" x2="6" y2="28" stroke="#fed7aa" strokeWidth="2.5" strokeLinecap="round" />
              )}
              {/* Hỏi ngơ ngác khi confused */}
              {squadAction === 'confused' && (
                <text x="0" y="-12" fill="#ef4444" fontSize="10" fontWeight="black" textAnchor="middle" className="animate-bounce">?</text>
              )}
            </g>
          </svg>
        </div>

        {/* THANH GHÉP CHỮ KHẨU LỆNH (Speech Builder Tray) */}
        <div className="w-full max-w-sm flex flex-col space-y-4">
          
          {/* Ô lắp ghép chữ */}
          <div className="bg-secondary/35 p-4 rounded-2xl border border-border/30 min-h-[70px] flex flex-wrap gap-2 items-center relative">
            <span className="absolute top-1 left-2 text-[8px] font-bold text-muted-foreground uppercase">Khẩu lệnh lắp ghép của em:</span>
            
            {assembledWords.length === 0 ? (
              <span className="text-xs text-muted-foreground/50 font-bold italic mt-2">Chưa lắp ghép từ nào...</span>
            ) : (
              assembledWords.map((word, idx) => (
                <span 
                  key={idx}
                  onClick={() => handleRemoveWordClick(idx)}
                  className="bg-red-flag text-white text-xs font-extrabold px-3 py-1.5 rounded-lg flex items-center space-x-1 cursor-pointer hover:bg-red-500 animate-scale-in"
                >
                  <span>{word}</span>
                  <span className="text-[9px] font-light opacity-60">×</span>
                </span>
              ))
            )}
          </div>

          {/* Các khối chữ để lựa chọn */}
          <div className="bg-card p-4 rounded-2xl border border-border/40">
            <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest block mb-2">Từ vựng khả dụng:</span>
            <div className="flex flex-wrap gap-2">
              {scenario.wordBlocks.map((word, idx) => {
                // Cho phép chọn lặp lại phím gạch ngang, các từ khác chỉ chọn 1 lần
                const isSelected = word !== '-' && assembledWords.includes(word);
                return (
                  <button
                    key={idx}
                    onClick={() => !isSelected && handleWordBlockClick(word)}
                    disabled={isSelected || isGameOver}
                    className={`apple-button px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                      isSelected
                        ? 'bg-secondary border-border/20 text-muted-foreground opacity-40 cursor-not-allowed'
                        : 'bg-card border-border/60 hover:border-primary text-primary'
                    }`}
                  >
                    {word}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Các nút lệnh */}
          <div className="flex gap-2">
            <button
              onClick={handleClearWords}
              disabled={isGameOver || assembledWords.length === 0}
              className="apple-button flex-1 py-2.5 bg-secondary text-primary font-bold rounded-xl text-xs border border-border/40 cursor-pointer"
            >
              Làm sạch
            </button>

            <button
              onClick={handleShoutCommand}
              disabled={isGameOver || assembledWords.length === 0}
              className="apple-button flex-1 py-2.5 bg-primary text-primary-foreground hover:opacity-90 font-extrabold rounded-xl text-xs apple-shadow flex items-center justify-center space-x-1 cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>HÔ KHẨU LỆNH!</span>
            </button>
          </div>
        </div>

      </div>

      {/* FEEDBACK MĂNG NON */}
      <div className="border-t border-border/30 pt-4 mt-4 flex items-center justify-between">
        <div className={`flex items-center space-x-2.5 px-4 py-2.5 rounded-2xl text-xs font-bold w-full ${
          feedback.includes('Khẩu lệnh sai') 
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
