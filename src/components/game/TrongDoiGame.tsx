'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useGame, STAGES, BADGES } from '@/context/GameContext';
import { StageSuccessModal } from './StageSuccessModal';
import { Play, Volume2, Check, AlertCircle, RefreshCw } from 'lucide-react';

interface DrumBeat {
  text: string; // "TÙNG" hoặc "CẮC"
  type: 'cai' | 'con'; // trống cái (Tùng) hay trống con (Cắc)
  delay: number; // thời gian trễ trước khi đánh tiếng này (ms)
}

interface Stage3Question {
  id: number;
  name: string;
  beats: DrumBeat[];
  options: string[];
  correctAnswer: string;
  description: string;
}

const DRUM_QUESTIONS: Stage3Question[] = [
  {
    id: 1,
    name: 'Hiệu lệnh Trống Tập hợp',
    beats: [
      { text: 'CẮC', type: 'con', delay: 200 },
      { text: 'CẮC', type: 'con', delay: 400 },
      { text: 'CẮC', type: 'con', delay: 600 },
      { text: 'CẮC', type: 'con', delay: 800 },
      { text: 'TÙNG', type: 'cai', delay: 1100 },
      { text: 'TÙNG', type: 'cai', delay: 1400 }
    ],
    options: ['Trống Tập hợp', 'Trống Hành tiến', 'Trống Chào cờ', 'Trống Chào mừng'],
    correctAnswer: 'Trống Tập hợp',
    description: 'Trống tập hợp bắt đầu bằng các tiếng cắc (trống con) dồn dập báo hiệu tập trung, sau đó là tiếng tùng (trống cái) khẳng định.'
  },
  {
    id: 2,
    name: 'Hiệu lệnh Trống Hành tiến',
    beats: [
      { text: 'CẮC', type: 'con', delay: 200 },
      { text: 'TÙNG', type: 'cai', delay: 500 },
      { text: 'CẮC', type: 'con', delay: 800 },
      { text: 'TÙNG', type: 'cai', delay: 1100 },
      { text: 'CẮC', type: 'con', delay: 1400 },
      { text: 'TÙNG', type: 'cai', delay: 1700 }
    ],
    options: ['Trống Chào mừng', 'Trống Tập hợp', 'Trống Hành tiến', 'Trống Chào cờ'],
    correctAnswer: 'Trống Hành tiến',
    description: 'Trống hành tiến có nhịp điệu đều đặn "Cắc - Tùng - Cắc - Tùng", tiếng Cắc (trống con) nhấc chân và tiếng Tùng (trống cái) dậm chân trái.'
  },
  {
    id: 3,
    name: 'Hiệu lệnh Trống Chào cờ',
    beats: [
      { text: 'CẮC', type: 'con', delay: 100 },
      { text: 'CẮC', type: 'con', delay: 250 },
      { text: 'CẮC', type: 'con', delay: 400 },
      { text: 'CẮC', type: 'con', delay: 550 },
      { text: 'CẮC', type: 'con', delay: 700 },
      { text: 'TÙNG', type: 'cai', delay: 1000 },
      { text: 'CẮC', type: 'con', delay: 1200 },
      { text: 'CẮC', type: 'con', delay: 1350 },
      { text: 'TÙNG', type: 'cai', delay: 1650 }
    ],
    options: ['Trống Tập hợp', 'Trống Chào cờ', 'Trống Chào mừng', 'Trống Hành tiến'],
    correctAnswer: 'Trống Chào cờ',
    description: 'Trống chào cờ gồm 3 hồi dồn liên tục dập dồn xen kẽ tiếng tùng trầm hùng đại diện cho sự trang nghiêm.'
  }
];

