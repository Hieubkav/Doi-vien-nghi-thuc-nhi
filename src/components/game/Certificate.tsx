'use client';

import React from 'react';
import { useGame } from '@/context/GameContext';
import { Printer, RefreshCw, ArrowLeft } from 'lucide-react';

export const Certificate: React.FC = () => {
  const { playerName, playerClass, totalStars, resetGame, goToStage } = useGame();

  const handlePrint = () => {
    window.print();
  };

  const todayStr = new Date().toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });

  return (
    <div className="w-full max-w-4xl flex flex-col items-center animate-fade-in">
      
      {/* KHUNG GIẤY CHỨNG NHẬN IN ĐƯỢC (Bản in ẩn các nút điều khiển qua CSS print) */}
      <div 
        id="certificate-print-area" 
        className="w-full max-w-3xl aspect-auto sm:aspect-[1.414/1] py-8 px-4 sm:p-12 bg-amber-50/20 border-[8px] sm:border-[12px] border-double border-amber-500/30 rounded-3xl flex flex-col justify-between text-center relative overflow-hidden bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white via-amber-50/10 to-amber-100/5 shadow-2xl"
      >
        {/* Nền chìm Huy hiệu Đội vẽ bằng SVG mờ */}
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
            {'DANH HIỆU "ĐỘI VIÊN NGHI THỨC NHÍ"'}
          </p>
        </div>

        {/* Nội dung trao tặng */}
        <div className="my-2 xs:my-3 sm:my-4 space-y-1.5 sm:space-y-4">
          <p className="text-[10px] sm:text-sm text-muted-foreground font-medium italic">
            Ban Chỉ huy Liên đội trân trọng chứng nhận em:
          </p>
          <h1 className="text-xl xs:text-2xl sm:text-4xl font-black text-primary tracking-tight uppercase">
            {playerName || 'Nguyễn Văn Đội Viên'}
          </h1>
          <p className="text-xs sm:text-sm text-primary font-bold">
            Chi đội lớp: <span className="underline decoration-amber-500 decoration-2">{playerClass || '3A'}</span>
          </p>
          <p className="text-[10px] sm:text-xs text-muted-foreground max-w-lg mx-auto leading-relaxed px-2">
            Đã hoàn thành xuất sắc toàn bộ 8 trạm thử thách kiểm tra Nghi thức Đội của game tương tác giáo dục <strong>&quot;Sân Trường Nghi Thức Đội&quot;</strong> với thành tích:
          </p>
          
          {/* Tổng số sao đạt được */}
          <div className="inline-flex items-center space-x-2 bg-amber-500/10 border border-amber-500/20 px-3 py-1 sm:px-4 sm:py-2 rounded-2xl">
            <span className="text-[10px] sm:text-xs font-bold text-amber-700">Thành tích:</span>
            <span className="text-[10px] sm:text-xs font-extrabold text-amber-600">{totalStars} / 24 Sao Danh Dự</span>
          </div>
        </div>

        {/* Ký tên đóng dấu */}
        <div className="flex justify-between items-end border-t border-amber-500/10 pt-2 mt-2 sm:pt-4 sm:mt-4">
          <div className="text-left space-y-1">
            <span className="text-[8px] sm:text-[9px] font-bold text-muted-foreground block uppercase">Ban Chỉ huy Liên đội</span>
            <div className="h-4 sm:h-6"></div> {/* Giả lập chữ ký */}
            <span className="text-[9px] sm:text-[10px] font-bold text-primary block">Liên đội Trưởng</span>
          </div>

          {/* Dấu huy hiệu măng non tượng trưng */}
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

      {/* CÁC NÚT ĐIỀU KHIỂN (Ẩn khi in qua CSS print) */}
      <div className="mt-8 flex flex-wrap gap-4 justify-center w-full max-w-md print-hide">
        <button
          onClick={() => goToStage(0)} // Về bản đồ
          className="apple-button flex-1 px-5 py-3.5 bg-secondary text-primary font-bold rounded-2xl border border-border/50 flex items-center justify-center space-x-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Về Bản đồ Trạm</span>
        </button>

        <button
          onClick={handlePrint}
          className="apple-button flex-1 px-5 py-3.5 bg-primary text-primary-foreground hover:opacity-90 font-bold rounded-2xl apple-shadow flex items-center justify-center space-x-1.5 cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>In Chứng Nhận</span>
        </button>

        <button
          onClick={() => {
            if (confirm('Bạn có chắc chắn muốn chơi lại để nâng cao thành tích sao danh dự?')) {
              resetGame();
            }
          }}
          className="apple-button w-full px-5 py-3 text-destructive hover:bg-destructive/10 font-bold rounded-2xl transition-colors flex items-center justify-center space-x-1.5 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Luyện tập lại từ đầu</span>
        </button>
      </div>

      {/* Style CSS ẩn các nút khi in bằng window.print() */}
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
