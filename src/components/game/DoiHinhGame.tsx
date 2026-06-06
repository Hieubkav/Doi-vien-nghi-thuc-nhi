'use client';

import React, { useState, useEffect } from 'react';
import { useGame, STAGES } from '@/context/GameContext';
import { GameHUD } from './GameHUD';
import { Sparkles, Check, AlertCircle, RefreshCw } from 'lucide-react';

interface Position {
  x: number; // 0-6 (Cột)
  y: number; // 0-5 (Hàng)
}

interface Student {
  id: string;
  name: string;
  currentPos: Position | null; // null nếu chưa đặt
}

interface FormationQuestion {
  name: string;
  desc: string;
  targetPositions: Position[];
}

const FORMATION_QUESTIONS: FormationQuestion[] = [
  {
    name: 'Đội hình Hàng dọc',
    desc: 'Xếp một hàng dọc thẳng đứng gồm 5 đội viên thẳng hàng ở cột trung tâm (Cột 3, từ hàng 1 đến 5).',
    targetPositions: [
      { x: 3, y: 1 },
      { x: 3, y: 2 },
      { x: 3, y: 3 },
      { x: 3, y: 4 },
      { x: 3, y: 5 }
    ]
  },
  {
    name: 'Đội hình Chữ U',
    desc: 'Dàn đội hình chữ U gồm 7 đội viên quanh sân chào cờ phục vụ sinh hoạt chi đội.',
    targetPositions: [
      { x: 1, y: 1 },
      { x: 1, y: 2 },
      { x: 1, y: 3 },
      { x: 2, y: 4 },
      { x: 3, y: 4 },
      { x: 4, y: 4 },
      { x: 5, y: 3 },
      { x: 5, y: 2 }
    ]
  },
  {
    name: 'Đội hình Vòng tròn',
    desc: 'Xếp đội hình vòng tròn gồm 8 đội viên tham gia sinh hoạt vòng tròn tập thể.',
    targetPositions: [
      { x: 3, y: 1 },
      { x: 4, y: 1 },
      { x: 5, y: 2 },
      { x: 5, y: 3 },
      { x: 4, y: 4 },
      { x: 3, y: 4 },
      { x: 2, y: 3 },
      { x: 2, y: 2 }
    ]
  }
];

