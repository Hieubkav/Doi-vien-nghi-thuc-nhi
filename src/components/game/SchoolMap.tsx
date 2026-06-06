'use client';

import React from 'react';
import { useGame, STAGES, BADGES } from '@/context/GameContext';
import { Award, Star, Lock, CheckCircle, Play, Sparkles } from 'lucide-react';
import * as Icons from 'lucide-react';

export const SchoolMap: React.FC = () => {
  const { completedStages, stageScores, badges, goToStage, playerName, playerClass } = useGame();

  const allStagesCompleted = STAGES.every(stage => completedStages.includes(stage.id));

  // Hàm trả về toạ độ minh hoạ của trạm trên bản đồ
  const getStageLocationName = (stageId: string) => {
    switch (stageId) {
      case 'stage1': return 'Phòng Truyền Thống';
      case 'stage2': return 'Khu Luyện Tập';
      case 'stage3': return 'Nhà Đa Năng';
      case 'stage4': return 'Sân Bóng Trường';
      case 'stage5': return 'Sân Chào Cờ (Chi đội trưởng)';
      case 'stage6': return 'Cột Cờ Chính';
      case 'stage7': return 'Hội Trường Lớn';
      case 'stage8': return 'Cổng Trường / Đường Chạy';
      default: return 'Sân Trường';
    }
  };

  return (
    <div className="w-full max-w-5xl bg-card border border-border/40 rounded-3xl apple-shadow p-4 sm:p-8 flex flex-col justify-between min-h-auto animate-fade-in">
      
      {/* Khung chào mừng học sinh */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between bg-gradient-to-r from-red-flag/10 to-amber-500/10 p-4 sm:p-5 rounded-2xl border border-red-flag/20">
        <div>
          <h2 className="text-base sm:text-xl font-bold text-primary flex items-center">
            Chào mừng Chi đội trưởng <span className="text-red-600 ml-1.5">{playerName}</span>!
          </h2>
          <p className="text-[11px] sm:text-xs text-muted-foreground mt-1 max-w-xl">
            Lớp: <strong>{playerClass}</strong>. Bạn đang chuẩn bị tham gia Hội thi &quot;Nghi thức Đội cấp trường&quot;. Hãy hoàn thành lần lượt 8 trạm thử thách dưới đây để được tuyển chọn vào đội hình chính thức!
          </p>
        </div>
        
        {/* Nút nhận chứng nhận nếu đã hoàn thành */}
        {allStagesCompleted && (
          <button
            onClick={() => goToStage(9)} // Sang trang chứng nhận
            className="apple-button mt-4 md:mt-0 px-5 py-3 sm:px-6 sm:py-3.5 bg-gradient-to-r from-amber-500 to-red-flag text-white font-extrabold rounded-2xl apple-shadow flex items-center justify-center space-x-2 animate-bounce cursor-pointer text-xs sm:text-sm"
          >
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>NHẬN CHỨNG NHẬN NGAY</span>
          </button>
        )}
      </div>

      {/* DANH SÁCH CÁC TRẠM CHƠI TRÊN BẢN ĐỒ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
        {STAGES.map((stage) => {
          const isCompleted = completedStages.includes(stage.id);
          const score = stageScores[stage.id] || 0;
          const stageBadge = BADGES[stage.badgeId];
          
          // Trạm hiện tại có thể chơi: là trạm đầu tiên chưa hoàn thành, hoặc trạm đã hoàn thành rồi chơi lại
          // Để thân thiện, cho phép chơi bất kỳ trạm nào bất cứ lúc nào!
          const isOpen = true; 

          const location = getStageLocationName(stage.id);

          return (
            <div
              key={stage.id}
              onClick={() => isOpen && goToStage(stage.num)}
              className={`border rounded-2xl p-3.5 sm:p-5 cursor-pointer flex flex-col justify-between h-[160px] xs:h-[185px] sm:h-[210px] relative transition-all duration-300 ${
                isCompleted
                  ? 'bg-emerald-600/5 border-emerald-600/30 hover:border-emerald-600'
                  : 'bg-card border-border/60 hover:border-primary apple-shadow-hover'
              }`}
            >
              {/* Huy hiệu nhỏ hiển thị ở góc khi đã hoàn thành */}
              {isCompleted && (
                <div className="absolute top-3 right-3 w-6 h-6 sm:w-8 sm:h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center apple-shadow animate-scale-in" title={stageBadge.name}>
                  <CheckCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
              )}

              <div>
                <span className="text-[9px] sm:text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider block">
                  Trạm {stage.num} • {location}
                </span>
                <h3 className="text-xs sm:text-sm font-bold text-primary mt-1 line-clamp-1">
                  {stage.name}
                </h3>
                <p className="text-[10px] sm:text-[11px] text-muted-foreground leading-normal mt-1 sm:mt-1.5 line-clamp-2 xs:line-clamp-3">
                  {stage.description}
                </p>
              </div>

              {/* Phần hiển thị điểm sao & trạng thái bên dưới */}
              <div className="border-t border-border/20 pt-3 flex items-center justify-between mt-auto">
                {isCompleted ? (
                  /* Hiển thị số sao đạt được */
                  <div className="flex items-center space-x-0.5">
                    {[1, 2, 3].map(s => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= score ? 'fill-amber-500 text-amber-500' : 'text-muted/20 fill-muted/10'
                        }`}
                      />
                    ))}
                  </div>
                ) : (
                  <span className="text-[10px] font-bold text-red-600 bg-red-600/5 px-2 py-0.5 rounded-md">
                    Chưa vượt qua
                  </span>
                )}

                <div className="flex items-center space-x-1 text-xs font-bold text-primary group">
                  <span>Vào trạm</span>
                  <Play className="w-3 h-3 fill-current text-primary transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* TỔNG KẾT TIẾN TRÌNH */}
      <div className="border-t border-border/30 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground">
        <div>
          *Hãy nhấp vào từng ô trạm để bắt đầu thử thách. Toàn bộ 8 trạm đều mở khóa để bạn rèn luyện mọi kỹ năng.
        </div>
        <div className="mt-3 sm:mt-0 font-semibold">
          Tiến trình: <span className="text-primary font-bold">{completedStages.length} / 8 Trạm hoàn thành</span>
        </div>
      </div>
    </div>
  );
};
