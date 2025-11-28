#!/bin/bash

# Exciter Escape - Development Setup Script
# For the Indie.fun Solana Hackathon

echo "🏍️ EXCITER ESCAPE: THE DOG SNATCHER 🏍️"
echo "========================================="
echo ""
echo "Setting up your development environment..."
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
else
    echo "✅ Dependencies already installed"
fi

echo ""
echo "🎮 GAME SETUP COMPLETE!"
echo ""
echo "Next steps:"
echo ""
echo "1. Make sure your assets are in place:"
echo "   - /public/models/ (bike.glb, dog.glb, plastic_chair.glb, etc.)"
echo "   - /public/sounds/ (engine.mp3, bark.mp3, crash.mp3)"
echo "   - /public/images/ (wanted.png)"
echo ""
echo "2. Start the development server:"
echo "   npm run dev"
echo ""
echo "3. Open http://localhost:3000 in your browser"
echo ""
echo "4. Get Devnet SOL for minting:"
echo "   https://faucet.solana.com/"
echo ""
echo "🚀 Ready to become the most wanted dog thief on the blockchain!"
echo ""
