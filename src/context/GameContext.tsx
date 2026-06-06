'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

// Định nghĩa kiểu cho Huy hiệu và Trạm chơi
export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string; // Tên icon Lucide
  color: string; // Tailwind class màu sắc
}

export interface StageInfo {
  id: string;
  num: number;
  name: string;
  description: string;
  badgeId: string;
  skills: string;
}

export const STAGES: StageInfo[] = [
  { id: 'stage1', num: 1, name: 'Khăn quàng sẵn sàng', description: 'Học cách gấp, so đầu khăn và thắt nút khăn quàng đỏ đúng cách.', badgeId: 'badge_gongang', skills: 'Kỹ năng thắt khăn quàng' },
  { id: 'stage2', num: 2, name: 'Tư thế chào Đội', description: 'Thực hành các tư thế Nghiêm, Nghỉ, chào Đội đúng chuẩn và sửa lỗi sai.', badgeId: 'badge_kyluat', skills: 'Tư thế Nghiêm, Nghỉ, Chào' },
  { id: 'stage3', num: 3, name: 'Nghe trống đoán lệnh', description: 'Nhận biết các hiệu lệnh trống Đội thông qua nhịp điệu âm thanh.', badgeId: 'badge_nhanhnhen', skills: 'Hiệu lệnh trống Đội' },
  { id: 'stage4', num: 4, name: 'Xếp đội hình thật chuẩn', description: 'Sắp xếp các đội viên vào đúng đội hình hàng dọc, hàng ngang, chữ U, vòng tròn.', badgeId: 'badge_doanket', skills: 'Đội hình đội ngũ' },
  { id: 'stage5', num: 5, name: 'Chỉ huy Đội tài ba', description: 'Đóng vai Chi đội trưởng điều khiển đội ngũ bằng khẩu lệnh và động tác đúng.', badgeId: 'badge_chihuy', skills: 'Khẩu lệnh điều khiển' },
  { id: 'stage6', num: 6, name: 'Lễ chào cờ hoàn chỉnh', description: 'Sắp xếp quy trình một buổi Lễ Chào cờ trang nghiêm và đúng thứ tự.', badgeId: 'badge_trangnghiem', skills: 'Trình tự lễ chào cờ' },
  { id: 'stage7', num: 7, name: 'Sửa lỗi nghi thức', description: 'Tinh mắt phát hiện các lỗi sai thường gặp trong nghi thức của Đội.', badgeId: 'badge_tinhmat', skills: 'Nhận diện lỗi sai nghi thức' },
  { id: 'stage8', num: 8, name: 'Vượt chướng ngại vật Semaphore', description: 'Học và giải mã bảng chữ cái truyền tin Semaphore qua cờ hiệu.', badgeId: 'badge_tutin', skills: 'Truyền tin Semaphore' }
];

export const BADGES: Record<string, Badge> = {
  badge_gongang: { id: 'badge_gongang', name: 'Huy hiệu Gọn gàng', description: 'Dành cho đội viên thắt khăn quàng nhanh và đẹp nhất.', icon: 'CheckSquare', color: 'bg-red-500 text-white' },
  badge_kyluat: { id: 'badge_kyluat', name: 'Huy hiệu Kỷ luật', description: 'Dành cho đội viên thực hành tư thế nghiêm trang, kỷ cương.', icon: 'Shield', color: 'bg-blue-600 text-white' },
  badge_nhanhnhen: { id: 'badge_nhanhnhen', name: 'Huy hiệu Nhanh nhẹn', description: 'Dành cho đội viên phản xạ nhanh nhạy với nhịp trống Đội.', icon: 'Zap', color: 'bg-amber-500 text-white' },
  badge_doanket: { id: 'badge_doanket', name: 'Huy hiệu Đoàn kết', description: 'Dành cho đội viên sắp xếp đội ngũ đồng đều và gắn kết.', icon: 'Users', color: 'bg-emerald-600 text-white' },
  badge_chihuy: { id: 'badge_chihuy', name: 'Huy hiệu Chỉ huy giỏi', description: 'Dành cho chỉ huy Đội tài ba điều hành xuất sắc.', icon: 'Crown', color: 'bg-purple-600 text-white' },
  badge_trangnghiem: { id: 'badge_trangnghiem', name: 'Huy hiệu Trang nghiêm', description: 'Dành cho đội viên nắm vững trình tự lễ chào cờ.', icon: 'Compass', color: 'bg-indigo-600 text-white' },
  badge_tinhmat: { id: 'badge_tinhmat', name: 'Huy hiệu Tinh mắt', description: 'Dành cho đội viên có đôi mắt nhạy bén phát hiện lỗi sai nghi thức.', icon: 'Eye', color: 'bg-teal-600 text-white' },
  badge_tutin: { id: 'badge_tutin', name: 'Huy hiệu Tự tin', description: 'Dành cho đội viên làm chủ bảng truyền tin Semaphore xuất sắc.', icon: 'Flag', color: 'bg-pink-600 text-white' }
};

