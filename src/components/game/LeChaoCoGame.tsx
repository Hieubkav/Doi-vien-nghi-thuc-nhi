'use client';

import React, { useState } from 'react';
import { useGame, STAGES, BADGES } from '@/context/GameContext';
import { StageSuccessModal } from './StageSuccessModal';
import { Check, AlertCircle } from 'lucide-react';

interface CeremonyStep {
  id: string;
  text: string;
  order: number; // Thứ tự đúng (1-6)
  hint: string;
}

const CEREMONY_STEPS: CeremonyStep[] = [
  { id: 'step_1', text: 'Tập hợp đội ngũ, chỉnh đốn trang phục chỉnh tề.', order: 1, hint: 'Cần ổn định hàng ngũ và chỉnh trang trang phục Đội trước khi bắt đầu nghi lễ.' },
  { id: 'step_2', text: 'Chỉ huy hô khẩu lệnh: "Chào cờ - Chào!".', order: 2, hint: 'Khẩu lệnh "Chào cờ - Chào" được hô ngay sau khi hàng ngũ đã sẵn sàng để cử hành nghi lễ.' },
  { id: 'step_3', text: 'Toàn đội hát vang bài Quốc ca.', order: 3, hint: 'Quốc ca Việt Nam (bài hát Tiến quân ca) luôn được hát đầu tiên sau khi chào cờ.' },
  { id: 'step_4', text: 'Toàn đội hát vang bài Đội ca.', order: 4, hint: 'Đội ca (bài hát Cùng nhau ta đi lên) được hát ngay sau bài Quốc ca để thể hiện lý tưởng của Đội.' },
  { id: 'step_5', text: 'Hô và đáp khẩu hiệu Đội.', order: 5, hint: 'Chỉ huy hô: "Vì Tổ quốc xã hội chủ nghĩa..." và toàn đội hô đáp "Sẵn sàng!" để kết thúc nghi lễ.' },
  { id: 'step_6', text: 'Nhận xét, đánh giá thi đua và dặn dò của Tổng phụ trách.', order: 6, hint: 'Sau khi kết thúc nghi lễ chào cờ trang nghiêm, đại biểu hoặc thầy Tổng phụ trách mới tiến hành nhận xét.' }
];

