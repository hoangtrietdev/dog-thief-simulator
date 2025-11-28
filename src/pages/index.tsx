'use client';

import { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { useGameStore } from '@/store/gameStore';
import WantedPoster from '@/components/WantedPoster';
import Shop from '@/components/Shop';

// Dynamically import GameScene to avoid SSR issues with Three.js
const GameScene = dynamic(() => import('@/components/GameScene'), {
  ssr: false,
});

export default function Home() {
  const { status, score, solanaBalance, startGame, moveLeft, moveRight, setSnaring, openShop } = useGameStore();
  const engineAudioRef = useRef<HTMLAudioElement | null>(null);
  const bgMusicRef = useRef<HTMLAudioElement | null>(null);

  // Play background music
  useEffect(() => {
    if (!bgMusicRef.current) {
      bgMusicRef.current = new Audio('/sounds/background-music.mp3');
      bgMusicRef.current.loop = true;
      bgMusicRef.current.volume = 0.2;
    }
    
    bgMusicRef.current.play().catch(() => {});
    
    return () => {
      if (bgMusicRef.current) {
        bgMusicRef.current.pause();
      }
    };
  }, []);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (status !== 'playing') return;

      switch (e.key) {
        case 'ArrowLeft':
        case 'a':
        case 'A':
          moveLeft();
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          moveRight();
          break;
        case ' ':
          e.preventDefault();
          setSnaring(true);
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        setSnaring(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [status, moveLeft, moveRight, setSnaring]);

  // Play engine sound during gameplay
  useEffect(() => {
    if (status === 'playing') {
      if (!engineAudioRef.current) {
        engineAudioRef.current = new Audio('/sounds/engine.mp3');
        engineAudioRef.current.loop = true;
        engineAudioRef.current.volume = 0.3;
      }
      engineAudioRef.current.play().catch(() => {});
    } else {
      if (engineAudioRef.current) {
        engineAudioRef.current.pause();
        engineAudioRef.current.currentTime = 0;
      }
    }
  }, [status]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-gradient-to-b from-zinc-900 to-black">
      {/* Game Canvas */}
      <div className="absolute inset-0 z-0">
        <GameScene />
      </div>

      {/* Intro Screen */}
      {status === 'intro' && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black bg-opacity-80">
          <div className="text-center px-8 max-w-2xl">
            <h1 className="text-7xl font-black text-yellow-500 mb-4 tracking-tight" style={{ textShadow: '4px 4px 0px rgba(0,0,0,0.8)' }}>
              EXCITER ESCAPE
            </h1>
            <h2 className="text-3xl font-bold text-red-600 mb-8" style={{ textShadow: '2px 2px 0px rgba(0,0,0,0.8)' }}>
              THE DOG SNATCHER
            </h2>
            
            <div className="bg-zinc-800 border-4 border-yellow-600 p-6 rounded-lg mb-8 text-left">
              <h3 className="text-xl font-bold text-yellow-400 mb-4">HOW TO PLAY:</h3>
              <ul className="text-white space-y-2">
                <li className="flex items-start">
                  <span className="text-yellow-500 mr-2">▸</span>
                  <span><strong>A/D</strong> or <strong>Arrow Keys</strong> - Switch lanes</span>
                </li>
                <li className="flex items-start">
                  <span className="text-yellow-500 mr-2">▸</span>
                  <span><strong>SPACE</strong> - Extend snare pole to catch dogs</span>
                </li>
                <li className="flex items-start">
                  <span className="text-yellow-500 mr-2">▸</span>
                  <span><strong>AVOID</strong> obstacles (chairs, farmers)</span>
                </li>
                <li className="flex items-start">
                  <span className="text-red-400 mr-2">⚠</span>
                  <span>Hit an obstacle = GAME OVER</span>
                </li>
              </ul>
            </div>

            <div className="flex gap-4 justify-center items-center">
              <button
                onClick={startGame}
                className="bg-red-700 hover:bg-red-800 text-white font-black text-2xl py-4 px-12 rounded-lg transition-all transform hover:scale-110 active:scale-95 shadow-2xl border-4 border-red-900"
              >
                🏍️ START ESCAPE 🏍️
              </button>
              
              <button
                onClick={openShop}
                className="bg-yellow-600 hover:bg-yellow-700 text-white font-black text-2xl py-4 px-12 rounded-lg transition-all transform hover:scale-110 active:scale-95 shadow-2xl border-4 border-yellow-800"
              >
                🏪 SHOP
              </button>
            </div>

            {/* Balance Display */}
            <div className="mt-6 bg-zinc-800 border-2 border-green-500 inline-block px-6 py-2 rounded-lg">
              <p className="text-green-400 text-xl font-bold">
                💰 {solanaBalance} SOL
              </p>
            </div>

            <p className="text-yellow-500 text-sm mt-4 font-bold">
              INDIE.FUN SOLANA HACKATHON
            </p>
          </div>
        </div>
      )}

      {/* Playing HUD */}
      {status === 'playing' && (
        <div className="absolute top-0 left-0 right-0 z-20 p-6">
          <div className="flex justify-between items-start">
            {/* Score */}
            <div className="bg-black bg-opacity-70 border-4 border-yellow-600 px-6 py-3 rounded-lg">
              <p className="text-yellow-500 text-sm font-bold">DOGS STOLEN</p>
              <p className="text-white text-4xl font-black">{score}</p>
            </div>

            {/* Controls Reminder */}
            <div className="bg-black bg-opacity-70 border-2 border-gray-600 px-4 py-2 rounded-lg">
              <p className="text-white text-sm">
                <span className="text-yellow-500 font-bold">A/D</span> Move • 
                <span className="text-yellow-500 font-bold"> SPACE</span> Snare
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Screen */}
      {status === 'gameover' && <WantedPoster />}

      {/* Shop Screen */}
      {status === 'shop' && <Shop />}
    </div>
  );
}