interface GameContextType {
  playerName: string;
  playerClass: string;
  isGameStarted: boolean;
  currentStage: number; // 0: Map, 1-8: Stages, 9: Certificate
  completedStages: string[];
  stageScores: Record<string, number>;
  badges: string[];
  startGame: (name: string, clazz: string) => void;
  completeStage: (stageId: string, score: number) => void;
  goToStage: (stageNum: number) => void;
  resetGame: () => void;
  totalStars: number;
  maxStars: number;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [playerName, setPlayerName] = useState('');
  const [playerClass, setPlayerClass] = useState('');
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [currentStage, setCurrentStage] = useState(0); // 0: Bản đồ trường học
  const [completedStages, setCompletedStages] = useState<string[]>([]);
  const [stageScores, setStageScores] = useState<Record<string, number>>({});
  const [badges, setBadges] = useState<string[]>([]);

  // Tải lại state từ localStorage khi mở trang
  useEffect(() => {
    const savedName = localStorage.getItem('doi_vien_name');
    const savedClass = localStorage.getItem('doi_vien_class');
    const savedCompleted = localStorage.getItem('doi_vien_completed');
    const savedScores = localStorage.getItem('doi_vien_scores');
    const savedBadges = localStorage.getItem('doi_vien_badges');
    const savedCurrentStage = localStorage.getItem('doi_vien_current_stage');

    if (savedName && savedClass) {
      setTimeout(() => {
        setPlayerName(savedName);
        setPlayerClass(savedClass);
        setIsGameStarted(true);
      }, 0);
    }
    if (savedCompleted) {
      setTimeout(() => setCompletedStages(JSON.parse(savedCompleted)), 0);
    }
    if (savedScores) {
      setTimeout(() => setStageScores(JSON.parse(savedScores)), 0);
    }
    if (savedBadges) {
      setTimeout(() => setBadges(JSON.parse(savedBadges)), 0);
    }
    if (savedCurrentStage) {
      setTimeout(() => setCurrentStage(parseInt(savedCurrentStage, 10)), 0);
    }
  }, []);

  const startGame = (name: string, clazz: string) => {
    setPlayerName(name);
    setPlayerClass(clazz);
    setIsGameStarted(true);
    setCurrentStage(0);
    localStorage.setItem('doi_vien_name', name);
    localStorage.setItem('doi_vien_class', clazz);
    localStorage.setItem('doi_vien_current_stage', '0');
  };

  const completeStage = (stageId: string, score: number) => {
    // Lưu điểm số nếu điểm mới cao hơn điểm cũ
    const currentScore = stageScores[stageId] || 0;
    const newScores = { ...stageScores };
    if (score > currentScore) {
      newScores[stageId] = score;
      setStageScores(newScores);
      localStorage.setItem('doi_vien_scores', JSON.stringify(newScores));
    }

    // Đánh dấu trạm đã hoàn thành
    if (!completedStages.includes(stageId)) {
      const newCompleted = [...completedStages, stageId];
      setCompletedStages(newCompleted);
      localStorage.setItem('doi_vien_completed', JSON.stringify(newCompleted));

      // Thêm Huy hiệu tương ứng
      const stage = STAGES.find((s) => s.id === stageId);
      if (stage && !badges.includes(stage.badgeId)) {
        const newBadges = [...badges, stage.badgeId];
        setBadges(newBadges);
        localStorage.setItem('doi_vien_badges', JSON.stringify(newBadges));
      }
    }
  };

  const goToStage = (stageNum: number) => {
    setCurrentStage(stageNum);
    localStorage.setItem('doi_vien_current_stage', stageNum.toString());
  };

  const resetGame = () => {
    setPlayerName('');
    setPlayerClass('');
    setIsGameStarted(false);
    setCurrentStage(0);
    setCompletedStages([]);
    setStageScores({});
    setBadges([]);
    localStorage.removeItem('doi_vien_name');
    localStorage.removeItem('doi_vien_class');
    localStorage.removeItem('doi_vien_completed');
    localStorage.removeItem('doi_vien_scores');
    localStorage.removeItem('doi_vien_badges');
    localStorage.removeItem('doi_vien_current_stage');
  };

  const totalStars = Object.values(stageScores).reduce((sum, score) => sum + score, 0);
  const maxStars = STAGES.length * 3;

  return (
    <GameContext.Provider
      value={{
        playerName,
        playerClass,
        isGameStarted,
        currentStage,
        completedStages,
        stageScores,
        badges,
        startGame,
        completeStage,
        goToStage,
        resetGame,
        totalStars,
        maxStars
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
