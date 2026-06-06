'use client';

import React, { useState } from 'react';
import { useGame, STAGES, BADGES } from '@/context/GameContext';
import { StageSuccessModal } from './StageSuccessModal';
import { Check, AlertCircle, HelpCircle } from 'lucide-react';

interface Question {
  id: number;
  command: string; // "Nghiêm!", "Nghỉ!", "Chào!"
  options: {
    id: number;
    svgType: 'nghiem' | 'nghi' | 'chao' | 'chao-sai' | 'nghiem-sai';
    text: string;
    isCorrect: boolean;
  }[];
}

const QUESTIONS: Question[] = [
  {
    id: 1,
    command: '“NGHIÊM!”',
    options: [
      {
        id: 0,
        svgType: 'nghi',
        text: 'Tư thế đứng chùng 1 đầu gối, hai tay buông tự nhiên.',
        isCorrect: false
      },
      {
        id: 1,
        svgType: 'nghiem',
        text: 'Thân thẳng, mắt nhìn thẳng, hai gót chân chạm nhau tạo góc 60 độ (hình chữ V), hai tay khép thẳng dọc thân người.',
        isCorrect: true
      },
      {
        id: 2,
        svgType: 'chao',
        text: 'Tay phải giơ lên chào, các ngón tay khép sát đặt cách trán 5cm.',
        isCorrect: false
      }
    ]
  },
  {
    id: 2,
    command: '“CHÀO!” (Động tác chào Đội)',
    options: [
      {
        id: 0,
        svgType: 'chao-sai',
        text: 'Giơ tay chào nhưng khuỷu tay rủ xuôi dọc thân, các ngón tay xoè không khép sát.',
        isCorrect: false
      },
      {
        id: 1,
        svgType: 'nghiem',
        text: 'Thân thẳng đứng nghiêm chỉnh, mắt nhìn thẳng, hai tay ép sát dọc thân.',
        isCorrect: false
      },
      {
        id: 2,
        svgType: 'chao',
        text: 'Tay phải giơ lên, cánh tay chếch 45 độ, các ngón tay khép sát đặt trên mắt phải, ngón cái cách trán khoảng 5cm, mắt nhìn thẳng.',
        isCorrect: true
      }
    ]
  }
];

