'use client';

import React, { useState, useEffect } from 'react';
import { useGame, STAGES, BADGES } from '@/context/GameContext';
import { SemaphoreCharacter } from './SemaphoreCharacter';
import { StageSuccessModal } from './StageSuccessModal';
import { Check, AlertCircle, HelpCircle, Award } from 'lucide-react';

// Định nghĩa bảng mapping Semaphore từ A đến Z
// [Góc tay trái, Góc tay phải] (theo góc nhìn trực diện người xem)
export const SEMAPHORE_ALPHABET: Record<string, [number, number]> = {
  'A': [180, 225],
  'B': [180, 270],
  'C': [180, 315],
  'D': [180, 0],
  'E': [180, 45],
  'F': [180, 90],
  'G': [180, 135],
  'H': [225, 90],
  'I': [225, 45],
  'J': [0, 90],
  'K': [225, 0],
  'L': [225, 315],
  'M': [225, 270],
  'N': [225, 135],
  'O': [270, 315],
  'P': [270, 0],
  'Q': [270, 45],
  'R': [270, 90],
  'S': [270, 135],
  'T': [315, 0],
  'U': [315, 45],
  'V': [0, 135],
  'W': [45, 270],
  'X': [315, 90],
  'Y': [0, 225],
  'Z': [45, 225]
};

// Mô tả góc để hiển thị trong chế độ học tập
const ANGLE_DESCRIPTIONS: Record<string, string> = {
  'A': 'Tay trái thẳng xuống (180°), Tay phải chéo xuống trái (225°)',
  'B': 'Tay trái thẳng xuống (180°), Tay phải ngang trái (270°)',
  'C': 'Tay trái thẳng xuống (180°), Tay phải chéo lên trái (315°)',
  'D': 'Tay trái thẳng xuống (180°), Tay phải thẳng đứng lên (0°)',
  'E': 'Tay trái thẳng xuống (180°), Tay phải chéo lên phải (45°)',
  'F': 'Tay trái thẳng xuống (180°), Tay phải ngang phải (90°)',
  'G': 'Tay trái thẳng xuống (180°), Tay phải chéo xuống phải (135°)',
  'H': 'Tay trái chéo xuống trái (225°), Tay phải ngang phải (90°)',
  'I': 'Tay trái chéo xuống trái (225°), Tay phải chéo lên phải (45°)',
  'J': 'Tay trái thẳng đứng lên (0°), Tay phải ngang phải (90°)',
  'K': 'Tay trái chéo xuống trái (225°), Tay phải thẳng đứng lên (0°)',
  'L': 'Tay trái chéo xuống trái (225°), Tay phải chéo lên trái (315°)',
  'M': 'Tay trái chéo xuống trái (225°), Tay phải ngang trái (270°)',
  'N': 'Tay trái chéo xuống trái (225°), Tay phải chéo xuống phải (135°)',
  'O': 'Tay trái ngang trái (270°), Tay phải chéo lên trái (315°)',
  'P': 'Tay trái ngang trái (270°), Tay phải thẳng đứng lên (0°)',
  'Q': 'Tay trái ngang trái (270°), Tay phải chéo lên phải (45°)',
  'R': 'Tay trái ngang trái (270°), Tay phải ngang phải (90°) - Động tác hai tay dang ngang.',
  'S': 'Tay trái ngang trái (270°), Tay phải chéo xuống phải (135°)',
  'T': 'Tay trái chéo lên trái (315°), Tay phải thẳng đứng lên (0°)',
  'U': 'Tay trái chéo lên trái (315°), Tay phải chéo lên phải (45°)',
  'V': 'Tay trái thẳng đứng lên (0°), Tay phải chéo xuống phải (135°)',
  'W': 'Tay trái chéo lên phải (45°), Tay phải ngang trái (270°)',
  'X': 'Tay trái chéo lên trái (315°), Tay phải ngang phải (90°)',
  'Y': 'Tay trái thẳng đứng lên (0°), Tay phải chéo xuống trái (225°)',
  'Z': 'Tay trái chéo lên phải (45°), Tay phải chéo xuống trái (225°)'
};

// Từ khóa thử thách vượt chướng ngại vật
const CHALLENGE_WORDS = [
  { word: 'SANSANG', hint: 'Khẩu hiệu của Đội Thiếu niên Tiền phong Hồ Chí Minh.' },
  { word: 'DOIVIEN', hint: 'Danh xưng của học sinh khi được kết nạp vào Đội.' },
  { word: 'MANGNON', hint: 'Linh vật, biểu trưng cho thế hệ thiếu nhi Việt Nam.' }
];

