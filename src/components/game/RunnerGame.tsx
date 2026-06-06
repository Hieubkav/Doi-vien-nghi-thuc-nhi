'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useGame } from '@/context/GameContext';
import { RefreshCw, Trophy, ShieldAlert, HelpCircle, Lock, Check, Volume2, VolumeX } from 'lucide-react';
import { SemaphoreCharacter } from './SemaphoreCharacter';
import questionsData from '@/data/questions.json';
import useEmblaCarousel from 'embla-carousel-react';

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
  semaphoreLetter?: string;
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
    hint: hint,
    semaphoreLetter: q.semaphoreLetter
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

  // Media query kiểm tra kích thước màn hình để phóng to trên Desktop
  const [isDesktop, setIsDesktop] = useState(false);
  const [viewportHeight, setViewportHeight] = useState(600);
  useEffect(() => {
    const update = () => {
      setIsDesktop(window.innerWidth >= 1024);
      setViewportHeight(window.innerHeight);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // Tính toán kích thước động dựa vào viewport để tháp luôn fit màn hình
  const hudHeight = 72;
  const grassHeight = isDesktop ? 72 : 60;
  const availableHeight = viewportHeight - hudHeight - grassHeight;
  const maxTowerFloors = 8;
  const floorHeight = Math.max(48, Math.min(90, Math.floor(availableHeight / maxTowerFloors)));
  // Táp rộng hơn cho đẹp mắt
  const towerWidth = isDesktop ? 130 : 100;
  const characterSize = isDesktop ? Math.min(72, floorHeight - 10) : Math.min(56, floorHeight - 10);
  const slideWidth = isDesktop ? 240 : 190;
  const baseWidth = slideWidth;

  const [gameState, setGameState] = useState<'playing' | 'fighting' | 'complete' | 'gameover'>('playing');
  const [shuffledStages, setShuffledStages] = useState<StageChallenge[]>([]);
  
  // Hoạt ảnh di chuyển giữa các tháp
  const [transitionState, setTransitionState] = useState<'none' | 'descending' | 'walking' | 'jumping' | 'climbing'>('none');
  const [transitionTargetFloor, setTransitionTargetFloor] = useState<number>(0);
  const [transitionProgress, setTransitionProgress] = useState<number>(0);

  // Hoạt ảnh bay/nhảy leo tầng cục bộ trong tháp
  const [localClimbProgress, setLocalClimbProgress] = useState<number | null>(null);
  const [prevFloorIdx, setPrevFloorIdx] = useState<number | null>(null);

  // Hiệu ứng rung màn hình
  const [isScreenShaking, setIsScreenShaking] = useState(false);

  const [levelUpInfo, setLevelUpInfo] = useState<{ show: boolean, level: number, title: string } | null>(null);
  const prevLevelRef = React.useRef<number>(1);
  const [towerSizes, setTowerSizes] = useState<number[]>([6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 8]);
  const [currentFloorIdx, setCurrentFloorIdx] = useState(0);
  const [clearedFloors, setClearedFloors] = useState<number[]>([]);
  const [playerScore, setPlayerScore] = useState(0);

  // Web Audio Contexts & Music State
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

  // Embla Carousel hook
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    containScroll: false,
    dragFree: true,
    watchSlides: false,
    watchResize: true,
    skipSnaps: false,
  });

  // (emblaScrollX đã xóa - characters được render bên trong embla__container nên tự scroll cùng camera)


  // Trạng thái modal câu hỏi
  const [showQuestion, setShowQuestion] = useState(false);
  const [selectedOptionIdx, setSelectedOptionIdx] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);

  // Hoạt ảnh chiến đấu combo
  const [fightPhase, setFightPhase] = useState<'none' | 'dash' | 'clash' | 'victory' | 'knockback'>('none');
  const [activeHitPose, setActiveHitPose] = useState<'idle' | 'punch' | 'kick' | 'victory' | 'hurt' | 'walk' | 'jump'>('idle');
  const [clashText, setClashText] = useState('BINH!');

  // Xác định tháp và tầng tương ứng từ chỉ số toàn cục (0-75)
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

  // Xác định Thế giới (1-4) của tháp hiện tại để áp dụng visual & nhạc
  const getWorld = useCallback((floorIdx: number) => {
    const { tower } = getTowerAndLevel(floorIdx);
    if (tower <= 2) return 1; // Tháp 1, 2, 3 -> Thế giới 1 (Goomba - Rừng)
    if (tower <= 5) return 2; // Tháp 4, 5, 6 -> Thế giới 2 (Koopa - Hang động)
    if (tower <= 8) return 3; // Tháp 7, 8, 9 -> Thế giới 3 (Piranha - Mây)
    return 4;                 // Tháp 10, 11 -> Thế giới 4 (Bowser - Lâu đài dung nham)
  }, [getTowerAndLevel]);

  // Tính toán tọa độ trong hệ toạ độ của embla__container (không cần trừ scroll)
  const getCoordinates = useCallback((globalIdx: number | 'base', offset: 'left' | 'right' | 'center' = 'center') => {
    const sWidth = slideWidth;
    const bWidth = baseWidth;
    const charSize = characterSize;
    const tWidth = towerWidth;
    const gHeight = grassHeight;

    if (globalIdx === 'base') {
      return { x: bWidth / 2 - charSize / 2, y: gHeight + 8 };
    }

    const { tower, level } = getTowerAndLevel(globalIdx);
    const towerX = bWidth + tower * sWidth + (sWidth - tWidth) / 2;
    const yCoord = gHeight + level * floorHeight + 10;

    let x = bWidth + tower * sWidth + sWidth / 2 - charSize / 2;
    if (offset === 'left') {
      x = towerX + (isDesktop ? 10 : 6);
    } else if (offset === 'right') {
      x = towerX + tWidth - charSize + (isDesktop ? 10 : 4);
    }

    return { x, y: yCoord };
  }, [slideWidth, baseWidth, characterSize, towerWidth, grassHeight, isDesktop, floorHeight, getTowerAndLevel]);

  // Sound effects và tổng hợp âm thanh retro Web Audio API
  const playSound = useCallback((type: 'whistle' | 'jump' | 'hit' | 'success' | 'complete' | 'cac' | 'tung') => {
    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass || userMuted) return;
      
      if (!effectsCtxRef.current) {
        effectsCtxRef.current = new AudioContextClass();
      }
      const ctx = effectsCtxRef.current;
      const time = ctx.currentTime;
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      if (type === 'whistle') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, time);
        osc.frequency.setValueAtTime(1400, time + 0.08);
        osc.frequency.setValueAtTime(1200, time + 0.16);
        gain.gain.setValueAtTime(0.08, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.35);
        osc.start(time);
        osc.stop(time + 0.35);
      } else if (type === 'jump') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(150, time);
        osc.frequency.exponentialRampToValueAtTime(800, time + 0.18);
        gain.gain.setValueAtTime(0.06, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
        osc.start(time);
        osc.stop(time + 0.18);
      } else if (type === 'hit') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, time);
        osc.frequency.linearRampToValueAtTime(40, time + 0.12);
        gain.gain.setValueAtTime(0.12, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
        osc.start(time);
        osc.stop(time + 0.12);
      } else if (type === 'success') {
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
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(600, time);
        gain.gain.setValueAtTime(0.04, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);
        osc.start(time);
        osc.stop(time + 0.08);
      } else if (type === 'tung') {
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

  // Âm thanh đấm đá ngẫu nhiên hóa tần số
  const playFightHitSound = useCallback((hitNum: number) => {
    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass || userMuted) return;
      
      if (!effectsCtxRef.current) {
        effectsCtxRef.current = new AudioContextClass();
      }
      const ctx = effectsCtxRef.current;
      const time = ctx.currentTime;
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      if (hitNum === 1) {
        osc.type = 'sawtooth';
        const startFreq = 380 + Math.random() * 180;
        osc.frequency.setValueAtTime(startFreq, time);
        osc.frequency.exponentialRampToValueAtTime(90, time + 0.15);
        gain.gain.setValueAtTime(0.12, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
        osc.start(time);
        osc.stop(time + 0.15);
      } else if (hitNum === 2) {
        osc.type = 'triangle';
        const startFreq = 140 + Math.random() * 60;
        osc.frequency.setValueAtTime(startFreq, time);
        osc.frequency.exponentialRampToValueAtTime(35, time + 0.2);
        gain.gain.setValueAtTime(0.18, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
        osc.start(time);
        osc.stop(time + 0.2);
      } else {
        osc.type = 'square';
        osc.frequency.setValueAtTime(550 + Math.random() * 100, time);
        osc.frequency.exponentialRampToValueAtTime(75, time + 0.25);
        gain.gain.setValueAtTime(0.08, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.25);
        osc.start(time);
        osc.stop(time + 0.25);
      }
    } catch {}
  }, [userMuted]);

  // Dừng phát nhạc nền
  const stopMusic = useCallback(() => {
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
  }, []);

  // Phát nhạc nền hành tiến 8-bit theo Từng Thế giới
  const startMusic = useCallback(() => {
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
      const world = getWorld(currentFloorIdx);
      
      let melodyNotes: number[] = [];
      let waveType: OscillatorType = 'sawtooth';
      let tempo = 220;
      let volumeFactor = 0.010;
      let filterFreq = 1000;
      
      if (world === 1) {
        // Cùng nhau ta đi lên hành khúc Đội
        melodyNotes = [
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
        waveType = 'sawtooth';
        tempo = 220;
        volumeFactor = 0.010;
        filterFreq = 1100;
      } else if (world === 2) {
        // Hang động: nhạc trầm lắng, vang vọng, sóng tam giác
        melodyNotes = [
          196.00, 220.00, 261.63, 0,
          196.00, 220.00, 261.63, 0,
          164.81, 174.61, 220.00, 0,
          146.83, 196.00, 130.81, 0,
          
          196.00, 220.00, 261.63, 0,
          196.00, 220.00, 261.63, 0,
          293.66, 261.63, 220.00, 196.00,
          174.61, 196.00, 220.00, 0
        ];
        waveType = 'triangle';
        tempo = 290;
        volumeFactor = 0.022;
        filterFreq = 650;
      } else if (world === 3) {
        // Mây: âm thanh cao, trong veo dạng music box, sóng sin
        melodyNotes = [
          523.25, 587.33, 659.25, 783.99,
          880.00, 783.99, 880.00, 1046.50,
          783.99, 659.25, 587.33, 659.25,
          523.25, 0, 523.25, 0,
          
          587.33, 659.25, 783.99, 880.00,
          987.77, 880.00, 987.77, 1174.66,
          880.00, 783.99, 659.25, 783.99,
          587.33, 0, 587.33, 0
        ];
        waveType = 'sine';
        tempo = 175;
        volumeFactor = 0.014;
        filterFreq = 2200;
      } else {
        // Bowser Castle: Cực kỳ căng thẳng kịch tính, sóng vuông dồn dập
        melodyNotes = [
          293.66, 293.66, 311.13, 293.66,
          349.23, 349.23, 369.99, 349.23,
          392.00, 349.23, 311.13, 293.66,
          277.18, 0, 277.18, 0,
          
          293.66, 293.66, 311.13, 293.66,
          440.00, 440.00, 466.16, 440.00,
          523.25, 440.00, 392.00, 349.23,
          329.63, 0, 329.63, 0
        ];
        waveType = 'square';
        tempo = 190;
        volumeFactor = 0.005;
        filterFreq = 800;
      }

      musicIntervalRef.current = setInterval(() => {
        if (ctx.state === 'suspended') {
          ctx.resume();
        }
        
        const time = ctx.currentTime;
        
        // Nhịp trống hành tiến
        const beatType = step % 8;
        if (beatType === 0 || beatType === 4) {
          const kickOsc = ctx.createOscillator();
          const kickGain = ctx.createGain();
          kickOsc.connect(kickGain);
          kickGain.connect(ctx.destination);
          
          kickOsc.type = 'sine';
          kickOsc.frequency.setValueAtTime(world === 4 ? 70 : 90, time);
          kickOsc.frequency.exponentialRampToValueAtTime(30, time + 0.22);
          
          kickGain.gain.setValueAtTime(0.08, time);
          kickGain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
          
          kickOsc.start(time);
          kickOsc.stop(time + 0.22);
        } else if (beatType === 2 || beatType === 6) {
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
          snareFilter.frequency.setValueAtTime(world === 2 ? 800 : 1200, time);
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
        
        // Kèn
        const noteIdx = step % melodyNotes.length;
        const freq = melodyNotes[noteIdx];
        
        if (freq > 0) {
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();
          
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          
          osc.type = waveType;
          osc.frequency.setValueAtTime(freq, time);
          
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(filterFreq, time);
          filter.Q.setValueAtTime(1, time);
          
          gain.gain.setValueAtTime(0, time);
          gain.gain.linearRampToValueAtTime(volumeFactor, time + 0.03); 
          gain.gain.exponentialRampToValueAtTime(volumeFactor * 0.5, time + 0.16); 
          gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.22); 
          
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
  }, [getWorld, currentFloorIdx]);

  // Khởi động game, tạo lâu đài ngẫu nhiên & trộn câu hỏi
  const handleStartGame = useCallback(() => {
    // 1. Phân chia ngẫu nhiên 76 tầng vào 11 tháp (tăng chiều cao tháp từ 6-8 tầng)
    const baseSizes = [6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 8];
    const shuffledSizes = baseSizes.sort(() => Math.random() - 0.5);
    setTowerSizes(shuffledSizes);

    // 2. Trộn câu hỏi
    const shuffled = [...TOWER_STAGES].sort(() => Math.random() - 0.5);
    setShuffledStages(shuffled);

    setCurrentFloorIdx(0);
    setClearedFloors([]);
    setPlayerScore(0);
    setGameState('playing');
    setFightPhase('none');
    setShowQuestion(false);
    setSelectedOptionIdx(null);
    setShowHint(false);
    playSound('whistle');
  }, [playSound]);

  // Tải game khi mount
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

  // Bật nhạc mặc định nếu không tắt thủ công (Tận dụng tương tác đầu tiên để kích hoạt)
  useEffect(() => {
    const handleFirstTouch = () => {
      if (!isMusicPlaying && !userMuted && !audioCtxRef.current && gameState === 'playing') {
        startMusic();
      }
      window.removeEventListener('click', handleFirstTouch);
      window.removeEventListener('touchstart', handleFirstTouch);
    };
    window.addEventListener('click', handleFirstTouch);
    window.addEventListener('touchstart', handleFirstTouch);
    return () => {
      window.removeEventListener('click', handleFirstTouch);
      window.removeEventListener('touchstart', handleFirstTouch);
    };
  }, [isMusicPlaying, userMuted, startMusic, gameState]);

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

  // Đồng bộ Stage với HUD
  useEffect(() => {
    if (gameState === 'playing' || gameState === 'fighting') {
      goToStage(1);
    } else if (gameState === 'gameover') {
      goToStage(0);
    }
  }, [gameState, goToStage]);

  // Vòng lặp chuyển tiếp nhảy đi bộ giữa các tháp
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

  // Embla Carousel - chỉ auto-scroll khi game thực sự tiến (transition) để không giật ngược khi user drag
  const hasMountedRef = useRef(false);
  useEffect(() => {
    if (!emblaApi || shuffledStages.length === 0) return;
    if (!hasMountedRef.current) {
      // Lần đầu: hiển thị căn cứ Doraemon (slide 0)
      hasMountedRef.current = true;
      emblaApi.scrollTo(0, true);
      return;
    }
    // Chỉ auto-scroll khi đang chuyển tháp (transition) - smooth, không immediate
    if (transitionState !== 'none') {
      const { tower } = getTowerAndLevel(transitionTargetFloor);
      emblaApi.scrollTo(tower + 1, false);
    }
  }, [emblaApi, shuffledStages.length, transitionState, transitionTargetFloor, getTowerAndLevel]);

  const activeChallenge = shuffledStages[currentFloorIdx];

  // Nhấp thách đấu tầng
  const handleFloorClick = (floorIdx: number) => {
    if (gameState !== 'playing' || fightPhase !== 'none' || transitionState !== 'none' || localClimbProgress !== null) return;
    if (floorIdx !== currentFloorIdx) return;

    if (!isMusicPlaying && !userMuted && !audioCtxRef.current) {
      startMusic();
    }

    setSelectedOptionIdx(null);
    setShowHint(false);
    setShowQuestion(true);
    playSound('whistle');
  };

  // Trả lời câu hỏi & đòn đánh va chạm ngẫu nhiên
  const handleAnswerSubmit = (optionIdx: number) => {
    if (selectedOptionIdx !== null) return;
    setSelectedOptionIdx(optionIdx);
    setShowQuestion(false);

    const option = activeChallenge.options[optionIdx];

    if (option.isCorrect) {
      // Chuẩn bị đòn combo ngẫu nhiên
      const hitCombos = [
        { text: ['BINH!', 'BỐP!', 'ĐOÀNH!'], poses: ['punch', 'kick', 'victory'] },
        { text: ['VÚT!', 'BẰNG!', 'K.O!'], poses: ['kick', 'punch', 'victory'] },
        { text: ['CHÁT!', 'BỐP!', 'POW!'], poses: ['punch', 'punch', 'victory'] },
        { text: ['SWISH!', 'SLAP!', 'SMASH!'], poses: ['kick', 'kick', 'victory'] }
      ];
      const selectedCombo = hitCombos[Math.floor(Math.random() * hitCombos.length)];

      setGameState('fighting');
      setFightPhase('dash');
      playSound('jump');

      // Lao tới mục tiêu (500ms)
      setTimeout(() => {
        setFightPhase('clash');
        setClashText(selectedCombo.text[0]);
        setActiveHitPose(selectedCombo.poses[0] as any);
        playFightHitSound(1);
        setIsScreenShaking(true);
        setTimeout(() => setIsScreenShaking(false), 180);

        // Hit 2 (sau 300ms)
        setTimeout(() => {
          setClashText(selectedCombo.text[1]);
          setActiveHitPose(selectedCombo.poses[1] as any);
          playFightHitSound(2);
          setIsScreenShaking(true);
          setTimeout(() => setIsScreenShaking(false), 180);

          // Hit 3 dứt điểm (sau 300ms)
          setTimeout(() => {
            setClashText(selectedCombo.text[2]);
            setActiveHitPose(selectedCombo.poses[2] as any);
            playFightHitSound(3);
            setIsScreenShaking(true);
            setTimeout(() => setIsScreenShaking(false), 250);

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
                    setGameState('fighting'); 
                    setTransitionTargetFloor(nextFloor);
                    setTransitionState('descending');
                  } else {
                    // Chuyển tầng mượt mà nội bộ trong tháp (không teleport)
                    setPrevFloorIdx(currentFloorIdx);
                    setLocalClimbProgress(0);
                    setGameState('fighting'); 
                    
                    let progress = 0;
                    const interval = setInterval(() => {
                      progress += 4;
                      if (progress >= 100) {
                        clearInterval(interval);
                        setLocalClimbProgress(null);
                        setPrevFloorIdx(null);
                        setCurrentFloorIdx(nextFloor);
                        setGameState('playing');
                      } else {
                        setLocalClimbProgress(progress);
                      }
                    }, 16);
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
      // TRẢ LỜI SAI: BỊ ĐẨY RƠI XUỐNG CHÂN THÁP HIỆN TẠI
      setGameState('fighting');
      setFightPhase('knockback');
      playSound('hit');

      // Tìm tầng đáy của tháp hiện tại
      const { tower } = getTowerAndLevel(currentFloorIdx);
      let bottomIdx = 0;
      for (let i = 0; i < tower; i++) {
        bottomIdx += towerSizes[i];
      }

      setTimeout(() => {
        setFightPhase('knockback'); 
        setCurrentFloorIdx(bottomIdx);
        // Reset trạng thái cleared của tháp hiện tại
        setClearedFloors(prev => prev.filter(idx => idx < bottomIdx));
        setPlayerScore(prev => Math.max(0, prev - 200)); 

        completeStageWithScore(activeChallenge.id, 200, 'C');

        setTimeout(() => {
          setFightPhase('none');
          setGameState('playing');
        }, 800);
      }, 800);
    }
  };

  // Vị trí và Pose hiển thị của Blue Cadet (Doraemon)
  let bluePos = { x: 50, y: 72 };
  let bluePose: 'idle' | 'punch' | 'kick' | 'victory' | 'hurt' | 'walk' | 'jump' = 'idle';

  if (localClimbProgress !== null && prevFloorIdx !== null) {
    const startPos = getCoordinates(prevFloorIdx, 'center');
    const endPos = getCoordinates(currentFloorIdx + 1, 'center');
    const factor = localClimbProgress / 100;
    
    const currentX = startPos.x + (endPos.x - startPos.x) * factor;
    const currentY = startPos.y + (endPos.y - startPos.y) * factor;
    bluePos = { x: currentX, y: currentY };
    
    const { level } = getPlayerLevelAndTitle(clearedFloors.length);
    bluePose = level >= 2 ? 'walk' : 'jump'; // Bay Chong chóng tre hoặc nhảy
  } else if (transitionState !== 'none') {
    if (transitionState === 'descending') {
      const currentTower = getTowerAndLevel(currentFloorIdx).tower;
      const startX = baseWidth + currentTower * slideWidth + slideWidth / 2 - characterSize / 2;
      bluePos = { x: startX, y: grassHeight + 8 };
      bluePose = 'jump';
    } else if (transitionState === 'walking') {
      const currentTower = getTowerAndLevel(currentFloorIdx).tower;
      const nextTower = getTowerAndLevel(transitionTargetFloor).tower;
      const startX = baseWidth + currentTower * slideWidth + slideWidth / 2 - characterSize / 2;
      const endX = baseWidth + nextTower * slideWidth + slideWidth / 2 - characterSize / 2;
      const currentX = startX + (endX - startX) * (transitionProgress / 100);
      bluePos = { x: currentX, y: grassHeight + 8 };
      bluePose = 'walk';
    } else if (transitionState === 'jumping') {
      const currentTower = getTowerAndLevel(currentFloorIdx).tower;
      const nextTower = getTowerAndLevel(transitionTargetFloor).tower;
      const startX = baseWidth + currentTower * slideWidth + slideWidth / 2 - characterSize / 2;
      const endX = baseWidth + nextTower * slideWidth + slideWidth / 2 - characterSize / 2;
      const currentX = startX + (endX - startX) * (transitionProgress / 100);
      const jumpProgress = (transitionProgress - 35) / 30;
      const jumpY = grassHeight + 8 + Math.sin(jumpProgress * Math.PI) * (isDesktop ? 60 : 45);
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
      bluePos = getCoordinates(currentFloorIdx, 'left');
      bluePose = activeHitPose;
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

  // Khung vẽ người que của Đội Viên (Doraemon với xương)
  const renderStickman = (
    color: string, 
    pose: 'idle' | 'punch' | 'kick' | 'victory' | 'hurt' | 'walk' | 'jump',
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
    const headColor = isPlayer ? '#1d4ed8' : '#dc2626';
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
      >
        {/* Torso Outline */}
        <line x1={neck.x} y1={neck.y} x2={pelvis.x} y2={pelvis.y} stroke={outlineColor} strokeWidth={14} strokeLinecap="round" />

        {/* Left Leg */}
        <g className={pose === 'walk' ? 'animate-walk-leg-l' : ''} style={{ transformOrigin: `${pelvis.x}px ${pelvis.y}px` }}>
          <line x1={pelvis.x} y1={pelvis.y} x2={lFoot.x} y2={lFoot.y} stroke={outlineColor} strokeWidth={outlineWidth} strokeLinecap="round" />
          <line x1={pelvis.x} y1={pelvis.y} x2={lFoot.x} y2={lFoot.y} stroke={headColor} strokeWidth={strokeWidth} strokeLinecap="round" />
          <ellipse cx={lFoot.x} cy={lFoot.y} rx={5.5} ry={4} fill="#ffffff" stroke={outlineColor} strokeWidth={1.2} />
        </g>

        {/* Right Leg */}
        <g className={pose === 'walk' ? 'animate-walk-leg-r' : ''} style={{ transformOrigin: `${pelvis.x}px ${pelvis.y}px` }}>
          <line x1={pelvis.x} y1={pelvis.y} x2={rFoot.x} y2={rFoot.y} stroke={outlineColor} strokeWidth={outlineWidth} strokeLinecap="round" />
          <line x1={pelvis.x} y1={pelvis.y} x2={rFoot.x} y2={rFoot.y} stroke={headColor} strokeWidth={strokeWidth} strokeLinecap="round" />
          <ellipse cx={rFoot.x} cy={rFoot.y} rx={5.5} ry={4} fill="#ffffff" stroke={outlineColor} strokeWidth={1.2} />
        </g>

        {/* Left Arm */}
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

        {/* Right Arm */}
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
        {pose === 'hurt' ? (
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

  // Hàm vẽ kẻ địch tùy thuộc vào Thế giới
  const renderEnemy = (
    type: 'goomba' | 'koopa' | 'piranha' | 'bowser',
    pose: 'idle' | 'hurt' | 'flyaway',
    size = 62
  ) => {
    const outlineColor = '#1e293b';

    if (type === 'goomba') {
      return (
        <svg 
          width={size} 
          height={size * 1.08} 
          viewBox="0 0 120 130"
          className={`transition-all duration-300 ${pose === 'hurt' ? 'animate-bounce' : ''} ${pose === 'flyaway' ? 'animate-spin opacity-0 scale-50' : ''}`}
        >
          {/* Head: Mushroom cap */}
          <path d="M 30 65 Q 30 20, 60 20 Q 90 20, 90 65 C 90 75, 80 80, 60 80 C 40 80, 30 75, 30 65 Z" fill="#92400e" stroke={outlineColor} strokeWidth="3.5" />
          {/* Face / Stem */}
          <path d="M 44 80 C 44 98, 76 98, 76 80 Z" fill="#fef08a" stroke={outlineColor} strokeWidth="3.5" />
          {/* Angry Eyebrows */}
          <path d="M 46 48 L 60 56 L 74 48" stroke={outlineColor} strokeWidth="5.5" strokeLinecap="round" fill="none" />
          {/* Eyes */}
          <ellipse cx="50" cy="62" rx="4.5" ry="5" fill="#ffffff" stroke={outlineColor} strokeWidth="1.5" />
          <circle cx="51" cy="62" r="2" fill="#000000" />
          <ellipse cx="70" cy="62" rx="4.5" ry="5" fill="#ffffff" stroke={outlineColor} strokeWidth="1.5" />
          <circle cx="69" cy="62" r="2" fill="#000000" />
          {/* Fangs */}
          <polygon points="46,80 50,73 54,80" fill="#ffffff" stroke={outlineColor} strokeWidth="1" />
          <polygon points="66,80 70,73 74,80" fill="#ffffff" stroke={outlineColor} strokeWidth="1" />
          {/* Feet */}
          <ellipse cx="44" cy="108" rx="14" ry="9.5" fill="#1e293b" />
          <ellipse cx="76" cy="108" rx="14" ry="9.5" fill="#1e293b" />
        </svg>
      );
    }

    if (type === 'koopa') {
      return (
        <svg 
          width={size} 
          height={size * 1.08} 
          viewBox="0 0 120 130"
          className={`transition-all duration-300 ${pose === 'hurt' ? 'animate-bounce' : ''} ${pose === 'flyaway' ? 'animate-spin opacity-0 scale-50' : ''}`}
        >
          {/* Shell on back */}
          <ellipse cx="44" cy="74" rx="18" ry="24" fill="#22c55e" stroke={outlineColor} strokeWidth="3.5" />
          <path d="M 44 50 Q 34 74 44 98 M 32 62 L 44 68 L 56 62 M 28 74 L 44 74 L 60 74 M 32 86 L 44 80 L 56 86" stroke="#15803d" strokeWidth="2.5" fill="none" />
          {/* Yellow torso */}
          <line x1="60" y1="56" x2="60" y2="90" stroke={outlineColor} strokeWidth="10" strokeLinecap="round" />
          <line x1="60" y1="56" x2="60" y2="90" stroke="#eab308" strokeWidth="6.5" strokeLinecap="round" />
          {/* Limbs */}
          <line x1="60" y1="90" x2="48" y2="120" stroke={outlineColor} strokeWidth="6" strokeLinecap="round" />
          <line x1="60" y1="90" x2="48" y2="120" stroke="#eab308" strokeWidth="3" strokeLinecap="round" />
          <line x1="60" y1="90" x2="72" y2="120" stroke={outlineColor} strokeWidth="6" strokeLinecap="round" />
          <line x1="60" y1="90" x2="72" y2="120" stroke="#eab308" strokeWidth="3" strokeLinecap="round" />
          <line x1="60" y1="62" x2="78" y2="78" stroke={outlineColor} strokeWidth="6" strokeLinecap="round" />
          <line x1="60" y1="62" x2="78" y2="78" stroke="#eab308" strokeWidth="3" strokeLinecap="round" />
          {/* Turtle head */}
          <circle cx="68" cy="38" r="12" fill="#eab308" stroke={outlineColor} strokeWidth="3" />
          <path d="M 74 40 Q 82 42 77 47 L 68 47 Z" fill="#fef08a" stroke={outlineColor} strokeWidth="2" />
          <ellipse cx="66" cy="34" rx="3.5" ry="6" fill="#ffffff" stroke={outlineColor} strokeWidth="1.2" />
          <circle cx="66" cy="34" r="1.5" fill="#000000" />
        </svg>
      );
    }

    if (type === 'piranha') {
      return (
        <svg 
          width={size} 
          height={size * 1.08} 
          viewBox="0 0 120 130"
          className={`transition-all duration-300 ${pose === 'hurt' ? 'animate-pulse' : ''} ${pose === 'flyaway' ? 'animate-spin opacity-0 scale-50' : ''}`}
        >
          {/* Green Pipe */}
          <rect x="30" y="85" width="60" height="40" fill="#15803d" stroke={outlineColor} strokeWidth="3.5" />
          <rect x="25" y="75" width="70" height="12" fill="#22c55e" stroke={outlineColor} strokeWidth="3.5" rx="2" />
          {/* Stem */}
          <path d="M 60 75 L 60 45" stroke="#15803d" strokeWidth="8" strokeLinecap="round" />
          <path d="M 60 62 Q 40 52 38 60 Q 50 68 60 62" fill="#22c55e" stroke={outlineColor} strokeWidth="2" />
          <path d="M 60 55 Q 80 45 82 53 Q 70 61 60 55" fill="#22c55e" stroke={outlineColor} strokeWidth="2" />
          {/* Red Head */}
          <circle cx="60" cy="32" r="19" fill="#ef4444" stroke={outlineColor} strokeWidth="3.5" />
          <circle cx="48" cy="22" r="3.5" fill="#ffffff" />
          <circle cx="72" cy="24" r="3" fill="#ffffff" />
          <circle cx="52" cy="42" r="2.5" fill="#ffffff" />
          {/* Mouth & Fangs */}
          <path d="M 42 32 Q 60 18 78 32 Z" fill="#ffffff" />
          <path d="M 42 32 Q 60 46 78 32 Z" fill="#ffffff" />
          <path d="M 42 32 Q 60 32 78 32" stroke={outlineColor} strokeWidth="2" />
          <polygon points="46,32 50,26 54,32" fill="#ffffff" stroke={outlineColor} strokeWidth="1" />
          <polygon points="66,32 70,26 74,32" fill="#ffffff" stroke={outlineColor} strokeWidth="1" />
          <polygon points="50,32 54,38 58,32" fill="#ffffff" stroke={outlineColor} strokeWidth="1" />
          <polygon points="62,32 66,38 70,32" fill="#ffffff" stroke={outlineColor} strokeWidth="1" />
        </svg>
      );
    }

    // Bowser
    const bowserSize = size * 1.35;
    return (
      <svg 
        width={bowserSize} 
        height={bowserSize * 1.08} 
        viewBox="0 0 120 130"
        className={`transition-all duration-300 ${pose === 'hurt' ? 'animate-bounce' : ''} ${pose === 'flyaway' ? 'animate-spin opacity-0 scale-50' : ''}`}
      >
        {/* Spiked green shell */}
        <ellipse cx="38" cy="74" rx="26" ry="34" fill="#166534" stroke={outlineColor} strokeWidth="4.5" />
        {/* Spikes */}
        <polygon points="18,60 6,62 18,68" fill="#ffffff" stroke={outlineColor} strokeWidth="1.5" />
        <polygon points="16,80 4,84 16,90" fill="#ffffff" stroke={outlineColor} strokeWidth="1.5" />
        <polygon points="26,46 14,42 26,52" fill="#ffffff" stroke={outlineColor} strokeWidth="1.5" />
        <polygon points="38,38 38,26 44,38" fill="#ffffff" stroke={outlineColor} strokeWidth="1.5" />
        {/* Body */}
        <line x1="60" y1="52" x2="60" y2="92" stroke={outlineColor} strokeWidth="18" strokeLinecap="round" />
        <line x1="60" y1="52" x2="60" y2="92" stroke="#eab308" strokeWidth="13" strokeLinecap="round" />
        <path d="M 52 60 L 68 60 M 51 70 L 69 70 M 52 80 L 68 80" stroke="#f97316" strokeWidth="3.5" strokeLinecap="round" />
        {/* Limbs */}
        <line x1="52" y1="92" x2="40" y2="120" stroke={outlineColor} strokeWidth="10" strokeLinecap="round" />
        <line x1="52" y1="92" x2="40" y2="120" stroke="#eab308" strokeWidth="6" strokeLinecap="round" />
        <line x1="68" y1="92" x2="80" y2="120" stroke={outlineColor} strokeWidth="10" strokeLinecap="round" />
        <line x1="68" y1="92" x2="80" y2="120" stroke="#eab308" strokeWidth="6" strokeLinecap="round" />
        <line x1="52" y1="58" x2="30" y2="76" stroke={outlineColor} strokeWidth="10" strokeLinecap="round" />
        <line x1="52" y1="58" x2="30" y2="76" stroke="#eab308" strokeWidth="6" strokeLinecap="round" />
        <line x1="68" y1="58" x2="90" y2="76" stroke={outlineColor} strokeWidth="10" strokeLinecap="round" />
        <line x1="68" y1="58" x2="90" y2="76" stroke="#eab308" strokeWidth="6" strokeLinecap="round" />
        {/* Spiked wristbands */}
        <circle cx="34" cy="72" r="6" fill="#1e293b" />
        <circle cx="86" cy="72" r="6" fill="#1e293b" />
        {/* Head */}
        <path d="M 52 42 Q 40 26 58 16 Q 76 26 68 42 Z" fill="#166534" stroke={outlineColor} strokeWidth="3.5" />
        <path d="M 52 42 Q 60 48 68 42 Z" fill="#eab308" />
        {/* Hair */}
        <path d="M 48 16 Q 60 -1 72 16 Z" fill="#ea580c" />
        {/* Horns */}
        <path d="M 46 22 Q 38 16 40 10 Q 44 14 50 20 Z" fill="#ffffff" stroke={outlineColor} strokeWidth="1.5" />
        <path d="M 74 22 Q 82 16 80 10 Q 76 14 70 20 Z" fill="#ffffff" stroke={outlineColor} strokeWidth="1.5" />
        {/* Eyes */}
        <circle cx="56" cy="28" r="3" fill="#ea580c" />
        <circle cx="64" cy="28" r="3" fill="#ea580c" />
        <circle cx="56" cy="28" r="1.2" fill="#000000" />
        <circle cx="64" cy="28" r="1.2" fill="#000000" />
      </svg>
    );
  };

  // Quái vật trượt thảm cỏ khi chuyển tháp
  const renderGrassMonster = (x: number, isSquished: boolean, opacity: number) => {
    return (
      <div 
        className="absolute pointer-events-none transition-all duration-75 z-20"
        style={{ 
          left: `${x}px`, 
          bottom: `${grassHeight}px`,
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

  // Render phông cảnh nền động theo thế giới
  const renderWorldScenery = () => {
    const world = getWorld(currentFloorIdx);
    
    if (world === 1) {
      // Rừng: Mây trôi, cây thông xanh
      return (
        <>
          <div className="absolute top-16 left-8 w-16 h-7 bg-white/60 rounded-full blur-[1px] animate-clouds-move"></div>
          <div className="absolute top-24 right-16 w-20 h-8 bg-white/40 rounded-full blur-[1px] animate-clouds-move" style={{ animationDelay: '3.5s' }}></div>
          <svg className="absolute bottom-16 left-12 opacity-35" width="60" height="80" viewBox="0 0 60 80">
            <polygon points="30,10 10,45 50,45" fill="#15803d" />
            <polygon points="30,30 15,65 45,65" fill="#166534" />
            <rect x="26" y="65" width="8" height="15" fill="#78350f" />
          </svg>
          <svg className="absolute bottom-16 right-24 opacity-35" width="50" height="70" viewBox="0 0 50 70">
            <polygon points="25,5 10,40 40,40" fill="#15803d" />
            <polygon points="25,25 15,55 35,55" fill="#166534" />
            <rect x="22" y="55" width="6" height="15" fill="#78350f" />
          </svg>
        </>
      );
    }
    
    if (world === 2) {
      // Hang động: Nhũ đá trần hang, pha lê lân quang lấp lánh
      return (
        <>
          <svg className="absolute top-0 left-0 w-full h-16 opacity-40" preserveAspectRatio="none">
            <polygon points="0,0 20,40 40,0 60,30 80,0 120,50 160,0 200,35 240,0 300,45 340,0 400,30 440,0" fill="#475569" />
            <polygon points="400,0 420,45 440,0 480,35 520,0 580,50 640,0 700,30 760,0 820,45 880,0" fill="#334155" />
            <polygon points="800,0 850,55 900,0 950,40 1000,0 1050,45 1100,0 1150,35 1200,0 1300,50 1400,0" fill="#475569" />
          </svg>
          <div className="absolute bottom-20 left-36 w-4 h-8 bg-cyan-400/50 rounded-full blur-[2.5px] animate-pulse"></div>
          <div className="absolute bottom-24 right-44 w-3.5 h-7 bg-purple-400/50 rounded-full blur-[2.5px] animate-pulse" style={{ animationDelay: '1.2s' }}></div>
        </>
      );
    }
    
    if (world === 3) {
      // Mây: Mây dày bồng bềnh
      return (
        <>
          <div className="absolute top-10 left-10 w-28 h-10 bg-white/85 rounded-full blur-[0.5px] animate-clouds-move"></div>
          <div className="absolute top-20 right-20 w-36 h-12 bg-white/75 rounded-full blur-[0.5px] animate-clouds-move" style={{ animationDelay: '4s' }}></div>
          <div className="absolute top-36 left-1/3 w-32 h-10 bg-white/60 rounded-full blur-[1px] animate-clouds-move" style={{ animationDelay: '8s' }}></div>
        </>
      );
    }
    
    // Bowser Castle: Thành trì dung nham, tàn lửa bay ngược dập dờn
    return (
      <>
        <svg className="absolute bottom-20 left-8 opacity-25" width="120" height="150" viewBox="0 0 120 150">
          <rect x="10" y="50" width="100" height="100" fill="#1c1917" />
          <rect x="25" y="10" width="30" height="40" fill="#1c1917" />
          <rect x="65" y="10" width="30" height="40" fill="#1c1917" />
        </svg>
        <div className="absolute bottom-24 left-1/4 w-3.5 h-3.5 bg-orange-500/80 rounded-full animate-ping" style={{ animationDuration: '2.5s' }}></div>
        <div className="absolute bottom-32 right-1/3 w-2.5 h-2.5 bg-red-500/80 rounded-full animate-ping" style={{ animationDuration: '1.8s', animationDelay: '0.8s' }}></div>
        <div className="absolute bottom-28 right-12 w-3 h-3 bg-amber-500/80 rounded-full animate-ping" style={{ animationDuration: '3s', animationDelay: '1.5s' }}></div>
      </>
    );
  };

  // Xác định màu sắc/lớp phủ nền cỏ đáy tương ứng thế giới
  const getWorldGrassClass = () => {
    const world = getWorld(currentFloorIdx);
    if (world === 1) return 'bg-gradient-to-t from-emerald-700 to-emerald-500 border-t-2 border-emerald-800';
    if (world === 2) return 'bg-gradient-to-t from-stone-800 to-stone-600 border-t-2 border-stone-900';
    if (world === 3) return 'bg-gradient-to-t from-sky-200 to-white border-t-2 border-sky-300';
    return 'bg-gradient-to-t from-zinc-900 to-zinc-700 border-t-2 border-zinc-950';
  };

  // Phân bổ style visual độc bản cho 4 bậc tháp của 4 Thế giới
  const getTowerStyles = (tIdx: number) => {
    if (tIdx <= 2) {
      // Bậc 1: Tháp lâu đài đá xám cổ điển (Goomba - Rừng)
      return {
        borderColor: 'border-slate-400/80',
        flagColor: 'bg-red-600 border-yellow-400',
        battlementColor: 'bg-gradient-to-b from-slate-400 to-slate-500 border-slate-300',
        backgroundImage: 'repeating-linear-gradient(transparent, transparent 18px, rgba(255,255,255,0.04) 18px, rgba(255,255,255,0.04) 19px), linear-gradient(160deg, #64748b 0%, #475569 40%, #334155 100%)',
        archBaseColor: 'bg-gradient-to-r from-slate-500 via-slate-600 to-slate-700 border-slate-400',
        gateColor: 'bg-amber-950 border-slate-500'
      };
    }
    if (tIdx <= 5) {
      // Bậc 2: Tháp đá rêu hang động (Koopa - Hang)
      return {
        borderColor: 'border-emerald-700/80',
        flagColor: 'bg-emerald-500 border-emerald-300',
        battlementColor: 'bg-gradient-to-b from-stone-600 to-stone-700 border-emerald-800',
        backgroundImage: 'repeating-linear-gradient(transparent, transparent 18px, rgba(21,128,61,0.1) 18px, rgba(21,128,61,0.1) 19px), linear-gradient(160deg, #1e3a2f 0%, #14291f 40%, #0a1a13 100%)',
        archBaseColor: 'bg-gradient-to-r from-stone-700 via-emerald-900 to-stone-800 border-emerald-700',
        gateColor: 'bg-stone-950 border-emerald-700'
      };
    }
    if (tIdx <= 8) {
      // Bậc 3: Tháp cẩm thạch trắng viền vàng (Piranha - Mây)
      return {
        borderColor: 'border-amber-400/90',
        flagColor: 'bg-sky-400 border-amber-300',
        battlementColor: 'bg-gradient-to-b from-slate-100 to-slate-200 border-amber-400',
        backgroundImage: 'repeating-linear-gradient(transparent, transparent 18px, rgba(251,191,36,0.15) 18px, rgba(251,191,36,0.15) 19px), linear-gradient(160deg, #f8fafc 0%, #e2e8f0 40%, #cbd5e1 100%)',
        archBaseColor: 'bg-gradient-to-r from-amber-100 via-yellow-50 to-amber-200 border-amber-400',
        gateColor: 'bg-amber-900/30 border-amber-400'
      };
    }
    // Bậc 4: Tháp obsidian dung nham (Bowser - Lâu đài lửa)
    return {
      borderColor: 'border-red-700/90',
      flagColor: 'bg-red-600 border-red-400',
      battlementColor: 'bg-gradient-to-b from-stone-800 to-stone-900 border-red-700',
      backgroundImage: 'repeating-linear-gradient(transparent, transparent 18px, rgba(220,38,38,0.15) 18px, rgba(220,38,38,0.15) 19px), linear-gradient(160deg, #1c1917 0%, #292524 40%, #0c0a09 100%)',
      archBaseColor: 'bg-gradient-to-r from-stone-900 via-red-950 to-black border-red-800',
      gateColor: 'bg-zinc-950 border-red-900'
    };
  };

  // Lấy kiểu cửa sổ vòm đá tương ứng với Thế giới
  const getWindowStyleClass = (globalIdx: number) => {
    const isCleared = clearedFloors.includes(globalIdx);
    const isActive = globalIdx === currentFloorIdx;
    const world = getWorld(globalIdx);

    if (world === 1) {
      if (isActive) return 'bg-amber-950/50 border-amber-500/80 shadow-[inset_0_0_12px_rgba(245,158,11,0.9),0_0_8px_rgba(245,158,11,0.4)]';
      if (isCleared) return 'bg-amber-950/20 border-slate-500/60 shadow-[inset_0_0_8px_rgba(245,158,11,0.35)]';
      return 'bg-slate-950/80 border-slate-800 shadow-[inset_0_0_6px_rgba(0,0,0,0.8)]';
    }
    if (world === 2) {
      if (isActive) return 'bg-cyan-950/50 border-cyan-500/80 shadow-[inset_0_0_12px_rgba(34,211,238,0.9),0_0_8px_rgba(34,211,238,0.4)]';
      if (isCleared) return 'bg-cyan-950/20 border-stone-500/60 shadow-[inset_0_0_8px_rgba(34,211,238,0.35)]';
      return 'bg-stone-950/80 border-stone-800 shadow-[inset_0_0_6px_rgba(0,0,0,0.8)]';
    }
    if (world === 3) {
      if (isActive) return 'bg-amber-950/50 border-amber-500/80 shadow-[inset_0_0_12px_rgba(245,158,11,0.9),0_0_8px_rgba(245,158,11,0.4)]';
      if (isCleared) return 'bg-amber-950/20 border-sky-600/60 shadow-[inset_0_0_8px_rgba(245,158,11,0.35)]';
      return 'bg-sky-950/40 border-sky-700/50 shadow-[inset_0_0_6px_rgba(0,0,0,0.8)]';
    }
    // World 4: Bowser Lâu đài
    if (isActive) return 'bg-red-950/60 border-red-500/80 shadow-[inset_0_0_15px_rgba(239,68,68,0.9),0_0_8px_rgba(239,68,68,0.5)]';
    if (isCleared) return 'bg-red-950/20 border-zinc-500/60 shadow-[inset_0_0_8px_rgba(239,68,68,0.35)]';
    return 'bg-zinc-950/95 border-zinc-900 shadow-[inset_0_0_6px_rgba(0,0,0,0.9)]';
  };

  // Xác định background sắc trời theo thế giới
  const getWorldSkyBackgroundClass = () => {
    const world = getWorld(currentFloorIdx);
    if (world === 1) return 'from-sky-200 to-emerald-50/50';
    if (world === 2) return 'from-slate-900 to-slate-950';
    if (world === 3) return 'from-indigo-300 via-sky-200 to-sky-100';
    return 'from-red-950 via-slate-900 to-slate-950';
  };

  return (
    <div 
      className={`w-full h-screen bg-gradient-to-b ${getWorldSkyBackgroundClass()} relative overflow-hidden flex flex-col justify-between select-none transition-all duration-700 ${
        isScreenShaking ? 'animate-screen-shake' : ''
      }`}
    >
      {/* FLOATING HUD */}
      {(gameState === 'playing' || gameState === 'fighting') && (
        <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-20 pointer-events-none">
          {/* Menu Mute & Reset */}
          <div className="flex items-center space-x-3 bg-white/80 dark:bg-slate-800/80 backdrop-blur px-3 py-2 rounded-2xl border border-border/40 pointer-events-auto shadow-sm">
            {/* Nút Chơi Lại */}
            <button
              onClick={() => {
                if (confirm("Em có muốn chơi lại game từ đầu không? Toàn bộ tháp sẽ được xếp lại!")) {
                  handleStartGame();
                }
              }}
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-600 dark:bg-slate-700 dark:hover:bg-red-950/30 dark:text-slate-300 dark:hover:text-red-400 transition-all cursor-pointer flex items-center justify-center space-x-1.5 shadow-inner"
              title="Chơi lại từ đầu"
            >
              <RefreshCw className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-tight">Chơi lại</span>
            </button>

            <span className="w-[1px] h-4 bg-slate-200 dark:bg-slate-700"></span>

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
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 bg-white/80 dark:bg-slate-800/80 backdrop-blur px-3 py-1.5 rounded-2xl border border-border/40 pointer-events-auto shadow-sm font-black text-[10px] sm:text-xs uppercase text-primary max-w-[60vw] sm:max-w-none">
            <span className="whitespace-nowrap"><strong className="text-blue-600">{playerScore} XP</strong></span>
            <span className="text-slate-300 hidden sm:inline">|</span>
            <span className="whitespace-nowrap hidden sm:inline">Cấp: <strong className="text-pink-600">{getPlayerLevelAndTitle(clearedFloors.length).level}</strong></span>
            <span className="text-slate-300">|</span>
            <span className="text-emerald-600 whitespace-nowrap">Tầng {clearedFloors.length}/{shuffledStages.length}</span>
          </div>
        </div>
      )}

      {/* CẢNH NỀN VÀ Cỏ - nằm ngoài Embla để không bị cuộn khi drag */}
      <div className="absolute inset-0 pointer-events-none z-0">
        {renderWorldScenery()}
      </div>
      {/* THẢM Cỏ TRANG TRÍ - cố định, không cuộn */}
      <div 
        className={`absolute bottom-0 left-0 w-full transition-all duration-700 z-10 pointer-events-none overflow-hidden ${getWorldGrassClass()}`}
        style={{ height: `${grassHeight}px` }}
      >
        {/* SVG cỏ + hoa theo thế giới */}
        {getWorld(currentFloorIdx) === 1 && (
          <svg className="absolute bottom-0 left-0 w-full" height={grassHeight} preserveAspectRatio="none" viewBox={`0 0 1200 ${grassHeight}`}>
            {/* Cỏ lá */}
            {[30,80,140,200,270,350,420,500,570,640,710,790,860,930,1010,1080,1150].map((x,i) => (
              <g key={i} transform={`translate(${x}, ${grassHeight})`}>
                <line x1="0" y1="0" x2="-8" y2={-18-i%5*3} stroke="#16a34a" strokeWidth="2" strokeLinecap="round"/>
                <line x1="0" y1="0" x2="0" y2={-22-i%3*4} stroke="#15803d" strokeWidth="2.5" strokeLinecap="round"/>
                <line x1="0" y1="0" x2="8" y2={-16-i%4*3} stroke="#16a34a" strokeWidth="2" strokeLinecap="round"/>
              </g>
            ))}
            {/* Hoa rừng nhỏ */}
            {[110,290,480,660,850,1030].map((x,i) => (
              <g key={i}>
                <circle cx={x} cy={grassHeight-10} r="4" fill={i%3===0?'#fbbf24':i%3===1?'#f472b6':'#a78bfa'}/>
                <line x1={x} y1={grassHeight-6} x2={x} y2={grassHeight} stroke="#15803d" strokeWidth="1.5"/>
              </g>
            ))}
            {/* Nấm màu */}
            {[60,380,720,1100].map((x,i) => (
              <g key={i}>
                <ellipse cx={x} cy={grassHeight-8} rx="7" ry="4" fill={i%2===0?'#ef4444':'#f97316'}/>
                <circle cx={x-3} cy={grassHeight-10} r="1.5" fill="white"/>
                <circle cx={x+2} cy={grassHeight-12} r="1" fill="white"/>
                <rect x={x-3} y={grassHeight-8} width="6" height="8" rx="1" fill="#fef3c7"/>
              </g>
            ))}
            {/* Đá cuội nhỏ */}
            {[170,440,760,970].map((x,i) => (
              <ellipse key={i} cx={x} cy={grassHeight-3} rx={5+i%3*2} ry="3" fill="#94a3b8" opacity="0.5"/>
            ))}
          </svg>
        )}
        {getWorld(currentFloorIdx) === 2 && (
          <svg className="absolute bottom-0 left-0 w-full" height={grassHeight} preserveAspectRatio="none" viewBox={`0 0 1200 ${grassHeight}`}>
            {/* Đá hộc */}
            {[40,120,220,350,480,610,730,860,980,1100].map((x,i) => (
              <ellipse key={i} cx={x} cy={grassHeight-4} rx={12+i%4*5} ry={5+i%3*2} fill={i%2===0?'#44403c':'#57534e'} opacity="0.8"/>
            ))}
            {/* Thạch nhũ */}
            {[80,250,500,700,900,1080].map((x,i) => (
              <g key={i}>
                <polygon points={`${x},${grassHeight-22-i%4*5} ${x-6},${grassHeight} ${x+6},${grassHeight}`} fill={i%2===0?'#6b7280':'#52525b'} opacity="0.9"/>
              </g>
            ))}
            {/* Rêu xanh nhỏ */}
            {[160,380,600,820,1020].map((x,i) => (
              <g key={i}>
                <circle cx={x} cy={grassHeight-8} r="5" fill="#166534" opacity="0.6"/>
                <circle cx={x+8} cy={grassHeight-5} r="3" fill="#15803d" opacity="0.5"/>
              </g>
            ))}
          </svg>
        )}
        {getWorld(currentFloorIdx) === 3 && (
          <svg className="absolute bottom-0 left-0 w-full" height={grassHeight} preserveAspectRatio="none" viewBox={`0 0 1200 ${grassHeight}`}>
            {/* Mây nhỏ trên mặt đất */}
            {[60,200,380,550,730,900,1080].map((x,i) => (
              <g key={i} opacity="0.7">
                <ellipse cx={x} cy={grassHeight-12-i%3*4} rx={20+i%3*8} ry="8" fill="white"/>
                <ellipse cx={x-10} cy={grassHeight-10-i%3*4} rx="12" ry="7" fill="white"/>
                <ellipse cx={x+12} cy={grassHeight-10-i%3*4} rx="10" ry="6" fill="white"/>
              </g>
            ))}
            {/* Tinh thể vàng */}
            {[130,320,560,780,1010].map((x,i) => (
              <g key={i}>
                <polygon points={`${x},${grassHeight-20} ${x-5},${grassHeight-8} ${x+5},${grassHeight-8}`} fill="#fbbf24" opacity="0.8"/>
                <polygon points={`${x},${grassHeight-8} ${x-5},${grassHeight-20} ${x+5},${grassHeight-20}`} fill="#f59e0b" opacity="0.6"/>
              </g>
            ))}
          </svg>
        )}
        {getWorld(currentFloorIdx) === 4 && (
          <svg className="absolute bottom-0 left-0 w-full" height={grassHeight} preserveAspectRatio="none" viewBox={`0 0 1200 ${grassHeight}`}>
            {/* Đá obsidian */}
            {[30,110,210,330,460,590,720,850,970,1090].map((x,i) => (
              <polygon key={i} points={`${x-10},${grassHeight} ${x},${grassHeight-16-i%4*6} ${x+10},${grassHeight}`} fill={i%2===0?'#1c1917':'#292524'} opacity="0.9"/>
            ))}
            {/* Đốm lửa/dung nậm */}
            {[70,280,500,720,960].map((x,i) => (
              <g key={i}>
                <ellipse cx={x} cy={grassHeight-4} rx="8" ry="4" fill="#dc2626" opacity="0.7"/>
                <ellipse cx={x} cy={grassHeight-6} rx="4" ry="3" fill="#f97316" opacity="0.8"/>
                <ellipse cx={x} cy={grassHeight-8} rx="2" ry="2" fill="#fbbf24" opacity="0.9"/>
              </g>
            ))}
            {/* Tia lửa nhỏ */}
            {[150,390,630,870,1100].map((x,i) => (
              <g key={i} className="animate-ping" style={{animationDuration:`${1.5+i*0.3}s`}}>
                <circle cx={x} cy={grassHeight-10} r="2" fill="#f97316" opacity="0.6"/>
              </g>
            ))}
          </svg>
        )}
      </div>

      {/* EMBLA VIEWPORT CUỖN NGANG THEO DÕI CAMERA */}
      <div 
        ref={emblaRef}
        className="absolute inset-0 overflow-hidden cursor-grab active:cursor-grabbing select-none z-5"
      >

        {/* Embla Container chứa slides */}
        <div 
          className="embla__container flex h-full relative" 
          style={{ width: `${slideWidth + towerSizes.length * slideWidth}px` }}
        >
          {/* SLIDE 0: CĂN CỨ PHÁO ĐÀI ĐỘI VIÊN XANH (BÊN TRÁI) */}
          <div 
            className="embla__slide shrink-0 flex items-end justify-center relative" 
            style={{ width: `${slideWidth}px`, paddingBottom: `${grassHeight}px` }}
          >
            <div 
              className="border-4 border-blue-600 bg-gradient-to-b from-blue-700 via-blue-800 to-blue-900 rounded-2xl shadow-[0_4px_20px_rgba(37,99,235,0.25),inset_-3px_-3px_10px_rgba(0,0,0,0.45),inset_3px_3px_10px_rgba(255,255,255,0.1)] z-10 animate-fade-in relative"
              style={{ 
                width: '90px', 
                height: '100px',
                backgroundImage: 'repeating-linear-gradient(transparent, transparent 19px, rgba(30, 58, 138, 0.25) 19px, rgba(30, 58, 138, 0.25) 20px)'
              }}
            >
              <div className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 w-[104%] h-2.5 bg-gradient-to-r from-blue-800 to-blue-950 border-2 border-blue-600 rounded shadow-md z-0"></div>

              <div className="absolute top-[-14px] left-0 w-full h-3.5 flex justify-between px-1">
                <div className="w-5.5 h-full bg-gradient-to-b from-blue-500 to-blue-600 border-t-2 border-l-2 border-r-2 border-blue-400 rounded-t-sm shadow-[inset_1px_1px_2px_rgba(255,255,255,0.15)]"></div>
                <div className="w-5.5 h-full bg-gradient-to-b from-blue-500 to-blue-600 border-t-2 border-l-2 border-r-2 border-blue-400 rounded-t-sm shadow-[inset_1px_1px_2px_rgba(255,255,255,0.15)]"></div>
                <div className="w-5.5 h-full bg-gradient-to-b from-blue-500 to-blue-600 border-t-2 border-l-2 border-r-2 border-blue-400 rounded-t-sm shadow-[inset_1px_1px_2px_rgba(255,255,255,0.15)]"></div>
              </div>
              
              <div className="absolute top-[-36px] left-3.5 w-0.5 h-6 bg-gradient-to-b from-amber-400 to-amber-600">
                <div className="absolute top-[-3px] left-[-1.5px] w-1.5 h-1.5 rounded-full bg-amber-400"></div>
                <div className="absolute top-0 left-0.5 w-8 h-4.5 bg-red-600 border border-amber-400 rounded-sm flex items-center justify-center text-[4.5px] text-white font-extrabold rotate-6 animate-flag-wave shadow-sm">
                  SẴN SÀNG
                </div>
              </div>

              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-8 rounded-t-full bg-amber-900 border-2 border-blue-500 z-0 shadow-[inset_0_0_8px_rgba(0,0,0,0.8)] overflow-hidden">
                <div className="w-full h-full flex justify-around px-0.5 opacity-30">
                  <div className="w-[1.5px] h-full bg-blue-300"></div>
                  <div className="w-[1.5px] h-full bg-blue-300"></div>
                </div>
              </div>
            </div>
          </div>

          {/* SLIDES 1..11: CÁC TOÀ THÁP THỬ THÁCH */}
          {towerSizes.map((size, tIdx) => {
            let globalStartIdx = 0;
            for (let i = 0; i < tIdx; i++) {
              globalStartIdx += towerSizes[i];
            }

            const styles = getTowerStyles(tIdx);

            return (
              <div 
                key={tIdx}
                className="embla__slide shrink-0 flex items-end justify-center relative" 
                style={{ width: `${slideWidth}px`, paddingBottom: `${grassHeight}px` }}
              >
                {/* THÂN THÁP - phải có relative để absolute children position đúng */}
                <div 
                  className={`relative border-4 ${styles.borderColor} rounded-2xl shadow-[inset_-3px_-3px_12px_rgba(0,0,0,0.55),inset_3px_3px_12px_rgba(255,255,255,0.06),0_8px_30px_rgba(0,0,0,0.2)] z-10 flex flex-col-reverse p-1 transition-all duration-500 overflow-visible`}
                  style={{ 
                    width: `${towerWidth}px`, 
                    height: `${size * floorHeight}px`,
                    backgroundImage: styles.backgroundImage
                  }}
                >
                  {/* Thềm đế tháp */}
                  <div className={`absolute bottom-[-5px] left-1/2 -translate-x-1/2 border-2 rounded-sm shadow-md z-20 ${styles.archBaseColor}`}
                    style={{ width: `${towerWidth + 8}px`, height: '6px' }}
                  />

                  {/* Răng cưa đỉnh tháp - màu theo thế giới */}
                  <div className="absolute top-[-14px] left-0 w-full h-3.5 flex justify-between px-2">
                    {[0,1,2,3].map(i => (
                      <div key={i} className={`h-full border-t-2 border-l-2 border-r-2 rounded-t-sm shadow-[inset_1px_1px_2px_rgba(255,255,255,0.15)] ${styles.battlementColor}`}
                           style={{ width: `${Math.floor(towerWidth / 5) - 2}px` }} />
                    ))}
                  </div>

                  {/* Lá cờ Việt Nam bay */}
                  <div className="absolute top-[-36px] left-3 w-0.5 h-6 bg-gradient-to-b from-amber-400 to-amber-600 pointer-events-none">
                    <div className="absolute top-[-3px] left-[-1.5px] w-1.5 h-1.5 rounded-full bg-amber-400" />
                    {/* Cờ đỏ sao vàng Việt Nam */}
                    <svg className="absolute top-0 left-0.5 animate-flag-wave" style={{ animationDelay: `${tIdx * 0.5}s`, width: '28px', height: '18px', transformOrigin: 'left center' }} viewBox="0 0 3 2">
                      <rect width="3" height="2" fill="#DA251D" />
                      <polygon points="1.5,0.3 1.65,0.75 2.1,0.75 1.73,1.0 1.87,1.45 1.5,1.2 1.13,1.45 1.27,1.0 0.9,0.75 1.35,0.75" fill="#FFFF00" />
                    </svg>
                  </div>

                  {/* Cổng vòm ở đáy tháp - width khớp tháp */}
                  <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 rounded-t-full border-2 z-20 shadow-[inset_0_0_10px_rgba(0,0,0,0.85)] overflow-hidden ${styles.gateColor}`}
                    style={{ width: `${Math.floor(towerWidth * 0.52)}px`, height: `${Math.floor(towerWidth * 0.42)}px` }}>
                    <div className="w-full h-full flex justify-around px-1 opacity-25">
                      <div className="w-px h-full bg-slate-300" />
                      <div className="w-px h-full bg-slate-300" />
                    </div>
                  </div>

                  {/* Các tầng tháp */}
                  {shuffledStages.length > 0 && Array.from({ length: size }).map((_, fIdx) => {
                    const globalIdx = globalStartIdx + fIdx;
                    const isCleared = clearedFloors.includes(globalIdx);
                    const isActive = globalIdx === currentFloorIdx;
                    const isLocked = globalIdx > currentFloorIdx;

                    const windowClass = getWindowStyleClass(globalIdx);
                    const winW = isDesktop ? 44 : 34;
                    const winH = isDesktop ? 54 : 42;

                    return (
                      <div 
                        key={globalIdx}
                        onClick={() => handleFloorClick(globalIdx)}
                        className={`w-full border-b border-white/5 last:border-b-0 relative transition-all duration-300 flex items-center justify-center cursor-pointer z-10 pointer-events-auto shrink-0`}
                        style={{ height: `${floorHeight}px` }}
                      >
                        {/* Cửa sổ vòm */}
                        <div className={`absolute bottom-2 border-2 rounded-t-full z-0 transition-all duration-300 ${windowClass}`}
                             style={{ width: `${winW}px`, height: `${winH}px` }}>
                          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-1 bg-black/30 rounded-sm" />
                        </div>

                        <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-black text-white absolute top-1 left-1.5 z-10 ${
                          isCleared ? 'bg-emerald-500' : isActive ? 'bg-amber-400' : 'bg-slate-500/70'
                        }`}>
                          {globalIdx + 1}
                        </span>
                        {isLocked && <Lock className="w-3 h-3 text-white/20 z-10" />}
                        {isCleared && <Check className="w-4 h-4 text-emerald-400/80 stroke-[3] z-10" />}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
          {/* NHÂN VẬT VÀ HIỆU ỨNG - nằm bên trong embla__container để tự cuộn theo camera */}

          {/* KẾ đỊch phản diện Mario - fighting */}
          {gameState === 'fighting' && fightPhase !== 'victory' && shuffledStages.length > 0 && (
            <div 
              className={`absolute transition-all duration-300 z-20 pointer-events-none ${
                fightPhase === 'knockback' ? 'translate-x-[-12px]' : ''
              }`}
              style={{ 
                left: `${getCoordinates(currentFloorIdx, 'right').x}px`, 
                bottom: `${getCoordinates(currentFloorIdx, 'right').y}px` 
              }}
            >
              {renderEnemy(
                getWorld(currentFloorIdx) === 1 ? 'goomba' : getWorld(currentFloorIdx) === 2 ? 'koopa' : getWorld(currentFloorIdx) === 3 ? 'piranha' : 'bowser',
                fightPhase === 'clash' ? 'hurt' : 'idle',
                characterSize
              )}
            </div>
          )}

          {/* KẾ đỊch phản diện Mario - idle/playing */}
          {gameState === 'playing' && shuffledStages.length > 0 && (
            <div 
              className="absolute z-20 animate-pulse animate-bounce pointer-events-none"
              style={{ 
                left: `${getCoordinates(currentFloorIdx, 'right').x}px`, 
                bottom: `${getCoordinates(currentFloorIdx, 'right').y}px` 
              }}
            >
              {renderEnemy(
                getWorld(currentFloorIdx) === 1 ? 'goomba' : getWorld(currentFloorIdx) === 2 ? 'koopa' : getWorld(currentFloorIdx) === 3 ? 'piranha' : 'bowser',
                'idle',
                characterSize
              )}
            </div>
          )}

          {/* Hiệu ứng va chạm BINH! */}
          {gameState === 'fighting' && fightPhase === 'clash' && shuffledStages.length > 0 && (
            <div 
              className="absolute z-30 animate-ping flex flex-col items-center justify-center pointer-events-none"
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

          {/* Điểm cộng +1000 XP */}
          {gameState === 'fighting' && fightPhase === 'victory' && shuffledStages.length > 0 && (
            <div 
              className="absolute z-40 text-emerald-400 font-black text-sm tracking-tighter animate-bounce drop-shadow-lg pointer-events-none"
              style={{ 
                left: `${getCoordinates(currentFloorIdx, 'center').x}px`, 
                bottom: `${getCoordinates(currentFloorIdx, 'center').y + 50}px` 
              }}
            >
              +1000 XP ⚡
            </div>
          )}

          {/* Quái vật di chuyển khi chuyển tháp */}
          {(transitionState === 'walking' || transitionState === 'jumping') && (() => {
            const currentTower = getTowerAndLevel(currentFloorIdx).tower;
            const nextTower = getTowerAndLevel(transitionTargetFloor).tower;
            const startX = baseWidth + currentTower * slideWidth + slideWidth / 2 - characterSize / 2;
            const endX = baseWidth + nextTower * slideWidth + slideWidth / 2 - characterSize / 2;
            const midX = (startX + endX) / 2;
            let transitionMonsterX = 0;
            if (transitionProgress < 50) {
              const progressFactor = transitionProgress / 50;
              transitionMonsterX = (endX - 20) - ((endX - 20) - midX) * progressFactor;
            } else {
              transitionMonsterX = midX;
            }
            const monsterOpacity = transitionProgress < 50 ? 1 : Math.max(0, 1 - (transitionProgress - 50) / 45);
            return renderGrassMonster(transitionMonsterX, transitionProgress >= 50, monsterOpacity);
          })()}

          {/* NHÂN VẬT CHÍNH (Blue Cadet) */}
          {shuffledStages.length > 0 && (
            <div 
              className="absolute transition-all duration-500 ease-out z-30 pointer-events-none"
              style={{ 
                left: `${bluePos.x}px`, 
                bottom: `${bluePos.y}px`,
                transform: fightPhase === 'knockback' ? 'rotate(-25deg)' : 'none'
              }}
            >
              {renderStickman('#1d4ed8', bluePose, true, undefined, characterSize)}
            </div>
          )}
        </div>{/* end embla__container */}
      </div>{/* end emblaRef viewport */}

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

      {/* NOTIFICATION BỊ ĐẨY NGÃ VỀ CHÂN THÁP */}
      {gameState === 'fighting' && fightPhase === 'knockback' && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-50 bg-red-600 text-white font-extrabold text-xs px-6 py-3 rounded-2xl apple-shadow animate-bounce flex items-center space-x-2 border border-red-500">
          <ShieldAlert className="w-4.5 h-4.5 animate-pulse" />
          <span>Bị đẩy ngã xuống chân tháp hiện tại! Cố lên nhé!</span>
        </div>
      )}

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

      {/* GAME OVER CARD OVERLAY */}
      {gameState === 'gameover' && (
        <div className="absolute inset-0 bg-background/90 backdrop-blur-sm z-50 flex flex-col items-center justify-center text-center p-4 animate-fade-in">
          <div className="w-full max-w-sm bg-card border border-border/50 rounded-3xl p-6 shadow-2xl space-y-6 animate-scale-in">
            <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center text-destructive mx-auto animate-pulse">
              <ShieldAlert className="w-9 h-9" />
            </div>
            <div>
              <h2 className="text-lg font-black text-red-600 uppercase">Thất bại rồi!</h2>
              <p className="text-xs text-muted-foreground mt-1 leading-normal max-w-xs mx-auto">
                Hãy chuẩn bị kỹ lưỡng và khiếu chiến lại từ đầu nhé!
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

      {/* TOWER COMPLETE OVERLAY */}
      {gameState === 'complete' && (
        <div className="absolute inset-0 bg-background/90 backdrop-blur z-50 flex flex-col items-center justify-center text-center p-4 animate-fade-in">
          <div className="w-full max-w-sm bg-card border border-border/50 rounded-3xl p-6 shadow-2xl space-y-4 animate-scale-in">
            <div className="w-20 h-20 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto animate-pulse">
              <Trophy className="w-10 h-10 animate-bounce" />
            </div>
            <div>
              <h2 className="text-xl font-black text-amber-600 uppercase tracking-tight">Chiến Thắng!</h2>
              <p className="text-xs text-muted-foreground mt-1 leading-normal">
                Chúc mừng em đã chinh phục thành công cả 11 tháp nghi thức. Đang cấp phát Giấy chứng nhận!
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
          0% { transform: translateX(-15vw); }
          100% { transform: translateX(115vw); }
        }
        .animate-clouds-move {
          animation: clouds-move 45s linear infinite;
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
        @keyframes propeller-spin {
          0% { transform: scaleX(1); }
          50% { transform: scaleX(0); }
          100% { transform: scaleX(1); }
        }
        .animate-propeller-spin {
          animation: propeller-spin 0.15s linear infinite;
        }
        @keyframes walk-leg-l {
          0%, 100% { transform: rotate(-28deg); }
          50% { transform: rotate(28deg); }
        }
        @keyframes walk-leg-r {
          0%, 100% { transform: rotate(28deg); }
          50% { transform: rotate(-28deg); }
        }
        .animate-walk-leg-l {
          animation: walk-leg-l 0.4s ease-in-out infinite;
        }
        .animate-walk-leg-r {
          animation: walk-leg-r 0.4s ease-in-out infinite;
        }
        @keyframes walk-arm-l {
          0%, 100% { transform: rotate(22deg); }
          50% { transform: rotate(-22deg); }
        }
        @keyframes walk-arm-r {
          0%, 100% { transform: rotate(-22deg); }
          50% { transform: rotate(22deg); }
        }
        .animate-walk-arm-l {
          animation: walk-arm-l 0.4s ease-in-out infinite;
        }
        .animate-walk-arm-r {
          animation: walk-arm-r 0.4s ease-in-out infinite;
        }
        @keyframes screen-shake {
          0%, 100% { transform: translate(0, 0); }
          10%, 30%, 50%, 70%, 90% { transform: translate(-3px, -1px); }
          20%, 40%, 60%, 80% { transform: translate(3px, 1px); }
        }
        .animate-screen-shake {
          animation: screen-shake 0.3s ease-in-out;
        }
        .animate-spin-slow {
          animation: spin 3s linear infinite;
        }
        .embla__slide {
          transform: translate3d(0, 0, 0);
        }
      `}</style>
    </div>
  );
};
