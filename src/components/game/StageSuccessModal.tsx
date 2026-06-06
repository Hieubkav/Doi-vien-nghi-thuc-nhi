'use client';

import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Star, Award, ChevronRight } from 'lucide-react';
import * as Icons from 'lucide-react';

interface StageSuccessModalProps {
  isOpen: boolean;
  stars: number;
  stageName: string;
  badgeName: string;
  badgeDescription: string;
  badgeIcon: string;
  badgeColor: string;
  onNext: () => void;
}

export const StageSuccessModal: React.FC<StageSuccessModalProps> = ({
  isOpen,
  stars,
  stageName,
  badgeName,
  badgeDescription,
  badgeIcon,
  badgeColor,
  onNext
}) => {
  useEffect(() => {
    if (isOpen) {
      // Pháo hoa ăn mừng
      const duration = 1.5 * 1000;
      const end = Date.now() + duration;

      const frame = () => {
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#ef4444', '#fbbf24', '#3b82f6']
        });
        confetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#ef4444', '#fbbf24', '#3b82f6']
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };
      frame();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Lấy icon động từ Lucide Icons
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const IconComponent = (Icons as any)[badgeIcon] || Award;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-card border border-border/40 rounded-3xl apple-shadow overflow-hidden transform scale-in transition-all duration-300">
        
        {/* Banner chúc mừng */}
        <div className="bg-gradient-to-r from-red-flag to-amber-500 py-8 text-center text-white relative">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white via-black to-black"></div>
          <p className="text-xs font-bold uppercase tracking-widest text-white/90">Hoàn Thành Thử Thách</p>
          <h3 className="text-xl sm:text-2xl font-extrabold mt-1">{stageName}</h3>
        </div>

        <div className="p-6 sm:p-8 flex flex-col items-center text-center">
          {/* Số sao đạt được */}
          <div className="flex space-x-2 mb-6">
            {[1, 2, 3].map((starNum) => (
              <Star
                key={starNum}
                className={`w-10 h-10 ${
                  starNum <= stars
                    ? 'fill-amber-500 text-amber-500 animate-bounce'
                    : 'text-muted/30 fill-muted/10'
                }`}
                style={{ animationDelay: `${starNum * 150}ms`, animationIterationCount: 1 }}
              />
            ))}
          </div>

          <p className="text-sm text-muted-foreground font-medium mb-6">
            Bạn đã xuất sắc vượt qua trạm thử thách và nhận được:
          </p>

          {/* Huy hiệu đạt được */}
          <div className="w-full bg-secondary/35 p-5 rounded-2xl border border-border/30 flex flex-col items-center mb-8">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${badgeColor} apple-shadow mb-3 animate-pulse`}>
              <IconComponent className="w-8 h-8" />
            </div>
            <h4 className="text-base font-bold text-primary">{badgeName}</h4>
            <p className="text-xs text-muted-foreground mt-1 max-w-[250px]">
              {badgeDescription}
            </p>
          </div>

          {/* Nút Tiếp tục */}
          <button
            onClick={onNext}
            className="apple-button w-full py-3.5 bg-primary text-primary-foreground hover:opacity-90 font-semibold rounded-2xl apple-shadow flex items-center justify-center space-x-1.5 cursor-pointer"
          >
            <span>Quay lại bản đồ trạm</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