export const LeChaoCoGame: React.FC = () => {
  const { completeStage, goToStage } = useGame();
  const [selectedSteps, setSelectedSteps] = useState<CeremonyStep[]>([]);
  const [availableSteps, setAvailableSteps] = useState<CeremonyStep[]>(() =>
    [...CEREMONY_STEPS].sort(() => Math.random() - 0.5) // Trộn ngẫu nhiên
  );
  
  const [tryCount, setTryCount] = useState(1);
  const [feedback, setFeedback] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const activeStage = STAGES.find(s => s.id === 'stage6')!;
  const badge = BADGES[activeStage.badgeId];

  const handleSelectStep = (step: CeremonyStep) => {
    if (selectedSteps.length >= 6) return;
    setSelectedSteps([...selectedSteps, step]);
    setAvailableSteps(availableSteps.filter(s => s.id !== step.id));
    setFeedback('');
  };

  const handleRemoveStep = (step: CeremonyStep) => {
    setSelectedSteps(selectedSteps.filter(s => s.id !== step.id));
    setAvailableSteps([...availableSteps, step]);
    setFeedback('');
  };

  const handleCheckOrder = () => {
    if (selectedSteps.length < 6) {
      setFeedback('Vui lòng xếp đầy đủ cả 6 bước của nghi lễ chào cờ!');
      return;
    }

    let isCorrect = true;
    for (let i = 0; i < selectedSteps.length; i++) {
      if (selectedSteps[i].order !== i + 1) {
        isCorrect = false;
        setFeedback(`Gợi ý: ${CEREMONY_STEPS[i].hint}`);
        break;
      }
    }

    if (isCorrect) {
      setFeedback('Hoàn hảo! Bạn đã sắp xếp đúng quy trình buổi Lễ Chào cờ trang nghiêm.');
      setIsSuccess(true);
    } else {
      setTryCount(prev => prev + 1);
    }
  };

  const handleComplete = () => {
    const stars = tryCount === 1 ? 3 : tryCount === 2 ? 2 : 1;
    completeStage('stage6', stars);
    setShowModal(true);
  };

  return (
    <div className="w-full max-w-4xl bg-card border border-border/40 rounded-3xl apple-shadow p-4 sm:p-8 flex flex-col justify-between min-h-auto">
      
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between border-b border-border/30 pb-4">
        <div>
          <h2 className="text-xl font-bold text-primary flex items-center">
            Trạm 6: Lễ Chào Cờ Hoàn Chỉnh
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Nhiệm vụ: Sắp xếp các bước thực hiện nghi lễ chào cờ đầu tuần theo đúng thứ tự trang nghiêm.
          </p>
        </div>
        <div className="mt-2 sm:mt-0 px-3 py-1 bg-indigo-600/10 text-indigo-600 rounded-full text-xs font-semibold self-start sm:self-center">
          Huy hiệu nhận được: Trang nghiêm
        </div>
      </div>

      {!isSuccess ? (
        <div className="flex-1 flex flex-col">
          {/* Hàng trên: Quy trình lễ chào cờ */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-primary mb-3">
              Trình tự Lễ Chào cờ (Từ bước 1 đến 6)
            </h3>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 sm:gap-2">
              {[0, 1, 2, 3, 4, 5].map((index) => {
                const step = selectedSteps[index];
                return (
                  <div
                    key={index}
                    onClick={() => step && handleRemoveStep(step)}
                    className={`h-16 xs:h-20 sm:h-36 border-2 border-dashed rounded-xl sm:rounded-2xl flex flex-col items-center justify-center p-1 sm:p-2 text-center cursor-pointer transition-all duration-300 relative ${
                      step
                        ? 'border-indigo-600/40 bg-indigo-600/5 hover:bg-indigo-600/10 shadow-sm animate-scale-in'
                        : 'border-border/60 hover:border-border'
                    }`}
                  >
                    <span className="absolute top-1 left-1.5 text-[8px] sm:text-[9px] font-bold text-muted-foreground">
                      B.{index + 1}
                    </span>
                    {step ? (
                      <p className="text-[8px] xs:text-[9px] sm:text-xs font-bold text-primary leading-tight mt-1.5 sm:mt-3 line-clamp-3 sm:line-clamp-none">
                        {step.text}
                      </p>
                    ) : (
                      <span className="text-[9px] sm:text-xs text-muted-foreground/45">Thả</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Hàng dưới: Các thẻ hành động */}
          <div className="mb-6 flex-1">
            <h3 className="text-sm font-semibold text-primary mb-3">Các thẻ hành động</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
              {availableSteps.map((step) => (
                <button
                  key={step.id}
                  onClick={() => handleSelectStep(step)}
                  className="apple-button w-full px-3 py-2 sm:px-4 sm:py-3 bg-card hover:bg-secondary/40 text-left text-[10px] sm:text-xs font-bold text-primary rounded-xl border border-border/50 apple-shadow-hover flex items-center cursor-pointer"
                >
                  <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-lg bg-secondary flex items-center justify-center text-[8px] sm:text-[10px] text-muted-foreground mr-2 font-bold shrink-0">
                    ?
                  </span>
                  <span>{step.text}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Nút kiểm tra */}
          <div className="flex flex-col sm:flex-row items-center justify-between border-t border-border/30 pt-4 mt-auto">
            <div className="flex items-center space-x-2 mb-3 sm:mb-0">
              {feedback && (
                <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-500/10 text-amber-600">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{feedback}</span>
                </div>
              )}
            </div>

            <div className="flex space-x-3 w-full sm:w-auto">
              {selectedSteps.length > 0 && (
                <button
                  onClick={() => {
                    setAvailableSteps([...CEREMONY_STEPS].sort(() => Math.random() - 0.5));
                    setSelectedSteps([]);
                    setFeedback('');
                  }}
                  className="apple-button flex-1 sm:flex-initial px-5 py-2.5 bg-secondary text-primary font-semibold rounded-xl text-sm border border-border/40 cursor-pointer"
                >
                  Xếp lại
                </button>
              )}
              <button
                onClick={handleCheckOrder}
                className="apple-button flex-1 sm:flex-initial px-6 py-2.5 bg-primary text-primary-foreground hover:opacity-90 font-semibold rounded-xl text-sm apple-shadow cursor-pointer"
              >
                Kiểm tra trình tự
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* PHẦN ĐÃ HOÀN THÀNH VÀ HỌC THÊM KIẾN THỨC */
        <div className="flex-1 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="bg-emerald-600/10 border border-emerald-600/20 p-4 rounded-2xl flex items-start space-x-3">
              <Check className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-emerald-700">Chính xác! Lễ Chào cờ đã được sắp xếp hoàn hảo!</h4>
                <p className="text-xs text-emerald-600 mt-0.5">Chúng ta hãy cùng ôn lại lời bài Quốc ca và Đội ca nhé.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Lời Quốc ca */}
              <div className="bg-secondary/35 p-5 rounded-2xl border border-border/20">
                <h4 className="text-xs font-extrabold text-red-600 uppercase tracking-wider mb-2">Lời Quốc ca (Tiến quân ca)</h4>
                <p className="text-[11px] leading-relaxed text-muted-foreground whitespace-pre-line italic">
                  Đoàn quân Việt Nam đi chung lòng cứu quốc
                  Bước chân dồn vang trên đường gập ghềnh xa
                  Cờ in máu chiến thắng mang hồn nước,
                  Súng ngoài xa chen khúc quân hành ca.
                  Đường vinh quang xây xác quân thù,
                  Thắng gian lao cùng nhau lập chiến khu.
                  Vì nhân dân chiến đấu không ngừng,
                  Tiến mau ra sa trường,
                  Tiến lên! Cùng tiến lên!
                  Nước non Việt Nam ta vững bền.
                </p>
              </div>

              {/* Lời Đội ca */}
              <div className="bg-secondary/35 p-5 rounded-2xl border border-border/20">
                <h4 className="text-xs font-extrabold text-blue-600 uppercase tracking-wider mb-2">Lời Đội ca (Cùng nhau ta đi lên)</h4>
                <p className="text-[11px] leading-relaxed text-muted-foreground whitespace-pre-line italic">
                  Cùng nhau ta đi lên theo bước Đoàn thanh niên đi lên,
                  Cố gắng học hành mang sách hồng dựng xây nước nhà.
                  Cùng nhau ta đi lên theo bước Đoàn thanh niên đi lên,
                  Quyết tâm phấn đấu chi đội ta tiến lên.
                  Hồ Chí Minh sáng ngời gương đấu tranh cách mạng,
                  Nước non nhà đang chờ mong chúng ta trưởng thành.
                  Học cho ngoan, làm cho tốt,
                  Xứng đáng cháu Bác Hồ Chí Minh vĩ đại!
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end border-t border-border/30 pt-4 mt-6">
            <button
              onClick={handleComplete}
              className="apple-button px-6 py-2.5 bg-primary text-primary-foreground hover:opacity-90 font-semibold rounded-xl text-sm apple-shadow cursor-pointer"
            >
              Nhận huy hiệu
            </button>
          </div>
        </div>
      )}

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
