'use client';

import React, { useState, useEffect } from 'react';
import { useGame, STAGES } from '@/context/GameContext';
import { GameHUD } from './GameHUD';
import { Sparkles, Check, AlertCircle } from 'lucide-react';

interface Hotspot {
  id: string;
  name: string;
  x: number; // Tọa độ phần trăm (%) của SVG
  y: number;
  width: number;
  height: number;
  description: string;
}

const ERROR_HOTSPOTS: Hotspot[] = [
  {
    id: 'loi_tay_trai',
    name: 'Chào bằng tay trái',
    x: 70, // Vị trí Bạn C ở bên phải
    y: 15,
    width: 15,
    height: 25,
    description: 'Đội viên C chào bằng tay trái! Quy chế bắt buộc chào bằng tay phải.'
  },
  {
    id: 'loi_khan_lech',
    name: 'Khăn quàng lệch sườn',
    x: 43, // Vị trí vạt khăn Bạn B ở giữa
    y: 45,
    width: 14,
    height: 20,
    description: 'Đội viên B thắt khăn quàng lệch hẳn sang bên hông trái, hai vạt lệch nhau.'
  },
  {
    id: 'loi_mat_lech',
    name: 'Mắt nhìn lệch hướng',
    x: 45, // Vị trí mặt xoay đầu Bạn B
    y: 20,
    width: 12,
    height: 15,
    description: 'Đội viên B không nhìn thẳng về hướng cờ mà ngoảnh mặt sang bên phải nghịch ngợm.'
  }
];