// Định nghĩa component vẽ SVG cho các tư thế đội viên
const PoseSVG: React.FC<{ type: string; className?: string }> = ({
  type,
  className = "w-20 h-28 sm:w-28 sm:h-36"
}) => {
  return (
    <svg className={`select-none ${className}`} viewBox="0 0 120 150" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="60" cy="138" rx="25" ry="4" fill="rgba(0, 0, 0, 0.08)" />
      
      {/* KHỚP CHÂN VÀ GIÀY */}
      {type === 'nghiem' && (
        <g stroke="#334155" strokeWidth="3" strokeLinecap="round">
          {/* Chân thẳng khép chữ V */}
          <line x1="56" y1="95" x2="56" y2="135" />
          <line x1="64" y1="95" x2="64" y2="135" />
          {/* Giày chữ V góc 60 độ */}
          <path d="M 56 135 L 44 139 C 43 138, 55 133, 56 135" fill="#1e293b" />
          <path d="M 64 135 L 76 139 C 77 138, 65 133, 64 135" fill="#1e293b" />
        </g>
      )}

      {type === 'nghiem-sai' && (
        <g stroke="#334155" strokeWidth="3" strokeLinecap="round">
          {/* Chân dạng rộng ra hai bên */}
          <line x1="56" y1="95" x2="44" y2="135" />
          <line x1="64" y1="95" x2="76" y2="135" />
          {/* Giày chĩa thẳng phía trước */}
          <path d="M 44 135 L 38 139" fill="#1e293b" stroke="#334155" strokeWidth="3" />
          <path d="M 76 135 L 82 139" fill="#1e293b" stroke="#334155" strokeWidth="3" />
        </g>
      )}

      {(type === 'nghi' || type === 'chao' || type === 'chao-sai') && (
        <g stroke="#334155" strokeWidth="3" strokeLinecap="round">
          {/* Chân trái chùng nhẹ */}
          <line x1="56" y1="95" x2="52" y2="135" />
          {/* Chân phải thẳng */}
          <line x1="64" y1="95" x2="64" y2="135" />
          {/* Giày */}
          <path d="M 52 135 L 40 137" fill="#1e293b" stroke="#334155" strokeWidth="3" />
          <path d="M 64 135 L 76 137" fill="#1e293b" stroke="#334155" strokeWidth="3" />
        </g>
      )}

      {/* THÂN NGƯỜI */}
      <rect x="48" y="50" width="24" height="45" rx="5" fill="#ffffff" stroke="#334155" strokeWidth="2.5" />
      <polygon points="53,50 57,55 60,50 63,55 67,50" fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
      <polygon points="55,50 65,50 60,55" fill="#ef4444" />
      <circle cx="60" cy="56" r="1.5" fill="#f59e0b" />

      {/* QUẦN / THẮT LƯNG */}
      <rect x="48" y="85" width="24" height="10" fill="#1e3a8a" stroke="#334155" strokeWidth="2.5" />

      {/* ĐẦU */}
      <circle cx="60" cy="34" r="13" fill="#fed7aa" stroke="#334155" strokeWidth="2.5" />
      {/* Mũ ca-lô */}
      <polygon points="48,22 72,21 66,12 54,13" fill="#ffffff" stroke="#334155" strokeWidth="2" />
      <line x1="48" y1="22" x2="72" y2="21" stroke="#ef4444" strokeWidth="2" />

      {/* CÁNH TAY THEO TỪNG TƯ THẾ */}
      {/* 1. Tư thế Nghiêm: Hai tay khép sát dọc thân */}
      {type === 'nghiem' && (
        <g stroke="#fed7aa" strokeWidth="4" strokeLinecap="round">
          <line x1="46" y1="52" x2="44" y2="85" />
          <line x1="74" y1="52" x2="76" y2="85" />
          {/* Tay áo */}
          <rect x="42" y="48" width="6" height="10" rx="1" fill="#ffffff" stroke="#334155" strokeWidth="2" />
          <rect x="72" y="48" width="6" height="10" rx="1" fill="#ffffff" stroke="#334155" strokeWidth="2" />
        </g>
      )}

      {/* 2. Tư thế Nghiêm sai: Tay chống hông nghịch ngợm */}
      {type === 'nghiem-sai' && (
        <g stroke="#334155" strokeWidth="2.5" strokeLinecap="round" fill="none">
          {/* Tay chống hông */}
          <path d="M 48 52 L 40 68 L 47 78" stroke="#fed7aa" strokeWidth="4" />
          <path d="M 72 52 L 80 68 L 73 78" stroke="#fed7aa" strokeWidth="4" />
          <rect x="43" y="48" width="6" height="10" rx="1" fill="#ffffff" stroke="#334155" strokeWidth="2" />
          <rect x="71" y="48" width="6" height="10" rx="1" fill="#ffffff" stroke="#334155" strokeWidth="2" />
        </g>
      )}

      {/* 3. Tư thế Nghỉ: Tay buông lỏng tự nhiên, thân chùng */}
      {type === 'nghi' && (
        <g stroke="#fed7aa" strokeWidth="4" strokeLinecap="round">
          <line x1="46" y1="52" x2="42" y2="83" />
          <line x1="74" y1="52" x2="78" y2="83" />
          <rect x="42" y="48" width="6" height="10" rx="1" fill="#ffffff" stroke="#334155" strokeWidth="2" />
          <rect x="72" y="48" width="6" height="10" rx="1" fill="#ffffff" stroke="#334155" strokeWidth="2" />
        </g>
      )}

      {/* 4. Tư thế Chào Đội chuẩn: Tay phải giơ lên chào góc 45 độ, các ngón tay khép sát */}
      {type === 'chao' && (
        <g>
          {/* Tay trái khép dọc thân */}
          <line x1="46" y1="52" x2="44" y2="85" stroke="#fed7aa" strokeWidth="4" strokeLinecap="round" />
          <rect x="42" y="48" width="6" height="10" rx="1" fill="#ffffff" stroke="#334155" strokeWidth="2" />
          
          {/* Tay phải giơ chào */}
          {/* Cánh tay trên chéo lên */}
          <line x1="74" y1="52" x2="88" y2="35" stroke="#fed7aa" strokeWidth="4" strokeLinecap="round" />
          {/* Cánh tay dưới gập chéo hướng vào trán */}
          <line x1="88" y1="35" x2="72" y2="24" stroke="#fed7aa" strokeWidth="4" strokeLinecap="round" />
          {/* Bàn tay khép sát đặt chếch trên trán */}
          <polygon points="72,24 67,20 68,18 73,22" fill="#fed7aa" stroke="#334155" strokeWidth="1" />
          {/* Tay áo phải */}
          <rect x="72" y="48" width="6" height="10" rx="1" fill="#ffffff" stroke="#334155" strokeWidth="2" transform="rotate(-30, 72, 48)" />
        </g>
      )}

      {/* 5. Tư thế Chào Đội sai: Cùi chỏ thõng xuống, các ngón tay vểnh ra */}
      {type === 'chao-sai' && (
        <g>
          {/* Tay trái dọc thân */}
          <line x1="46" y1="52" x2="44" y2="85" stroke="#fed7aa" strokeWidth="4" strokeLinecap="round" />
          <rect x="42" y="48" width="6" height="10" rx="1" fill="#ffffff" stroke="#334155" strokeWidth="2" />

          {/* Tay phải chào sai: cùi chỏ hướng xuống, tay đưa ngang tai */}
          <line x1="74" y1="52" x2="82" y2="48" stroke="#fed7aa" strokeWidth="4" strokeLinecap="round" />
          <line x1="82" y1="48" x2="78" y2="28" stroke="#fed7aa" strokeWidth="4" strokeLinecap="round" />
          {/* Các ngón tay xoè chĩa ra lung tung */}
          <line x1="78" y1="28" x2="76" y2="20" stroke="#fed7aa" strokeWidth="2" />
          <line x1="78" y1="28" x2="82" y2="22" stroke="#fed7aa" strokeWidth="2" />
          <line x1="78" y1="28" x2="84" y2="25" stroke="#fed7aa" strokeWidth="2" />
          <rect x="72" y="48" width="6" height="10" rx="1" fill="#ffffff" stroke="#334155" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
};

export const TuTheDoiGame: React.FC = () => {
  const { completeStage, goToStage } = useGame();
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<number | null>(null);
  
  // Game 2: Tìm lỗi sai tư thế
  const [gameStep, setGameStep] = useState<1 | 2>(1); // 1: Trắc nghiệm, 2: Tìm lỗi sai
  const [foundLoi, setFoundLoi] = useState<string | null>(null); // "tay-chao" | "chan-nghiem" | "gù"
  
  const [tryCount, setTryCount] = useState(1);
  const [feedback, setFeedback] = useState('');
  const [showModal, setShowModal] = useState(false);

  const activeStage = STAGES.find(s => s.id === 'stage2')!;
  const badge = BADGES[activeStage.badgeId];
  
  const question = QUESTIONS[currentQuestionIdx];

  const handleAnswerQuestion = (optionId: number) => {
    setSelectedOptionId(optionId);
    const option = question.options.find(o => o.id === optionId)!;
    if (option.isCorrect) {
      setFeedback('Chính xác rồi! Tư thế này hoàn toàn đúng chuẩn Nghi thức Đội.');
    } else {
      setFeedback('Sai rồi! Bạn hãy quan sát kỹ lại tay, chân và hướng mắt của hình vẽ nhé.');
      setTryCount(prev => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    setSelectedOptionId(null);
    setFeedback('');
    if (currentQuestionIdx < QUESTIONS.length - 1) {
      setCurrentQuestionIdx(currentQuestionIdx + 1);
    } else {
      setGameStep(2); // Chuyển sang phần 2: Tìm lỗi sai
    }
  };

  const handleSelectLoi = (loiType: string) => {
    setFoundLoi(loiType);
    if (loiType === 'chao-sai') {
      setFeedback('Quá xuất sắc! Bạn đã phát hiện ra lỗi sai: Tay giơ quá thấp, khuỷu tay rủ dọc thân người và các ngón tay không khép sát nhau.');
    } else {
      setFeedback('Chưa đúng! Tư thế này không có lỗi nghi thức, hãy nhìn tư thế của bạn còn lại.');
      setTryCount(prev => prev + 1);
    }
  };

  const handleComplete = () => {
    const stars = tryCount === 1 ? 3 : tryCount === 2 ? 2 : 1;
    completeStage('stage2', stars);
    setShowModal(true);
  };

  return (
    <div className="w-full max-w-4xl bg-card border border-border/40 rounded-3xl apple-shadow p-4 sm:p-8 flex flex-col justify-between min-h-[auto]">
      
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between border-b border-border/30 pb-4">
        <div>
          <h2 className="text-xl font-bold text-primary flex items-center">
            Trạm 2: Tư Thế Chào Đội
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            {gameStep === 1
              ? 'Nhiệm vụ: Chọn hình ảnh biểu diễn tư thế đúng theo hiệu lệnh được đưa ra.'
              : 'Nhiệm vụ: Tìm ra hình ảnh đội viên thực hiện sai động tác chào Đội dưới đây.'}
          </p>
        </div>
        <div className="mt-2 sm:mt-0 px-3 py-1 bg-blue-600/10 text-blue-600 rounded-full text-xs font-semibold self-start sm:self-center">
          Huy hiệu nhận được: Kỷ luật
        </div>
      </div>

      {/* PHẦN 1: TRẮC NGHIỆM TƯ THẾ ĐÚNG */}
      {gameStep === 1 ? (
        <div className="flex-1 flex flex-col justify-between">
          <div className="space-y-6">
            {/* Hiệu lệnh chỉ huy */}
            <div className="text-center bg-secondary/40 py-5 px-6 rounded-2xl border border-border/30 max-w-md mx-auto">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Hiệu lệnh của Chỉ huy:</span>
              <h3 className="text-2xl font-extrabold text-red-600 mt-1 animate-pulse">{question.command}</h3>
            </div>

            {/* Các tùy chọn hình ảnh */}
            <div className="grid grid-cols-3 gap-2 sm:gap-6 max-w-3xl mx-auto mt-6">
              {question.options.map((option) => (
                <div
                  key={option.id}
                  onClick={() => selectedOptionId === null && handleAnswerQuestion(option.id)}
                  className={`border-2 rounded-2xl p-2 sm:p-4 flex flex-col items-center cursor-pointer transition-all duration-300 ${
                    selectedOptionId !== null
                      ? option.isCorrect
                        ? 'border-emerald-600 bg-emerald-600/5'
                        : selectedOptionId === option.id
                        ? 'border-destructive bg-destructive/5'
                        : 'border-border/30 opacity-60'
                      : 'border-border/60 hover:border-border hover:scale-102'
                  }`}
                >
                  <PoseSVG type={option.svgType} className="w-16 h-22 xs:w-20 xs:h-26 sm:w-28 sm:h-36" />
                  <p className="text-[10px] sm:text-xs font-semibold text-center text-primary mt-2 sm:mt-4 leading-tight sm:leading-relaxed line-clamp-4">
                    {option.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Feedback và nút chuyển tiếp */}
          <div className="flex flex-col sm:flex-row items-center justify-between border-t border-border/30 pt-4 mt-6">
            <div className="mb-3 sm:mb-0">
              {feedback && (
                <div className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold ${
                  feedback.includes('Chính xác')
                    ? 'bg-emerald-600/10 text-emerald-600'
                    : 'bg-destructive/10 text-destructive'
                }`}>
                  {feedback.includes('Chính xác') ? <Check className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                  <span>{feedback}</span>
                </div>
              )}
            </div>

            {selectedOptionId !== null && (
              <button
                onClick={handleNextQuestion}
                className="apple-button w-full sm:w-auto px-6 py-2.5 bg-primary text-primary-foreground hover:opacity-90 font-semibold rounded-xl text-sm apple-shadow cursor-pointer"
              >
                {currentQuestionIdx < QUESTIONS.length - 1 ? 'Hiệu lệnh tiếp theo' : 'Tiến vào Vòng Tìm Lỗi'}
              </button>
            )}
          </div>
        </div>
      ) : (
        /* PHẦN 2: TÌM LỖI SAI NGHI THỨC */
        <div className="flex-1 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="text-center mb-4">
              <h3 className="text-base font-bold text-primary">
                Tìm lỗi sai: Nhấp chọn bạn đội viên thực hiện ĐỘNG TÁC CHÀO ĐỘI SAI dưới đây?
              </h3>
            </div>

            <div className="flex flex-row gap-4 sm:gap-8 justify-center max-w-md mx-auto">
              {/* Bạn bên trái: Chào Đội chuẩn (chao) */}
              <div
                onClick={() => foundLoi === null && handleSelectLoi('chao')}
                className={`border-2 rounded-3xl p-3 sm:p-5 flex-1 max-w-[160px] flex flex-col items-center cursor-pointer transition-all duration-300 relative ${
                  foundLoi !== null
                    ? foundLoi === 'chao'
                      ? 'border-border/30 opacity-50'
                      : 'border-border/30'
                    : 'border-border/60 hover:border-emerald-600/40 hover:bg-emerald-500/5'
                }`}
              >
                <PoseSVG type="chao" className="w-20 h-26 sm:w-28 sm:h-36" />
                <span className="text-xs font-bold text-primary mt-3">Bạn A</span>
                {foundLoi === 'chao' && (
                  <span className="absolute top-2 right-2 bg-secondary/80 text-primary text-[8px] px-1.5 py-0.5 rounded-full font-bold">
                    Đúng
                  </span>
                )}
              </div>

              {/* Bạn bên phải: Chào Đội sai (chao-sai) */}
              <div
                onClick={() => foundLoi === null && handleSelectLoi('chao-sai')}
                className={`border-2 rounded-3xl p-3 sm:p-5 flex-1 max-w-[160px] flex flex-col items-center cursor-pointer transition-all duration-300 relative ${
                  foundLoi !== null
                    ? foundLoi === 'chao-sai'
                      ? 'border-emerald-600 bg-emerald-600/5'
                      : 'border-border/30'
                    : 'border-border/60 hover:border-destructive/40 hover:bg-destructive/5'
                }`}
              >
                <PoseSVG type="chao-sai" className="w-20 h-26 sm:w-28 sm:h-36" />
                <span className="text-xs font-bold text-primary mt-3">Bạn B</span>
                {foundLoi === 'chao-sai' && (
                  <span className="absolute top-2 right-2 bg-emerald-600 text-white text-[8px] px-1.5 py-0.5 rounded-full font-bold">
                    Sai lỗi!
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between border-t border-border/30 pt-4 mt-6">
            <div className="mb-3 sm:mb-0">
              {feedback && (
                <div className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold ${
                  feedback.includes('Quá xuất sắc')
                    ? 'bg-emerald-600/10 text-emerald-600'
                    : 'bg-destructive/10 text-destructive'
                }`}>
                  {feedback.includes('Quá xuất sắc') ? <Check className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                  <span className="max-w-[500px] leading-relaxed">{feedback}</span>
                </div>
              )}
            </div>

            {foundLoi === 'chao-sai' && (
              <button
                onClick={handleComplete}
                className="apple-button w-full sm:w-auto px-6 py-2.5 bg-primary text-primary-foreground hover:opacity-90 font-semibold rounded-xl text-sm apple-shadow cursor-pointer"
              >
                Nhận huy hiệu
              </button>
            )}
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
          goToStage(0);
        }}
      />
    </div>
  );
};
