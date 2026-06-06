'use client';

import React, { useState } from 'react';
import { useGame, STAGES, BADGES } from '@/context/GameContext';
import { StageSuccessModal } from './StageSuccessModal';
import { Check, AlertCircle } from 'lucide-react';

interface Hotspot {
  id: string;
  name: string;
  x: number; // Tọa độ tương đối phần trăm (%)
  y: number;
  width: number;
  height: number;
  description: string;
}

const ERROR_HOTSPOTS: Hotspot[] = [
  {
    id: 'loi_tay_trai',
    name: 'Chào bằng tay trái',
    x: 72, // Vị trí Bạn C ở bên phải
    y: 20,
    width: 15,
    height: 15,
    description: 'Bạn C đã chào bằng tay trái! Nghi thức Đội quy định bắt buộc phải chào bằng tay phải.'
  },
  {
    id: 'loi_khan_lech',
    name: 'Khăn quàng lệch hông',
    x: 46, // Vị trí Bạn B ở giữa
    y: 50,
    width: 10,
    height: 12,
    description: 'Bạn B thắt khăn quàng bị lệch sang một bên sườn, hai vạt không cân đối.'
  },
  {
    id: 'loi_mat_lech',
    name: 'Mắt nhìn lệch hướng',
    x: 45, // Vị trí đầu Bạn B ở giữa
    y: 25,
    width: 10,
    height: 10,
    description: 'Bạn B không tập trung nhìn thẳng hướng cờ, mà lại ngoảnh đầu nhìn đi nơi khác.'
  }
];

