'use client';

import React, { useState } from 'react';
import { useGame, STAGES, BADGES } from '@/context/GameContext';
import { StageSuccessModal } from './StageSuccessModal';
import { Check, AlertCircle, MessageCircle, HelpCircle } from 'lucide-react';

interface Scenario {
  id: number;
  situation: string;
  options: {
    key: string;
    text: string;
    isCorrect: boolean;
  }[];
  explanation: string;
}

const SCENARIOS: Scenario[] = [
  {
    id: 1,
    situation: 'Các bạn đang đứng tự do lộn xộn trên sân, em được giao nhiệm vụ nhanh chóng đưa chi đội vào tư thế tập trung nghiêm chỉnh để chuẩn bị chào cờ. Em chọn khẩu lệnh nào đầu tiên?',
    options: [
      { key: 'A', text: '“Nghiêm!”', isCorrect: true },
      { key: 'B', text: '“Nghỉ!”', isCorrect: false },
      { key: 'C', text: '“Giải tán!”', isCorrect: false }
    ],
    explanation: 'Khẩu lệnh "Nghiêm!" được dùng để tập trung sự chú ý của toàn chi đội, đưa các đội viên ngay lập tức về tư thế nghiêm trang sẵn sàng cho các hoạt động tiếp theo.'
  },
  {
    id: 2,
    situation: 'Toàn chi đội đang thực hiện động tác đi đều (hành tiến) trên sân trường. Em muốn điều khiển chi đội dừng lại đồng loạt và an toàn. Em hô khẩu lệnh nào đúng chuẩn?',
    options: [
      { key: 'A', text: '“Đứng lại - Đứng!”', isCorrect: true },
      { key: 'B', text: '“Toàn chi đội - Dừng!”', isCorrect: false },
      { key: 'C', text: '“Nghiêm - Đứng!”', isCorrect: false }
    ],
    explanation: 'Khẩu lệnh chuẩn theo Nghi thức Đội là "Đứng lại - Đứng!". Trong đó, dự lệnh là "Đứng lại" và động lệnh là "Đứng!". Động lệnh rơi vào chân phải để đội viên bước thêm một bước chân trái rồi thu chân phải về tư thế nghiêm.'
  },
  {
    id: 3,
    situation: 'Buổi sinh hoạt chi đội ngoài trời đã kết thúc tốt đẹp. Em muốn giải tán đội hình để các bạn ra về. Khẩu lệnh chính xác cần hô là gì?',
    options: [
      { key: 'A', text: '“Giải tán!”', isCorrect: true },
      { key: 'B', text: '“Tan hàng!”', isCorrect: false },
      { key: 'C', text: '“Nghỉ!”', isCorrect: false }
    ],
    explanation: 'Khẩu lệnh giải tán đội ngũ là "Giải tán!". Khi nghe khẩu lệnh này, các đội viên sẽ hô to "Sẵn sàng!", đồng thời chào Đội và tản ra.'
  }
];

