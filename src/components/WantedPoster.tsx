'use client';

import { useEffect, useRef, useState } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Transaction, TransactionInstruction, PublicKey } from '@solana/web3.js';
import { useGameStore, getNextMilestone } from '@/store/gameStore';

export default function WantedPoster() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { score, mintedMilestones, resetGame, addMintedMilestone, addSolanaBalance } = useGameStore();
  const { publicKey, sendTransaction } = useWallet();
  const { connection } = useConnection();
  const [isMinting, setIsMinting] = useState(false);
  const [mintSuccess, setMintSuccess] = useState(false);
  const [txSignature, setTxSignature] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  
  const nextMilestone = getNextMilestone(score, mintedMilestones);
  const canMint = nextMilestone !== null;

  // Draw the wanted poster on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Load the wanted poster background
    const img = new Image();
    img.src = '/images/wanted.png';
    
    img.onload = () => {
      // Draw background
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // Set text styles
      ctx.textAlign = 'center';
      ctx.fillStyle = '#1a1a1a';
      ctx.strokeStyle = '#000';
      
      // Draw "WANTED" header
      ctx.font = 'bold 48px serif';
      ctx.fillText('WANTED', canvas.width / 2, 80);
      
      // Draw "DEAD OR ALIVE"
      ctx.font = 'bold 32px serif';
      ctx.fillText('DEAD OR ALIVE', canvas.width / 2, 130);

      // Draw crime description
      ctx.font = '24px serif';
      ctx.fillText('DOG THIEF', canvas.width / 2, 200);
      
      // Draw score (main focus)
      ctx.font = 'bold 72px serif';
      ctx.fillStyle = '#8B0000';
      ctx.fillText(`${score}`, canvas.width / 2, 300);
      
      ctx.font = '28px serif';
      ctx.fillStyle = '#1a1a1a';
      ctx.fillText('DOGS STOLEN', canvas.width / 2, 340);

      // Draw footer
      ctx.font = 'italic 20px serif';
      ctx.fillText('Exciter Escape', canvas.width / 2, 420);
    };

    img.onerror = () => {
      // Fallback if image doesn't load
      ctx.fillStyle = '#f4e4c1';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.textAlign = 'center';
      ctx.fillStyle = '#1a1a1a';
      ctx.font = 'bold 48px serif';
      ctx.fillText('WANTED', canvas.width / 2, 80);
      ctx.font = 'bold 32px serif';
      ctx.fillText('DEAD OR ALIVE', canvas.width / 2, 130);
      ctx.font = '24px serif';
      ctx.fillText('DOG THIEF', canvas.width / 2, 200);
      ctx.font = 'bold 72px serif';
      ctx.fillStyle = '#8B0000';
      ctx.fillText(`${score}`, canvas.width / 2, 300);
      ctx.font = '28px serif';
      ctx.fillStyle = '#1a1a1a';
      ctx.fillText('DOGS STOLEN', canvas.width / 2, 340);
    };
  }, [score]);

  // Mint the milestone on-chain
  const handleMint = async () => {
    if (!publicKey) {
      setErrorMessage('Please connect your wallet first!');
      return;
    }

    if (!nextMilestone) {
      setErrorMessage('No milestone available to mint!');
      return;
    }

    setIsMinting(true);
    setMintSuccess(false);
    setErrorMessage('');

    try {
      // Create a memo instruction with the milestone
      const memoText = `Exciter Escape Milestone ${nextMilestone}: ${score} dogs`;
      const memoProgramId = new PublicKey('MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr');
      
      const memoInstruction = new TransactionInstruction({
        keys: [],
        programId: memoProgramId,
        data: Buffer.from(memoText, 'utf-8'),
      });

      // Create transaction
      const transaction = new Transaction().add(memoInstruction);

      // Send transaction
      const signature = await sendTransaction(transaction, connection);
      
      // Wait for confirmation
      await connection.confirmTransaction(signature, 'confirmed');

      // Award Solana balance based on milestone
      addMintedMilestone(nextMilestone);
      addSolanaBalance(nextMilestone); // Award SOL equal to milestone value

      setMintSuccess(true);
      setTxSignature(signature);
      
      console.log(`Milestone ${nextMilestone} minted! Awarded ${nextMilestone} SOL. Signature:`, signature);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error('Minting failed:', error);
      
      // Check if user rejected/cancelled the transaction
      if (error?.message?.includes('User rejected') || 
          error?.message?.includes('User denied') ||
          error?.message?.includes('rejected') ||
          error?.code === 4001 ||
          error?.code === -32603) {
        setErrorMessage('❌ Transaction cancelled. You rejected the mint request.');
      } else if (error?.message?.includes('insufficient')) {
        setErrorMessage('❌ Insufficient SOL balance. Get some from the Solana faucet!');
      } else {
        setErrorMessage('❌ Transaction failed. Please try again.');
      }
    } finally {
      setIsMinting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center p-4">
      <div className="bg-gradient-to-b from-zinc-800 to-zinc-900 p-8 rounded-lg shadow-2xl max-w-lg w-full border-4 border-yellow-600">
        {/* Canvas with wanted poster */}
        <canvas
          ref={canvasRef}
          width={500}
          height={450}
          className="w-full mb-6 rounded shadow-lg"
        />

        {/* Wallet connection */}
        <div className="flex justify-center mb-4">
          <WalletMultiButton className="!bg-yellow-600 hover:!bg-yellow-700 !rounded-lg !font-bold" />
        </div>

        {/* Milestone info */}
        <div className="mb-4 text-center">
          {nextMilestone ? (
            <>
              <p className="text-yellow-500 font-bold text-lg">
                🎯 Milestone Reached: {nextMilestone} Dogs!
              </p>
              <p className="text-green-400 text-sm mt-1">
                Mint to earn {nextMilestone} SOL for the shop
              </p>
            </>
          ) : (
            <p className="text-red-400 font-bold text-lg">
              ⚠️ No new milestone reached
            </p>
          )}
          {mintedMilestones.length > 0 && (
            <p className="text-gray-400 text-sm mt-2">
              Completed milestones: {mintedMilestones.join(', ')}
            </p>
          )}
        </div>

        {/* Mint button */}
        {publicKey && !mintSuccess && (
          <button
            onClick={handleMint}
            disabled={isMinting || !canMint}
            className="w-full bg-red-700 hover:bg-red-800 disabled:bg-gray-600 text-white font-bold py-4 px-8 rounded-lg text-xl transition-all transform hover:scale-105 active:scale-95 shadow-lg mb-4"
          >
            {isMinting ? 'MINTING...' : canMint ? `🔥 MINT MILESTONE ${nextMilestone} 🔥` : '🔒 REACH NEXT MILESTONE'}
          </button>
        )}

        {/* Success message */}
        {mintSuccess && (
          <div className="bg-green-600 text-white p-4 rounded-lg mb-4 text-center">
            <p className="font-bold mb-2">✅ Milestone Minted!</p>
            <p className="text-sm mb-2">+{nextMilestone} SOL added to your shop balance</p>
            <a
              href={`https://explorer.solana.com/tx/${txSignature}?cluster=devnet`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm underline hover:text-yellow-300"
            >
              View on Solana Explorer
            </a>
          </div>
        )}

        {/* Error message */}
        {errorMessage && (
          <div className="bg-red-600 text-white p-4 rounded-lg mb-4 text-center">
            <p className="font-bold">{errorMessage}</p>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-4">
          <button
            onClick={resetGame}
            className="flex-1 bg-zinc-700 hover:bg-zinc-600 text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105 active:scale-95"
          >
            BACK TO MENU
          </button>
        </div>

        {/* Footer text */}
        <div className="mt-6 text-center">
          <p className="text-yellow-500 font-bold text-sm">
            INDIE.FUN SOLANA HACKATHON
          </p>
          <p className="text-gray-400 text-xs mt-1">
            Your crime has been recorded on-chain forever.
          </p>
        </div>
      </div>
    </div>
  );
}
