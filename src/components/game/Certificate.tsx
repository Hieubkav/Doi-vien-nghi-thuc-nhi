'use client';

import React, { useState } from 'react';
import { useGame, STAGES } from '@/context/GameContext';
import { Printer, RefreshCw, Trophy, Medal, Award, Edit2, Check } from 'lucide-react';

export const Certificate: React.FC = () => {
  const { playerName, playerClass, totalScore, highScore, simulatedLeaderboard, resetGame, updatePlayerInfo } = useGame();

  const [isEditing, setIsEditing] = useState(!playerName);
  const [editName, setEditName] = useState(playerName || '');
  const [editClass, setEditClass] = useState(playerClass || '');

  const handlePrint = () => {
    window.print();
  };

  const todayStr = new Date().toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });

  // Tìm thứ hạng của người chơi trên bảng xếp hạng giả lập
  const playerRankIndex = simulatedLeaderboard.findIndex(item => item.isPlayer);
  const playerRank = playerRankIndex !== -1 ? playerRankIndex + 1 : 1;

  // Tính danh hiệu dựa trên điểm số
  const getDanhHieu = (score: number) => {
    if (score >= 7600) return 'LIÊN ĐỘI TRƯỞNG XUẤT CHÚNG (RANK S)';
    if (score >= 6400) return 'CHỈ HUY ĐỘI ƯU TÚ (RANK A)';
    if (score >= 4800) return 'ĐỘI VIÊN CHUẨN MỰC (RANK B)';
    return 'TÂN ĐỘI VIÊN HỌC TẬP (RANK C)';
  };

  return (
    <div className="w-full max-w-5xl flex flex-col items-center animate-fade-in gap-8">
      
      {/* 1. KHUNG GIẤY CHỨNG NHẬN IN ĐƯỢC */}
      <div 
        id="certificate-print-area" 
        className="w-full max-w-3xl aspect-auto sm:aspect-[1.414/1] py-8 px-4 sm:p-12 bg-amber-50/20 border-[8px] sm:border-[12px] border-double border-amber-500/30 rounded-3xl flex flex-col justify-between text-center relative overflow-hidden bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white via-amber-50/10 to-amber-100/5 shadow-2xl"
      >
        {/* Nền chìm Huy hiệu Đội */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-4">
          <svg width="250" height="250" viewBox="0 0 100 100" fill="none">
            <circle cx="50" cy="50" r="45" stroke="#ef4444" strokeWidth="2" />
            <path d="M50,15 L60,85 L40,85 Z" fill="#ef4444" />
            <circle cx="50" cy="50" r="25" fill="#fef08a" />
          </svg>
        </div>

        {/* Góc trang trí vàng kim */}
        <div className="absolute top-4 left-4 w-8 h-8 sm:w-12 sm:h-12 border-t-4 border-l-4 border-amber-500/40 rounded-tl-xl pointer-events-none"></div>
        <div className="absolute top-4 right-4 w-8 h-8 sm:w-12 sm:h-12 border-t-4 border-r-4 border-amber-500/40 rounded-tr-xl pointer-events-none"></div>
        <div className="absolute bottom-4 left-4 w-8 h-8 sm:w-12 sm:h-12 border-b-4 border-l-4 border-amber-500/40 rounded-bl-xl pointer-events-none"></div>
        <div className="absolute bottom-4 right-4 w-8 h-8 sm:w-12 sm:h-12 border-b-4 border-r-4 border-amber-500/40 rounded-br-xl pointer-events-none"></div>

        {/* Header giấy chứng nhận */}
        <div className="space-y-1 sm:space-y-2">
          <p className="text-[8px] xs:text-[9px] sm:text-xs font-bold uppercase tracking-widest text-red-600">
            Hội đồng Đội Thiếu niên Tiền phong Hồ Chí Minh
          </p>
          <h2 className="text-xl xs:text-2xl sm:text-4xl font-extrabold text-amber-600 tracking-tight font-serif">
            GIẤY CHỨNG NHẬN
          </h2>
          <p className="text-[8px] xs:text-[9px] sm:text-xs font-bold text-muted-foreground uppercase tracking-wider">
            {`DANH HIỆU "${getDanhHieu(totalScore)}"`}
          </p>
        </div>

        {/* Nội dung trao tặng */}
        <div className="my-2 xs:my-3 sm:my-4 space-y-1.5 sm:space-y-4">
          <p className="text-[10px] sm:text-sm text-muted-foreground font-medium italic">
            Ban Chỉ huy Liên đội trân trọng chứng nhận em:
          </p>
          {isEditing ? (
            <div className="flex flex-col items-center space-y-2.5 max-w-xs mx-auto print-hide bg-amber-500/5 p-4 rounded-2xl border border-amber-500/20">
              <span className="text-[9px] text-amber-700 font-extrabold uppercase tracking-wider block">Nhập thông tin cấp chứng nhận</span>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Họ và tên học sinh"
                className="w-full px-3 py-2 border-2 border-amber-500/40 rounded-xl text-center text-sm font-bold text-primary outline-none focus:border-amber-500 bg-white"
              />
              <input
                type="text"
                value={editClass}
                onChange={(e) => setEditClass(e.target.value)}
                placeholder="Lớp (Ví dụ: 4B)"
                className="w-full px-3 py-1.5 border-2 border-amber-500/40 rounded-xl text-center text-xs font-semibold text-primary outline-none focus:border-amber-500 bg-white"
              />
              <button
                onClick={() => {
                  if (editName.trim() && editClass.trim()) {
                    updatePlayerInfo(editName.trim(), editClass.trim());
                    setIsEditing(false);
                  }
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Hoàn thành</span>
              </button>
            </div>
          ) : (
            <div className="group relative flex flex-col items-center">
              <h1 className="text-xl xs:text-2xl sm:text-4xl font-black text-primary tracking-tight uppercase flex items-center justify-center gap-2">
                {playerName || 'Nguyễn Văn Đội Viên'}
                <button
                  onClick={() => setIsEditing(true)}
                  className="p-1 text-muted-foreground hover:text-amber-600 transition rounded-full hover:bg-amber-500/10 print-hide cursor-pointer"
                  title="Sửa tên và lớp"
                >
                  <Edit2 className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </h1>
              <p className="text-xs sm:text-sm text-primary font-bold mt-1">
                Chi đội lớp: <span className="underline decoration-amber-500 decoration-2">{playerClass || '4B'}</span>
              </p>
            </div>
          )}
          <p className="text-[10px] sm:text-xs text-muted-foreground max-w-lg mx-auto leading-relaxed px-2">
            Đã hoàn thành xuất sắc toàn bộ 8 trạm kiểm tra Nghi thức Đội của game tương tác giáo dục <strong>&quot;Sân Trường Nghi Thức Đội&quot;</strong> với thành tích đua điểm số tốc độ cao:
          </p>
          
          {/* Tổng điểm đạt được */}
          <div className="inline-flex items-center space-x-3 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 sm:px-5 sm:py-2.5 rounded-2xl">
            <Trophy className="w-5 h-5 text-amber-600 animate-bounce" />
            <div className="text-left">
              <span className="text-[9px] sm:text-[10px] font-bold text-amber-700 block uppercase leading-none">Thành tích xuất sắc:</span>
              <span className="text-xs sm:text-base font-extrabold text-amber-600 leading-none mt-1 block">
                {totalScore} <span className="text-xs font-bold text-muted-foreground">/ 8000 Điểm</span>
              </span>
            </div>
          </div>
        </div>

        {/* Ký tên đóng dấu */}
        <div className="flex justify-between items-end border-t border-amber-500/10 pt-2 mt-2 sm:pt-4 sm:mt-4">
          <div className="text-left space-y-1">
            <span className="text-[8px] sm:text-[9px] font-bold text-muted-foreground block uppercase">Ban Chỉ huy Liên đội</span>
            <div className="h-4 sm:h-6"></div> 
            <span className="text-[9px] sm:text-[10px] font-bold text-primary block">Liên đội Trưởng</span>
          </div>

          <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-full border-2 border-red-500/30 flex items-center justify-center text-[8px] sm:text-[10px] font-bold text-red-500/80 rotate-12 scale-90 sm:scale-100">
            SẴN SÀNG
          </div>

          <div className="text-right space-y-1">
            <span className="text-[8px] sm:text-[9px] font-bold text-muted-foreground block uppercase">Cô Tổng phụ trách</span>
            <span className="text-[8px] sm:text-[9px] text-muted-foreground italic block">Bến Lức, ngày {todayStr}</span>
            <div className="h-4 sm:h-6"></div>
            <span className="text-[9px] sm:text-[10px] font-bold text-primary block">Hội đồng Đội</span>
          </div>
        </div>
      </div>

      {/* 2. BẢNG XẾP HẠNG THI ĐUA GIẢ LẬP (Simulated Leaderboard HUD) */}
      <div className="w-full max-w-3xl bg-card border border-border/40 rounded-3xl p-6 apple-shadow print-hide flex flex-col md:flex-row gap-6">
        {/* Cột trái: Thông số điểm cao nhất */}
        <div className="flex-1 bg-secondary/35 p-5 rounded-2xl border border-border/30 flex flex-col justify-between text-center md:text-left">
          <div>
            <h3 className="text-sm font-extrabold text-primary uppercase tracking-wider flex items-center justify-center md:justify-start gap-1.5">
              <Medal className="w-4 h-4 text-amber-500" />
              <span>Thông số Chi đội</span>
            </h3>
            <p className="text-xs text-muted-foreground mt-1 leading-normal">
              Đường đua học tập Nghi thức Đội. Cố gắng đạt Rank S tối đa điểm để leo bảng xếp hạng!
            </p>
          </div>

          <div className="my-6 space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-muted-foreground">Điểm số lượt này:</span>
              <span className="font-extrabold text-primary">{totalScore}đ</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-muted-foreground">Kỷ lục của em (PB):</span>
              <span className="font-extrabold text-red-flag">{highScore}đ</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-muted-foreground">Xếp hạng trong Chi đội:</span>
              <span className="font-extrabold text-emerald-600 bg-emerald-500/10 px-2.5 py-0.5 rounded-md text-[11px]">Top {playerRank} / 6</span>
            </div>
          </div>

          <p className="text-[10px] text-muted-foreground italic leading-normal border-t border-border/30 pt-3">
            {playerRank === 1 
              ? 'Chúc mừng em! Em đang chiếm giữ ngôi vị Liên đội trưởng dẫn đầu xuất sắc!' 
              : `Chỉ cần thêm ${simulatedLeaderboard[0].score - totalScore} điểm nữa để chiếm vị trí số 1 của ${simulatedLeaderboard[0].name}. Luyện tập tiếp để phá kỷ lục nhé!`}
          </p>
        </div>

        {/* Cột phải: Bảng leo hạng */}
        <div className="flex-1 flex flex-col">
          <h3 className="text-xs font-extrabold text-primary uppercase tracking-wider mb-3">
            Bảng Vàng Đua Top Chi Đội:
          </h3>
          <div className="space-y-1.5 flex-1">
            {simulatedLeaderboard.slice(0, 6).map((item, idx) => (
              <div 
                key={idx}
                className={`p-2.5 rounded-xl border flex items-center justify-between text-xs transition-all ${
                  item.isPlayer
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-900 font-extrabold scale-102 shadow-sm'
                    : 'bg-card border-border/40 text-muted-foreground'
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  <span className={`w-5 h-5 rounded-lg flex items-center justify-center text-[10px] font-black ${
                    idx === 0 
                      ? 'bg-amber-500 text-white' 
                      : idx === 1 
                      ? 'bg-slate-400 text-white' 
                      : idx === 2 
                      ? 'bg-amber-700 text-white' 
                      : 'bg-secondary text-muted-foreground'
                  }`}>
                    {idx + 1}
                  </span>
                  <span>{item.name} {item.isPlayer && '(Em)'}</span>
                </div>
                <span>{item.score}đ</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. CÁC NÚT ĐIỀU KHIỂN (Ẩn khi in) */}
      <div className="flex flex-wrap gap-4 justify-center w-full max-w-md print-hide">
        <button
          onClick={handlePrint}
          className="apple-button flex-1 px-5 py-3.5 bg-primary text-primary-foreground hover:opacity-90 font-bold rounded-2xl apple-shadow flex items-center justify-center space-x-1.5 cursor-pointer text-sm"
        >
          <Printer className="w-4 h-4" />
          <span>In Chứng Nhận</span>
        </button>

        <button
          onClick={() => {
            if (confirm('Bạn có chắc chắn muốn thách đấu lại từ Trạm 1 để ghi danh điểm số cao hơn?')) {
              resetGame();
            }
          }}
          className="apple-button w-full py-3.5 bg-red-flag text-white font-extrabold rounded-2xl apple-shadow flex items-center justify-center space-x-1.5 cursor-pointer text-sm animate-pulse"
        >
          <RefreshCw className="w-4 h-4" />
          <span>THÁCH ĐẤU LẠI - PHÁ KỶ LỤC</span>
        </button>
      </div>

      {/* Style CSS ẩn khi in */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #certificate-print-area, #certificate-print-area * {
            visibility: visible;
          }
          #certificate-print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            height: auto;
            aspect-ratio: 1.414 / 1 !important;
            border: 8px double rgba(245, 158, 11, 0.4);
            box-shadow: none;
            background: white !important;
          }
          .print-hide {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};
