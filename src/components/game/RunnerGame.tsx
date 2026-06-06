'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useGame } from '@/context/GameContext';
import { Heart, RefreshCw, Trophy, ShieldAlert, HelpCircle, Lock, Check, Volume2, VolumeX } from 'lucide-react';
import { SemaphoreCharacter } from './SemaphoreCharacter';
import questionsData from '@/data/questions.json';

interface StageChallenge {
  id: string;
  num: number;
  name: string;
  badgeId: string;
  targetGearId: string;
  targetGearName: string;
  question: string;
  options: { text: string; isCorrect: boolean }[];
  hint: string;
  semaphoreLetter?: string; // Nếu câu hỏi dùng cờ hiệu
}

const SEMAPHORE_ALPHABET: Record<string, [number, number]> = {
  'A': [180, 225], 'B': [180, 270], 'C': [180, 315], 'D': [180, 0], 'E': [180, 45], 'F': [180, 90], 'G': [180, 135],
  'H': [225, 90],  'I': [225, 45],  'J': [0, 90],   'K': [225, 0],  'L': [225, 315], 'M': [225, 270], 'N': [225, 135],
  'O': [270, 315], 'P': [270, 0],  'Q': [270, 45],  'R': [270, 90],  'S': [270, 135], 'T': [315, 0],   'U': [315, 45],
  'V': [0, 135],   'W': [45, 270],  'X': [315, 90],  'Y': [0, 225],   'Z': [45, 225]
};

const STAGE_CONFIGS = [
  { stageId: 'stage1', name: 'Khăn quàng sẵn sàng', badgeId: 'badge_gongang', targetGearId: 'scarf_silk', targetGearName: 'Khăn quàng lụa cao cấp' },
  { stageId: 'stage2', name: 'Tư thế chào Đội', badgeId: 'badge_kyluat', targetGearId: 'hat_calo_gold', targetGearName: 'Mũ ca-lô viền vàng kim' },
  { stageId: 'stage3', name: 'Nghe trống đoán lệnh', badgeId: 'badge_nhanhnhen', targetGearId: 'whistle_gold', targetGearName: 'Còi chỉ huy mạ vàng' },
  { stageId: 'stage4', name: 'Xếp đội hình thật chuẩn', badgeId: 'badge_doanket', targetGearId: 'badge_elite', targetGearName: 'Búp măng non thêu nổi' },
  { stageId: 'stage5', name: 'Chỉ huy Đội tài ba', badgeId: 'badge_chihuy', targetGearId: 'armband_leader', targetGearName: 'Băng đỏ Liên đội trưởng' },
  { stageId: 'stage6', name: 'Lễ chào cờ hoàn chỉnh', badgeId: 'badge_trangnghiem', targetGearId: 'flag_silk', targetGearName: 'Cờ đội thêu sao vàng nổi' },
  { stageId: 'stage7', name: 'Sửa lỗi nghi thức', badgeId: 'badge_tinhmat', targetGearId: 'gloves_white', targetGearName: 'Găng tay nghi lễ trắng' },
  { stageId: 'stage8', name: 'Vượt chướng ngại vật Semaphore', badgeId: 'badge_tutin', targetGearId: 'shoes_black', targetGearName: 'Giày da nghi thức đen bóng' }
];

interface RawQuestion {
  num: number;
  question: string;
  options: string[];
  correct_idx: number;
}

const TOWER_STAGES: StageChallenge[] = (questionsData as unknown as RawQuestion[]).map((q) => {
  let stageIdx = 0;
  const qIdx = q.num - 1;
  if (qIdx < 10) stageIdx = 0;
  else if (qIdx < 20) stageIdx = 1;
  else if (qIdx < 30) stageIdx = 2;
  else if (qIdx < 40) stageIdx = 3;
  else if (qIdx < 50) stageIdx = 4;
  else if (qIdx < 60) stageIdx = 5;
  else if (qIdx < 70) stageIdx = 6;
  else stageIdx = 7;

  const config = STAGE_CONFIGS[stageIdx];

  const options = q.options.map((optText: string, idx: number) => ({
    text: optText,
    isCorrect: idx === q.correct_idx
  }));

  const hint = `Đáp án đúng là lựa chọn ${String.fromCharCode(65 + q.correct_idx)}. Hãy đọc kỹ câu hỏi và các phương án trả lời.`;

  return {
    id: config.stageId,
    num: stageIdx + 1,
    name: config.name,
    badgeId: config.badgeId,
    targetGearId: config.targetGearId,
    targetGearName: config.targetGearName,
    question: q.question,
    options: options,
    hint: hint
  };
});

const getPlayerLevelAndTitle = (clearedCount: number) => {
  if (clearedCount >= 65) return { level: 5, title: 'Chỉ Huy Siêu Cấp', color: 'text-amber-500' };
  if (clearedCount >= 45) return { level: 4, title: 'Kiếm Sĩ Điện Quang', color: 'text-emerald-500' };
  if (clearedCount >= 25) return { level: 3, title: 'Chiến Sĩ Ánh Sáng', color: 'text-blue-500' };
  if (clearedCount >= 10) return { level: 2, title: 'Đội Viên Bay Lượn', color: 'text-pink-500' };
  return { level: 1, title: 'Tân Binh', color: 'text-slate-500' };
};

