'use client';

import React from 'react';
import { useGame } from '@/context/GameContext';
import { GameLayout } from '@/components/game/GameLayout';
import { RunnerGame } from '@/components/game/RunnerGame';
import { Certificate } from '@/components/game/Certificate';

export default function Home() {
  const { currentStage } = useGame();
  
  return (
    <>
      {currentStage === 9 ? (
        <GameLayout>
          <Certificate />
        </GameLayout>
      ) : (
        <RunnerGame />
      )}
    </>
  );
}