export const SuaLoiNghiThucGame: React.FC = () => {
  const { completeStage, goToStage } = useGame();
  const [foundErrors, setFoundErrors] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('Hãy quan sát kỹ 3 bạn đội viên đang làm lễ chào cờ và bấm vào các điểm sai nghi thức!');
  
  const [tryCount, setTryCount] = useState(1);
  const [showModal, setShowModal] = useState(false);

  const activeStage = STAGES.find(s => s.id === 'stage7')!;
  const badge = BADGES[activeStage.badgeId];

  // Nhấp vào màn hình hình vẽ (bằng toạ độ %)
  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 100;
    const clickY = ((e.clientY - rect.top) / rect.height) * 100;

    // Kiểm tra xem nhấp chuột có trúng hotspot lỗi nào chưa được tìm thấy không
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
          setFeedback(`Chính xác! Bạn đã phát hiện lỗi: ${hotspot.description}`);
          
          if (newFound.length === ERROR_HOTSPOTS.length) {
            setFeedback('Chúc mừng! Bạn đã xuất sắc phát hiện ra toàn bộ 3 lỗi sai nghi thức Đội.');
          }
        } else {
          setFeedback(`Lỗi này ("${hotspot.name}") bạn đã tìm thấy rồi! Hãy tìm lỗi khác.`);
        }
        break;
      }
    }

    if (!isHit) {
      setFeedback('Chưa chính xác! Điểm này của các bạn đội viên không có lỗi sai nghi thức.');
      setTryCount(prev => prev + 1);
    }
  };

  const handleComplete = () => {
    if (foundErrors.length === ERROR_HOTSPOTS.length) {
      const stars = tryCount === 1 ? 3 : tryCount === 2 ? 2 : 1;
      completeStage('stage7', stars);
      setShowModal(true);
    }
  };

  return (
    <div className="w-full max-w-4xl bg-card border border-border/40 rounded-3xl apple-shadow p-4 sm:p-8 flex flex-col justify-between min-h-auto animate-fade-in">
      
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between border-b border-border/30 pb-4">
        <div>
          <h2 className="text-xl font-bold text-primary flex items-center">
            Trạm 7: Sửa Lỗi Nghi Thức
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Nhiệm vụ: Hãy tinh mắt tìm ra 3 điểm vi phạm nghi thức Đội của các bạn học sinh trong hình vẽ dưới đây (Bấm trực tiếp vào điểm sai).
          </p>
        </div>
        <div className="mt-2 sm:mt-0 px-3 py-1 bg-teal-600/10 text-teal-600 rounded-full text-xs font-semibold self-start sm:self-center">
          Huy hiệu nhận được: Tinh mắt
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row items-center justify-around gap-6 my-2">
        {/* HÌNH VẼ SVG HOẠT CẢNH CHÀO CỜ */}
        <div className="relative border-4 border-slate-700/25 rounded-2xl bg-sky-100/50 p-1 w-full max-w-lg aspect-[4/3] overflow-hidden apple-shadow">
          <svg
            width="100%"
            height="100%"
            viewBox="0 0 400 300"
            onClick={handleSvgClick}
            className="cursor-crosshair select-none"
          >
            {/* Background Sân trường vẽ đơn giản */}
            <rect x="0" y="0" width="400" height="300" fill="#bae6fd" /> {/* Bầu trời */}
            <rect x="0" y="200" width="400" height="100" fill="#a3a3a3" /> {/* Sân bê tông */}
            
            {/* Cột cờ Tổ Quốc bên trái */}
            <g stroke="#334155" strokeWidth="4">
              <line x1="60" y1="220" x2="60" y2="40" /> {/* Cột gậy */}
              {/* Đế cột cờ */}
              <polygon points="45,220 75,220 80,240 40,240" fill="#475569" strokeWidth="2" />
            </g>
            {/* Lá cờ đỏ sao vàng */}
            <rect x="62" y="44" width="45" height="30" fill="#ef4444" stroke="#334155" strokeWidth="1.5" />
            <polygon points="84,54 86,59 91,59 87,62 89,67 84,64 79,67 81,62 77,59 82,59" fill="#f59e0b" />

            {/* VẼ 3 BẠN ĐỘI VIÊN */}

            {/* BẠN A: Bên trái (Đúng chuẩn) */}
            <g transform="translate(130, 110)">
              {/* Thân */}
              <rect x="-12" y="35" width="24" height="45" rx="4" fill="#ffffff" stroke="#334155" strokeWidth="2" />
              {/* Khăn quàng cân */}
              <polygon points="-8,35 8,35 0,42" fill="#ef4444" stroke="#334155" strokeWidth="1" />
              <polygon points="0,42 -3,60 0,55" fill="#ef4444" />
              <polygon points="0,42 3,59 0,55" fill="#ef4444" />
              <circle cx="0" cy="43" r="1.5" fill="#f59e0b" />
              {/* Đầu & Mũ */}
              <circle cx="0" cy="20" r="12" fill="#fed7aa" stroke="#334155" strokeWidth="2" />
              <polygon points="-10,8 10,7 6,0 -4,1" fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
              {/* Chào cờ đúng bằng tay phải */}
              <line x1="12" y1="38" x2="24" y2="23" stroke="#fed7aa" strokeWidth="3" strokeLinecap="round" />
              <line x1="24" y1="23" x2="10" y2="12" stroke="#fed7aa" strokeWidth="3" strokeLinecap="round" />
              {/* Mắt nhìn thẳng cột cờ (bên trái) */}
              <circle cx="-5" cy="18" r="1.5" fill="#334155" />
              <circle cx="-5" cy="18" r="0.5" fill="#ffffff" />
              <path d="M -5 25 Q 0 28, 5 25" fill="none" stroke="#334155" strokeWidth="1.5" />
            </g>

            {/* BẠN B: Ở giữa (SAI: Khăn lệch & Mắt nhìn lệch) */}
            <g transform="translate(200, 110)">
              {/* Thân */}
              <rect x="-12" y="35" width="24" height="45" rx="4" fill="#ffffff" stroke="#334155" strokeWidth="2" />
              {/* LỖI: Khăn quàng lệch hông trái */}
              <polygon points="-14,35 -2,38 -8,45" fill="#ef4444" stroke="#334155" strokeWidth="1" />
              <polygon points="-8,45 -14,64 -8,58" fill="#ef4444" />
              <polygon points="-8,45 -5,61 -8,58" fill="#ef4444" />
              <circle cx="-8" cy="46" r="1.5" fill="#f59e0b" />
              
              {/* Đầu xoay lệch hướng */}
              <circle cx="0" cy="20" r="12" fill="#fed7aa" stroke="#334155" strokeWidth="2" />
              <polygon points="-10,8 10,7 6,0 -4,1" fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
              {/* Chào đúng tay phải */}
              <line x1="12" y1="38" x2="24" y2="23" stroke="#fed7aa" strokeWidth="3" strokeLinecap="round" />
              <line x1="24" y1="23" x2="10" y2="12" stroke="#fed7aa" strokeWidth="3" strokeLinecap="round" />
              {/* LỖI: Mắt nhìn sang bên phải màn hình (ngoảnh mặt đi) */}
              <circle cx="5" cy="18" r="1.5" fill="#334155" />
              <path d="M -2 25 Q 2 28, 6 25" fill="none" stroke="#334155" strokeWidth="1.5" />
            </g>

            {/* BẠN C: Bên phải (SAI: Chào bằng tay trái) */}
            <g transform="translate(270, 110)">
              {/* Thân */}
              <rect x="-12" y="35" width="24" height="45" rx="4" fill="#ffffff" stroke="#334155" strokeWidth="2" />
              {/* Khăn quàng cân */}
              <polygon points="-8,35 8,35 0,42" fill="#ef4444" stroke="#334155" strokeWidth="1" />
              <polygon points="0,42 -3,60 0,55" fill="#ef4444" />
              <polygon points="0,42 3,59 0,55" fill="#ef4444" />
              <circle cx="0" cy="43" r="1.5" fill="#f59e0b" />
              {/* Đầu & Mũ */}
              <circle cx="0" cy="20" r="12" fill="#fed7aa" stroke="#334155" strokeWidth="2" />
              <polygon points="-10,8 10,7 6,0 -4,1" fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
              {/* LỖI: Chào cờ bằng tay trái */}
              <line x1="-12" y1="38" x2="-24" y2="23" stroke="#fed7aa" strokeWidth="3" strokeLinecap="round" />
              <line x1="-24" y1="23" x2="-10" y2="12" stroke="#fed7aa" strokeWidth="3" strokeLinecap="round" />
              {/* Mắt nhìn thẳng */}
              <circle cx="-4" cy="18" r="1.5" fill="#334155" />
              <path d="M -4 25 Q 0 28, 4 25" fill="none" stroke="#334155" strokeWidth="1.5" />
            </g>

            {/* VẼ VÒNG TRÒN ĐỎ ĐÁNH DẤU LỖI ĐÃ TÌM THẤY */}
            {foundErrors.includes('loi_tay_trai') && (
              <circle cx="250" cy="125" r="16" fill="none" stroke="#dc2626" strokeWidth="3" strokeDasharray="3 2" />
            )}
            {foundErrors.includes('loi_khan_lech') && (
              <circle cx="190" cy="155" r="12" fill="none" stroke="#dc2626" strokeWidth="3" strokeDasharray="3 2" />
            )}
            {foundErrors.includes('loi_mat_lech') && (
              <circle cx="203" cy="127" r="14" fill="none" stroke="#dc2626" strokeWidth="3" strokeDasharray="3 2" />
            )}
          </svg>
        </div>

        {/* BẢNG TÌM THẤY LỖI */}
        <div className="w-full max-w-sm bg-secondary/35 p-5 rounded-2xl border border-border/30">
          <h3 className="text-sm font-bold text-primary mb-3">Danh sách lỗi sai cần tìm (3 lỗi):</h3>
          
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
                    <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      isFound ? 'bg-emerald-600 text-white' : 'bg-slate-300'
                    }`}>
                      {isFound ? '✓' : '?'}
                    </span>
                    <span className="text-xs font-bold">{hotspot.name}</span>
                  </div>
                  {isFound && <span className="text-[10px] font-semibold text-emerald-600">Đã phát hiện!</span>}
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-border/35 text-[10px] text-muted-foreground leading-relaxed">
            *Gợi ý: Hãy chú ý xem bạn nào đang chào bằng tay không đúng quy định, bạn nào đứng không nghiêm túc và thắt khăn quàng lệch nhé.
          </div>
        </div>
      </div>

      {/* FEEDBACK VÀ TIẾN TRÌNH */}
      <div className="flex flex-col sm:flex-row items-center justify-between border-t border-border/30 pt-4 mt-6">
        <div className="mb-3 sm:mb-0">
          <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-secondary text-primary border border-border/30">
            <span className="max-w-[500px] leading-relaxed">{feedback}</span>
          </div>
        </div>

        {foundErrors.length === ERROR_HOTSPOTS.length && (
          <button
            onClick={handleComplete}
            className="apple-button w-full sm:w-auto px-6 py-2.5 bg-primary text-primary-foreground hover:opacity-90 font-semibold rounded-xl text-sm apple-shadow cursor-pointer"
          >
            Hoàn thành trạm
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