export const RunnerGame: React.FC = () => {
  const { completeStageWithScore, goToStage } = useGame();
  const viewportRef = React.useRef<HTMLDivElement>(null);

  // Khởi chạy game ngay lập tức
  const [gameState, setGameState] = useState<'playing' | 'fighting' | 'complete' | 'gameover'>('playing');
  const [shuffledStages, setShuffledStages] = useState<StageChallenge[]>([]);
  const [transitionState, setTransitionState] = useState<'none' | 'descending' | 'walking' | 'jumping' | 'climbing'>('none');
  const [transitionTargetFloor, setTransitionTargetFloor] = useState<number>(0);
  const [transitionProgress, setTransitionProgress] = useState<number>(0);
  const [levelUpInfo, setLevelUpInfo] = useState<{ show: boolean, level: number, title: string } | null>(null);
  const prevLevelRef = React.useRef<number>(1);
  const [towerSizes, setTowerSizes] = useState<number[]>(Array(15).fill(5)); // 15 tháp tổng 76 tầng
  const [currentFloorIdx, setCurrentFloorIdx] = useState(0); // 0 đến 21
  const [clearedFloors, setClearedFloors] = useState<number[]>([]);
  const [hearts, setHearts] = useState(3);
  const [playerScore, setPlayerScore] = useState(0);

  // Nhạc nền kèn kèn đồng / trống Đội tuần tự bằng Web Audio API
  const audioCtxRef = React.useRef<AudioContext | null>(null);
  const effectsCtxRef = React.useRef<AudioContext | null>(null);
  const musicIntervalRef = React.useRef<NodeJS.Timeout | null>(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [userMuted, setUserMuted] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('doi_vien_music_muted') === 'true';
    }
    return false;
  });

  // Trạng thái modal câu hỏi
  const [showQuestion, setShowQuestion] = useState(false);
  const [selectedOptionIdx, setSelectedOptionIdx] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);

  // Hoạt ảnh chiến đấu combo
  const [fightPhase, setFightPhase] = useState<'none' | 'dash' | 'clash' | 'victory' | 'knockback'>('none');
  const [clashText, setClashText] = useState('BINH!');

  // Trình phát âm thanh giả lập (Reused AudioContext to prevent browser memory leaks)
  const playSound = useCallback((type: 'whistle' | 'jump' | 'hit' | 'success' | 'complete' | 'cac' | 'tung') => {
    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      
      if (!effectsCtxRef.current) {
        effectsCtxRef.current = new AudioContextClass();
      }
      const ctx = effectsCtxRef.current;
      const time = ctx.currentTime;
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      if (userMuted) return;
      
      if (type === 'whistle') {
        // High-pitched referee whistle sound (2 tones alternating quickly)
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, time);
        osc.frequency.setValueAtTime(1400, time + 0.08);
        osc.frequency.setValueAtTime(1200, time + 0.16);
        gain.gain.setValueAtTime(0.08, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.35);
        osc.start(time);
        osc.stop(time + 0.35);
      } else if (type === 'jump') {
        // Classic retro jump sound (ascending pitch sweep)
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(150, time);
        osc.frequency.exponentialRampToValueAtTime(800, time + 0.18);
        gain.gain.setValueAtTime(0.06, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
        osc.start(time);
        osc.stop(time + 0.18);
      } else if (type === 'hit') {
        // Punch/stomp sound (noise thud + low pitch bent sine)
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, time);
        osc.frequency.linearRampToValueAtTime(40, time + 0.12);
        gain.gain.setValueAtTime(0.12, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
        osc.start(time);
        osc.stop(time + 0.12);
      } else if (type === 'success') {
        // Chime for correct answer (arpeggio of notes)
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, time); // C5
        osc.frequency.setValueAtTime(659.25, time + 0.08); // E5
        osc.frequency.setValueAtTime(783.99, time + 0.16); // G5
        osc.frequency.setValueAtTime(1046.50, time + 0.24); // C6
        gain.gain.setValueAtTime(0.08, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.45);
        osc.start(time);
        osc.stop(time + 0.45);
      } else if (type === 'complete') {
        // Fanfare for level completed
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(392.00, time); // G4
        osc.frequency.setValueAtTime(523.25, time + 0.12); // C5
        osc.frequency.setValueAtTime(659.25, time + 0.24); // E5
        osc.frequency.setValueAtTime(783.99, time + 0.36); // G5
        gain.gain.setValueAtTime(0.08, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.7);
        osc.start(time);
        osc.stop(time + 0.7);
      } else if (type === 'cac') {
        // Snare-like cắc drum sound (mid-high sweep)
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(600, time);
        gain.gain.setValueAtTime(0.04, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);
        osc.start(time);
        osc.stop(time + 0.08);
      } else if (type === 'tung') {
        // Deep booming bass drum thud
        osc.type = 'sine';
        osc.frequency.setValueAtTime(90, time);
        osc.frequency.exponentialRampToValueAtTime(30, time + 0.25);
        gain.gain.setValueAtTime(0.4, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.25);
        osc.start(time);
        osc.stop(time + 0.25);
      }
    } catch {}
  }, [userMuted]);

  // Bật nhạc nền hành khúc Đội TNTP Việt Nam (Cùng nhau ta đi lên)
  const startMusic = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;

      if (musicIntervalRef.current) {
        clearInterval(musicIntervalRef.current);
      }
      if (audioCtxRef.current) {
        try { audioCtxRef.current.close(); } catch {}
      }
      
      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;
      
      let step = 0;
      
      // Bản phổ nhạc điện tử "Cùng nhau ta đi lên" (Melody nốt móc đơn/mép)
      const melodyNotes = [
        261.63, 329.63, 392.00, 523.25,
        392.00, 523.25, 440.00, 349.23,
        392.00, 329.63, 293.66, 392.00,
        261.63, 261.63, 261.63, 0,
        
        261.63, 329.63, 392.00, 523.25,
        392.00, 523.25, 440.00, 349.23,
        392.00, 329.63, 293.66, 392.00,
        261.63, 261.63, 261.63, 0,

        392.00, 392.00, 440.00, 392.00,
        523.25, 523.25, 523.25, 0,
        440.00, 440.00, 493.88, 440.00,
        587.33, 587.33, 587.33, 0,

        523.25, 587.33, 659.25, 523.25,
        440.00, 392.00, 349.23, 440.00,
        392.00, 329.63, 293.66, 392.00,
        261.63, 261.63, 261.63, 0
      ];
      
      const tempo = 220; // ms mỗi nốt móc
      
      musicIntervalRef.current = setInterval(() => {
        if (ctx.state === 'suspended') {
          ctx.resume();
        }
        
        const time = ctx.currentTime;
        
        // 1. NHỊP TRỐNG ĐỘI HÀNH TIẾN (TÙNG / CẮC)
        const beatType = step % 8;
        if (beatType === 0 || beatType === 4) {
          // Trống cái (Tùng) - Deep pitch-bent sine
          const kickOsc = ctx.createOscillator();
          const kickGain = ctx.createGain();
          kickOsc.connect(kickGain);
          kickGain.connect(ctx.destination);
          
          kickOsc.type = 'sine';
          kickOsc.frequency.setValueAtTime(90, time);
          kickOsc.frequency.exponentialRampToValueAtTime(30, time + 0.22);
          
          kickGain.gain.setValueAtTime(0.08, time);
          kickGain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
          
          kickOsc.start(time);
          kickOsc.stop(time + 0.22);
        } else if (beatType === 2 || beatType === 6) {
          // Trống con (Cắc) - Snare noise roll
          const bufferSize = ctx.sampleRate * 0.08;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
          }
          const snareSource = ctx.createBufferSource();
          snareSource.buffer = buffer;
          
          const snareFilter = ctx.createBiquadFilter();
          snareFilter.type = 'bandpass';
          snareFilter.frequency.setValueAtTime(1200, time);
          snareFilter.Q.setValueAtTime(3, time);
          
          const snareGain = ctx.createGain();
          snareSource.connect(snareFilter);
          snareFilter.connect(snareGain);
          snareGain.connect(ctx.destination);
          
          snareGain.gain.setValueAtTime(0.015, time);
          snareGain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);
          
          snareSource.start(time);
          snareSource.stop(time + 0.08);
        }
        
        // 2. KÈN ĐỒNG MELODY PHÁT RA TIẾNG RETRO TRUMPET (Lowpass Filtered Sawtooth)
        const noteIdx = step % melodyNotes.length;
        const freq = melodyNotes[noteIdx];
        
        if (freq > 0) {
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();
          
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, time);
          
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(1000, time); // Cắt tần số chói
          filter.Q.setValueAtTime(1, time);
          
          // ADSR envelope siêu mềm
          gain.gain.setValueAtTime(0, time);
          gain.gain.linearRampToValueAtTime(0.012, time + 0.03); // Attack
          gain.gain.exponentialRampToValueAtTime(0.006, time + 0.16); // Sustain
          gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.22); // Release
          
          osc.start(time);
          osc.stop(time + 0.22);
        }
        
        step++;
      }, tempo);
      
      setIsMusicPlaying(true);
      setUserMuted(false);
      localStorage.setItem('doi_vien_music_muted', 'false');
    } catch (e) {
      console.error(e);
    }
  };

  const stopMusic = () => {
    if (musicIntervalRef.current) {
      clearInterval(musicIntervalRef.current);
      musicIntervalRef.current = null;
    }
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch {}
      audioCtxRef.current = null;
    }
    setIsMusicPlaying(false);
    setUserMuted(true);
    localStorage.setItem('doi_vien_music_muted', 'true');
  };

  // Khởi động game, tạo lâu đài ngẫu nhiên & trộn câu hỏi
  const handleStartGame = useCallback(() => {
    // 1. Phân chia ngẫu nhiên 76 tầng vào 15 tháp (tổng 76 tầng)
    const baseSizes = Array(15).fill(5);
    const randomSixIdx = Math.floor(Math.random() * 15);
    baseSizes[randomSixIdx] = 6;
    setTowerSizes(baseSizes);

    // 2. Trộn ngẫu nhiên tất cả 76 câu hỏi để chơi
    const shuffled = [...TOWER_STAGES].sort(() => Math.random() - 0.5);
    setShuffledStages(shuffled);

    setCurrentFloorIdx(0);
    setClearedFloors([]);
    setHearts(3);
    setPlayerScore(0);
    setGameState('playing');
    setFightPhase('none');
    setShowQuestion(false);
    setSelectedOptionIdx(null);
    setShowHint(false);
    playSound('whistle');
  }, [playSound]);

  // Tải ngẫu nhiên câu hỏi & cấu trúc tháp khi mount, dọn dẹp âm thanh khi unmount
  useEffect(() => {
    const timer = setTimeout(() => {
      handleStartGame();
    }, 0);

    return () => {
      clearTimeout(timer);
      if (musicIntervalRef.current) {
        clearInterval(musicIntervalRef.current);
      }
      if (audioCtxRef.current) {
        try {
          audioCtxRef.current.close();
        } catch {}
      }
      if (effectsCtxRef.current) {
        try {
          effectsCtxRef.current.close();
        } catch {}
      }
    };
  }, [handleStartGame]);

  // Theo dõi số tầng đã vượt qua để kích hoạt Lên cấp Bảo Bối
  useEffect(() => {
    const { level: currentLvl, title: currentTitle } = getPlayerLevelAndTitle(clearedFloors.length);
    if (clearedFloors.length > 0 && currentLvl > prevLevelRef.current) {
      prevLevelRef.current = currentLvl;
      setLevelUpInfo({ show: true, level: currentLvl, title: currentTitle });
      playSound('complete');
      setTimeout(() => {
        setLevelUpInfo(null);
      }, 2500);
    }
  }, [clearedFloors.length, playSound]);

  // Đồng bộ Stage với HUD của GameLayout
  useEffect(() => {
    if (gameState === 'playing' || gameState === 'fighting') {
      goToStage(1); // Giữ ở stage 1 khi đang chơi để không bị nhảy sang Certificate (stage 9)
    } else if (gameState === 'gameover') {
      goToStage(0);
    }
  }, [gameState, goToStage]);

  const activeChallenge = shuffledStages[currentFloorIdx];

  // Vòng lặp chạy bộ và bật nhảy đạp quái Mario
  useEffect(() => {
    if (transitionState === 'none') return;

    if (transitionState === 'descending') {
      const timer = setTimeout(() => {
        setTransitionState('walking');
        setTransitionProgress(0);
      }, 500);
      return () => clearTimeout(timer);
    }

    if (transitionState === 'walking' || transitionState === 'jumping') {
      const interval = setInterval(() => {
        setTransitionProgress((prev) => {
          const next = prev + 3;
          if (next >= 100) {
            clearInterval(interval);
            setTransitionState('climbing');
            return 100;
          }
          if (next >= 35 && next < 65) {
            setTransitionState('jumping');
          } else {
            setTransitionState('walking');
          }
          // Phát âm thanh khi đạp quái tại điểm gặp nhau 50%
          if (next >= 50 && prev < 50) {
            playSound('hit');
          }
          return next;
        });
      }, 30);
      return () => clearInterval(interval);
    }

    if (transitionState === 'climbing') {
      const timer = setTimeout(() => {
        setTransitionState('none');
        setCurrentFloorIdx(transitionTargetFloor);
        setGameState('playing');
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [transitionState, transitionTargetFloor, playSound]);

  // Nhấp thách đấu tầng
  const handleFloorClick = (floorIdx: number) => {
    if (gameState !== 'playing' || fightPhase !== 'none') return;
    if (floorIdx !== currentFloorIdx) return;

    // Tự động bật nhạc nếu chưa bật và người chơi chưa chủ động tắt
    if (!isMusicPlaying && !userMuted && !audioCtxRef.current) {
      startMusic();
    }

    setSelectedOptionIdx(null);
    setShowHint(false);
    setShowQuestion(true);
    playSound('whistle');
  };

  // Trả lời câu hỏi
  const handleAnswerSubmit = (optionIdx: number) => {
    if (selectedOptionIdx !== null) return;
    setSelectedOptionIdx(optionIdx);
    setShowQuestion(false);

    const option = activeChallenge.options[optionIdx];

    if (option.isCorrect) {
      // COMBO 3 CHIÊU ĐẤM ĐÁ LIÊN HOÀN
      setGameState('fighting');
      setFightPhase('dash');
      playSound('jump');

      // Lao tới mục tiêu (500ms)
      setTimeout(() => {
        setFightPhase('clash');
        setClashText('BINH!');
        playSound('cac'); // Hit 1 (Trống Cắc)

        // Hit 2 (sau 300ms)
        setTimeout(() => {
          setClashText('BỐP!');
          playSound('tung'); // Hit 2 (Trống Tùng)

          // Hit 3 dứt điểm (sau 300ms)
          setTimeout(() => {
            setClashText('ĐOÀNH!');
            playSound('whistle'); // Hit 3 (Finish)

            // Giơ cờ ăn mừng và địch bay mất (sau 300ms)
            setTimeout(() => {
              setFightPhase('victory');
              playSound('success');
              setPlayerScore(prev => prev + 1000);

              completeStageWithScore(activeChallenge.id, 1000, 'S');

              // Hoàn thành chiến đấu, chuyển tầng (sau 800ms)
              setTimeout(() => {
                const nextFloors = [...clearedFloors, currentFloorIdx];
                setClearedFloors(nextFloors);
                setFightPhase('none');

                if (currentFloorIdx < shuffledStages.length - 1) {
                  const currentTower = getTowerAndLevel(currentFloorIdx).tower;
                  const nextFloor = currentFloorIdx + 1;
                  const nextTower = getTowerAndLevel(nextFloor).tower;

                  if (nextTower !== currentTower) {
                    setGameState('fighting'); // lock input
                    setTransitionTargetFloor(nextFloor);
                    setTransitionState('descending');
                  } else {
                    setCurrentFloorIdx(nextFloor);
                    setGameState('playing');
                  }
                } else {
                  playSound('complete');
                  setGameState('complete');
                  setTimeout(() => {
                    goToStage(9); // Cán đích
                  }, 2000);
                }
              }, 800);

            }, 300);

          }, 300);

        }, 300);

      }, 500);

    } else {
      // TRẢ LỜI SAI: BỊ ĐẨY LÙI
      setGameState('fighting');
      setFightPhase('knockback');
      playSound('hit');

      const nextHearts = hearts - 1;
      setHearts(nextHearts);

      if (nextHearts <= 0) {
        // NGÃ THÁP VỀ NHÀ CHÍNH: Cho bay tuột về base
        setTimeout(() => {
          setFightPhase('knockback'); // Giữ thế ngã
          setHearts(3);
          setCurrentFloorIdx(0);
          setClearedFloors([]);
          setPlayerScore(prev => Math.max(0, prev - 500)); // Trừ phạt 500đ

          completeStageWithScore(activeChallenge.id, 200, 'C');

          setTimeout(() => {
            setFightPhase('none');
            setGameState('playing');
          }, 800);
        }, 800);
      } else {
        // Bị đẩy nhẹ rồi đứng yên
        setTimeout(() => {
          setFightPhase('none');
          completeStageWithScore(activeChallenge.id, 200, 'C');
          setGameState('playing');
        }, 700);
      }
    }
  };

  // Xác định tháp và tầng tương ứng từ chỉ số toàn cục (0-21)
  const getTowerAndLevel = useCallback((globalIdx: number) => {
    let currentIdx = globalIdx;
    for (let i = 0; i < towerSizes.length; i++) {
      if (currentIdx < towerSizes[i]) {
        return { tower: i, level: currentIdx };
      }
      currentIdx -= towerSizes[i];
    }
    return { tower: 0, level: 0 };
  }, [towerSizes]);

  // Tính toán tọa độ hiển thị người que tuyệt đối (X in px, Y in px) tính từ đáy cỏ
  const TOWER_X_POSITIONS = React.useMemo(() => Array.from({ length: towerSizes.length }, (_, i) => 220 + i * 180), [towerSizes]);

  const getCoordinates = (globalIdx: number | 'base', offset: 'left' | 'right' | 'center' = 'center') => {
    if (globalIdx === 'base') {
      return { x: 50, y: 72 };
    }

    const { tower, level } = getTowerAndLevel(globalIdx);
    const towerX = TOWER_X_POSITIONS[tower];
    const yCoord = 64 + level * 80 + 10; // 64px cỏ + 80px chiều cao tầng + offset

    let xOffset = 0;
    if (offset === 'left') xOffset = 10;
    if (offset === 'right') xOffset = 55;
    if (offset === 'center') xOffset = 30;

    return { x: towerX + xOffset, y: yCoord };
  };

  useEffect(() => {
    if (viewportRef.current && shuffledStages.length > 0) {
      const { tower } = getTowerAndLevel(currentFloorIdx);
      const towerX = TOWER_X_POSITIONS[tower];
      const viewportWidth = viewportRef.current.clientWidth;
      const targetScrollLeft = towerX - viewportWidth / 2 + 47; // 47 is half of tower width (94 / 2)
      viewportRef.current.scrollTo({
        left: Math.max(0, targetScrollLeft),
        behavior: 'smooth'
      });
    }
  }, [currentFloorIdx, shuffledStages, getTowerAndLevel, TOWER_X_POSITIONS]);

  // Vị trí hiển thị Blue Cadet (Doraemon)
  let bluePos = getCoordinates('base');
  let bluePose: 'idle' | 'punch' | 'kick' | 'victory' | 'hurt' | 'walk' | 'jump' = 'idle';

  if (transitionState !== 'none') {
    if (transitionState === 'descending') {
      const currentTower = getTowerAndLevel(currentFloorIdx).tower;
      const towerX = TOWER_X_POSITIONS[currentTower] + 30;
      bluePos = { x: towerX, y: 72 };
      bluePose = 'jump';
    } else if (transitionState === 'walking') {
      const currentTower = getTowerAndLevel(currentFloorIdx).tower;
      const nextTower = getTowerAndLevel(transitionTargetFloor).tower;
      const startX = TOWER_X_POSITIONS[currentTower] + 30;
      const endX = TOWER_X_POSITIONS[nextTower] + 30;
      const currentX = startX + (endX - startX) * (transitionProgress / 100);
      bluePos = { x: currentX, y: 72 };
      bluePose = 'walk';
    } else if (transitionState === 'jumping') {
      const currentTower = getTowerAndLevel(currentFloorIdx).tower;
      const nextTower = getTowerAndLevel(transitionTargetFloor).tower;
      const startX = TOWER_X_POSITIONS[currentTower] + 30;
      const endX = TOWER_X_POSITIONS[nextTower] + 30;
      const currentX = startX + (endX - startX) * (transitionProgress / 100);
      const jumpProgress = (transitionProgress - 35) / 30;
      const jumpY = 72 + Math.sin(jumpProgress * Math.PI) * 45;
      bluePos = { x: currentX, y: jumpY };
      bluePose = 'jump';
    } else if (transitionState === 'climbing') {
      bluePos = getCoordinates(transitionTargetFloor, 'center');
      bluePose = 'idle';
    }
  } else if (gameState === 'playing') {
    if (clearedFloors.length === 0) {
      bluePos = getCoordinates('base');
      bluePose = 'idle';
    } else {
      bluePos = getCoordinates(clearedFloors[clearedFloors.length - 1], 'center');
      bluePose = 'idle';
    }
  } else if (gameState === 'fighting') {
    if (fightPhase === 'dash') {
      bluePos = getCoordinates(currentFloorIdx, 'left');
      bluePose = 'idle';
    } else if (fightPhase === 'clash') {
      bluePos = getCoordinates(currentFloorIdx, 'right');
      bluePose = currentFloorIdx % 2 === 0 ? 'punch' : 'kick';
    } else if (fightPhase === 'victory') {
      bluePos = getCoordinates(currentFloorIdx, 'center');
      bluePose = 'victory';
    } else if (fightPhase === 'knockback') {
      bluePos = getCoordinates(currentFloorIdx, 'left');
      bluePose = 'hurt';
    }
  } else if (gameState === 'complete') {
    bluePos = getCoordinates(shuffledStages.length - 1, 'center');
    bluePose = 'victory';
  }

  // Khung vẽ người que (SVG) với kỹ thuật Outline viền đen hoạt hình cực sạch
  const renderMonster = (x: number, isSquished: boolean, opacity: number) => {
    return (
      <div 
        className="absolute pointer-events-none transition-all duration-75 z-20"
        style={{ 
          left: `${x}px`, 
          bottom: '64px',
          width: '32px',
          height: isSquished ? '8px' : '32px',
          opacity: opacity,
          transformOrigin: 'bottom center'
        }}
      >
        <svg width="100%" height="100%" viewBox="0 0 32 32">
          {!isSquished ? (
            <>
              <circle cx="16" cy="16" r="12" fill="#ef4444" stroke="#1e293b" strokeWidth="2" />
              <polygon points="8,6 12,2 16,6" fill="#ef4444" stroke="#1e293b" strokeWidth="1.5" />
              <polygon points="16,6 20,2 24,6" fill="#ef4444" stroke="#1e293b" strokeWidth="1.5" />
              <circle cx="12" cy="14" r="3" fill="#ffffff" />
              <circle cx="12" cy="14" r="1" fill="#000000" />
              <circle cx="20" cy="14" r="3" fill="#ffffff" />
              <circle cx="20" cy="14" r="1" fill="#000000" />
              <line x1="8" y1="9" x2="14" y2="11" stroke="#1e293b" strokeWidth="1.8" />
              <line x1="24" y1="9" x2="18" y2="11" stroke="#1e293b" strokeWidth="1.8" />
              <path d="M 12 22 Q 16 19 20 22" stroke="#1e293b" strokeWidth="2" fill="none" />
            </>
          ) : (
            <>
              <ellipse cx="16" cy="28" rx="15" ry="3" fill="#ef4444" stroke="#1e293b" strokeWidth="1.5" />
              <ellipse cx="10" cy="28" rx="3" ry="1" fill="#ffffff" />
              <ellipse cx="22" cy="28" rx="3" ry="1" fill="#ffffff" />
            </>
          )}
        </svg>
      </div>
    );
  };

  const renderStickman = (
    color: string, 
    pose: 'idle' | 'punch' | 'kick' | 'victory' | 'hurt' | 'flyaway' | 'walk' | 'jump',
    isPlayer = false, 
    semaphoreAngles?: [number, number],
    size = 62
  ) => {
    const strokeWidth = 3.5;
    const outlineWidth = 7;
    const outlineColor = '#1e293b';

    let head = { cx: 60, cy: 38 };
    let neck = { x: 60, y: 50 };
    let pelvis = { x: 60, y: 85 };
    let lHand = { x: 42, y: 65 };
    let rHand = { x: 78, y: 65 };
    let lFoot = { x: 46, y: 120 };
    let rFoot = { x: 74, y: 120 };

    if (pose === 'punch') {
      head = { cx: 68, cy: 38 };
      neck = { x: 66, y: 50 };
      pelvis = { x: 58, y: 85 };
      lHand = { x: 45, y: 70 };
      rHand = { x: 102, y: 50 };
      lFoot = { x: 44, y: 120 };
      rFoot = { x: 72, y: 120 };
    } else if (pose === 'kick') {
      head = { cx: 48, cy: 40 };
      neck = { x: 50, y: 52 };
      pelvis = { x: 62, y: 85 };
      lHand = { x: 35, y: 65 };
      rHand = { x: 68, y: 65 };
      lFoot = { x: 48, y: 120 };
      rFoot = { x: 98, y: 60 };
    } else if (pose === 'victory') {
      head = { cx: 60, cy: 32 };
      neck = { x: 60, y: 44 };
      pelvis = { x: 60, y: 80 };
      lHand = { x: 38, y: 20 };
      rHand = { x: 82, y: 20 };
      lFoot = { x: 46, y: 115 };
      rFoot = { x: 74, y: 115 };
    } else if (pose === 'hurt') {
      head = { cx: 46, cy: 42 };
      neck = { x: 49, y: 54 };
      pelvis = { x: 62, y: 85 };
      lHand = { x: 30, y: 60 };
      rHand = { x: 68, y: 48 };
      lFoot = { x: 46, y: 120 };
      rFoot = { x: 76, y: 118 };
    } else if (pose === 'flyaway') {
      head = { cx: 40, cy: 30 };
      neck = { x: 44, y: 42 };
      pelvis = { x: 55, y: 75 };
      lHand = { x: 20, y: 40 };
      rHand = { x: 65, y: 25 };
      lFoot = { x: 35, y: 110 };
      rFoot = { x: 65, y: 105 };
    } else if (pose === 'walk') {
      lHand = { x: neck.x - 12, y: neck.y + 16 };
      rHand = { x: neck.x + 12, y: neck.y + 16 };
    } else if (pose === 'jump') {
      lFoot = { x: pelvis.x - 8, y: pelvis.y + 20 };
      rFoot = { x: pelvis.x + 8, y: pelvis.y + 20 };
      lHand = { x: neck.x - 22, y: neck.y - 10 };
      rHand = { x: neck.x + 22, y: neck.y - 10 };
    }

    if (semaphoreAngles) {
      const armLength = 24;
      const radL = (semaphoreAngles[0] * Math.PI) / 180;
      const radR = (semaphoreAngles[1] * Math.PI) / 180;
      lHand = { x: neck.x + armLength * Math.sin(radL), y: neck.y - armLength * Math.cos(radL) };
      rHand = { x: neck.x + armLength * Math.sin(radR), y: neck.y - armLength * Math.cos(radR) };
    }

    const { level: currentLvl } = getPlayerLevelAndTitle(clearedFloors.length);
    const headColor = isPlayer ? '#1e40af' : '#dc2626';
    const faceColor = '#ffffff';

    const hasBambooCopter = isPlayer && currentLvl >= 2;
    const hasShrinkRay = isPlayer && currentLvl >= 3;
    const hasElectroSword = isPlayer && currentLvl >= 4;
    const hasCrown = isPlayer && currentLvl >= 5;

    return (
      <svg 
        width={size} 
        height={size * 1.08} 
        viewBox="0 0 120 130" 
        className={`transition-all duration-300 ${pose === 'flyaway' ? 'animate-spin opacity-0 scale-50' : ''}`}
      >
        {/* Torso Outline */}
        <line x1={neck.x} y1={neck.y} x2={pelvis.x} y2={pelvis.y} stroke={outlineColor} strokeWidth={14} strokeLinecap="round" />

        {/* Left Leg Group */}
        <g className={pose === 'walk' ? 'animate-walk-leg-l' : ''} style={{ transformOrigin: `${pelvis.x}px ${pelvis.y}px` }}>
          <line x1={pelvis.x} y1={pelvis.y} x2={lFoot.x} y2={lFoot.y} stroke={outlineColor} strokeWidth={outlineWidth} strokeLinecap="round" />
          <line x1={pelvis.x} y1={pelvis.y} x2={lFoot.x} y2={lFoot.y} stroke={headColor} strokeWidth={strokeWidth} strokeLinecap="round" />
          <ellipse cx={lFoot.x} cy={lFoot.y} rx={5.5} ry={4} fill="#ffffff" stroke={outlineColor} strokeWidth={1.2} />
        </g>

        {/* Right Leg Group */}
        <g className={pose === 'walk' ? 'animate-walk-leg-r' : ''} style={{ transformOrigin: `${pelvis.x}px ${pelvis.y}px` }}>
          <line x1={pelvis.x} y1={pelvis.y} x2={rFoot.x} y2={rFoot.y} stroke={outlineColor} strokeWidth={outlineWidth} strokeLinecap="round" />
          <line x1={pelvis.x} y1={pelvis.y} x2={rFoot.x} y2={rFoot.y} stroke={headColor} strokeWidth={strokeWidth} strokeLinecap="round" />
          <ellipse cx={rFoot.x} cy={rFoot.y} rx={5.5} ry={4} fill="#ffffff" stroke={outlineColor} strokeWidth={1.2} />
        </g>

        {/* Left Arm Group */}
        <g className={pose === 'walk' ? 'animate-walk-arm-l' : ''} style={{ transformOrigin: `${neck.x}px ${neck.y + 5}px` }}>
          <line x1={neck.x} y1={neck.y + 5} x2={lHand.x} y2={lHand.y} stroke={outlineColor} strokeWidth={outlineWidth} strokeLinecap="round" />
          <line x1={neck.x} y1={neck.y + 5} x2={lHand.x} y2={lHand.y} stroke={headColor} strokeWidth={strokeWidth} strokeLinecap="round" />
          <circle cx={lHand.x} cy={lHand.y} r={4.5} fill="#ffffff" stroke={outlineColor} strokeWidth={1.2} />
          {hasShrinkRay && (
            <g>
              <rect x={lHand.x - 7} y={lHand.y - 2.5} width={9} height={5} rx={1} fill="#3b82f6" stroke={outlineColor} strokeWidth={1} transform={`rotate(-15, ${lHand.x}, ${lHand.y})`} />
              <polygon points={`${lHand.x+2},${lHand.y-4.5} ${lHand.x+7},${lHand.y-6.5} ${lHand.x+7},${lHand.y+1.5} ${lHand.x+2},${lHand.y-0.5}`} fill="#f59e0b" stroke={outlineColor} strokeWidth={1} />
              <polygon points={`${lHand.x+7},${lHand.y-6.5} ${lHand.x+19},${lHand.y-10} ${lHand.x+19},${lHand.y+5} ${lHand.x+7},${lHand.y+1.5}`} fill="rgba(253, 224, 71, 0.35)" />
            </g>
          )}
        </g>

        {/* Right Arm Group */}
        <g className={pose === 'walk' ? 'animate-walk-arm-r' : ''} style={{ transformOrigin: `${neck.x}px ${neck.y + 5}px` }}>
          <line x1={neck.x} y1={neck.y + 5} x2={rHand.x} y2={rHand.y} stroke={outlineColor} strokeWidth={outlineWidth} strokeLinecap="round" />
          <line x1={neck.x} y1={neck.y + 5} x2={rHand.x} y2={rHand.y} stroke={headColor} strokeWidth={strokeWidth} strokeLinecap="round" />
          <circle cx={rHand.x} cy={rHand.y} r={4.5} fill="#ffffff" stroke={outlineColor} strokeWidth={1.2} />
          {hasElectroSword && (
            <g>
              <line x1={rHand.x} y1={rHand.y} x2={rHand.x + 18} y2={rHand.y - 18} stroke="#eab308" strokeWidth="3.5" strokeLinecap="round" className="animate-pulse" />
              <line x1={rHand.x} y1={rHand.y} x2={rHand.x + 18} y2={rHand.y - 18} stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
              <rect x={rHand.x + 1} y={rHand.y - 4} width={5} height={3} rx={0.5} fill="#3b82f6" stroke={outlineColor} strokeWidth={1} transform={`rotate(-45, ${rHand.x}, ${rHand.y})`} />
            </g>
          )}
        </g>

        {/* Torso Blue Body Overlay */}
        <line x1={neck.x} y1={neck.y} x2={pelvis.x} y2={pelvis.y} stroke={headColor} strokeWidth={11} strokeLinecap="round" />

        {/* White Belly */}
        <ellipse cx={neck.x} cy={(neck.y + pelvis.y) / 2 + 1} rx={5} ry={6} fill="#ffffff" />
        
        {/* Magic Pocket */}
        <path d={`M ${neck.x - 4} ${(neck.y + pelvis.y) / 2 + 2} A 4 4 0 0 0 ${neck.x + 4} ${(neck.y + pelvis.y) / 2 + 2} Z`} fill="none" stroke={outlineColor} strokeWidth={0.8} />

        {/* Red Collar */}
        <rect x={neck.x - 7} y={neck.y - 2} width={14} height={3.5} rx={1} fill="#ef4444" stroke={outlineColor} strokeWidth={1.2} />

        {/* Bell */}
        <circle cx={neck.x} cy={neck.y + 3.5} r={2.8} fill="#f59e0b" stroke={outlineColor} strokeWidth={1.2} />
        <line x1={neck.x - 2} y1={neck.y + 3} x2={neck.x + 2} y2={neck.y + 3} stroke={outlineColor} strokeWidth={0.8} />
        <circle cx={neck.x} cy={neck.y + 4.5} r={0.8} fill={outlineColor} />

        {/* Doraemon Head */}
        <circle cx={head.cx} cy={head.cy} r={12} fill={headColor} stroke={outlineColor} strokeWidth={3} />
        
        {/* White Face */}
        <circle cx={head.cx} cy={head.cy + 1.5} r={9.5} fill={faceColor} />

        {/* Eyes */}
        <ellipse cx={head.cx - 3.2} cy={head.cy - 3.5} rx={2.8} ry={4.2} fill="#ffffff" stroke={outlineColor} strokeWidth={1.2} />
        <ellipse cx={head.cx + 3.2} cy={head.cy - 3.5} rx={2.8} ry={4.2} fill="#ffffff" stroke={outlineColor} strokeWidth={1.2} />

        {/* Pupils */}
        {pose === 'hurt' || pose === 'flyaway' ? (
          <>
            <path d={`M ${head.cx - 4.7} ${head.cy - 5} L ${head.cx - 1.7} ${head.cy - 2} M ${head.cx - 1.7} ${head.cy - 5} L ${head.cx - 4.7} ${head.cy - 2}`} stroke={outlineColor} strokeWidth={1.2} />
            <path d={`M ${head.cx + 1.7} ${head.cy - 5} L ${head.cx + 4.7} ${head.cy - 2} M ${head.cx + 4.7} ${head.cy - 5} L ${head.cx + 1.7} ${head.cy - 2}`} stroke={outlineColor} strokeWidth={1.2} />
          </>
        ) : (
          <>
            <ellipse cx={head.cx - 1.8} cy={head.cy - 3.5} rx={0.8} ry={1.5} fill="#000000" />
            <ellipse cx={head.cx + 1.8} cy={head.cy - 3.5} rx={0.8} ry={1.5} fill="#000000" />
          </>
        )}

        {/* Nose */}
        <circle cx={head.cx} cy={head.cy + 1} r={1.8} fill="#ef4444" stroke={outlineColor} strokeWidth={1} />
        <circle cx={head.cx - 0.5} cy={head.cy + 0.5} r={0.5} fill="#ffffff" />

        {/* Whiskers */}
        <line x1={head.cx - 2} y1={head.cy + 2.5} x2={head.cx - 7} y2={head.cy + 1.5} stroke={outlineColor} strokeWidth={0.8} />
        <line x1={head.cx - 2} y1={head.cy + 3.7} x2={head.cx - 7.5} y2={head.cy + 3.7} stroke={outlineColor} strokeWidth={0.8} />
        <line x1={head.cx - 2} y1={head.cy + 4.9} x2={head.cx - 7} y2={head.cy + 5.9} stroke={outlineColor} strokeWidth={0.8} />
        
        <line x1={head.cx + 2} y1={head.cy + 2.5} x2={head.cx + 7} y2={head.cy + 1.5} stroke={outlineColor} strokeWidth={0.8} />
        <line x1={head.cx + 2} y1={head.cy + 3.7} x2={head.cx + 7.5} y2={head.cy + 3.7} stroke={outlineColor} strokeWidth={0.8} />
        <line x1={head.cx + 2} y1={head.cy + 4.9} x2={head.cx + 7} y2={head.cy + 5.9} stroke={outlineColor} strokeWidth={0.8} />

        {/* Mouth */}
        <path d={`M ${head.cx - 6} ${head.cy + 3.5} Q ${head.cx} ${head.cy + 7.5} ${head.cx + 6} ${head.cy + 3.5}`} stroke={outlineColor} strokeWidth={1.2} fill="none" />
        <line x1={head.cx} y1={head.cy + 2.8} x2={head.cx} y2={head.cy + 5.5} stroke={outlineColor} strokeWidth={1} />

        {/* Bamboo Copter */}
        {hasBambooCopter && (
          <g>
            <line x1={head.cx} y1={head.cy - 11} x2={head.cx} y2={head.cy - 20} stroke="#f59e0b" strokeWidth="2.5" />
            <line x1={head.cx - 10} y1={head.cy - 20} x2={head.cx + 10} y2={head.cy - 20} stroke="#eab308" strokeWidth="3" strokeLinecap="round" className="animate-propeller-spin" style={{ transformOrigin: `${head.cx}px ${head.cy - 20}px` }} />
          </g>
        )}

        {/* Crown */}
        {hasCrown && (
          <g>
            <polygon points={`${head.cx - 6},${head.cy - 11} ${head.cx - 8},${head.cy - 19} ${head.cx - 2},${head.cy - 14} ${head.cx},${head.cy - 21} ${head.cx + 2},${head.cy - 14} ${head.cx + 8},${head.cy - 19} ${head.cx + 6},${head.cy - 11}`} fill="#f59e0b" stroke={outlineColor} strokeWidth={1.2} />
            <ellipse cx={head.cx} cy={head.cy - 5} rx={16} ry={6} fill="none" stroke="rgba(245, 158, 11, 0.4)" strokeWidth="1.5" className="animate-ping" style={{ transformOrigin: `${head.cx}px ${head.cy - 5}px` }} />
          </g>
        )}
      </svg>
    );
  };

  return (
    <div className="w-full h-screen bg-sky-100 dark:bg-slate-950/20 relative overflow-hidden flex flex-col justify-between select-none">
      
      {/* FLOATING HUD */}
      {(gameState === 'playing' || gameState === 'fighting') && (
        <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-20 pointer-events-none">
          {/* Mạng chơi & Âm nhạc */}
          <div className="flex items-center space-x-3 bg-white/80 dark:bg-slate-800/80 backdrop-blur px-3 py-2 rounded-2xl border border-border/40 pointer-events-auto shadow-sm">
            <div className="flex space-x-1.5 border-r border-slate-200 dark:border-slate-700 pr-3">
              {[1, 2, 3].map((hVal) => (
                <Heart
                  key={hVal}
                  className={`w-5 h-5 transition-all ${hVal <= hearts ? 'fill-red-500 text-red-500 animate-pulse scale-110' : 'text-slate-300'}`}
                />
              ))}
            </div>

            {/* Nút Âm nhạc */}
            <button
              onClick={() => {
                if (isMusicPlaying) {
                  stopMusic();
                } else {
                  startMusic();
                }
              }}
              className={`p-1.5 rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-1.5 ${
                isMusicPlaying 
                  ? 'bg-red-500/10 text-red-600 border border-red-500/20 shadow-[0_0_8px_rgba(239,68,68,0.25)]' 
                  : 'bg-slate-100 text-slate-500 hover:text-primary dark:bg-slate-700 dark:text-slate-300'
              }`}
              title={isMusicPlaying ? "Tắt nhạc nền" : "Bật nhạc nền"}
            >
              {isMusicPlaying ? (
                <>
                  <Volume2 className="w-4 h-4" />
                  <div className="flex items-end space-x-0.5 h-3 px-0.5 pb-0.5">
                    <div className="w-[2px] bg-red-600 rounded-full animate-bar-1" style={{ height: '30%' }} />
                    <div className="w-[2px] bg-red-600 rounded-full animate-bar-2" style={{ height: '60%' }} />
                    <div className="w-[2px] bg-red-600 rounded-full animate-bar-3" style={{ height: '45%' }} />
                  </div>
                </>
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Sức mạnh & Tiến trình */}
          <div className="flex items-center space-x-4 bg-white/80 dark:bg-slate-800/80 backdrop-blur px-4 py-2 rounded-2xl border border-border/40 pointer-events-auto shadow-sm font-black text-xs uppercase text-primary">
            <span>Đội viên: <strong className="text-blue-600 text-sm">{playerScore} XP</strong></span>
            <span className="text-slate-300">|</span>
            <span>Cấp: <strong className="text-pink-600">{getPlayerLevelAndTitle(clearedFloors.length).level} ({getPlayerLevelAndTitle(clearedFloors.length).title})</strong></span>
            <span className="text-slate-300">|</span>
            <span className="text-emerald-600">Tháp {clearedFloors.length}/{shuffledStages.length} Tầng</span>
          </div>
        </div>
      )}

      {/* VIEWPORT CUỘN NGANG THEO DÕI CAMERA */}
      <div 
        ref={viewportRef}
        className="w-full h-full relative overflow-x-auto overflow-y-hidden scroll-smooth no-scrollbar"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <style dangerouslySetInnerHTML={{__html: `
          .no-scrollbar::-webkit-scrollbar {
            display: none;
          }
          .animate-propeller-spin {
            animation: propeller-spin 0.18s linear infinite;
          }
          @keyframes propeller-spin {
            0% { transform: scaleX(1); }
            50% { transform: scaleX(0); }
            100% { transform: scaleX(1); }
          }
          .animate-walk-leg-l {
            animation: walk-leg-l 0.45s ease-in-out infinite;
          }
          .animate-walk-leg-r {
            animation: walk-leg-r 0.45s ease-in-out infinite;
          }
          @keyframes walk-leg-l {
            0%, 100% { transform: rotate(-25deg); }
            50% { transform: rotate(25deg); }
          }
          @keyframes walk-leg-r {
            0%, 100% { transform: rotate(25deg); }
            50% { transform: rotate(-25deg); }
          }
          .animate-walk-arm-l {
            animation: walk-arm-l 0.45s ease-in-out infinite;
          }
          .animate-walk-arm-r {
            animation: walk-arm-r 0.45s ease-in-out infinite;
          }
          @keyframes walk-arm-l {
            0%, 100% { transform: rotate(18deg); }
            50% { transform: rotate(-18deg); }
          }
          @keyframes walk-arm-r {
            0%, 100% { transform: rotate(-18deg); }
            50% { transform: rotate(18deg); }
          }
        `}} />
        {/* Thế giới game có chiều rộng tuyệt đối cố định để cuộn */}
        <div 
          className="h-full relative" 
          style={{ width: `${200 + towerSizes.length * 180 + 100}px` }}
        >
          {/* Mây trôi lửng lơ */}
          <div className="absolute top-16 left-8 w-16 h-7 bg-white/60 rounded-full blur-[1px] animate-clouds-move"></div>
          <div className="absolute top-24 right-16 w-20 h-8 bg-white/40 rounded-full blur-[1px] animate-clouds-move" style={{ animationDelay: '3.5s' }}></div>

          {/* THẢM CỎ XANH CHẠY DỌC ĐÁY MÀN HÌNH */}
      <div className="absolute bottom-0 left-0 w-full h-16 bg-gradient-to-t from-emerald-600 to-emerald-500 border-t-4 border-emerald-700 z-10"></div>

      {/* CĂN CỨ PHÁO ĐÀI ĐỘI VIÊN XANH (BÊN TRÁI) */}
      <div 
        className="absolute border-4 border-blue-600 bg-gradient-to-b from-blue-700 via-blue-800 to-blue-900 rounded-2xl shadow-[0_4px_20px_rgba(37,99,235,0.25),inset_-3px_-3px_10px_rgba(0,0,0,0.45),inset_3px_3px_10px_rgba(255,255,255,0.1)] z-10 animate-fade-in"
        style={{ 
          left: '40px', 
          bottom: '64px', 
          width: '90px', 
          height: '100px',
          backgroundImage: 'repeating-linear-gradient(transparent, transparent 19px, rgba(30, 58, 138, 0.25) 19px, rgba(30, 58, 138, 0.25) 20px)'
        }}
      >
        {/* Thềm đá pháo đài */}
        <div className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 w-[104%] h-2.5 bg-gradient-to-r from-blue-800 to-blue-950 border-2 border-blue-600 rounded shadow-md z-0"></div>

        {/* Răng cưa đỉnh tháp màu xanh */}
        <div className="absolute top-[-14px] left-0 w-full h-3.5 flex justify-between px-1">
          <div className="w-5.5 h-full bg-gradient-to-b from-blue-500 to-blue-600 border-t-2 border-l-2 border-r-2 border-blue-400 rounded-t-sm shadow-[inset_1px_1px_2px_rgba(255,255,255,0.15)]"></div>
          <div className="w-5.5 h-full bg-gradient-to-b from-blue-500 to-blue-600 border-t-2 border-l-2 border-r-2 border-blue-400 rounded-t-sm shadow-[inset_1px_1px_2px_rgba(255,255,255,0.15)]"></div>
          <div className="w-5.5 h-full bg-gradient-to-b from-blue-500 to-blue-600 border-t-2 border-l-2 border-r-2 border-blue-400 rounded-t-sm shadow-[inset_1px_1px_2px_rgba(255,255,255,0.15)]"></div>
        </div>
        
        {/* Cột cờ Đội vàng kim */}
        <div className="absolute top-[-36px] left-3.5 w-0.5 h-6 bg-gradient-to-b from-amber-400 to-amber-600">
          <div className="absolute top-[-3px] left-[-1.5px] w-1.5 h-1.5 rounded-full bg-amber-400"></div>
          <div className="absolute top-0 left-0.5 w-8 h-4.5 bg-red-flag border border-amber-400 rounded-sm flex items-center justify-center text-[4.5px] text-white font-extrabold rotate-6 animate-flag-wave shadow-sm">
            SẴN SÀNG
          </div>
        </div>

        {/* Cổng vòm gỗ căn cứ xanh */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-8 rounded-t-full bg-amber-900 border-2 border-blue-500 z-0 shadow-[inset_0_0_8px_rgba(0,0,0,0.8)] overflow-hidden">
          <div className="w-full h-full flex justify-around px-0.5 opacity-30">
            <div className="w-[1.5px] h-full bg-blue-300"></div>
            <div className="w-[1.5px] h-full bg-blue-300"></div>
          </div>
        </div>
      </div>

      {/* CÁC TOÀ THÁP THỬ THÁCH (TỰ ĐỘNG PHÂN BỔ) */}
      {towerSizes.map((size, tIdx) => {
        let globalStartIdx = 0;
        for (let i = 0; i < tIdx; i++) {
          globalStartIdx += towerSizes[i];
        }

        const leftPos = TOWER_X_POSITIONS[tIdx];

        return (
          <div 
            key={tIdx}
            className="absolute border-4 border-slate-500/90 rounded-2xl shadow-[inset_-3px_-3px_12px_rgba(0,0,0,0.55),inset_3px_3px_12px_rgba(255,255,255,0.06),0_8px_30px_rgba(0,0,0,0.2)] z-10 flex flex-col-reverse justify-between p-1 transition-all duration-500"
            style={{ 
              left: `${leftPos}px`, 
              bottom: '64px', 
              width: '94px', 
              height: `${size * 80 + 8}px`,
              backgroundImage: 'repeating-linear-gradient(transparent, transparent 19px, rgba(17, 24, 39, 0.22) 19px, rgba(17, 24, 39, 0.22) 20px), linear-gradient(to right, #4b5563 0%, #374151 25%, #1f2937 75%, #111827 100%)'
            }}
          >
            {/* Thềm đá nền móng dưới chân lâu đài */}
            <div className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 w-[104%] h-2.5 bg-gradient-to-r from-slate-700 via-slate-800 to-slate-900 border-2 border-slate-600 rounded shadow-md z-0"></div>

            {/* Răng cưa đỉnh tháp */}
            <div className="absolute top-[-14px] left-0 w-full h-3.5 flex justify-between px-1.5">
              <div className="w-4.5 h-full bg-gradient-to-b from-slate-500 to-slate-600 border-t-2 border-l-2 border-r-2 border-slate-400 rounded-t-sm shadow-[inset_1px_1px_2px_rgba(255,255,255,0.15)]"></div>
              <div className="w-4.5 h-full bg-gradient-to-b from-slate-500 to-slate-600 border-t-2 border-l-2 border-r-2 border-slate-400 rounded-t-sm shadow-[inset_1px_1px_2px_rgba(255,255,255,0.15)]"></div>
              <div className="w-4.5 h-full bg-gradient-to-b from-slate-500 to-slate-600 border-t-2 border-l-2 border-r-2 border-slate-400 rounded-t-sm shadow-[inset_1px_1px_2px_rgba(255,255,255,0.15)]"></div>
            </div>

            {/* Lá cờ bay trên tháp */}
            <div className="absolute top-[-34px] left-3.5 w-0.5 h-5 bg-gradient-to-b from-amber-400 to-amber-600 pointer-events-none">
              {/* Đầu tròn gậy cờ */}
              <div className="absolute top-[-3px] left-[-1.5px] w-1.5 h-1.5 rounded-full bg-amber-400"></div>
              {/* Lá cờ đỏ */}
              <div className="absolute top-0 left-0.5 w-5 h-3.5 bg-red-flag border border-yellow-400 rotate-6 rounded-xs animate-flag-wave flex items-center justify-center font-bold text-[3.5px] text-white shadow-sm" style={{ animationDelay: `${tIdx * 0.5}s` }}>
                ★
              </div>
            </div>

            {/* Cổng vòm gỗ/sắt ở đáy lâu đài */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-8 rounded-t-full bg-amber-950 border-2 border-slate-600 z-0 shadow-[inset_0_0_8px_rgba(0,0,0,0.8)] overflow-hidden">
              <div className="w-full h-full flex justify-around px-0.5 opacity-30">
                <div className="w-[1.5px] h-full bg-slate-500"></div>
                <div className="w-[1.5px] h-full bg-slate-500"></div>
                <div className="w-[1.5px] h-full bg-slate-500"></div>
              </div>
            </div>

            {/* Các tầng tháp */}
            {shuffledStages.length > 0 && Array.from({ length: size }).map((_, fIdx) => {
              const globalIdx = globalStartIdx + fIdx;
              const isCleared = clearedFloors.includes(globalIdx);
              const isActive = globalIdx === currentFloorIdx;
              const isLocked = globalIdx > currentFloorIdx;

              // Xác định style cho cửa sổ dựa trên trạng thái
              let windowStyle = "bg-slate-950/80 border-slate-800 shadow-[inset_0_0_6px_rgba(0,0,0,0.8)]";
              if (isActive) {
                windowStyle = "bg-amber-950/50 border-amber-500/80 shadow-[inset_0_0_12px_rgba(245,158,11,0.9),0_0_8px_rgba(245,158,11,0.4)]";
              } else if (isCleared) {
                windowStyle = "bg-amber-950/20 border-slate-500/60 shadow-[inset_0_0_8px_rgba(245,158,11,0.35)]";
              }

              return (
                <div 
                  key={globalIdx}
                  onClick={() => handleFloorClick(globalIdx)}
                  className={`w-full h-[76px] border-b-2 border-slate-600/35 last:border-b-0 rounded-xl relative transition-all duration-300 flex items-center justify-center cursor-pointer z-10 ${
                    isActive 
                      ? 'bg-amber-500/10 shadow-[inset_0_0_10px_rgba(245,158,11,0.15)]' 
                      : isCleared
                      ? 'bg-emerald-500/5'
                      : 'bg-slate-900/10'
                  }`}
                >
                  {/* Cửa sổ vòm đá tối màu nơi red stickman đứng */}
                  <div className={`absolute bottom-1 w-9 h-11 border-2 rounded-t-full z-0 transition-all duration-300 ${windowStyle}`}>
                    {/* Bệ gỗ chân cửa sổ */}
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-11 h-1 bg-slate-500 rounded-sm shadow-sm opacity-80"></div>
                  </div>

                  <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-black text-white absolute top-1 left-1.5 z-10 ${
                    isCleared ? 'bg-emerald-600' : isActive ? 'bg-amber-500' : 'bg-slate-500'
                  }`}>
                    {globalIdx + 1}
                  </span>
                  {isLocked && <Lock className="w-3 h-3 text-slate-500/35 z-10" />}
                  {isCleared && <Check className="w-4 h-4 text-emerald-600/60 stroke-[3] z-10" />}
                </div>
              );
            })}
          </div>
        );
      })}

      {/* VẼ KẺ ĐỊCH NGƯỜI QUE ĐỎ TẠI PHÒNG ACTIVE */}
      {gameState === 'fighting' && fightPhase !== 'victory' && shuffledStages.length > 0 && (
        <div 
          className={`absolute transition-all duration-300 z-20 ${
            fightPhase === 'knockback' ? 'translate-x-[-12px]' : ''
          }`}
          style={{ 
            left: `${getCoordinates(currentFloorIdx, 'right').x}px`, 
            bottom: `${getCoordinates(currentFloorIdx, 'right').y}px` 
          }}
        >
          {renderStickman('#ef4444', fightPhase === 'clash' ? 'hurt' : 'idle', false)}
        </div>
      )}
      {gameState === 'playing' && shuffledStages.length > 0 && (
        <div 
          className="absolute z-20 animate-pulse animate-bounce"
          style={{ 
            left: `${getCoordinates(currentFloorIdx, 'right').x}px`, 
            bottom: `${getCoordinates(currentFloorIdx, 'right').y}px` 
          }}
        >
          {renderStickman('#ef4444', 'idle', false)}
        </div>
      )}

      {/* HIỆU ỨNG VA CHẠM ĐẤM ĐÁ COMBO */}
      {gameState === 'fighting' && fightPhase === 'clash' && shuffledStages.length > 0 && (
        <div 
          className="absolute z-30 animate-ping flex flex-col items-center justify-center"
          style={{ 
            left: `${getCoordinates(currentFloorIdx, 'right').x - 12}px`, 
            bottom: `${getCoordinates(currentFloorIdx, 'right').y + 10}px` 
          }}
        >
          <svg width="45" height="45" viewBox="0 0 100 100" fill="none">
            <polygon points="50,5 60,35 90,30 65,55 80,85 50,70 20,85 35,55 10,30 40,35" fill="#f59e0b" stroke="#ef4444" strokeWidth="3.5" />
          </svg>
          <span className="absolute font-black text-white text-[9px] tracking-tighter uppercase drop-shadow-md">
            {clashText}
          </span>
        </div>
      )}

      {/* ĐIỂM CỘNG +1000 XP */}
      {gameState === 'fighting' && fightPhase === 'victory' && shuffledStages.length > 0 && (
        <div 
          className="absolute z-40 text-emerald-600 font-black text-sm tracking-tighter animate-bounce drop-shadow"
          style={{ 
            left: `${getCoordinates(currentFloorIdx, 'center').x}px`, 
            bottom: `${getCoordinates(currentFloorIdx, 'center').y + 50}px` 
          }}
        >
          +1000 XP
        </div>
      )}

      {/* QUÁI VẬT MARIO DI CHUYỂN NỀN CỎ */}
      {(transitionState === 'walking' || transitionState === 'jumping') && (() => {
        const currentTower = getTowerAndLevel(currentFloorIdx).tower;
        const nextTower = getTowerAndLevel(transitionTargetFloor).tower;
        const startX = TOWER_X_POSITIONS[currentTower] + 30;
        const endX = TOWER_X_POSITIONS[nextTower] + 30;
        const midX = (startX + endX) / 2;
        let transitionMonsterX = 0;
        if (transitionProgress < 50) {
          const progressFactor = transitionProgress / 50;
          transitionMonsterX = (endX - 20) - ((endX - 20) - midX) * progressFactor;
        } else {
          transitionMonsterX = midX;
        }
        const monsterOpacity = transitionProgress < 50 ? 1 : Math.max(0, 1 - (transitionProgress - 50) / 45);
        return renderMonster(transitionMonsterX, transitionProgress >= 50, monsterOpacity);
      })()}

      {/* BLUE CADET GLIDING CONTAINER */}
      {shuffledStages.length > 0 && (
        <div 
          className="absolute transition-all duration-500 ease-out z-30"
          style={{ 
            left: `${bluePos.x}px`, 
            bottom: `${bluePos.y}px`,
            transform: fightPhase === 'knockback' ? 'rotate(-25deg)' : 'none'
          }}
        >
          {renderStickman('#1d4ed8', bluePose, true)}
        </div>
      )}

        </div>
      </div>

      {/* MODAL CÂU HỎI TRẮC NGHIỆM TRỰC TIẾP */}
      {showQuestion && activeChallenge && (
        <div className="absolute inset-0 bg-background/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-lg bg-card border border-border/50 rounded-3xl p-5 sm:p-7 shadow-2xl animate-scale-in relative space-y-5">
            <div className="flex items-center justify-between border-b border-border/40 pb-3">
              <div className="flex items-center space-x-1.5">
                <HelpCircle className="w-5 h-5 text-amber-500" />
                <span className="text-xs sm:text-sm font-black text-primary uppercase">Câu hỏi Tầng {currentFloorIdx + 1}</span>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-xs sm:text-sm font-extrabold text-primary leading-relaxed">
                {activeChallenge.question}
              </p>

              {/* RENDER HÌNH CỜ SEMAPHORE ĐỘNG TRONG MODAL NẾU LÀ CÂU ĐỐ SEMAPHORE */}
              {activeChallenge.semaphoreLetter && (
                <div className="bg-secondary/40 border border-border/30 rounded-2xl p-4 flex flex-col items-center justify-center shadow-inner">
                  <span className="text-[8px] text-muted-foreground uppercase font-black tracking-wider mb-2">Tư thế cờ hiệu cần giải mã</span>
                  <SemaphoreCharacter
                    leftAngle={SEMAPHORE_ALPHABET[activeChallenge.semaphoreLetter][0]}
                    rightAngle={SEMAPHORE_ALPHABET[activeChallenge.semaphoreLetter][1]}
                    size={160}
                  />
                </div>
              )}

              {showHint && (
                <p className="text-[11px] text-amber-600 italic bg-amber-500/5 border border-amber-500/10 p-2.5 rounded-xl leading-normal animate-fade-in">
                  💡 {activeChallenge.hint}
                </p>
              )}
            </div>

            <div className="flex flex-col space-y-2.5">
              {activeChallenge.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAnswerSubmit(idx)}
                  className="apple-button w-full p-3.5 sm:p-4 bg-secondary/40 hover:bg-secondary/80 border border-border/50 text-left text-xs font-bold rounded-2xl transition-all flex items-start space-x-2"
                >
                  <span className="bg-primary/10 w-5 h-5 rounded-lg flex items-center justify-center text-[10px] text-primary shrink-0 font-bold">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="text-primary leading-normal">{option.text}</span>
                </button>
              ))}
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                onClick={() => setShowHint(!showHint)}
                className="text-[10px] sm:text-xs text-muted-foreground hover:text-primary transition-colors font-bold underline cursor-pointer"
              >
                {showHint ? 'Ẩn gợi ý' : 'Xem gợi ý nghi thức'}
              </button>
              <button
                onClick={() => setShowQuestion(false)}
                className="text-[10px] sm:text-xs text-red-600 hover:opacity-85 font-extrabold cursor-pointer"
              >
                Rút lui
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NOTIFICATION BỊ ĐẨY NGÃ VỀ BASE */}
      {gameState === 'fighting' && fightPhase === 'knockback' && hearts === 3 && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-50 bg-red-600 text-white font-extrabold text-xs px-6 py-3 rounded-2xl apple-shadow animate-bounce flex items-center space-x-2 border border-red-500">
          <ShieldAlert className="w-4.5 h-4.5 animate-pulse" />
          <span>Bị đẩy ngã khỏi tháp! Leo lại từ Tầng 1!</span>
        </div>
      )}

      {/* GAME OVER CARD OVERLAY */}
      {gameState === 'gameover' && (
        <div className="absolute inset-0 bg-background/90 backdrop-blur-sm z-50 flex flex-col items-center justify-center text-center p-4 animate-fade-in">
          <div className="w-full max-w-sm bg-card border border-border/50 rounded-3xl p-6 shadow-2xl space-y-6 animate-scale-in">
            <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center text-destructive mx-auto animate-pulse">
              <ShieldAlert className="w-9 h-9 animate-shake" />
            </div>
            <div>
              <h2 className="text-lg font-black text-red-600 uppercase">Thất bại rồi!</h2>
              <p className="text-xs text-muted-foreground mt-1 leading-normal max-w-xs mx-auto">
                Em đã vấp ngã quá nhiều lần. Đừng nản lòng, hãy leo lại nhé!
              </p>
            </div>
             <button
              onClick={() => {
                handleStartGame();
                if (!isMusicPlaying && !userMuted) {
                  startMusic();
                }
              }}
              className="apple-button w-full py-3.5 bg-primary text-primary-foreground font-extrabold rounded-2xl apple-shadow flex items-center justify-center space-x-1.5 cursor-pointer text-xs sm:text-sm"
            >
              <RefreshCw className="w-4 h-4" />
              <span>KHIÊU CHIẾN LẠI TỪ ĐẦU</span>
            </button>
          </div>
        </div>
      )}

      {/* TOWER COMPLETE MODAL */}
      {/* POPUP CHÚC MỪNG LÊN CẤP BẢO BỐI */}
      {levelUpInfo && (
        <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-sm bg-gradient-to-b from-slate-900 via-slate-900 to-blue-950 border-2 border-amber-500 rounded-3xl p-6 shadow-[0_0_30px_rgba(245,158,11,0.5)] text-center space-y-4 animate-scale-in">
            <span className="text-[10px] bg-amber-500/10 text-amber-500 border border-amber-500/20 px-3 py-1 rounded-full font-black uppercase tracking-wider">LÊN CẤP BẢO BỐI!</span>
            <div className="flex justify-center py-2 animate-bounce">
              <Trophy className="w-16 h-16 text-amber-400 drop-shadow-[0_0_10px_rgba(245,158,11,0.6)]" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-black text-white uppercase tracking-tight">Cấp {levelUpInfo.level}</h3>
              <p className="text-sm font-extrabold text-blue-400">{levelUpInfo.title}</p>
            </div>
            <p className="text-[11px] text-slate-300 leading-normal">
              Doraemon đã mở khóa và trang bị bảo bối mới:<br />
              <strong className="text-amber-300">
                {levelUpInfo.level === 2 && 'Chong Chóng Tre (Bay Lướt)'}
                {levelUpInfo.level === 3 && 'Đèn Pin Thu Nhỏ (Làm Yếu Quái)'}
                {levelUpInfo.level === 4 && 'Kiếm Điện Quang (Công Kích Cực Hạn)'}
                {levelUpInfo.level === 5 && 'Vương Miện Chỉ Huy (Vô Địch Thiên Hạ)'}
              </strong>
            </p>
          </div>
        </div>
      )}

      {gameState === 'complete' && (
        <div className="absolute inset-0 bg-background/90 backdrop-blur z-50 flex flex-col items-center justify-center text-center p-4 animate-fade-in">
          <div className="w-full max-w-sm bg-card border border-border/50 rounded-3xl p-6 shadow-2xl space-y-4 animate-scale-in">
            <div className="w-20 h-20 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto animate-pulse">
              <Trophy className="w-10 h-10 animate-bounce" />
            </div>
            <div>
              <h2 className="text-xl font-black text-amber-600 uppercase tracking-tight">Chiến Thắng!</h2>
              <p className="text-xs text-muted-foreground mt-1 leading-normal">
                Chúc mừng em đã chinh phục thành công cả 10 tầng lâu đài. Đang cấp phát Giấy chứng nhận!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* HOẠT ẢNH FLAGS CỜ BAY LƯỢT NHẤP NHÔ */}
      <style jsx global>{`
        @keyframes flag-wave {
          0%, 100% { transform: rotate(4deg) translateY(0); }
          50% { transform: rotate(10deg) translateY(-2px); }
        }
        .animate-flag-wave {
          animation: flag-wave 1.2s ease-in-out infinite;
        }
        @keyframes clouds-move {
          0% { transform: translateX(-10vw); }
          100% { transform: translateX(110vw); }
        }
        .animate-clouds-move {
          animation: clouds-move 35s linear infinite;
        }
        @keyframes bar-1 {
          0%, 100% { height: 30%; }
          50% { height: 100%; }
        }
        @keyframes bar-2 {
          0%, 100% { height: 50%; }
          50% { height: 90%; }
        }
        @keyframes bar-3 {
          0%, 100% { height: 40%; }
          50% { height: 80%; }
        }
        .animate-bar-1 {
          animation: bar-1 0.8s ease-in-out infinite;
        }
        .animate-bar-2 {
          animation: bar-2 0.5s ease-in-out infinite;
        }
        .animate-bar-3 {
          animation: bar-3 0.7s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};
