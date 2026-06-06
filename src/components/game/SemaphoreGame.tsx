'use client';

import React, { useState, useEffect } from 'react';
import { useGame, STAGES } from '@/context/GameContext';
import { SemaphoreCharacter } from './SemaphoreCharacter';
import { GameHUD } from './GameHUD';
import { Sparkles, Heart, RefreshCw } from 'lucide-react';

export const SEMAPHORE_ALPHABET: Record<string, [number, number]> = {
  'A': [180, 225], 'B': [180, 270], 'C': [180, 315], 'D': [180, 0], 'E': [180, 45], 'F': [180, 90], 'G': [180, 135],
  'H': [225, 90],  'I': [225, 45],  'J': [0, 90],   'K': [225, 0],  'L': [225, 315], 'M': [225, 270], 'N': [225, 135],
  'O': [270, 315], 'P': [270, 0],  'Q': [270, 45],  'R': [270, 90],  'S': [270, 135], 'T': [315, 0],   'U': [315, 45],
  'V': [0, 135],   'W': [45, 270],  'X': [315, 90],  'Y': [0, 225],   'Z': [45, 225]
};

const ANGLE_DESCRIPTIONS: Record<string, string> = {
  'A': 'Tay trái thẳng xuống (180°), Tay phải chéo xuống trái (225°)',
  'B': 'Tay trái thẳng xuống (180°), Tay phải ngang trái (270°)',
  'C': 'Tay trái thẳng xuống (180°), Tay phải chéo lên trái (315°)',
  'D': 'Tay trái thẳng xuống (180°), Tay phải thẳng đứng lên (0°)',
  'E': 'Tay trái thẳng xuống (180°), Tay phải chéo lên phải (45°)',
  'F': 'Tay trái thẳng xuống (180°), Tay phải ngang phải (90°)',
  'G': 'Tay trái thẳng xuống (180°), Tay phải chéo xuống phải (135°)',
  'H': 'Tay trái chéo xuống trái (225°), Tay phải ngang phải (90°)',
  'I': 'Tay trái chéo xuống trái (225°), Tay phải chéo lên phải (45°)',
  'J': 'Tay trái thẳng đứng lên (0°), Tay phải ngang phải (90°)',
  'K': 'Tay trái chéo xuống trái (225°), Tay phải thẳng đứng lên (0°)',
  'L': 'Tay trái chéo xuống trái (225°), Tay phải chéo lên trái (315°)',
  'M': 'Tay trái chéo xuống trái (225°), Tay phải ngang trái (270°)',
  'N': 'Tay trái chéo xuống trái (225°), Tay phải chéo xuống phải (135°)',
  'O': 'Tay trái ngang trái (270°), Tay phải chéo lên trái (315°)',
  'P': 'Tay trái ngang trái (270°), Tay phải thẳng đứng lên (0°)',
  'Q': 'Tay trái ngang trái (270°), Tay phải chéo lên phải (45°)',
  'R': 'Tay trái ngang trái (270°), Tay phải ngang phải (90°) - Dang hai tay ngang.',
  'S': 'Tay trái ngang trái (270°), Tay phải chéo xuống phải (135°)',
  'T': 'Tay trái chéo lên trái (315°), Tay phải thẳng đứng lên (0°)',
  'U': 'Tay trái chéo lên trái (315°), Tay phải chéo lên phải (45°)',
  'V': 'Tay trái thẳng đứng lên (0°), Tay phải chéo xuống phải (135°)',
  'W': 'Tay trái chéo lên phải (45°), Tay phải ngang trái (270°)',
  'X': 'Tay trái chéo lên trái (315°), Tay phải ngang phải (90°)',
  'Y': 'Tay trái thẳng đứng lên (0°), Tay phải chéo xuống trái (225°)',
  'Z': 'Tay trái chéo lên phải (45°), Tay phải chéo xuống trái (225°)'
};

const WORDS_TO_RUN = ['SANSANG', 'DOIVIEN', 'MANGNON'];