export const DoiHinhGame: React.FC = () => {
  const { completeStageWithScore, setTransitionalState } = useGame();
  
  const [currentIdx, setCurrentIdx] = useState(0);
  const question = FORMATION_QUESTIONS[currentIdx];

  // Trạng thái chơi game
  const [score, setScore] = useState(1000);
  const [timeRemaining, setTimeRemaining] = useState(45);
  const [errors, setErrors] = useState(0);
  const [rank, setRank] = useState<'S' | 'A' | 'B' | 'C'>('S');
  const [isGameOver, setIsGameOver] = useState(false);
  const [feedback, setFeedback] = useState('Chọn một bạn đội viên ở danh sách bên phải, sau đó nhấp vào ô đỏ chấm nét đứt trên sân cỏ để xếp hàng!');

  // Trạng thái các bạn học sinh
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  const maxTime = 45;

  // Khởi tạo danh sách học sinh theo số lượng vị trí đích
  useEffect(() => {
    setStudents(
      Array.from({ length: question.targetPositions.length }, (_, i) => ({
        id: `student_${i}`,
        name: `Đội viên ${i + 1}`,
        currentPos: null
      }))
    );
    setSelectedStudentId(null);
  }, [currentIdx, question]);

  // Bộ đếm thời gian
  useEffect(() => {
    if (isGameOver || timeRemaining <= 0) {
      if (timeRemaining <= 0 && !isGameOver) {
        setIsGameOver(true);
        setFeedback('Hết thời gian! Hãy thách thức lại trạm.');
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 35) {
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

  const playSound = (type: 'drop' | 'whistle' | 'success' | 'error') => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'drop') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
      } else if (type === 'whistle') {
        // Giả lập tiếng còi "Tè tí te" chỉ huy
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(880, ctx.currentTime); // High pitch
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        osc.start();
        
        // Nốt tiếp theo
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.type = 'sawtooth';
        osc2.frequency.setValueAtTime(660, ctx.currentTime + 0.15);
        gain2.gain.setValueAtTime(0.12, ctx.currentTime + 0.15);
        
        osc.stop(ctx.currentTime + 0.15);
        osc2.start(ctx.currentTime + 0.15);
        osc2.stop(ctx.currentTime + 0.4);
      } else if (type === 'success') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523, ctx.currentTime);
        osc.frequency.setValueAtTime(659, ctx.currentTime + 0.1);
        osc.frequency.setValueAtTime(784, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
      } else if (type === 'error') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, ctx.currentTime);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      }
    } catch (e) {}
  };

  const handleSelectStudent = (studentId: string) => {
    setSelectedStudentId(studentId);
    setFeedback('Đã chọn đội viên! Nhấp vào ô đích mờ có khung viền đứt đỏ trên lưới để thả.');
  };

  const handleCellClick = (x: number, y: number) => {
    if (!selectedStudentId) {
      // Nếu click vào ô đã có học sinh đứng -> Gỡ ra
      const studentAtPos = students.find(s => s.currentPos?.x === x && s.currentPos?.y === y);
      if (studentAtPos) {
        playSound('drop');
        setStudents(students.map(s => s.id === studentAtPos.id ? { ...s, currentPos: null } : s));
      }
      return;
    }

    // Nếu ô đã có người khác đứng -> báo lỗi
    const isOccupied = students.some(s => s.currentPos?.x === x && s.currentPos?.y === y);
    if (isOccupied) return;

    // Đặt học sinh đã chọn vào tọa độ
    playSound('drop');
    setStudents(
      students.map(s => s.id === selectedStudentId ? { ...s, currentPos: { x, y } } : s)
    );
    setSelectedStudentId(null);
  };

  const handleCheckFormation = () => {
    // 1. Kiểm tra xếp đủ chưa
    const placedAll = students.every(s => s.currentPos !== null);
    if (!placedAll) {
      playSound('error');
      setFeedback('Vui lòng kéo/thả tất cả các bạn đội viên vào ô trên sân cỏ trước khi kiểm tra!');
      return;
    }

    // Tiếng còi thổi dàn quân
    playSound('whistle');

    // 2. So khớp tọa độ
    const targets = question.targetPositions;
    let isCorrect = true;

    for (const student of students) {
      const pos = student.currentPos!;
      const isTargetMatched = targets.some(t => t.x === pos.x && t.y === pos.y);
      if (!isTargetMatched) {
        isCorrect = false;
        break;
      }
    }

    if (isCorrect) {
      playSound('success');
      setFeedback(`Xuất sắc! Bạn đã triển khai chính xác sơ đồ ${question.name}.`);
      
      if (currentIdx < FORMATION_QUESTIONS.length - 1) {
        setTimeout(() => {
          setCurrentIdx(prev => prev + 1);
          setFeedback('Hãy sắp xếp tiếp đội hình tiếp theo!');
        }, 1500);
      } else {
        setIsGameOver(true);
        setTimeout(() => {
          completeStageWithScore('stage4', score, rank);
          setTransitionalState(true, 5); // Chuyển tiếp sang Trạm 5
        }, 1500);
      }
    } else {
      playSound('error');
      setErrors(prev => prev + 1);
      setScore(prev => Math.max(100, prev - 100)); // Phạt trừ 100đ
      setFeedback('Chưa đúng! Có một vài đội viên đứng lệch hàng ngũ, hãy gỡ ra và sắp xếp lại.');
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
        <h2 className="text-xl font-bold text-primary">Trạm 4: Xếp Đội Hình Thật Chuẩn</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Quy chế đội hình đội ngũ: Nhấp chọn đội viên rồi thả vào ô lưới đứt đỏ.
        </p>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row items-center justify-around gap-6 my-2">
        
        {/* LƯỚI TỌA ĐỘ SÂN CỎ */}
        <div className="flex flex-col items-center">
          <div className="text-xs font-bold text-red-600 bg-red-500/10 px-3 py-1.5 rounded-xl border border-red-flag/20 mb-3 text-center max-w-sm">
            Nhiệm vụ: {question.name}
            <span className="block text-[10px] text-muted-foreground font-medium mt-0.5 leading-normal">{question.desc}</span>
          </div>

          {/* Sân cỏ nhân tạo 7x6 */}
          <div className="grid grid-cols-7 gap-1 bg-emerald-800/10 p-2.5 rounded-2xl border border-emerald-800/20 max-w-full">
            {Array.from({ length: 6 }, (_, y) => (
              <div key={y} className="contents">
                {Array.from({ length: 7 }, (_, x) => {
                  const isTarget = question.targetPositions.some(p => p.x === x && p.y === y);
                  const student = students.find(s => s.currentPos?.x === x && s.currentPos?.y === y);

                  return (
                    <div 
                      key={`${x}-${y}`}
                      onClick={() => handleCellClick(x, y)}
                      className={`w-9 h-9 sm:w-11 sm:h-11 md:w-12 md:h-12 rounded-xl flex items-center justify-center cursor-pointer transition-all duration-200 relative ${
                        student
                          ? 'bg-red-flag text-white font-black shadow-md scale-95 animate-scale-in'
                          : isTarget
                          ? 'border-2 border-dashed border-red-500/40 bg-red-500/5 hover:border-red-500/80'
                          : 'bg-card/30 border border-border/20 hover:bg-emerald-600/10'
                      }`}
                    >
                      {student ? (
                        <div className="flex flex-col items-center justify-center">
                          <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-orange-200 border border-slate-700 flex items-center justify-center text-[7px] sm:text-[8px] font-black text-slate-800">
                            ☺
                          </div>
                          <span className="text-[6px] sm:text-[7px] font-bold uppercase tracking-tighter mt-0.5 leading-none">{student.name.replace('Đội viên ', 'ĐV')}</span>
                        </div>
                      ) : (
                        isTarget && <span className="text-[6px] sm:text-[7px] font-black text-red-500/60 uppercase">Đích</span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* DANH SÁCH ĐỘI VIÊN CHƯA DÀN QUÂN */}
        <div className="w-full max-w-sm bg-secondary/35 p-5 rounded-2xl border border-border/30">
          <h3 className="text-xs font-extrabold text-primary uppercase tracking-wider mb-3.5">
            Đội ngũ quân bài chi đội:
          </h3>

          <div className="flex flex-wrap gap-2 mb-4">
            {students.map((student) => {
              const isPlaced = student.currentPos !== null;
              const isSelected = student.id === selectedStudentId;

              return (
                <button
                  key={student.id}
                  onClick={() => !isPlaced && handleSelectStudent(student.id)}
                  disabled={isPlaced || isGameOver}
                  className={`apple-button px-3 py-2 rounded-xl border text-[10px] sm:text-xs font-bold flex items-center space-x-1.5 cursor-pointer ${
                    isPlaced
                      ? 'bg-secondary/40 border-border/20 text-muted-foreground opacity-45 cursor-not-allowed'
                      : isSelected
                      ? 'bg-red-flag text-white border-transparent ring-4 ring-red-500/25 scale-103'
                      : 'bg-card border-border/60 hover:border-primary text-primary'
                  }`}
                >
                  <div className="w-3 h-3 rounded-full bg-orange-200 border border-slate-700 flex items-center justify-center text-[7px] font-bold text-slate-800">
                    ☺
                  </div>
                  <span>{student.name}</span>
                  {isPlaced && <span className="text-[7px] text-emerald-600 font-extrabold ml-1">(Đã xếp)</span>}
                </button>
              );
            })}
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => {
                setStudents(students.map(s => ({ ...s, currentPos: null })));
                setSelectedStudentId(null);
                setFeedback('Đã gỡ tất cả các bạn khỏi sân cỏ!');
              }}
              disabled={isGameOver}
              className="apple-button flex-1 py-2.5 bg-secondary text-primary font-bold rounded-xl text-xs border border-border/40 cursor-pointer"
            >
              Gỡ hết ra
            </button>

            <button
              onClick={handleCheckFormation}
              disabled={isGameOver}
              className="apple-button flex-1 py-2.5 bg-primary text-primary-foreground hover:opacity-90 font-extrabold rounded-xl text-xs apple-shadow cursor-pointer"
            >
              DÀN QUÂN & KIỂM TRA
            </button>
          </div>
        </div>

      </div>

      {/* FEEDBACK MĂNG NON */}
      <div className="border-t border-border/30 pt-4 mt-4 flex items-center justify-between">
        <div className={`flex items-center space-x-2.5 px-4 py-2.5 rounded-2xl text-xs font-bold w-full ${
          feedback.includes('Chưa đúng') 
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
