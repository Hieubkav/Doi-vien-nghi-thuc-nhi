'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useGame, STAGES } from '@/context/GameContext';
import { GameHUD } from './GameHUD';
import { Play, Sparkles, RefreshCw } from 'lucide-react';

interface DrumBeat {
  text: 'CẮC' | 'TÙNG';
  type: 'cai' | 'con'; // trống cái (Tùng), trống con (Cắc)
}

interface DrumSequence {
  name: string;
  desc: string;
  beats: DrumBeat[];
}

const DRUM_SEQUENCES: DrumSequence[] = [
  {
    name: 'Trống Tập Hợp',
    desc: 'Nhịp báo hiệu tập trung chi đội: 4 tiếng CẮC dồn dập và kết thúc bằng 2 tiếng TÙNG.',
    beats: [
      { text: 'CẮC', type: 'con' },
      { text: 'CẮC', type: 'con' },
      { text: 'CẮC', type: 'con' },
      { text: 'CẮC', type: 'con' },
      { text: 'TÙNG', type: 'cai' },
      { text: 'TÙNG', type: 'cai' }
    ]
  },
  {
    name: 'Trống Hành Tiến',
    desc: 'Nhịp điệu bước đều nhịp nhàng: Xen kẽ nhịp Cắc - Tùng liên hoàn.',
    beats: [
      { text: 'CẮC', type: 'con' },
      { text: 'TÙNG', type: 'cai' },
      { text: 'CẮC', type: 'con' },
      { text: 'TÙNG', type: 'cai' },
      { text: 'CẮC', type: 'con' },
      { text: 'TÙNG', type: 'cai' }
    ]
  },
  {
    name: 'Trống Chào Cờ',
    desc: 'Nghi thức chào cờ dồn dập trang nghiêm: 5 tiếng Cắc gõ liền và thắt lại bằng các tiếng Tùng.',
    beats: [
      { text: 'CẮC', type: 'con' },
      { text: 'CẮC', type: 'con' },
      { text: 'CẮC', type: 'con' },
      { text: 'CẮC', type: 'con' },
      { text: 'CẮC', type: 'con' },
      { text: 'TÙNG', type: 'cai' },
      { text: 'CẮC', type: 'con' },
      { text: 'CẮC', type: 'con' },
      { text: 'TÙNG', type: 'cai' }
    ]
  }
];

