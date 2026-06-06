'use client';

import React, { useState } from 'react';
import { useGame, STAGES, BADGES } from '@/context/GameContext';
import { StageSuccessModal } from './StageSuccessModal';
import { ArrowRight, HelpCircle, Check, AlertCircle, ArrowUp } from 'lucide-react';

interface Step {
  id: string;
  text: string;
  order: number; // Thứ tự đúng (1-5)
  hint: string;
}

const CORRECT_STEPS: Step[] = [
  { id: 'step_gap', text: 'Gấp xếp dải khăn quàng (gấp xếp nếp dọc từ dưới lên)', order: 1, hint: 'Cần xếp nếp dải khăn cho gọn trước khi đặt lên vai nhé!' },
  { id: 'step_dat', text: 'Đặt khăn lên vai (dựng cổ áo lên, đặt khăn vào cổ)', order: 2, hint: 'Sau khi xếp nếp, hãy đặt khăn lên vai dưới cổ áo dựng thẳng.' },
  { id: 'step_so', text: 'So hai đầu khăn (so hai đầu khăn cho bằng nhau)', order: 3, hint: 'Nhớ so hai đầu khăn bằng nhau trước khi tiến hành thắt nút.' },
  { id: 'step_that', text: 'Thắt nút khăn (vắt vạt trái lên vạt phải, luồn từ dưới lên thắt nút)', order: 4, hint: 'Thắt nút bằng cách luồn vạt trái qua vạt phải.' },
  { id: 'step_chinh', text: 'Chỉnh khăn ngay ngắn (bẻ cổ áo xuống, chỉnh nút khăn và vạt khăn cân đối)', order: 5, hint: 'Bước cuối cùng luôn là bẻ cổ áo và cân chỉnh vạt khăn cho ngay ngắn!' }
];