export const SuaLoiNghiThucGame: React.FC = () => {
  const { completeStageWithScore, setTransitionalState } = useGame();

  // Trạng thái chơi game
  const [score, setScore] = useState(1000);
  const [timeRemaining, setTimeRemaining] = useState(35);
  const [errors, setErrors] = useState(0);
  const [rank, setRank] = useState<'S' | 'A' | 'B' | 'C'>('S');
  const [isGameOver, setIsGameOver] = useState(false);
  const [feedback, setFeedback] = useState('Di chuyển kính lúp trên hình vẽ và nhấp chuột vào 3 lỗi sai nghi thức để sửa lỗi trực tiếp!');
  
  const [foundErrors, setFoundErrors] = useState<string[]>([]);

  const maxTime = 35;

  // Đếm ngược thời gian
  useEffect(() => {
    if (isGameOver || timeRemaining <= 0) {
      if (timeRemaining <= 0 && !isGameOver) {
        setIsGameOver(true);
        setFeedback('Hết giờ thám tử! Bạn chưa tìm đủ lỗi rồi.');
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 25) {
          setScore(s => Math.max(100, s - 15));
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

  const playSound = (type: 'ding' | 'complete' | 'error') => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'ding') {
        osc.frequency.setValueAtTime(600, ctx.currentTime);
        osc.frequency.setValueAtTime(900, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else if (type === 'complete') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523, ctx.currentTime);
        osc.frequency.setValueAtTime(659, ctx.currentTime + 0.1);
        osc.frequency.setValueAtTime(784, ctx.currentTime + 0.2);
        osc.frequency.setValueAtTime(1046, ctx.currentTime + 0.3);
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

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (isGameOver) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 100;
    const clickY = ((e.clientY - rect.top) / rect.height) * 100;

    let isHit = false;
    for (const hotspot of ERROR_HOTSPOTS) {
      const xMin = hotspot.x;
      const xMax = hotspot.x + hotspot.width;
      const yMin = hotspot.y;
      const yMax = hotspot.y + hotspot.height;

      if (clickX >= xMin && clickX <= xMax && clickY >= yMin && clickY <= yMax) {
        isHit = true;
        if (!foundErrors.includes(hotspot.id)) {
          const newFound = [...foundErrors, hotspot.id];
          setFoundErrors(newFound);
          playSound('ding');
          setFeedback(`Đúng rồi! Bạn đã sửa lỗi: ${hotspot.description}`);
          
          if (newFound.length === ERROR_HOTSPOTS.length) {
            playSound('complete');
            setIsGameOver(true);
            setFeedback('Xuất sắc! Bạn đã phát hiện và sửa thành công toàn bộ 3 lỗi sai đội ngũ.');
            
            setTimeout(() => {
              completeStageWithScore('stage7', score, rank);
              setTransitionalState(true, 8); // Chuyển sang trạm 8
            }, 1800);
          }
        } else {
          setFeedback(`Lỗi này ("${hotspot.name}") bạn đã sửa xong rồi! Hãy tìm lỗi khác.`);
        }
        break;
      }
    }

    if (!isHit) {
      playSound('error');
      setErrors(prev => prev + 1);
      setScore(prev => Math.max(100, prev - 100)); // Phạt trừ 100đ
      setFeedback('Chưa chính xác! Điểm này của đội viên hoàn toàn đúng tác phong, hãy rà soát kỹ lại.');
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
        <h2 className="text-xl font-bold text-primary">Trạm 7: Sửa Lỗi Nghi Thức</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Nghi thức thám tử: Bấm sửa trực tiếp tư thế sai để huấn luyện đội hình hoàn hảo.
        </p>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row items-center justify-around gap-6 my-2">
        
        {/* SVG HÌNH VẼ ĐỘNG CHÀO CỜ */}
        <div className="relative border-4 border-slate-700/25 rounded-2xl bg-sky-100/40 p-1 w-full max-w-lg aspect-[4/3] overflow-hidden apple-shadow">
          <svg
            width="100%"
            height="100%"
            viewBox="0 0 400 300"
            onClick={handleSvgClick}
            className="cursor-crosshair select-none"
          >
            {/* Background Sân trường bầu trời */}
            <rect x="0" y="0" width="400" height="200" fill="#bae6fd" /> 
            <rect x="0" y="200" width="400" height="100" fill="#a3a3a3" /> {/* Sân bê tông */}
            
            {/* Cột cờ Tổ Quốc */}
            <g stroke="#334155" strokeWidth="4">
              <line x1="60" y1="220" x2="60" y2="40" /> 
              <polygon points="45,220 75,220 80,240 40,240" fill="#475569" strokeWidth="2" />
            </g>
            {/* Lá cờ đỏ sao vàng */}
            <rect x="62" y="44" width="45" height="30" fill="#ef4444" stroke="#334155" strokeWidth="1.5" />
            <polygon points="84,54 86,59 91,59 87,62 89,67 84,64 79,67 81,62 77,59 82,59" fill="#f59e0b" />

            {/* BẠN A: Bên trái (Đúng chuẩn) */}
            <g transform="translate(130, 110)">
              <rect x="-12" y="35" width="24" height="45" rx="4" fill="#ffffff" stroke="#334155" strokeWidth="2" />
              <polygon points="-8,35 8,35 0,42" fill="#ef4444" stroke="#334155" strokeWidth="1" />
              <polygon points="0,42 -3,60 0,55" fill="#ef4444" />
              <polygon points="0,42 3,59 0,55" fill="#ef4444" />
              <circle cx="0" cy="43" r="1.5" fill="#f59e0b" />
              
              <circle cx="0" cy="20" r="12" fill="#fed7aa" stroke="#334155" strokeWidth="2" />
              <polygon points="-10,8 10,7 6,0 -4,1" fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
              
              {/* Chào cờ đúng bằng tay phải */}
              <line x1="12" y1="38" x2="24" y2="23" stroke="#fed7aa" strokeWidth="3" strokeLinecap="round" />
              <line x1="24" y1="23" x2="10" y2="12" stroke="#fed7aa" strokeWidth="3" strokeLinecap="round" />
              
              <circle cx="-5" cy="18" r="1.5" fill="#334155" />
              <circle cx="-5" cy="18" r="0.5" fill="#ffffff" />
              <path d="M -5 25 Q 0 28, 5 25" fill="none" stroke="#334155" strokeWidth="1.5" />
            </g>

            {/* BẠN B: Ở giữa (LỖI: Khăn lệch & Mắt nhìn lệch) */}
            <g transform="translate(200, 110)">
              <rect x="-12" y="35" width="24" height="45" rx="4" fill="#ffffff" stroke="#334155" strokeWidth="2" />
              
              {/* Khăn quàng đỏ của Bạn B */}
              {foundErrors.includes('loi_khan_lech') ? (
                /* ĐÃ SỬA: Khăn quàng thắt cân đối */
                <g>
                  <polygon points="-8,35 8,35 0,42" fill="#ef4444" stroke="#334155" strokeWidth="1" />
                  <polygon points="0,42 -3,60 0,55" fill="#ef4444" />
                  <polygon points="0,42 3,59 0,55" fill="#ef4444" />
                  <circle cx="0" cy="43" r="1.5" fill="#f59e0b" />
                </g>
              ) : (
                /* LỖI SAI: Khăn thắt lệch sang sườn trái */
                <g>
                  <polygon points="-14,35 -2,38 -8,45" fill="#ef4444" stroke="#334155" strokeWidth="1" />
                  <polygon points="-8,45 -14,64 -8,58" fill="#ef4444" />
                  <polygon points="-8,45 -5,61 -8,58" fill="#ef4444" />
                  <circle cx="-8" cy="46" r="1.5" fill="#f59e0b" />
                </g>
              )}
              
              {/* Đầu Bạn B */}
              <g transform={foundErrors.includes('loi_mat_lech') ? 'rotate(0)' : 'rotate(0)'}>
                <circle cx="0" cy="20" r="12" fill="#fed7aa" stroke="#334155" strokeWidth="2" />
                <polygon points="-10,8 10,7 6,0 -4,1" fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
                
                {/* Tay chào đúng tay phải */}
                <line x1="12" y1="38" x2="24" y2="23" stroke="#fed7aa" strokeWidth="3" strokeLinecap="round" />
                <line x1="24" y1="23" x2="10" y2="12" stroke="#fed7aa" strokeWidth="3" strokeLinecap="round" />
                
                {foundErrors.includes('loi_mat_lech') ? (
                  /* ĐÃ SỬA: Mắt nhìn thẳng cột cờ */
                  <g>
                    <circle cx="-5" cy="18" r="1.5" fill="#334155" />
                    <path d="M -5 25 Q 0 28, 5 25" fill="none" stroke="#334155" strokeWidth="1.5" />
                  </g>
                ) : (
                  /* LỖI SAI: Mặt ngoảnh sang phải, mắt liếc đi chỗ khác */
                  <g>
                    <circle cx="5" cy="18" r="1.5" fill="#334155" />
                    <path d="M -2 25 Q 2 28, 6 25" fill="none" stroke="#334155" strokeWidth="1.5" />
                  </g>
                )}
              </g>
            </g>

            {/* BẠN C: Bên phải (SAI: Chào bằng tay trái) */}
            <g transform="translate(270, 110)">
              <rect x="-12" y="35" width="24" height="45" rx="4" fill="#ffffff" stroke="#334155" strokeWidth="2" />
              <polygon points="-8,35 8,35 0,42" fill="#ef4444" stroke="#334155" strokeWidth="1" />
              <polygon points="0,42 -3,60 0,55" fill="#ef4444" />
              <polygon points="0,42 3,59 0,55" fill="#ef4444" />
              <circle cx="0" cy="43" r="1.5" fill="#f59e0b" />
              
              <circle cx="0" cy="20" r="12" fill="#fed7aa" stroke="#334155" strokeWidth="2" />
              <polygon points="-10,8 10,7 6,0 -4,1" fill="#ffffff" stroke="#334155" strokeWidth="1.5" />

              {foundErrors.includes('loi_tay_trai') ? (
                /* ĐÃ SỬA: Chào bằng tay phải đúng chuẩn */
                <g>
                  {/* Tay trái thõng dọc thân */}
                  <line x1="-12" y1="38" x2="-12" y2="70" stroke="#fed7aa" strokeWidth="3" strokeLinecap="round" />
                  {/* Tay phải chào */}
                  <line x1="12" y1="38" x2="24" y2="23" stroke="#fed7aa" strokeWidth="3" strokeLinecap="round" />
                  <line x1="24" y1="23" x2="10" y2="12" stroke="#fed7aa" strokeWidth="3" strokeLinecap="round" />
                </g>
              ) : (
                /* LỖI SAI: Chào bằng tay trái */
                <g>
                  {/* Tay trái chào */}
                  <line x1="-12" y1="38" x2="-24" y2="23" stroke="#fed7aa" strokeWidth="3" strokeLinecap="round" />
                  <line x1="-24" y1="23" x2="-10" y2="12" stroke="#fed7aa" strokeWidth="3" strokeLinecap="round" />
                  {/* Tay phải xuôi thân */}
                  <line x1="12" y1="38" x2="12" y2="70" stroke="#fed7aa" strokeWidth="3" strokeLinecap="round" />
                </g>
              )}
              
              <circle cx="-4" cy="18" r="1.5" fill="#334155" />
              <path d="M -4 25 Q 0 28, 4 25" fill="none" stroke="#334155" strokeWidth="1.5" />
            </g>

            {/* Vẽ vòng tròn xanh thêu khi đã tìm thấy và sửa thành công */}
            {foundErrors.includes('loi_tay_trai') && (
              <circle cx="250" cy="125" r="14" fill="none" stroke="#10b981" strokeWidth="2.5" />
            )}
            {foundErrors.includes('loi_khan_lech') && (
              <circle cx="190" cy="155" r="11" fill="none" stroke="#10b981" strokeWidth="2.5" />
            )}
            {foundErrors.includes('loi_mat_lech') && (
              <circle cx="203" cy="127" r="12" fill="none" stroke="#10b981" strokeWidth="2.5" />
            )}
          </svg>
        </div>

        {/* BẢNG TÌM THẤY LỖI DETECTIVE */}
        <div className="w-full max-w-sm bg-secondary/35 p-5 rounded-2xl border border-border/30">
          <h3 className="text-xs font-extrabold text-primary uppercase tracking-wider mb-3.5">
            Lịch trình sửa lỗi đội ngũ (3 lỗi):
          </h3>
          
          <div className="space-y-3">
            {ERROR_HOTSPOTS.map((hotspot) => {
              const isFound = foundErrors.includes(hotspot.id);
              return (
                <div
                  key={hotspot.id}
                  className={`p-3 rounded-xl border flex items-center justify-between transition-colors ${
                    isFound
                      ? 'bg-emerald-600/10 border-emerald-600/20 text-emerald-700'
                      : 'bg-card border-border/40 text-muted-foreground'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <span className={`w-5 h-5 rounded-lg flex items-center justify-center text-[10px] font-black ${
                      isFound ? 'bg-emerald-600 text-white' : 'bg-secondary text-muted-foreground'
                    }`}>
                      {isFound ? '✓' : '?'}
                    </span>
                    <span className="text-xs font-bold">{hotspot.name}</span>
                  </div>
                  {isFound && <span className="text-[10px] font-bold text-emerald-600 bg-emerald-600/10 px-2 py-0.5 rounded-md">Đã sửa!</span>}
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-border/35 text-[10px] text-muted-foreground leading-relaxed">
            <strong>Kính lúp thám tử gợi ý:</strong> Hãy chú ý vào cánh tay chào của Bạn C bên phải, thắt nút khăn quàng và hướng đầu xoay của Bạn B ở giữa.
          </div>
        </div>
      </div>

      {/* FEEDBACK CỦA BẠN MĂNG NON */}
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