export const SemaphoreGame: React.FC = () => {
  const { completeStageWithScore, setTransitionalState, goToStage } = useGame();

  // Trạng thái chơi game
  const [score, setScore] = useState(1000);
  const [timeRemaining, setTimeRemaining] = useState(45);
  const [errors, setErrors] = useState(0);
  const [rank, setRank] = useState<'S' | 'A' | 'B' | 'C'>('S');
  const [isGameOver, setIsGameOver] = useState(false);
  const [feedback, setFeedback] = useState('Bắt đầu chạy! Nhìn tư thế cờ của bạn gác chòi để đoán và gõ đúng phím chữ cái vượt rào.');

  // Các biến của game runner
  const [currentWordIdx, setCurrentWordIdx] = useState(0);
  const [currentLetterIdx, setCurrentLetterIdx] = useState(0);
  const [hearts, setHearts] = useState(3); // 3 Mạng chơi
  const [isJumping, setIsJumping] = useState(false); // Hoạt ảnh nhảy rào
  const [runnerState, setRunnerState] = useState<'running' | 'tripped' | 'jumping'>('running');
  const [helperHint, setHelperHint] = useState('');

  const currentWord = WORDS_TO_RUN[currentWordIdx];
  const targetLetter = currentWord[currentLetterIdx];
  const currentAngles = SEMAPHORE_ALPHABET[targetLetter] || [180, 180];

  const maxTime = 45;

  // Động lực Rank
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
        setFeedback('Hết giờ chạy vượt rào Semaphore! Hãy thách thức lại.');
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 35) {
          setScore(s => Math.max(100, s - 15));
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining, isGameOver]);

  // Đọc phím từ bàn phím gõ nhanh để vượt rào
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isGameOver || runnerState !== 'running') return;
      const key = e.key.toUpperCase();
      
      // Chỉ kiểm tra các ký tự từ A đến Z
      if (key.length === 1 && key >= 'A' && key <= 'Z') {
        handleGuessLetter(key);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isGameOver, runnerState, currentWordIdx, currentLetterIdx]);

  const playSound = (type: 'jump' | 'trip' | 'success' | 'complete') => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'jump') {
        osc.frequency.setValueAtTime(200, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(700, ctx.currentTime + 0.2); // Tiếng vút nhảy
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else if (type === 'trip') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(80, ctx.currentTime + 0.3); // Giảm pitch
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } else if (type === 'success') {
        osc.frequency.setValueAtTime(523, ctx.currentTime);
        osc.frequency.setValueAtTime(659, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      } else if (type === 'complete') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.setValueAtTime(554, ctx.currentTime + 0.15);
        osc.frequency.setValueAtTime(659, ctx.currentTime + 0.3);
        osc.frequency.setValueAtTime(880, ctx.currentTime + 0.45);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.7);
        osc.start();
        osc.stop(ctx.currentTime + 0.7);
      }
    } catch (e) {}
  };

  const handleGuessLetter = (letter: string) => {
    if (letter === targetLetter) {
      // Nhập đúng -> Nhảy vượt rào!
      setRunnerState('jumping');
      setIsJumping(true);
      playSound('jump');
      setFeedback('Chính xác! Đội viên nhảy qua rào chắn thành công.');
      setHelperHint('');

      setTimeout(() => {
        setIsJumping(false);
        setRunnerState('running');
        
        // Tiến tới chữ tiếp theo
        const nextLetterIdx = currentLetterIdx + 1;
        if (nextLetterIdx < currentWord.length) {
          setCurrentLetterIdx(nextLetterIdx);
        } else {
          // Hoàn thành 1 từ
          playSound('success');
          const nextWordIdx = currentWordIdx + 1;
          if (nextWordIdx < WORDS_TO_RUN.length) {
            setCurrentWordIdx(nextWordIdx);
            setCurrentLetterIdx(0);
            setFeedback(`Đã giải mã từ khóa "${currentWord}"! Bắt đầu từ tiếp theo.`);
          } else {
            // Hoàn thành cả 8 trạm!
            playSound('complete');
            setIsGameOver(true);
            setFeedback('Chúc mừng! Bạn đã hoàn tất toàn bộ đường chạy Semaphore và cán đích thành công!');
            
            setTimeout(() => {
              completeStageWithScore('stage8', score, rank);
              setTransitionalState(false, 0);
              goToStage(9); // Chuyển sang màn nhận chứng nhận
            }, 1800);
          }
        }
      }, 800);
    } else {
      // Nhập sai -> Vấp ngã
      setRunnerState('tripped');
      playSound('trip');
      setErrors(prev => prev + 1);
      setScore(prev => Math.max(100, prev - 100)); // Phạt trừ 100đ
      
      const newHearts = hearts - 1;
      setHearts(newHearts);
      setHelperHint(`Linh vật Măng Non gợi ý: "${ANGLE_DESCRIPTIONS[targetLetter]}"`);

      if (newHearts <= 0) {
        setIsGameOver(true);
        setFeedback('Hết mạng! Đội viên vấp rào quá nhiều lần. Nhấp hồi sinh để chơi lại từ chữ này.');
      } else {
        setFeedback('Vấp rào rồi! Hãy xem gợi ý góc cờ bên dưới và gõ lại chữ cái đúng.');
        setTimeout(() => {
          setRunnerState('running');
        }, 1200);
      }
    }
  };

  const handleRevive = () => {
    setHearts(3);
    setIsGameOver(false);
    setRunnerState('running');
    setFeedback('Đã phục hồi sinh lực! Hãy nhìn kỹ góc cờ và gõ đúng chữ cái để tiếp tục chạy.');
    setHelperHint('');
  };

  return (
    <div className="w-full max-w-4xl bg-card border border-border/40 rounded-3xl apple-shadow p-4 sm:p-8 flex flex-col justify-between min-h-auto animate-fade-in">
      {/* HUD Trực quan điểm, thời gian */}
      <GameHUD 
        score={score} 
        timeRemaining={timeRemaining} 
        maxTime={maxTime} 
        errors={errors} 
        rank={rank} 
      />

      <div className="mb-4 text-center">
        <h2 className="text-xl font-bold text-primary">Trạm 8: Vượt Chướng Ngại Vật Semaphore</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Semaphore Runner: Gõ chữ cái khớp với tư thế của bạn gác cổng để nhảy vượt rào (Dùng bàn phím hoặc nhấp bảng chữ).
        </p>
      </div>

      {/* Hiển thị Tiến trình từ khóa chạy rào */}
      <div className="w-full max-w-md mx-auto bg-secondary/50 p-4 rounded-2xl border border-border/30 mb-6">
        <div className="flex justify-between items-center text-[10px] font-bold text-muted-foreground uppercase mb-1.5">
          <span>Tiến trình đường chạy: Từ khóa {currentWordIdx + 1}/3</span>
          
          {/* Hệ thống Mạng trái tim */}
          <div className="flex space-x-1">
            {[1, 2, 3].map((h) => (
              <Heart 
                key={h} 
                className={`w-4 h-4 ${h <= hearts ? 'fill-red-500 text-red-500 animate-pulse' : 'text-slate-300'}`} 
              />
            ))}
          </div>
        </div>

        {/* Thanh đường chạy */}
        <div className="h-4 w-full bg-slate-300/40 rounded-full border border-border/30 relative flex items-center px-1 overflow-hidden">
          <div 
            className="h-2 bg-gradient-to-r from-pink-500 to-red-flag rounded-full transition-all duration-500"
            style={{ width: `${(currentLetterIdx / currentWord.length) * 100}%` }}
          />
          <span className="absolute right-2 text-[8px] font-black text-slate-800">ĐÍCH</span>
        </div>

        {/* Ô chữ của từ khóa hiện tại */}
        <div className="flex space-x-1.5 justify-center mt-3">
          {currentWord.split('').map((char, idx) => {
            const isSolved = idx < currentLetterIdx;
            const isActive = idx === currentLetterIdx;
            return (
              <div
                key={idx}
                className={`w-9 h-9 rounded-xl flex items-center justify-center border font-black text-sm transition-all duration-300 ${
                  isSolved
                    ? 'bg-emerald-600 border-transparent text-white scale-95'
                    : isActive
                    ? 'bg-card border-pink-500 text-pink-600 ring-4 ring-pink-500/20 scale-105 animate-pulse'
                    : 'bg-card/40 border-border text-muted-foreground/30'
                }`}
              >
                {isSolved ? char : isActive ? '?' : ''}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row items-center justify-around gap-6 my-2">
        
        {/* KHU VỰC HIỂN THỊ RUNNER NHẢY RÀO DYNAMIC */}
        <div className="relative border-4 border-slate-700/25 rounded-2xl bg-sky-100/40 p-4 w-full max-w-xs aspect-[4/4.5] flex flex-col items-center justify-center overflow-hidden apple-shadow">
          
          {/* Bạn gác cổng vẫy cờ (ở giữa) */}
          <div className="relative flex items-center justify-center min-h-[160px]">
            <SemaphoreCharacter 
              leftAngle={currentAngles[0]} 
              rightAngle={currentAngles[1]} 
              size={130}
              className={`transition-all duration-300 ${
                isJumping 
                  ? '-translate-y-16 rotate-12 scale-95' 
                  : runnerState === 'tripped' 
                  ? 'translate-y-6 rotate-90 opacity-60' 
                  : 'translate-y-0'
              }`}
            />

            {/* Rào chắn sọc đỏ trắng phía trước */}
            <div className="absolute bottom-2 right-4">
              <svg width="45" height="35" viewBox="0 0 40 30" className="overflow-visible">
                <rect x="5" y="15" width="30" height="5" fill="#ef4444" stroke="#334155" strokeWidth="1" />
                <rect x="10" y="15" width="5" height="5" fill="#ffffff" />
                <rect x="22" y="15" width="5" height="5" fill="#ffffff" />
                <line x1="8" y1="15" x2="8" y2="30" stroke="#334155" strokeWidth="2" />
                <line x1="32" y1="15" x2="32" y2="30" stroke="#334155" strokeWidth="2" />
              </svg>
            </div>
          </div>

          {/* Gợi ý chữ */}
          {helperHint && (
            <div className="absolute bottom-2 left-2 right-2 bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-xl text-[10px] font-bold text-amber-700 leading-tight animate-scale-in text-center">
              {helperHint}
            </div>
          )}
        </div>

        {/* BÀN PHÍM CHỮ CÁI A-Z TRÊN GIAO DIỆN (Dành cho chuột click) */}
        <div className="w-full max-w-sm bg-secondary/35 p-4 rounded-2xl border border-border/30">
          <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest block mb-2 text-center">Bàn phím Semaphore:</span>
          
          <div className="grid grid-cols-7 gap-1">
            {Object.keys(SEMAPHORE_ALPHABET).map((letter) => (
              <button
                key={letter}
                onClick={() => handleGuessLetter(letter)}
                disabled={isGameOver || runnerState !== 'running'}
                className="apple-button h-8 sm:h-9 bg-card border border-border/60 hover:border-pink-500 text-primary font-black text-xs rounded-lg flex items-center justify-center cursor-pointer active:scale-90"
              >
                {letter}
              </button>
            ))}
          </div>

          {hearts <= 0 && isGameOver && (
            <button
              onClick={handleRevive}
              className="apple-button w-full mt-4 py-2.5 bg-red-flag text-white font-extrabold rounded-xl apple-shadow text-xs cursor-pointer flex items-center justify-center space-x-1 animate-bounce"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>HỒI SINH TRỰC TIẾP (CÒN HÌNH NÀY)</span>
            </button>
          )}
        </div>

      </div>

      {/* FEEDBACK CỦA BẠN MĂNG NON */}
      <div className="border-t border-border/30 pt-4 mt-4 flex items-center justify-between">
        <div className={`flex items-center space-x-2.5 px-4 py-2.5 rounded-2xl text-xs font-bold w-full ${
          feedback.includes('Vấp rào') || feedback.includes('Hết mạng') 
            ? 'bg-destructive/10 text-destructive border border-destructive/20 animate-shake' 
            : 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20'
        }`}>
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedback}</span>
        </div>
      </div>
    </div>
  );
};