export const TrongDoiGame: React.FC = () => {
  const { completeStage, goToStage } = useGame();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeBeatText, setActiveBeatText] = useState<string | null>(null);
  const [activeBeatType, setActiveBeatType] = useState<'cai' | 'con' | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  
  const [tryCount, setTryCount] = useState(1);
  const [feedback, setFeedback] = useState('');
  const [showModal, setShowModal] = useState(false);

  const activeStage = STAGES.find(s => s.id === 'stage3')!;
  const badge = BADGES[activeStage.badgeId];
  
  const question = DRUM_QUESTIONS[currentIdx];
  const timeoutsRef = useRef<NodeJS.Timeout[]>([]);

  // Phát nhịp trống biểu diễn bằng hình ảnh & hiệu ứng chữ nhảy lên
  const playDrumBeats = () => {
    if (isPlaying) return;
    setIsPlaying(true);
    setActiveBeatText(null);
    setActiveBeatType(null);
    setFeedback('');

    // Dọn các timeout cũ
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];

    const beats = question.beats;
    
    beats.forEach((beat) => {
      const timeout = setTimeout(() => {
        setActiveBeatText(beat.text);
        setActiveBeatType(beat.type);
        
        // Phát tiếng beep bằng Web Audio API để tăng trải nghiệm nghe!
        playBeepSound(beat.type);

        // Tự động tắt nháy sau 200ms
        const clear = setTimeout(() => {
          setActiveBeatText(null);
          setActiveBeatType(null);
        }, 200);
        timeoutsRef.current.push(clear);
      }, beat.delay);

      timeoutsRef.current.push(timeout);
    });

    // Trạng thái kết thúc chuỗi nhịp
    const totalDuration = Math.max(...beats.map(b => b.delay)) + 600;
    const endTimeout = setTimeout(() => {
      setIsPlaying(false);
      setFeedback('Nhịp trống đã dứt! Bạn hãy chọn hiệu lệnh tương ứng.');
    }, totalDuration);
    timeoutsRef.current.push(endTimeout);
  };

  // Tạo âm thanh beep giả lập trống cái và trống con bằng Web Audio API
  const playBeepSound = (type: 'cai' | 'con') => {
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
        // Trống cái: tiếng "TÙNG" trầm, sâu
        osc.type = 'sine';
        osc.frequency.setValueAtTime(100, ctx.currentTime); // Tần số thấp
        osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.3);
        
        gain.gain.setValueAtTime(0.8, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } else {
        // Trống con: tiếng "CẮC" cao, đanh
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(450, ctx.currentTime); // Tần số cao
        osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.12);
        
        gain.gain.setValueAtTime(0.5, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);
        
        osc.start();
        osc.stop(ctx.currentTime + 0.12);
      }
    } catch (e) {
      console.warn('Audio Context is blocked or not supported on this browser.');
    }
  };

  // Kiểm tra đáp án
  const handleSelectAnswer = (answer: string) => {
    if (isPlaying) return;
    setSelectedAnswer(answer);
    
    if (answer === question.correctAnswer) {
      setFeedback(`Chính xác! Đây chính là ${question.correctAnswer}. ${question.description}`);
    } else {
      setFeedback('Sai rồi! Bạn hãy nhấn nút "Nghe nhịp trống" để nghe lại thật kỹ nhé.');
      setTryCount(prev => prev + 1);
    }
  };

  const handleNext = () => {
    setSelectedAnswer(null);
    setFeedback('');
    if (currentIdx < DRUM_QUESTIONS.length - 1) {
      setCurrentIdx(currentIdx + 1);
    } else {
      // Hoàn tất màn chơi
      const stars = tryCount === 1 ? 3 : tryCount === 2 ? 2 : 1;
      completeStage('stage3', stars);
      setShowModal(true);
    }
  };

  useEffect(() => {
    return () => {
      // Cleanup timeouts khi thoát component
      timeoutsRef.current.forEach(clearTimeout);
    };
  }, []);

  return (
    <div className="w-full max-w-4xl bg-card border border-border/40 rounded-3xl apple-shadow p-4 sm:p-8 flex flex-col justify-between min-h-auto">
      
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between border-b border-border/30 pb-4">
        <div>
          <h2 className="text-xl font-bold text-primary flex items-center">
            Trạm 3: Nghe Trống Đoán Lệnh
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Nhiệm vụ: Nhấn nút phát nhịp trống, lắng nghe âm thanh (hoặc quan sát nhấp nháy chữ) để đoán đúng hiệu lệnh Đội.
          </p>
        </div>
        <div className="mt-2 sm:mt-0 px-3 py-1 bg-amber-500/10 text-amber-600 rounded-full text-xs font-semibold self-start sm:self-center">
          Huy hiệu nhận được: Nhanh nhẹn
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row items-center justify-around gap-6 my-2">
        {/* KHU VỰC TRỐNG ĐỘI SVG VÀ HIỆU ỨNG NHÁY */}
        <div className="flex flex-col items-center">
          <div className="relative w-48 h-48 flex items-center justify-center">
            
            {/* Chữ TÙNG / CẮC bay lên */}
            {activeBeatText && (
              <div className={`absolute top-0 text-3xl font-black tracking-wider animate-bounce ${
                activeBeatType === 'cai' ? 'text-red-600 scale-125' : 'text-amber-500'
              }`}>
                {activeBeatText}
              </div>
            )}

            {/* Quầng sáng toả ra khi đánh */}
            <div className={`absolute inset-0 rounded-full transition-all duration-200 ${
              activeBeatType === 'cai'
                ? 'bg-red-500/10 scale-110 border-2 border-red-500/30'
                : activeBeatType === 'con'
                ? 'bg-amber-400/10 scale-105 border border-amber-400/20'
                : ''
            }`} />

            {/* Vẽ chiếc trống Đội bằng SVG */}
            <svg
              viewBox="0 0 100 100"
              className={`w-28 h-28 sm:w-36 sm:h-36 transition-transform duration-100 ${
                activeBeatType === 'cai'
                  ? 'scale-95 rotate-3'
                  : activeBeatType === 'con'
                  ? 'scale-97 -rotate-2'
                  : 'hover:scale-103'
              }`}
            >
              {/* Thân trống sơn đỏ */}
              <ellipse cx="50" cy="50" rx="35" ry="25" fill="#ef4444" stroke="#334155" strokeWidth="3" />
              {/* Mặt trống màu vàng kem */}
              <ellipse cx="50" cy="35" rx="35" ry="12" fill="#fef08a" stroke="#334155" strokeWidth="3" />
              {/* Mặt trống đáy */}
              <ellipse cx="50" cy="65" rx="35" ry="10" fill="#fef08a" opacity="0.3" />
              {/* Dây chằng trống chéo chéo vàng */}
              <g stroke="#f59e0b" strokeWidth="1.5">
                <line x1="15" y1="50" x2="25" y2="68" />
                <line x1="25" y1="36" x2="35" y2="72" />
                <line x1="50" y1="47" x2="50" y2="75" />
                <line x1="75" y1="36" x2="65" y2="72" />
                <line x1="85" y1="50" x2="75" y2="68" />
              </g>
              {/* Dây đeo màu đỏ */}
              <path d="M 15 50 Q 50 15, 85 50" fill="none" stroke="#dc2626" strokeWidth="2.5" strokeDasharray="3 3" />
            </svg>
          </div>

          {/* Nút phát nhịp */}
          <button
            onClick={playDrumBeats}
            disabled={isPlaying}
            className={`apple-button mt-4 px-6 py-3 rounded-2xl flex items-center space-x-2 border font-bold text-sm cursor-pointer ${
              isPlaying
                ? 'bg-secondary text-muted-foreground border-border/40'
                : 'bg-primary text-primary-foreground border-transparent hover:opacity-90 apple-shadow'
            }`}
          >
            {isPlaying ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Đang phát nhịp...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Nghe nhịp trống ({currentIdx + 1}/{DRUM_QUESTIONS.length})</span>
              </>
            )}
          </button>
        </div>

        {/* CÁC ĐÁP ÁN LỰA CHỌN */}
        <div className="w-full max-w-sm flex flex-col space-y-3">
          <h3 className="text-sm font-bold text-primary mb-1">Hãy chọn hiệu lệnh trống đúng:</h3>
          {question.options.map((option) => {
            const isCorrectOption = option === question.correctAnswer;
            const isSelected = option === selectedAnswer;
            
            return (
              <button
                key={option}
                onClick={() => selectedAnswer === null && handleSelectAnswer(option)}
                disabled={isPlaying || selectedAnswer !== null}
                className={`apple-button w-full px-5 py-4 text-left text-sm font-bold rounded-2xl border transition-all cursor-pointer ${
                  selectedAnswer !== null
                    ? isCorrectOption
                      ? 'border-emerald-600 bg-emerald-600/5 text-emerald-700'
                      : isSelected
                      ? 'border-destructive bg-destructive/5 text-destructive'
                      : 'border-border/20 opacity-60'
                    : 'border-border/60 hover:border-primary hover:bg-secondary/20'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>{option}</span>
                  {selectedAnswer !== null && isCorrectOption && <Check className="w-4 h-4 text-emerald-600" />}
                  {selectedAnswer !== null && isSelected && !isCorrectOption && <AlertCircle className="w-4 h-4 text-destructive" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* FEEDBACK VÀ ĐIỀU HƯỚNG */}
      <div className="flex flex-col sm:flex-row items-center justify-between border-t border-border/30 pt-4 mt-6">
        <div className="mb-3 sm:mb-0">
          {feedback && (
            <div className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold ${
              feedback.includes('Chính xác')
                ? 'bg-emerald-600/10 text-emerald-600'
                : 'bg-destructive/10 text-destructive'
            }`}>
              {feedback.includes('Chính xác') ? <Check className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
              <span className="max-w-[500px] leading-relaxed">{feedback}</span>
            </div>
          )}
        </div>

        {selectedAnswer === question.correctAnswer && (
          <button
            onClick={handleNext}
            className="apple-button w-full sm:w-auto px-6 py-2.5 bg-primary text-primary-foreground hover:opacity-90 font-semibold rounded-xl text-sm apple-shadow cursor-pointer"
          >
            {currentIdx < DRUM_QUESTIONS.length - 1 ? 'Hiệu lệnh tiếp theo' : 'Hoàn thành trạm'}
          </button>
        )}
      </div>

      {/* SUCCESS MODAL */}
      <StageSuccessModal
        isOpen={showModal}
        stars={tryCount === 1 ? 3 : tryCount === 2 ? 2 : 1}
        stageName={activeStage.name}
        badgeName={badge.name}
        badgeDescription={badge.description}
        badgeIcon={badge.icon}
        badgeColor={badge.color}
        onNext={() => {
          setShowModal(false);
          goToStage(0);
        }}
      />
    </div>
  );
};