export const KhauLenhGame: React.FC = () => {
  const { completeStage, goToStage } = useGame();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  
  const [tryCount, setTryCount] = useState(1);
  const [feedback, setFeedback] = useState('');
  const [showModal, setShowModal] = useState(false);

  const activeStage = STAGES.find(s => s.id === 'stage5')!;
  const badge = BADGES[activeStage.badgeId];
  
  const scenario = SCENARIOS[currentIdx];

  const handleSelectOption = (key: string) => {
    setSelectedKey(key);
    const option = scenario.options.find(o => o.key === key)!;
    if (option.isCorrect) {
      setFeedback(`Chính xác! ${scenario.explanation}`);
    } else {
      setFeedback('Chưa đúng rồi! Hãy suy nghĩ kỹ về các quy định khẩu lệnh chuẩn của Nghi thức Đội nhé.');
      setTryCount(prev => prev + 1);
    }
  };

  const handleNext = () => {
    setSelectedKey(null);
    setFeedback('');
    if (currentIdx < SCENARIOS.length - 1) {
      setCurrentIdx(currentIdx + 1);
    } else {
      // Hoàn tất màn chơi
      const stars = tryCount === 1 ? 3 : tryCount === 2 ? 2 : 1;
      completeStage('stage5', stars);
      setShowModal(true);
    }
  };

  return (
    <div className="w-full max-w-3xl bg-card border border-border/40 rounded-3xl apple-shadow p-4 sm:p-8 flex flex-col justify-between min-h-auto animate-fade-in">
      
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between border-b border-border/30 pb-4">
        <div>
          <h2 className="text-xl font-bold text-primary flex items-center">
            Trạm 5: Chỉ Huy Đội Tài Ba
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Nhiệm vụ: Nhập vai một Chi đội trưởng điều hành chi đội. Hãy giải quyết các tình huống chỉ huy bằng khẩu lệnh chuẩn.
          </p>
        </div>
        <div className="mt-2 sm:mt-0 px-3 py-1 bg-purple-600/10 text-purple-600 rounded-full text-xs font-semibold self-start sm:self-center">
          Huy hiệu nhận được: Chỉ huy giỏi
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-center my-2">
        {/* TÌNH HUỐNG CHỈ HUY */}
        <div className="flex items-start space-x-2.5 sm:space-x-4 mb-4 sm:mb-6">
          {/* Avatar Cô tổng phụ trách */}
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-purple-600 text-white flex items-center justify-center font-extrabold text-xs sm:text-sm shrink-0 apple-shadow animate-pulse">
            TPT
          </div>
          <div className="bg-secondary/40 p-3 sm:p-4 rounded-2xl border border-border/30 relative flex-1">
            {/* Mũi tên chỉ vào avatar */}
            <div className="absolute left-0 top-4 sm:top-5 -translate-x-1.5 w-3 h-3 bg-secondary border-b border-l border-border/30 rotate-45 hidden sm:block"></div>
            <span className="text-[9px] sm:text-[10px] font-bold text-purple-600 uppercase tracking-widest block mb-1">
              Cô Tổng phụ trách đặt câu hỏi:
            </span>
            <p className="text-[11px] sm:text-sm font-bold text-primary leading-relaxed">
              Tình huống {scenario.id}: {scenario.situation}
            </p>
          </div>
        </div>

        {/* CÁC ĐÁP ÁN KHẨU LỆNH */}
        <div className="grid grid-cols-1 gap-3 max-w-xl mx-auto w-full mt-4">
          {scenario.options.map((option) => {
            const isCorrectOption = option.isCorrect;
            const isSelected = option.key === selectedKey;
            
            return (
              <button
                key={option.key}
                onClick={() => selectedKey === null && handleSelectOption(option.key)}
                disabled={selectedKey !== null}
                className={`apple-button w-full px-5 py-4 text-left text-xs sm:text-sm font-bold rounded-2xl border transition-all cursor-pointer ${
                  selectedKey !== null
                    ? isCorrectOption
                      ? 'border-emerald-600 bg-emerald-600/5 text-emerald-700'
                      : isSelected
                      ? 'border-destructive bg-destructive/5 text-destructive'
                      : 'border-border/20 opacity-60'
                    : 'border-border/60 hover:border-primary hover:bg-secondary/20'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold ${
                      isSelected
                        ? isCorrectOption
                          ? 'bg-emerald-600 text-white'
                          : 'bg-destructive text-white'
                        : 'bg-secondary text-primary'
                    }`}>
                      {option.key}
                    </span>
                    <span>{option.text}</span>
                  </div>
                  {selectedKey !== null && isCorrectOption && <Check className="w-4 h-4 text-emerald-600" />}
                  {selectedKey !== null && isSelected && !isCorrectOption && <AlertCircle className="w-4 h-4 text-destructive" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* FEEDBACK VÀ NÚT TIẾP TỤC */}
      <div className="flex flex-col sm:flex-row items-center justify-between border-t border-border/30 pt-4 mt-6">
        <div className="mb-3 sm:mb-0">
          {feedback && (
            <div className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold ${
              feedback.includes('Chính xác')
                ? 'bg-emerald-600/10 text-emerald-600'
                : 'bg-destructive/10 text-destructive'
            }`}>
              {feedback.includes('Chính xác') ? <Check className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
              <span className="max-w-[450px] leading-relaxed">{feedback}</span>
            </div>
          )}
        </div>

        {selectedKey !== null && scenario.options.find(o => o.key === selectedKey)?.isCorrect && (
          <button
            onClick={handleNext}
            className="apple-button w-full sm:w-auto px-6 py-2.5 bg-primary text-primary-foreground hover:opacity-90 font-semibold rounded-xl text-sm apple-shadow cursor-pointer"
          >
            {currentIdx < SCENARIOS.length - 1 ? 'Tình huống tiếp theo' : 'Hoàn thành trạm'}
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