export const KhangQuangGame: React.FC = () => {
  const { completeStage, goToStage } = useGame();
  const [selectedSteps, setSelectedSteps] = useState<Step[]>([]);
  const [availableSteps, setAvailableSteps] = useState<Step[]>(() =>
    [...CORRECT_STEPS].sort(() => Math.random() - 0.5) // Trộn ngẫu nhiên
  );
  
  // Trắc nghiệm phụ
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [tryCount, setTryCount] = useState(1);
  const [feedback, setFeedback] = useState('');
  const [showModal, setShowModal] = useState(false);

  const activeStage = STAGES.find(s => s.id === 'stage1')!;
  const badge = BADGES[activeStage.badgeId];

  // Di chuyển thẻ từ hàng dưới lên hàng trên
  const handleSelectStep = (step: Step) => {
    if (selectedSteps.length >= 5) return;
    setSelectedSteps([...selectedSteps, step]);
    setAvailableSteps(availableSteps.filter(s => s.id !== step.id));
    setFeedback('');
  };

  // Trả thẻ từ hàng trên về hàng dưới
  const handleRemoveStep = (step: Step) => {
    setSelectedSteps(selectedSteps.filter(s => s.id !== step.id));
    setAvailableSteps([...availableSteps, step]);
    setFeedback('');
  };

  // Kiểm tra thứ tự
  const handleCheckOrder = () => {
    if (selectedSteps.length < 5) {
      setFeedback('Vui lòng xếp đủ cả 5 bước nhé!');
      return;
    }

    let isCorrect = true;
    for (let i = 0; i < selectedSteps.length; i++) {
      if (selectedSteps[i].order !== i + 1) {
        isCorrect = false;
        // Gợi ý cho lỗi sai đầu tiên
        setFeedback(`Gợi ý: ${CORRECT_STEPS[i].hint}`);
        break;
      }
    }

    if (isCorrect) {
      setFeedback('Chính xác! Thứ tự các bước thắt khăn quàng đỏ đã hoàn toàn đúng.');
      setIsSuccess(true);
    } else {
      setTryCount(prev => prev + 1);
    }
  };

  // Hoàn thành trạm
  const handleComplete = () => {
    if (quizAnswer === 0) { // Giả sử đáp án 0 là hình vẽ đúng
      const stars = tryCount === 1 ? 3 : tryCount === 2 ? 2 : 1;
      completeStage('stage1', stars);
      setShowModal(true);
    } else {
      setFeedback('Chọn hình ảnh bạn đội viên đeo khăn đúng để hoàn tất thử thách phụ nhé!');
    }
  };

  return (
    <div className="w-full max-w-4xl bg-card border border-border/40 rounded-3xl apple-shadow p-4 sm:p-8 flex flex-col justify-between min-h-[auto]">
      
      {/* Khung giới thiệu màn chơi */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between border-b border-border/30 pb-4">
        <div>
          <h2 className="text-xl font-bold text-primary flex items-center">
            Trạm 1: Khăn Quàng Sẵn Sàng
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Nhiệm vụ: Hãy xếp các bước thắt khăn quàng đỏ theo đúng quy trình nghi thức Đội.
          </p>
        </div>
        <div className="mt-2 sm:mt-0 px-3 py-1 bg-red-flag/10 text-red-flag rounded-full text-xs font-semibold self-start sm:self-center">
          Huy hiệu nhận được: Gọn gàng
        </div>
      </div>

      {/* TIẾN TRÌNH 1: SẮP XẾP BƯỚC */}
      {!isSuccess ? (
        <div className="flex-1 flex flex-col">
          {/* Hàng trên: Các ô vị trí trống */}
          <div className="mb-8">
            <h3 className="text-sm font-semibold text-primary mb-3 flex items-center">
              Quy trình thắt khăn quàng (1 đến 5)
            </h3>
            <div className="grid grid-cols-5 gap-1.5 sm:gap-3">
              {[0, 1, 2, 3, 4].map((index) => {
                const step = selectedSteps[index];
                return (
                  <div
                    key={index}
                    onClick={() => step && handleRemoveStep(step)}
                    className={`h-16 xs:h-20 sm:h-32 border-2 border-dashed rounded-xl sm:rounded-2xl flex flex-col items-center justify-center p-1 sm:p-3 text-center cursor-pointer transition-all duration-300 relative ${
                      step
                        ? 'border-red-flag/40 bg-red-flag/5 hover:bg-red-flag/10 shadow-sm animate-scale-in'
                        : 'border-border/60 hover:border-border'
                    }`}
                  >
                    <span className="absolute top-1 left-1.5 text-[8px] sm:text-[10px] font-bold text-muted-foreground">
                      B.{index + 1}
                    </span>
                    {step ? (
                      <p className="text-[8px] sm:text-xs font-semibold text-primary leading-tight mt-1 sm:mt-3 line-clamp-4">
                        {step.text}
                      </p>
                    ) : (
                      <span className="text-[9px] sm:text-xs text-muted-foreground/45 leading-none">Thả</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Hàng dưới: Các thẻ bước đang có sẵn */}
          <div className="mb-6 flex-1">
            <h3 className="text-sm font-semibold text-primary mb-3">Các hành động bị xáo trộn</h3>
            <div className="flex flex-wrap gap-3">
              {availableSteps.map((step) => (
                <button
                  key={step.id}
                  onClick={() => handleSelectStep(step)}
                  className="apple-button px-2.5 py-2 sm:px-4 sm:py-3 bg-card hover:bg-secondary/40 text-left text-[10px] sm:text-xs font-semibold text-primary rounded-xl border border-border/50 apple-shadow-hover flex items-center max-w-[280px] sm:max-w-sm cursor-pointer"
                >
                  <span className="w-4 h-4 rounded bg-secondary flex items-center justify-center text-[9px] text-muted-foreground mr-1.5 font-bold shrink-0">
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
                <div className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold ${
                  feedback.includes('Chính xác')
                    ? 'bg-emerald-600/10 text-emerald-600'
                    : 'bg-amber-500/10 text-amber-600'
                }`}>
                  {feedback.includes('Chính xác') ? <Check className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                  <span>{feedback}</span>
                </div>
              )}
            </div>
            
            <div className="flex space-x-3 w-full sm:w-auto">
              {selectedSteps.length > 0 && (
                <button
                  onClick={() => {
                    setAvailableSteps([...CORRECT_STEPS].sort(() => Math.random() - 0.5));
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
                Kiểm tra thứ tự
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* TIẾN TRÌNH 2: TRẮC NGHIỆM PHỤ */
        <div className="flex-1 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="bg-emerald-600/10 border border-emerald-600/20 p-4 rounded-2xl flex items-start space-x-3 mb-6">
              <Check className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-emerald-700">Tuyệt vời! Bạn đã sắp xếp đúng quy trình thắt khăn quàng!</h4>
                <p className="text-xs text-emerald-600 mt-0.5">Để nhận Huy hiệu Gọn gàng, hãy thực hiện một thử thách phụ dưới đây.</p>
              </div>
            </div>

            <div className="text-center">
              <h3 className="text-base font-bold text-primary mb-6">
                Thử thách phụ: Chọn hình ảnh bạn đội viên đeo khăn quàng đỏ đúng cách?
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-2xl mx-auto">
                {/* Lựa chọn 1: Đúng (0) */}
                <div
                  onClick={() => setQuizAnswer(0)}
                  className={`border-2 rounded-2xl p-4 cursor-pointer transition-all duration-300 flex flex-col items-center justify-center ${
                    quizAnswer === 0
                      ? 'border-red-flag bg-red-flag/5'
                      : 'border-border/60 hover:border-border'
                  }`}
                >
                  {/* SVG vẽ minh họa đúng: khăn cân, bẻ cổ áo ngoài khăn */}
                  <svg width="100" height="100" viewBox="0 0 100 100" className="mb-3">
                    <circle cx="50" cy="35" r="16" fill="#fed7aa" stroke="#334155" strokeWidth="2" />
                    {/* Cổ áo bẻ ngoài khăn */}
                    <polygon points="36,55 45,63 50,55 55,63 64,55" fill="#ffffff" stroke="#334155" strokeWidth="2" />
                    {/* Khăn cân đối */}
                    <polygon points="40,55 60,55 50,62" fill="#ef4444" stroke="#334155" strokeWidth="1.5" />
                    <polygon points="50,62 46,80 50,75" fill="#ef4444" stroke="#334155" strokeWidth="1.5" />
                    <polygon points="50,62 54,78 50,75" fill="#ef4444" stroke="#334155" strokeWidth="1.5" />
                    <circle cx="50" cy="63" r="2" fill="#f59e0b" />
                  </svg>
                  <span className="text-xs font-bold text-primary">A. Khăn cân đối, cổ áo bẻ phẳng ngoài khăn</span>
                </div>

                {/* Lựa chọn 2: Sai - Đè cổ áo (1) */}
                <div
                  onClick={() => setQuizAnswer(1)}
                  className={`border-2 rounded-2xl p-4 cursor-pointer transition-all duration-300 flex flex-col items-center justify-center ${
                    quizAnswer === 1
                      ? 'border-red-flag bg-red-flag/5'
                      : 'border-border/60 hover:border-border'
                  }`}
                >
                  <svg width="100" height="100" viewBox="0 0 100 100" className="mb-3">
                    <circle cx="50" cy="35" r="16" fill="#fed7aa" stroke="#334155" strokeWidth="2" />
                    {/* Khăn đè lên cổ áo chưa bẻ */}
                    <polygon points="40,51 60,51 50,58" fill="#ef4444" stroke="#334155" strokeWidth="1.5" />
                    <polygon points="50,58 46,76 50,71" fill="#ef4444" stroke="#334155" strokeWidth="1.5" />
                    <polygon points="50,58 54,74 50,71" fill="#ef4444" stroke="#334155" strokeWidth="1.5" />
                    <circle cx="50" cy="59" r="2" fill="#f59e0b" />
                    {/* Cổ áo lấp ló bên dưới khăn */}
                    <path d="M 38 55 L 42 60 M 62 55 L 58 60" stroke="#334155" strokeWidth="2" />
                  </svg>
                  <span className="text-xs font-bold text-primary">B. Đeo đè lên trên cổ áo chưa bẻ ra ngoài</span>
                </div>

                {/* Lựa chọn 3: Sai - Lệch vạt (2) */}
                <div
                  onClick={() => setQuizAnswer(2)}
                  className={`border-2 rounded-2xl p-4 cursor-pointer transition-all duration-300 flex flex-col items-center justify-center ${
                    quizAnswer === 2
                      ? 'border-red-flag bg-red-flag/5'
                      : 'border-border/60 hover:border-border'
                  }`}
                >
                  <svg width="100" height="100" viewBox="0 0 100 100" className="mb-3">
                    <circle cx="50" cy="35" r="16" fill="#fed7aa" stroke="#334155" strokeWidth="2" />
                    <polygon points="36,55 45,63 50,55 55,63 64,55" fill="#ffffff" stroke="#334155" strokeWidth="2" />
                    {/* Khăn thắt lệch sang một bên */}
                    <polygon points="43,56 63,53 53,61" fill="#ef4444" stroke="#334155" strokeWidth="1.5" />
                    {/* Hai đầu lệch hẳn nhau */}
                    <polygon points="53,61 45,84 48,77" fill="#ef4444" stroke="#334155" strokeWidth="1.5" />
                    <polygon points="53,61 58,69 55,67" fill="#ef4444" stroke="#334155" strokeWidth="1.5" />
                    <circle cx="53" cy="62" r="2" fill="#f59e0b" />
                  </svg>
                  <span className="text-xs font-bold text-primary">C. Nút thắt và hai vạt khăn bị lệch chéo sang một bên</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between border-t border-border/30 pt-4 mt-6">
            <p className="text-xs text-muted-foreground mb-3 sm:mb-0">
              *Mẹo: Khăn quàng đạt chuẩn phải bẻ cổ áo ra ngoài khăn, hai vạt khăn so bằng nhau và nút thắt cân đối giữa ngực.
            </p>
            <button
              onClick={handleComplete}
              className="apple-button px-6 py-2.5 bg-primary text-primary-foreground hover:opacity-90 font-semibold rounded-xl text-sm apple-shadow cursor-pointer"
            >
              Hoàn thành thử thách
            </button>
          </div>
        </div>
      )}

      {/* MODAL SUCCESS */}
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
          goToStage(0); // Về bản đồ
        }}
      />
    </div>
  );
};