export const SemaphoreGame: React.FC = () => {
  const { completeStage, goToStage } = useGame();
  
  // Quản lý tab: 'study' (Học tập) hoặc 'challenge' (Vượt chướng ngại vật)
  const [activeTab, setActiveTab] = useState<'study' | 'challenge'>('study');
  
  // Tab 1: Học tập
  const [selectedLetter, setSelectedLetter] = useState('A');
  
  // Tab 2: Vượt chướng ngại vật
  const [wordIdx, setWordIdx] = useState(0);
  const currentChallenge = CHALLENGE_WORDS[wordIdx];
  const [currentLetterIdx, setCurrentLetterIdx] = useState(0); // Chữ cái hiện tại đang phải đoán trong từ khóa
  const [isJumping, setIsJumping] = useState(false); // Hiệu ứng nhảy qua rào
  
  const [tryCount, setTryCount] = useState(1);
  const [feedback, setFeedback] = useState('Bắt đầu hành trình! Hãy giúp bạn đội viên giải mã Semaphore vượt qua các rào chắn để đến hội thi.');
  const [mangNonHint, setMangNonHint] = useState('');
  const [showModal, setShowModal] = useState(false);

  const activeStage = STAGES.find(s => s.id === 'stage8')!;
  const badge = BADGES[activeStage.badgeId];

  // Chữ cái hiện tại đang hiển thị vẫy cờ trong Challenge Mode
  const targetLetter = activeTab === 'challenge' 
    ? currentChallenge.word[currentLetterIdx] 
    : selectedLetter;

  const currentAngles = SEMAPHORE_ALPHABET[targetLetter] || [180, 180];

  // Đoán chữ cái trong Challenge Mode
  const handleGuess = (letter: string) => {
    if (activeTab !== 'challenge' || isJumping) return;
    
    const correctLetter = currentChallenge.word[currentLetterIdx];
    if (letter === correctLetter) {
      setIsJumping(true);
      setFeedback('Chính xác! Bạn đội viên đã nhảy qua chướng ngại vật thành công.');
      setMangNonHint('');

      // Web Audio phát tiếng nhảy
      playJumpSound();

      setTimeout(() => {
        setIsJumping(false);
        if (currentLetterIdx < currentChallenge.word.length - 1) {
          setCurrentLetterIdx(currentLetterIdx + 1);
          setFeedback('Hãy giải mã tiếp chữ cái tiếp theo!');
        } else {
          // Hoàn thành từ khóa này
          if (wordIdx < CHALLENGE_WORDS.length - 1) {
            setWordIdx(wordIdx + 1);
            setCurrentLetterIdx(0);
            setFeedback(`Tuyệt vời! Bạn đã hoàn thành từ khóa "${currentChallenge.word}". Tiếp tục giải mã từ tiếp theo!`);
          } else {
            // Hoàn thành tất cả từ khóa
            setFeedback('Xuất sắc! Bạn đã giải mã toàn bộ từ khóa truyền tin Semaphore và cán đích thành công!');
            setTimeout(() => {
              const stars = tryCount === 1 ? 3 : tryCount === 2 ? 2 : 1;
              completeStage('stage8', stars);
              setShowModal(true);
            }, 1000);
          }
        }
      }, 1000);
    } else {
      setFeedback('Sai rồi! Bạn đội viên vấp rào rồi, hãy thử lại nhé.');
      setTryCount(prev => prev + 1);
      // Gợi ý của linh vật Măng Non
      setMangNonHint(`Linh vật Măng Non gợi ý: "${ANGLE_DESCRIPTIONS[correctLetter]}"`);
      playFailSound();
    }
  };

  // Giả lập âm thanh nhảy bằng Web Audio API
  const playJumpSound = () => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.15); // Tần số tăng nhanh (tiếng vút lên)
      
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) {}
  };

  // Giả lập âm thanh sai
  const playFailSound = () => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(110, ctx.currentTime + 0.25); // Tần số giảm (u buồn)
      
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch (e) {}
  };

  const changeTab = (tab: 'study' | 'challenge') => {
    setActiveTab(tab);
    setFeedback(
      tab === 'study'
        ? 'Hãy bấm chọn các chữ cái từ A đến Z ở bảng dưới để xem tư thế vẫy cờ Semaphore tương ứng.'
        : 'Hãy giúp bạn đội viên vượt qua các rào chắn bằng cách gõ/bấm chọn đúng chữ cái tương ứng với tư thế cờ đang hiển thị.'
    );
    setMangNonHint('');
    setCurrentLetterIdx(0);
    setWordIdx(0);
  };

  return (
    <div className="w-full max-w-4xl bg-card border border-border/40 rounded-3xl apple-shadow p-4 sm:p-8 flex flex-col justify-between min-h-[auto]">
      
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between border-b border-border/30 pb-4">
        <div>
          <h2 className="text-xl font-bold text-primary flex items-center">
            Trạm 8: Vượt Chướng Ngại Vật Semaphore
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Thiết kế đặc biệt dựa trên bảng mã hóa cờ Semaphore truyền tin của Đội Thiếu niên Tiền phong.
          </p>
        </div>
        <div className="mt-2 sm:mt-0 px-3 py-1 bg-pink-600/10 text-pink-600 rounded-full text-xs font-semibold self-start sm:self-center">
          Huy hiệu nhận được: Tự tin
        </div>
      </div>

      {/* TABS SELECTOR (Premium Apple Segmented Control) */}
      <div className="flex bg-secondary p-1 rounded-2xl max-w-xs sm:max-w-md mx-auto w-full mb-6">
        <button
          onClick={() => changeTab('study')}
          className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer ${
            activeTab === 'study'
              ? 'bg-card text-primary shadow-sm'
              : 'text-muted-foreground hover:text-primary'
          }`}
        >
          Chế độ Học tập
        </button>
        <button
          onClick={() => changeTab('challenge')}
          className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer ${
            activeTab === 'challenge'
              ? 'bg-card text-primary shadow-sm'
              : 'text-muted-foreground hover:text-primary'
          }`}
        >
          Vượt chướng ngại vật
        </button>
      </div>

      <div className="flex-1 flex flex-col md:flex-row items-center justify-around gap-6">
        {/* KHU VỰC HIỂN THỊ NHÂN VẬT VẪY CỜ */}
        <div className="flex flex-col items-center">
          <div className="bg-sky-100/35 border border-sky-100/50 p-2 sm:p-4 rounded-3xl apple-shadow relative flex items-center justify-center min-w-[160px] sm:min-w-[200px] min-h-[200px] sm:min-h-[250px]">
            {/* Cỡ nhỏ cho mobile */}
            <SemaphoreCharacter
              leftAngle={currentAngles[0]}
              rightAngle={currentAngles[1]}
              size={120}
              className={`block sm:hidden transition-all duration-300 ${
                isJumping ? '-translate-y-12 scale-95 duration-150 rotate-3' : 'translate-y-0'
              }`}
            />
            {/* Cỡ lớn cho desktop */}
            <SemaphoreCharacter
              leftAngle={currentAngles[0]}
              rightAngle={currentAngles[1]}
              size={170}
              className={`hidden sm:block transition-all duration-300 ${
                isJumping ? '-translate-y-16 scale-95 duration-150 rotate-3' : 'translate-y-0'
              }`}
            />

            {/* Rào chắn chướng ngại vật (chỉ vẽ trong Challenge Mode) */}
            {activeTab === 'challenge' && (
              <div className="absolute bottom-4 right-4 z-10">
                <svg width="40" height="30" viewBox="0 0 40 30">
                  {/* Vẽ cái rào chắn nhỏ màu đỏ-trắng sọc */}
                  <rect x="5" y="15" width="30" height="4" fill="#ef4444" stroke="#334155" strokeWidth="1" />
                  <rect x="10" y="15" width="5" height="4" fill="#ffffff" />
                  <rect x="20" y="15" width="5" height="4" fill="#ffffff" />
                  <line x1="8" y1="15" x2="8" y2="30" stroke="#334155" strokeWidth="2.5" />
                  <line x1="32" y1="15" x2="32" y2="30" stroke="#334155" strokeWidth="2.5" />
                </svg>
              </div>
            )}
          </div>

          {/* Gợi ý góc độ trong chế độ học tập */}
          {activeTab === 'study' && (
            <div className="mt-3 text-center bg-card p-3 rounded-xl border border-border/30 max-w-xs">
              <span className="text-[10px] font-bold text-pink-600 block">CHI TIẾT GÓC CỜ:</span>
              <p className="text-xs font-bold text-primary leading-tight mt-1">
                {ANGLE_DESCRIPTIONS[selectedLetter]}
              </p>
            </div>
          )}
        </div>

        {/* KHU VỰC ĐIỀU KHIỂN & BÀN PHÍM */}
        <div className="w-full max-w-md flex flex-col">
          {/* Giao diện Vượt chướng ngại vật */}
          {activeTab === 'challenge' && (
            <div className="mb-4 bg-secondary/30 p-4 rounded-2xl border border-border/30">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Đường chạy đến hội thi:</span>
                <span className="text-[10px] font-bold text-pink-600">Từ khóa {wordIdx + 1}/3</span>
              </div>
              
              {/* Vẽ thanh đường chạy rào chắn */}
              <div className="h-6 w-full bg-slate-300/40 rounded-full border border-border/40 relative flex items-center px-1.5 mb-3 overflow-hidden">
                <div
                  className="h-3 bg-gradient-to-r from-pink-500 to-red-500 rounded-full transition-all duration-500"
                  style={{
                    width: `${((currentLetterIdx) / currentChallenge.word.length) * 100}%`
                  }}
                />
                <span className="absolute right-3 text-[8px] font-bold text-primary uppercase">ĐÍCH</span>
              </div>

              <div className="mb-3">
                <span className="text-[10px] text-muted-foreground font-bold block">GỢI Ý TỪ KHÓA:</span>
                <span className="text-xs font-bold text-primary">{currentChallenge.hint}</span>
              </div>

              {/* Các ô chữ trống */}
              <div className="flex space-x-1.5 justify-center mb-2">
                {currentChallenge.word.split('').map((char, idx) => {
                  const isSolved = idx < currentLetterIdx;
                  const isActive = idx === currentLetterIdx;
                  
                  return (
                    <div
                      key={idx}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center border font-bold text-sm transition-all duration-300 ${
                        isSolved
                          ? 'bg-emerald-600 border-transparent text-white scale-95'
                          : isActive
                          ? 'bg-card border-pink-500 text-pink-600 ring-2 ring-pink-500/20 scale-105 animate-pulse'
                          : 'bg-card/40 border-border/40 text-muted-foreground/30'
                      }`}
                    >
                      {isSolved ? char : isActive ? '?' : ''}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bảng chữ cái vẫy cờ */}
          <div className="bg-secondary/25 p-4 rounded-2xl border border-border/30">
            <h3 className="text-xs font-bold text-primary mb-3">
              {activeTab === 'study' ? 'Nhấp vào chữ cái để xem tư thế:' : 'Hãy đoán chữ cái đang vẫy cờ:'}
            </h3>
            
            <div className="grid grid-cols-6 sm:grid-cols-7 gap-1 sm:gap-1.5">
              {Object.keys(SEMAPHORE_ALPHABET).map((letter) => {
                const isSelected = letter === selectedLetter && activeTab === 'study';
                return (
                  <button
                    key={letter}
                    onClick={() => {
                      if (activeTab === 'study') {
                        setSelectedLetter(letter);
                      } else {
                        handleGuess(letter);
                      }
                    }}
                    className={`apple-button h-8 xs:h-9 sm:h-10 rounded-lg text-[10px] sm:text-xs font-bold border flex items-center justify-center cursor-pointer ${
                      isSelected
                        ? 'bg-pink-600 text-white border-transparent shadow-sm'
                        : 'bg-card border-border/50 text-primary hover:border-pink-500'
                    }`}
                  >
                    {letter}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* HỘP GỢI Ý CỦA BẠN MĂNG NON */}
      {mangNonHint && (
        <div className="mt-4 bg-amber-500/10 border border-amber-500/20 p-3.5 rounded-2xl flex items-start space-x-3 animate-scale-in">
          {/* Linh vật Măng non (SVG búp măng nhỏ xinh) */}
          <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 2C8 6 8 18 12 22C16 18 16 6 12 2Z" fill="#f59e0b" />
              <path d="M12 6C10 9 10 17 12 20C14 17 14 9 12 6Z" fill="#ffffff" opacity="0.4" />
            </svg>
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-amber-600 uppercase tracking-widest block">Bạn Măng Non gợi ý:</span>
            <p className="text-xs font-bold text-amber-700 leading-tight mt-0.5">{mangNonHint}</p>
          </div>
        </div>
      )}

      {/* FOOTER ĐIỀU HƯỚNG */}
      <div className="flex flex-col sm:flex-row items-center justify-between border-t border-border/30 pt-4 mt-6">
        <div className="mb-3 sm:mb-0">
          <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-secondary text-primary border border-border/30">
            <span className="max-w-[500px] leading-relaxed">{feedback}</span>
          </div>
        </div>

        {activeTab === 'study' && (
          <button
            onClick={() => changeTab('challenge')}
            className="apple-button w-full sm:w-auto px-6 py-2.5 bg-primary text-primary-foreground hover:opacity-90 font-semibold rounded-xl text-sm apple-shadow cursor-pointer"
          >
            Tiến vào Vượt rào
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
