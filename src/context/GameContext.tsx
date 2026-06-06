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
  targetGearId: string; // Vật phẩm trang phục mở khóa tại đây
  targetGearName: string;
}

export const STAGES: StageInfo[] = [
  { id: 'stage1', num: 1, name: 'Khăn quàng sẵn sàng', description: 'Gập và thắt nút khăn quàng đỏ đúng cách bằng bộ mô phỏng kéo thả trực tiếp.', badgeId: 'badge_gongang', skills: 'Kỹ năng thắt khăn quàng', targetGearId: 'scarf_silk', targetGearName: 'Khăn quàng lụa cao cấp' },
  { id: 'stage2', num: 2, name: 'Tư thế chào Đội', description: 'Luyện chỉnh các khớp xương để tạo tư thế nghiêm, nghỉ, chào Đội chuẩn.', badgeId: 'badge_kyluat', skills: 'Tư thế Nghiêm, Nghỉ, Chào', targetGearId: 'hat_calo_gold', targetGearName: 'Mũ ca-lô viền vàng kim' },
  { id: 'stage3', num: 3, name: 'Nghe trống đoán lệnh', description: 'Gõ trống cái và trống con đúng nhịp điệu tiết tấu theo phong cách Rhythm Hero.', badgeId: 'badge_nhanhnhen', skills: 'Hiệu lệnh trống Đội', targetGearId: 'whistle_gold', targetGearName: 'Còi chỉ huy mạ vàng' },
  { id: 'stage4', num: 4, name: 'Xếp đội hình thật chuẩn', description: 'Kéo thả đội viên và chỉ huy dàn quân theo sơ đồ hàng dọc, chữ U, vòng tròn.', badgeId: 'badge_doanket', skills: 'Đội hình đội ngũ', targetGearId: 'badge_elite', targetGearName: 'Búp măng non thêu nổi' },
  { id: 'stage5', num: 5, name: 'Chỉ huy Đội tài ba', description: 'Lắp ghép khẩu lệnh và bấm hô để các đội viên lập tức thi hành tư thế.', badgeId: 'badge_chihuy', skills: 'Khẩu lệnh điều khiển', targetGearId: 'armband_leader', targetGearName: 'Băng đỏ Liên đội trưởng' },
  { id: 'stage6', num: 6, name: 'Lễ chào cờ hoàn chỉnh', description: 'Đóng vai trò người điều khiển nghi lễ kéo cờ Tổ quốc thăng tiến theo bài Quốc ca.', badgeId: 'badge_trangnghiem', skills: 'Trình tự lễ chào cờ', targetGearId: 'flag_silk', targetGearName: 'Cờ đội thêu sao vàng nổi' },
  { id: 'stage7', num: 7, name: 'Sửa lỗi nghi thức', description: 'Dùng kính lúp tìm lỗi sai nghi thức động của các đội viên và sửa lỗi trực tiếp.', badgeId: 'badge_tinhmat', skills: 'Nhận diện lỗi sai nghi thức', targetGearId: 'gloves_white', targetGearName: 'Găng tay nghi lễ trắng' },
  { id: 'stage8', num: 8, name: 'Vượt chướng ngại vật Semaphore', description: 'Game chạy vượt rào Semaphore Runner, nhập nhanh chữ cái cờ hiệu để về đích.', badgeId: 'badge_tutin', skills: 'Truyền tin Semaphore', targetGearId: 'shoes_black', targetGearName: 'Giày da nghi thức đen bóng' }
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

export interface LeaderboardItem {
  name: string;
  class: string;
  score: number;
  isPlayer?: boolean;
}

interface GameContextType {
  playerName: string;
  playerClass: string;
  isGameStarted: boolean;
  currentStage: number; // 0: Đăng nhập/Chờ, 1-8: Trạm chơi, 9: Chứng nhận
  completedStages: string[];
  stageScores: Record<string, number>; // Điểm số từng trạm (0-1000đ)
  stageRanks: Record<string, 'S' | 'A' | 'B' | 'C' | null>; // Xếp hạng chữ từng trạm
  badges: string[];
  
  // Tủ quần áo (Dressing Room)
  unlockedGear: string[]; // ['scarf_normal', 'hat_calo_normal', ...]
  equippedGear: Record<string, string>; // { scarf: 'scarf_normal', hat: 'hat_calo_normal', ... }
  
  // Trạng thái chuyển tiếp liền mạch giữa các trạm
  isTransitional: boolean;
  nextStageNum: number;
  setTransitionalState: (transitional: boolean, nextNum: number) => void;
  
  startGame: (name: string, clazz: string) => void;
  updatePlayerInfo: (name: string, clazz: string) => void;
  completeStageWithScore: (stageId: string, score: number, rank: 'S' | 'A' | 'B' | 'C') => void;
  goToStage: (stageNum: number) => void;
  resetGame: () => void;
  equipGearItem: (category: string, itemId: string) => void;
  
  totalScore: number;
  highScore: number;
  simulatedLeaderboard: LeaderboardItem[];
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [playerName, setPlayerName] = useState('');
  const [playerClass, setPlayerClass] = useState('');
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [currentStage, setCurrentStage] = useState(0); 
  const [completedStages, setCompletedStages] = useState<string[]>([]);
  const [stageScores, setStageScores] = useState<Record<string, number>>({});
  const [stageRanks, setStageRanks] = useState<Record<string, 'S' | 'A' | 'B' | 'C' | null>>({});
  const [badges, setBadges] = useState<string[]>([]);
  
  // Trang phục nghi lễ của nhân vật
  const [unlockedGear, setUnlockedGear] = useState<string[]>(['scarf_normal', 'hat_calo_normal']);
  const [equippedGear, setEquippedGear] = useState<Record<string, string>>({
    scarf: 'scarf_normal',
    hat: 'hat_calo_normal',
    whistle: 'none',
    badge: 'none',
    armband: 'none',
    flag: 'none',
    gloves: 'none',
    shoes: 'none'
  });
  
  // Trạng thái chuyển tiếp
  const [isTransitional, setIsTransitional] = useState(false);
  const [nextStageNum, setNextStageNum] = useState(0);

  // Điểm số kỷ lục cá nhân
  const [highScore, setHighScore] = useState(0);
  
  // Bảng xếp hạng chi đội giả lập
  const [simulatedLeaderboard, setSimulatedLeaderboard] = useState<LeaderboardItem[]>([]);

  // Tải lại state từ localStorage khi mở trang
  useEffect(() => {
    const savedName = localStorage.getItem('doi_vien_name');
    const savedClass = localStorage.getItem('doi_vien_class');
    const savedCompleted = localStorage.getItem('doi_vien_completed');
    const savedScores = localStorage.getItem('doi_vien_scores_points');
    const savedRanks = localStorage.getItem('doi_vien_ranks');
    const savedBadges = localStorage.getItem('doi_vien_badges');
    const savedCurrentStage = localStorage.getItem('doi_vien_current_stage');
    
    const savedUnlockedGear = localStorage.getItem('doi_vien_unlocked_gear');
    const savedEquippedGear = localStorage.getItem('doi_vien_equipped_gear');
    const savedHighScore = localStorage.getItem('doi_vien_high_score');

    if (savedName && savedClass) {
      setPlayerName(savedName);
      setPlayerClass(savedClass);
      setIsGameStarted(true);
    }
    if (savedCompleted) {
      setCompletedStages(JSON.parse(savedCompleted));
    }
    if (savedScores) {
      setStageScores(JSON.parse(savedScores));
    }
    if (savedRanks) {
      setStageRanks(JSON.parse(savedRanks));
    }
    if (savedBadges) {
      setBadges(JSON.parse(savedBadges));
    }
    if (savedCurrentStage) {
      setCurrentStage(parseInt(savedCurrentStage, 10));
    }
    if (savedUnlockedGear) {
      setUnlockedGear(JSON.parse(savedUnlockedGear));
    }
    if (savedEquippedGear) {
      setEquippedGear(JSON.parse(savedEquippedGear));
    }
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore, 10));
    }
  }, []);

  // Tổng điểm số của người chơi
  const totalScore = Object.values(stageScores).reduce((sum, score) => sum + score, 0);

  // Đồng bộ hóa kỷ lục điểm cao nhất
  useEffect(() => {
    if (isGameStarted && totalScore > highScore) {
      setHighScore(totalScore);
      localStorage.setItem('doi_vien_high_score', totalScore.toString());
    }
  }, [totalScore, highScore, isGameStarted]);

  // Tạo dữ liệu bảng xếp hạng giả lập
  useEffect(() => {
    const defaultLeaderboard: LeaderboardItem[] = [
      { name: 'Nguyễn Minh Triết', class: playerClass || 'Lớp 4A', score: 7650 },
      { name: 'Trần Khánh Vy', class: playerClass || 'Lớp 4A', score: 7200 },
      { name: 'Lê Hoàng Nam', class: playerClass || 'Lớp 4A', score: 6850 },
      { name: 'Phạm Phương Thảo', class: playerClass || 'Lớp 4A', score: 6100 },
      { name: 'Vũ Đức Hải', class: playerClass || 'Lớp 4A', score: 5500 }
    ];

    // Thêm người chơi vào bảng xếp hạng
    const combined = [
      ...defaultLeaderboard,
      { name: playerName || 'Đội viên nhí', class: playerClass || 'Lớp 4A', score: totalScore, isPlayer: true }
    ];

    // Sắp xếp giảm dần theo điểm số
    combined.sort((a, b) => b.score - a.score);
    setSimulatedLeaderboard(combined);
  }, [playerName, playerClass, totalScore]);

  const startGame = (name: string, clazz: string) => {
    setPlayerName(name);
    setPlayerClass(clazz);
    setIsGameStarted(true);
    setCurrentStage(1); // Đi thẳng vào Trạm 1 thay vì hiện bản đồ
    
    localStorage.setItem('doi_vien_name', name);
    localStorage.setItem('doi_vien_class', clazz);
    localStorage.setItem('doi_vien_current_stage', '1');
  };

  const updatePlayerInfo = (name: string, clazz: string) => {
    setPlayerName(name);
    setPlayerClass(clazz);
    localStorage.setItem('doi_vien_name', name);
    localStorage.setItem('doi_vien_class', clazz);
  };

  const completeStageWithScore = (stageId: string, score: number, rank: 'S' | 'A' | 'B' | 'C') => {
    // 1. Lưu điểm số nếu điểm mới cao hơn điểm cũ
    const currentScore = stageScores[stageId] || 0;
    const newScores = { ...stageScores };
    const newRanks = { ...stageRanks };
    
    if (score > currentScore) {
      newScores[stageId] = score;
      newRanks[stageId] = rank;
      setStageScores(newScores);
      setStageRanks(newRanks);
      localStorage.setItem('doi_vien_scores_points', JSON.stringify(newScores));
      localStorage.setItem('doi_vien_ranks', JSON.stringify(newRanks));
    }

    // 2. Đánh dấu trạm đã hoàn thành
    let newCompleted = [...completedStages];
    if (!completedStages.includes(stageId)) {
      newCompleted = [...completedStages, stageId];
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

    // 3. Mở khóa trang phục nếu điểm đạt Rank A hoặc S
    const currentStageObj = STAGES.find(s => s.id === stageId);
    if (currentStageObj && (rank === 'S' || rank === 'A')) {
      const gearId = currentStageObj.targetGearId;
      if (!unlockedGear.includes(gearId)) {
        const newGear = [...unlockedGear, gearId];
        setUnlockedGear(newGear);
        localStorage.setItem('doi_vien_unlocked_gear', JSON.stringify(newGear));
        
        // Tự động trang bị phụ kiện mới mở khóa luôn cho nóng!
        const category = gearId.split('_')[0]; // ví dụ: 'hat' từ 'hat_calo_gold'
        const updatedEquipped = { ...equippedGear, [category]: gearId };
        setEquippedGear(updatedEquipped);
        localStorage.setItem('doi_vien_equipped_gear', JSON.stringify(updatedEquipped));
      }
    }
  };

  const setTransitionalState = (transitional: boolean, nextNum: number) => {
    setIsTransitional(transitional);
    setNextStageNum(nextNum);
  };

  const goToStage = (stageNum: number) => {
    setCurrentStage(stageNum);
    localStorage.setItem('doi_vien_current_stage', stageNum.toString());
  };

  const equipGearItem = (category: string, itemId: string) => {
    if (unlockedGear.includes(itemId) || itemId === 'none') {
      const updatedEquipped = { ...equippedGear, [category]: itemId };
      setEquippedGear(updatedEquipped);
      localStorage.setItem('doi_vien_equipped_gear', JSON.stringify(updatedEquipped));
    }
  };

  const resetGame = () => {
    setPlayerName('');
    setPlayerClass('');
    setIsGameStarted(false);
    setCurrentStage(0);
    setCompletedStages([]);
    setStageScores({});
    setStageRanks({});
    setBadges([]);
    setUnlockedGear(['scarf_normal', 'hat_calo_normal']);
    setEquippedGear({
      scarf: 'scarf_normal',
      hat: 'hat_calo_normal',
      whistle: 'none',
      badge: 'none',
      armband: 'none',
      flag: 'none',
      gloves: 'none',
      shoes: 'none'
    });
    setHighScore(0);
    setIsTransitional(false);
    setNextStageNum(0);

    localStorage.removeItem('doi_vien_name');
    localStorage.removeItem('doi_vien_class');
    localStorage.removeItem('doi_vien_completed');
    localStorage.removeItem('doi_vien_scores_points');
    localStorage.removeItem('doi_vien_ranks');
    localStorage.removeItem('doi_vien_badges');
    localStorage.removeItem('doi_vien_current_stage');
    localStorage.removeItem('doi_vien_unlocked_gear');
    localStorage.removeItem('doi_vien_equipped_gear');
    localStorage.removeItem('doi_vien_high_score');
  };

  return (
    <GameContext.Provider
      value={{
        playerName,
        playerClass,
        isGameStarted,
        currentStage,
        completedStages,
        stageScores,
        stageRanks,
        badges,
        unlockedGear,
        equippedGear,
        isTransitional,
        nextStageNum,
        setTransitionalState,
        startGame,
        updatePlayerInfo,
        completeStageWithScore,
        goToStage,
        resetGame,
        equipGearItem,
        totalScore,
        highScore,
        simulatedLeaderboard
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