export const TrongDoiGame: React.FC = () => {
  const { completeStageWithScore, setTransitionalState } = useGame();
  
  const [currentIdx, setCurrentIdx] = useState(0);
  const currentSeq = DRUM_SEQUENCES[currentIdx];

  // Trạng thái chơi game
  const [score, setScore] = useState(1000);
  const [timeRemaining, setTimeRemaining] = useState(45);
  const [errors, setErrors] = useState(0);
  const [rank, setRank] = useState<'S' | 'A' | 'B' | 'C'>('S');
  const [isGameOver, setIsGameOver] = useState(false);
  const [feedback, setFeedback] = useState('Bước 1: Bấm nút "NGHE MẪU TIẾT TẤU" để học nhịp trống Đội.');
  
  // Trạng thái của game Rhythm
  const [gameState, setGameState] = useState<'learn' | 'tap'>('learn'); // learn: nghe mẫu, tap: gõ thử thách
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);
  const [demoActiveBeatIdx, setDemoActiveBeatIdx] = useState<number | null>(null);
  
  const [playerInputBeats, setPlayerInputBeats] = useState<string[]>([]); // Ghi lại các phím gõ của học sinh
  const [combo, setCombo] = useState(0);
  const [lastTapRating, setLastTapRating] = useState<string | null>(null); // "Perfect", "Great", "Miss"

  const maxTime = 45;
  const demoTimeoutsRef = useRef<NodeJS.Timeout[]>([]);

  // Đếm ngược thời gian
  useEffect(() => {
    if (isGameOver || timeRemaining <= 0 || gameState === 'learn') {
      if (timeRemaining <= 0 && !isGameOver) {
        setIsGameOver(true);
        setFeedback('Hết giờ gõ nhịp rồi! Hãy thách thức lại.');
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
  }, [timeRemaining, isGameOver, gameState]);

  // Đánh giá Rank
  useEffect(() => {
    if (score >= 950) setRank('S');
    else if (score >= 800) setRank('A');
    else if (score >= 600) setRank('B');
    else setRank('C');
  }, [score]);

  // Nghe phím gõ bàn phím (J: CẮC, K: TÙNG)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== 'tap' || isGameOver || isPlayingDemo) return;
      if (e.key === 'j' || e.key === 'J') {
        handleDrumTap('CẮC');
      } else if (e.key === 'k' || e.key === 'K') {
        handleDrumTap('TÙNG');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, isGameOver, isPlayingDemo, playerInputBeats]);

  // Dọn dẹp demo timeouts
  useEffect(() => {
    return () => {
      demoTimeoutsRef.current.forEach(clearTimeout);
    };
  }, []);

  const playSynthesizedDrum = (type: 'cai' | 'con') => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      if (type === 'cai') {
        // Trống Cái: TÙNG
        osc.type = 'sine';
        osc.frequency.setValueAtTime(90, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.35);
        gain.gain.setValueAtTime(0.8, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      } else {
        // Trống Con: CẮC
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(400, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.4, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      }
    } catch (e) {}
  };

  const playSystemSound = (type: 'success' | 'fail') => {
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
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      } else {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(120, ctx.currentTime);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      }
    } catch (e) {}
  };

  // Phát nhạc tiết tấu trống mẫu
  const handlePlayDemo = () => {
    if (isPlayingDemo) return;
    setIsPlayingDemo(true);
    setDemoActiveBeatIdx(null);
    setFeedback('Mẫu đang phát... hãy lắng nghe nhịp độ và thứ tự tiếng trống!');

    // Cleanup cũ
    demoTimeoutsRef.current.forEach(clearTimeout);
    demoTimeoutsRef.current = [];

    const beats = currentSeq.beats;
    let accumulatedDelay = 0;

    beats.forEach((beat, idx) => {
      accumulatedDelay += idx === 0 ? 300 : beat.text === 'CẮC' ? 350 : 500;
      
      const timeout = setTimeout(() => {
        setDemoActiveBeatIdx(idx);
        playSynthesizedDrum(beat.type);
        
        // Tự động tắt nhấp nháy
        const clear = setTimeout(() => {
          setDemoActiveBeatIdx(null);
        }, 180);
        demoTimeoutsRef.current.push(clear);
      }, accumulatedDelay);

      demoTimeoutsRef.current.push(timeout);
    });

    const totalDuration = accumulatedDelay + 600;
    const endTimeout = setTimeout(() => {
      setIsPlayingDemo(false);
      setGameState('tap');
      setFeedback('Hãy thách thức: Gõ lại đúng nhịp trống vừa nghe trên hai mặt trống bên dưới (hoặc dùng phím J/K)!');
    }, totalDuration);
    demoTimeoutsRef.current.push(endTimeout);
  };

  // Người chơi gõ trống (CẮC / TÙNG)
  const handleDrumTap = (beatText: 'CẮC' | 'TÙNG') => {
    if (gameState !== 'tap' || isGameOver || isPlayingDemo) return;

    playSynthesizedDrum(beatText === 'TÙNG' ? 'cai' : 'con');

    const nextIndex = playerInputBeats.length;
    const targetBeat = currentSeq.beats[nextIndex];

    if (beatText === targetBeat.text) {
      // Gõ đúng!
      const newInputs = [...playerInputBeats, beatText];
      setPlayerInputBeats(newInputs);
      setCombo(c => c + 1);
      setLastTapRating('Perfect!!!');

      // Tự động tắt rating chữ bay lên sau 400ms
      setTimeout(() => setLastTapRating(null), 400);

      // Nếu đã gõ xong tất cả các nốt trong chuỗi nhịp
      if (newInputs.length === currentSeq.beats.length) {
        playSystemSound('success');
        setFeedback(`Xuất sắc! Bạn đã gõ đúng hoàn toàn ${currentSeq.name}.`);

        if (currentIdx < DRUM_SEQUENCES.length - 1) {
          // Sang nhịp trống tiếp theo
          setTimeout(() => {
            setCurrentIdx(prev => prev + 1);
            setPlayerInputBeats([]);
            setCombo(0);
            setGameState('learn');
            setFeedback('Nhịp mới! Bấm nút "NGHE MẪU TIẾT TẤU" để học nhịp mới.');
          }, 1500);
        } else {
          // Hoàn thành trạm 3!
          setIsGameOver(true);
          setTimeout(() => {
            completeStageWithScore('stage3', score, rank);
            setTransitionalState(true, 4); // Chuyển tiếp sang Trạm 4
          }, 1500);
        }
      }
    } else {
      // Gõ sai nhịp!
      playSystemSound('fail');
      setErrors(prev => prev + 1);
      setScore(prev => Math.max(100, prev - 80)); // Trừ 80 điểm lỗi
      setCombo(0);
      setLastTapRating('TRƯỢT!');
      setPlayerInputBeats([]); // Bắt đầu gõ lại chuỗi nhịp này
      setFeedback(`Gõ sai nhịp rồi! Bạn hãy tập trung gõ lại chuỗi ${currentSeq.name} từ đầu nhé.`);
      setTimeout(() => setLastTapRating(null), 500);
    }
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
        <h2 className="text-xl font-bold text-primary">Trạm 3: Nghe Trống Đoán Lệnh</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Gõ nhịp trống theo phong cách Rhythm Hero. Hãy gõ đúng chuỗi để hoàn thành.
        </p>
      </div>

      {/* Hiển thị chi tiết giai điệu trống hiện tại */}
      <div className="text-center bg-secondary/50 py-3.5 px-6 rounded-2xl border border-border/30 max-w-md mx-auto mb-6 w-full relative">
        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Tiết tấu Đội viên:</span>
        <h3 className="text-lg font-black text-red-600 mt-0.5">{currentSeq.name}</h3>
        <p className="text-[11px] text-muted-foreground mt-1 leading-normal">
          {currentSeq.desc}
        </p>
      </div>

      <div className="flex-1 flex flex-col items-center justify-around gap-6 my-2">
        {/* HIỂN THỊ CHUỖI NHỊP ĐẦU ĐỒNG BỘ */}
        <div className="w-full max-w-lg bg-secondary/35 p-4 rounded-2xl border border-border/30">
          <div className="flex justify-between items-center text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2.5">
            <span>Chuỗi nhịp cần gõ:</span>
            {combo > 0 && (
              <span className="text-amber-500 font-extrabold animate-bounce bg-amber-500/10 px-2 py-0.5 rounded-md">
                Combo x{combo}!
              </span>
            )}
          </div>
          
          <div className="flex flex-wrap gap-2 justify-center">
            {currentSeq.beats.map((beat, idx) => {
              const isPlayedInDemo = idx === demoActiveBeatIdx;
              const isTappedByPlayer = idx < playerInputBeats.length;
              const isCurrentToTap = idx === playerInputBeats.length && gameState === 'tap';

              return (
                <div 
                  key={idx}
                  className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center font-black text-[10px] border transition-all duration-200 ${
                    isPlayedInDemo
                      ? 'bg-amber-400 border-transparent text-slate-900 scale-110 shadow-md ring-4 ring-amber-400/20'
                      : isTappedByPlayer
                      ? 'bg-emerald-600 border-transparent text-white scale-95'
                      : isCurrentToTap
                      ? 'border-red-flag bg-red-flag/5 text-red-flag animate-pulse ring-2 ring-red-500/20 scale-105'
                      : 'bg-card border-border text-muted-foreground opacity-55'
                  }`}
                >
                  <span className="text-xs">{beat.text}</span>
                  <span className="text-[7px] font-bold opacity-60 mt-0.5">
                    {beat.text === 'CẮC' ? 'Trống Con' : 'Trống Cái'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2 MẶT TRỐNG ĐỂ GÕ (CẮC / TÙNG) */}
        <div className="flex flex-row gap-6 sm:gap-12 justify-center items-center w-full max-w-md relative">
          
          {/* Rating chữ bay lên khi gõ */}
          {lastTapRating && (
            <div className={`absolute -top-10 text-xl font-black tracking-widest animate-bounce z-20 ${
              lastTapRating.includes('Perfect') ? 'text-amber-500 scale-110' : 'text-destructive'
            }`}>
              {lastTapRating}
            </div>
          )}

          {/* 1. Trống Con - CẮC (Bên Trái) */}
          <div 
            onClick={() => handleDrumTap('CẮC')}
            className={`flex flex-col items-center cursor-pointer select-none transition-all duration-100 ${
              isPlayingDemo || gameState === 'learn'
                ? 'opacity-50 cursor-not-allowed pointer-events-none'
                : 'hover:scale-102 active:scale-95'
            }`}
          >
            <svg viewBox="0 0 100 100" className="w-24 h-24 sm:w-28 sm:h-28">
              <ellipse cx="50" cy="50" rx="30" ry="20" fill="#f59e0b" stroke="#334155" strokeWidth="2.5" />
              <ellipse cx="50" cy="38" rx="30" ry="10" fill="#fef08a" stroke="#334155" strokeWidth="2.5" />
              <text x="50" y="42" textAnchor="middle" fill="#78350f" fontSize="8" fontWeight="black">CẮC (phím J)</text>
            </svg>
            <span className="text-[10px] font-bold text-muted-foreground mt-1.5">Trống Con</span>
          </div>

          {/* 2. Trống Cái - TÙNG (Bên Phải) */}
          <div 
            onClick={() => handleDrumTap('TÙNG')}
            className={`flex flex-col items-center cursor-pointer select-none transition-all duration-100 ${
              isPlayingDemo || gameState === 'learn'
                ? 'opacity-50 cursor-not-allowed pointer-events-none'
                : 'hover:scale-102 active:scale-95'
            }`}
          >
            <svg viewBox="0 0 100 100" className="w-24 h-24 sm:w-28 sm:h-28">
              <ellipse cx="50" cy="50" rx="34" ry="24" fill="#ef4444" stroke="#334155" strokeWidth="2.5" />
              <ellipse cx="50" cy="38" rx="34" ry="12" fill="#fed7aa" stroke="#334155" strokeWidth="2.5" />
              <text x="50" y="42" textAnchor="middle" fill="#7f1d1d" fontSize="9" fontWeight="black">TÙNG (phím K)</text>
            </svg>
            <span className="text-[10px] font-bold text-muted-foreground mt-1.5">Trống Cái</span>
          </div>

        </div>

        {/* Nút bấm nghe mẫu */}
        {gameState === 'learn' && (
          <button
            onClick={handlePlayDemo}
            disabled={isPlayingDemo}
            className="apple-button px-6 py-3 bg-primary text-primary-foreground hover:opacity-90 font-extrabold rounded-2xl apple-shadow flex items-center space-x-2 cursor-pointer text-xs sm:text-sm"
          >
            {isPlayingDemo ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Đang gõ mẫu tiết tấu...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>NGHE MẪU TIẾT TẤU</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* FEEDBACK CỦA BẠN MĂNG NON */}
      <div className="border-t border-border/30 pt-4 mt-4 flex items-center justify-between">
        <div className={`flex items-center space-x-2.5 px-4 py-2.5 rounded-2xl text-xs font-bold w-full ${
          feedback.includes('Gõ sai') 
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
