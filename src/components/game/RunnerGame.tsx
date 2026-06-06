'use client';

import React, { useState, useEffect } from 'react';
import { useGame } from '@/context/GameContext';
import { Heart, RefreshCw, Trophy, ShieldAlert, Swords, HelpCircle, Lock, Check, Volume2, VolumeX } from 'lucide-react';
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

const TOWER_STAGES: StageChallenge[] = (questionsData as any[]).map((q) => {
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

export const RunnerGame: React.FC = () => {
  const { completeStageWithScore, goToStage, resetGame, equippedGear } = useGame();
  const viewportRef = React.useRef<HTMLDivElement>(null);

  // Khởi chạy game ngay lập tức
  const [gameState, setGameState] = useState<'playing' | 'fighting' | 'complete' | 'gameover'>('playing');
  const [shuffledStages, setShuffledStages] = useState<StageChallenge[]>([]);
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
  const [userMuted, setUserMuted] = useState(false);

  // Trạng thái modal câu hỏi
  const [showQuestion, setShowQuestion] = useState(false);
  const [selectedOptionIdx, setSelectedOptionIdx] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);

  // Hoạt ảnh chiến đấu combo
  const [fightPhase, setFightPhase] = useState<'none' | 'dash' | 'clash' | 'victory' | 'knockback'>('none');
  const [clashText, setClashText] = useState('BINH!');

  // Tải ngẫu nhiên câu hỏi & cấu trúc tháp khi mount, dọn dẹp âm thanh khi unmount
  useEffect(() => {
    handleStartGame();
    // Đọc trạng thái tắt tiếng trước đó từ localStorage
    const savedMuted = localStorage.getItem('doi_vien_music_muted') === 'true';
    setUserMuted(savedMuted);

    return () => {
      if (musicIntervalRef.current) {
        clearInterval(musicIntervalRef.current);
      }
      if (audioCtxRef.current) {
        try {
          audioCtxRef.current.close();
        } catch (e) {}
      }
      if (effectsCtxRef.current) {
        try {
          effectsCtxRef.current.close();
        } catch (e) {}
      }
    };
  }, []);

  // Trình phát âm thanh giả lập (Reused AudioContext to prevent browser memory leaks)
  const playSound = (type: 'whistle' | 'jump' | 'hit' | 'success' | 'complete' | 'cac' | 'tung') => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      
      if (!effectsCtxRef.current) {
        effectsCtxRef.current = new AudioContextClass();
      }
      const ctx = effectsCtxRef.current;
      
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      
      const time = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'whistle') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(800, time);
        osc.frequency.setValueAtTime(950, time + 0.1);
        gain.gain.setValueAtTime(0.08, time);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.3);
        osc.start(time);
        osc.stop(time + 0.3);
      } else if (type === 'jump') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, time);
        osc.frequency.exponentialRampToValueAtTime(880, time + 0.35);
        gain.gain.setValueAtTime(0.12, time);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.35);
        osc.start(time);
        osc.stop(time + 0.35);
      } else if (type === 'hit') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, time);
        osc.frequency.linearRampToValueAtTime(70, time + 0.25);
        gain.gain.setValueAtTime(0.22, time);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.25);
        osc.start(time);
        osc.stop(time + 0.25);
      } else if (type === 'success') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, time);
        osc.frequency.setValueAtTime(659.25, time + 0.1);
        osc.frequency.setValueAtTime(783.99, time + 0.2);
        gain.gain.setValueAtTime(0.1, time);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.45);
        osc.start(time);
        osc.stop(time + 0.45);
      } else if (type === 'complete') {
        osc.type = 'sine';
        const notes = [523, 587, 659, 698, 784, 880, 988, 1046];
        notes.forEach((freq, idx) => {
          osc.frequency.setValueAtTime(freq, time + idx * 0.08);
        });
        gain.gain.setValueAtTime(0.12, time);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 1.0);
        osc.start(time);
        osc.stop(time + 1.0);
      } else if (type === 'cac') {
        // Crisp marching snare click using filtered White Noise
        const bufferSize = ctx.sampleRate * 0.08;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1200, time);
        filter.Q.setValueAtTime(3, time);
        
        const noiseGain = ctx.createGain();
        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(ctx.destination);
        
        noiseGain.gain.setValueAtTime(0.04, time);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);
        
        noise.start(time);
        noise.stop(time + 0.08);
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
    } catch (e) {}
  };

  // Bật nhạc nền hành khúc Đội TNTP Việt Nam (Cùng nhau ta đi lên)
  const startMusic = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;

      if (musicIntervalRef.current) {
        clearInterval(musicIntervalRef.current);
      }
      if (audioCtxRef.current) {
        try { audioCtxRef.current.close(); } catch (e) {}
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
      } catch (e) {}
      audioCtxRef.current = null;
    }
    setIsMusicPlaying(false);
    setUserMuted(true);
    localStorage.setItem('doi_vien_music_muted', 'true');
  };

  // Đồng bộ Stage với HUD của GameLayout
  useEffect(() => {
    if (gameState === 'playing' || gameState === 'fighting') {
      goToStage(1); // Giữ ở stage 1 khi đang chơi để không bị nhảy sang Certificate (stage 9)
    } else if (gameState === 'gameover') {
      goToStage(0);
    }
  }, [gameState]);

  // Khởi động game, tạo lâu đài ngẫu nhiên & trộn câu hỏi
  const handleStartGame = () => {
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
  };

  const activeChallenge = shuffledStages[currentFloorIdx];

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
                  setCurrentFloorIdx(prev => prev + 1);
                  setGameState('playing');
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
  const getTowerAndLevel = (globalIdx: number) => {
    let currentIdx = globalIdx;
    for (let i = 0; i < towerSizes.length; i++) {
      if (currentIdx < towerSizes[i]) {
        return { tower: i, level: currentIdx };
      }
      currentIdx -= towerSizes[i];
    }
    return { tower: 0, level: 0 };
  };

  // Tính toán tọa độ hiển thị người que tuyệt đối (X in px, Y in px) tính từ đáy cỏ
  const TOWER_X_POSITIONS = Array.from({ length: towerSizes.length }, (_, i) => 220 + i * 180);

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
  }, [currentFloorIdx, shuffledStages, towerSizes]);

  // Vị trí hiển thị Blue Cadet
  let bluePos = getCoordinates('base');
  let bluePose: 'idle' | 'punch' | 'kick' | 'victory' | 'hurt' = 'idle';

  if (gameState === 'playing') {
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
      bluePose = Math.random() > 0.5 ? 'punch' : 'kick';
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
  const renderStickman = (
    color: string, 
    pose: 'idle' | 'punch' | 'kick' | 'victory' | 'hurt' | 'flyaway', 
    isPlayer = false, 
    semaphoreAngles?: [number, number],
    size = 62
  ) => {
    const strokeWidth = 3;
    const outlineWidth = 6.5;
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
    }

    if (semaphoreAngles) {
      const armLength = 24;
      const radL = (semaphoreAngles[0] * Math.PI) / 180;
      const radR = (semaphoreAngles[1] * Math.PI) / 180;
      lHand = { x: neck.x + armLength * Math.sin(radL), y: neck.y - armLength * Math.cos(radL) };
      rHand = { x: neck.x + armLength * Math.sin(radR), y: neck.y - armLength * Math.cos(radR) };
    }

    const hasScarf = isPlayer && (equippedGear.scarf === 'scarf_silk' || clearedFloors.length > 0);
    const hasHat = isPlayer && (equippedGear.hat === 'hat_calo_gold' || clearedFloors.length > 1);
    const hasGloves = isPlayer && (equippedGear.gloves === 'gloves_white' || clearedFloors.length > 5);
    const hasShoes = isPlayer && (equippedGear.shoes === 'shoes_black' || clearedFloors.length > 7);

    return (
      <svg 
        width={size} 
        height={size * 1.08} 
        viewBox="0 0 120 130" 
        className={`transition-all duration-300 ${pose === 'flyaway' ? 'animate-spin opacity-0 scale-50' : ''}`}
      >
        {/* VẼ OUTLINE ĐƯỜNG VIỀN ĐEN BÊN DƯỚI (DÀY 6.5PX) */}
        <line x1={neck.x} y1={neck.y} x2={pelvis.x} y2={pelvis.y} stroke={outlineColor} strokeWidth={outlineWidth} strokeLinecap="round" />
        <line x1={neck.x} y1={neck.y + 5} x2={lHand.x} y2={lHand.y} stroke={outlineColor} strokeWidth={outlineWidth} strokeLinecap="round" />
        <line x1={neck.x} y1={neck.y + 5} x2={rHand.x} y2={rHand.y} stroke={outlineColor} strokeWidth={outlineWidth} strokeLinecap="round" />
        <line x1={pelvis.x} y1={pelvis.y} x2={lFoot.x} y2={lFoot.y} stroke={outlineColor} strokeWidth={outlineWidth} strokeLinecap="round" />
        <line x1={pelvis.x} y1={pelvis.y} x2={rFoot.x} y2={rFoot.y} stroke={outlineColor} strokeWidth={outlineWidth} strokeLinecap="round" />

        {/* VẼ ĐƯỜNG MÀU CHÍNH ĐÈ LÊN TRÊN (MÀU XANH/ĐỎ RỘNG 3PX) */}
        <line x1={neck.x} y1={neck.y} x2={pelvis.x} y2={pelvis.y} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
        <line x1={neck.x} y1={neck.y + 5} x2={lHand.x} y2={lHand.y} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
        <line x1={neck.x} y1={neck.y + 5} x2={rHand.x} y2={rHand.y} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
        <line x1={pelvis.x} y1={pelvis.y} x2={lFoot.x} y2={lFoot.y} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
        <line x1={pelvis.x} y1={pelvis.y} x2={rFoot.x} y2={rFoot.y} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />

        {/* Đầu Đội Viên */}
        <circle cx={head.cx} cy={head.cy} r={11} fill="#fed7aa" stroke={outlineColor} strokeWidth={3.5} />

        {/* Vẽ cờ Semaphore nếu ở câu đố Semaphore */}
        {semaphoreAngles && (
          <>
            {(() => {
              const renderFlag = (handX: number, handY: number, angleDeg: number, side: number) => {
                const rad = (angleDeg * Math.PI) / 180;
                const dx = Math.sin(rad);
                const dy = -Math.cos(rad);
                
                const px = Math.cos(rad);
                const py = Math.sin(rad);
                
                const poleLength = 22;
                const baseLength = 3;
                const flagSize = 16;
                
                const tipX = handX + poleLength * dx;
                const tipY = handY + poleLength * dy;
                
                const baseX = handX + baseLength * dx;
                const baseY = handY + baseLength * dy;
                
                const x3 = baseX + side * flagSize * px;
                const y3 = baseY + side * flagSize * py;
                const x4 = tipX + side * flagSize * px;
                const y4 = tipY + side * flagSize * py;
                
                const pointsSquare = `${baseX},${baseY} ${x3},${y3} ${x4},${y4} ${tipX},${tipY}`;
                const pointsRed = `${baseX},${baseY} ${x3},${y3} ${tipX},${tipY}`;
                const pointsYellow = `${x3},${y3} ${x4},${y4} ${tipX},${tipY}`;
                
                return (
                  <g key={side}>
                    {/* Cán cờ gỗ */}
                    <line x1={handX} y1={handY} x2={tipX} y2={tipY} stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
                    
                    {/* Hai nửa đỏ và vàng của cờ Semaphore */}
                    <polygon points={pointsRed} fill="#ef4444" />
                    <polygon points={pointsYellow} fill="#eab308" />
                    
                    {/* Viền đen bao quanh lá cờ để nhìn rõ ràng */}
                    <polygon points={pointsSquare} fill="none" stroke="#1e293b" strokeWidth="1.5" strokeLinejoin="round" />
                  </g>
                );
              };

              return (
                <>
                  {renderFlag(lHand.x, lHand.y, semaphoreAngles[0], -1)}
                  {renderFlag(rHand.x, rHand.y, semaphoreAngles[1], 1)}
                </>
              );
            })()}
          </>
        )}

        {/* Trang phục mở khóa */}
        {hasScarf && (
          <polygon points={`${neck.x-4},${neck.y+3} ${neck.x+4},${neck.y+3} ${neck.x},${neck.y+18}`} fill="#ef4444" stroke="#b91c1c" strokeWidth="1" />
        )}
        {hasHat && (
          <polygon points={`${head.cx-9},${head.cy-10} ${head.cx+9},${head.cy-11} ${head.cx+4},${head.cy-21} ${head.cx-6},${head.cy-20}`} fill="#16a34a" stroke="#fbbf24" strokeWidth="1.5" />
        )}
        {hasGloves && (
          <>
            <circle cx={lHand.x} cy={lHand.y} r={4} fill="#ffffff" stroke={outlineColor} strokeWidth="1.2" />
            <circle cx={rHand.x} cy={rHand.y} r={4} fill="#ffffff" stroke={outlineColor} strokeWidth="1.2" />
          </>
        )}
        {hasShoes && (
          <>
            <ellipse cx={lFoot.x} cy={lFoot.y} rx={5.5} ry={3} fill="#1e293b" stroke={outlineColor} strokeWidth="1.2" />
            <ellipse cx={rFoot.x} cy={rFoot.y} rx={5.5} ry={3} fill="#1e293b" stroke={outlineColor} strokeWidth="1.2" />
          </>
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
