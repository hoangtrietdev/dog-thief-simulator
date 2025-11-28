// EXCITER ESCAPE - Quick Reference Guide for Developers

/*
═══════════════════════════════════════════════════════════
  GAME STATE FLOW
═══════════════════════════════════════════════════════════

INTRO SCREEN
    ↓ (Press "START ESCAPE")
PLAYING
    ↓ (Hit obstacle)
GAME OVER (Wanted Poster)
    ↓ (Press "BACK TO MENU")
INTRO SCREEN

═══════════════════════════════════════════════════════════
  KEY CONSTANTS
═══════════════════════════════════════════════════════════
*/

// Lane system (src/components/GameScene.tsx)
const LANES = {
  LEFT: -1,    // Index in state
  CENTER: 0,   // Index in state
  RIGHT: 1,    // Index in state
  
  POSITIONS: [-2, 0, 2], // World X positions
  LERP_SPEED: 0.15       // Smoothness of lane switching
};

// Spawning (src/components/GameScene.tsx)
const SPAWN = {
  INTERVAL: 1.5,          // Seconds between spawns
  INITIAL_Z: -15,         // How far ahead to spawn
  OBSTACLE_CHANCE: 0.6,   // 60% obstacles, 40% dogs
};

// Collision (src/components/GameScene.tsx)
const COLLISION = {
  Z_THRESHOLD: 1,    // Forward/back distance tolerance
  X_THRESHOLD: 0.8,  // Left/right distance tolerance
  CLEANUP_Z: 5,      // Remove entities past this point
};

// Speed progression (src/store/gameStore.ts)
const SPEED = {
  INITIAL: 5,
  INCREMENT: 0.1,  // Per spawn
  MAX: 15,
};

/*
═══════════════════════════════════════════════════════════
  STATE MANAGEMENT (Zustand)
═══════════════════════════════════════════════════════════
*/

// Read state
const { status, score, lane, speed, isSnaring } = useGameStore();

// Update state
const { startGame, endGame, resetGame, moveLeft, moveRight, 
        setSnaring, catchDog, increaseSpeed } = useGameStore();

/*
═══════════════════════════════════════════════════════════
  KEYBOARD CONTROLS (src/pages/index.tsx)
═══════════════════════════════════════════════════════════
*/

// Lane switching
'A' or 'ArrowLeft'  → moveLeft()
'D' or 'ArrowRight' → moveRight()

// Snaring
'Space' keydown → setSnaring(true)
'Space' keyup   → setSnaring(false)

/*
═══════════════════════════════════════════════════════════
  COLLISION DETECTION LOGIC
═══════════════════════════════════════════════════════════
*/

const isColliding = (entityX, entityZ, playerX, playerZ) => {
  const distX = Math.abs(playerX - entityX);
  const distZ = Math.abs(entityZ - playerZ);
  return distZ < 1 && distX < 0.8;
};

// Action based on entity type:
// - DOG + SNARING → catchDog() → +1 score
// - OBSTACLE → endGame() → show wanted poster

/*
═══════════════════════════════════════════════════════════
  ENTITY LIFECYCLE
═══════════════════════════════════════════════════════════
*/

// 1. SPAWN: Created at z=-15 in random lane
// 2. MOVE: Moves forward based on speed
// 3. CHECK: Collision detection each frame
// 4. CLEANUP: Removed when z>5 or isDead=true

/*
═══════════════════════════════════════════════════════════
  SOLANA MINTING FLOW
═══════════════════════════════════════════════════════════
*/

// 1. User connects wallet (Phantom/Solflare)
// 2. Clicks "MINT RECORD ON-CHAIN"
// 3. Creates transaction with Memo instruction:
//    - Memo text: "Exciter Escape Score: [SCORE]"
//    - Program ID: MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr
// 4. Sends to Devnet
// 5. Waits for confirmation
// 6. Shows success + Solana Explorer link

/*
═══════════════════════════════════════════════════════════
  ASSET FALLBACKS
═══════════════════════════════════════════════════════════
*/

// bike.glb fails → Yellow Box (0.5×0.5×1)
// dog.glb fails → Red Sphere (r=0.3)
// obstacle.glb fails → Brown Box (0.6×0.6×0.6)
// wanted.png fails → Beige background with text only

/*
═══════════════════════════════════════════════════════════
  PERFORMANCE TIPS
═══════════════════════════════════════════════════════════
*/

// ✅ DO:
// - Use dynamic import for GameScene (prevents SSR issues)
// - Clone models when instantiating (don't mutate originals)
// - Remove entities when off-screen (isDead flag)
// - Use lerp for smooth animations
// - Keep audio volume reasonable (0.3-0.5)

// ❌ DON'T:
// - Create new Audio() every frame
// - Load models on every spawn
// - Keep unlimited entities in memory
// - Use setState in render loop (use refs)

/*
═══════════════════════════════════════════════════════════
  DEBUGGING HELPERS
═══════════════════════════════════════════════════════════
*/

// Check wallet connection:
const { publicKey, connected } = useWallet();
console.log('Wallet:', publicKey?.toBase58());

// Check game state:
const state = useGameStore.getState();
console.log('Game State:', state);

// Check entity count:
console.log('Entities:', entities.length);

// Check collision zones:
console.log('Player Lane:', LANE_POSITIONS[playerLane + 1]);
console.log('Entity Lane:', LANE_POSITIONS[lane + 1]);

// Monitor transaction:
console.log('TX Signature:', signature);
console.log('Explorer:', `https://explorer.solana.com/tx/${signature}?cluster=devnet`);

/*
═══════════════════════════════════════════════════════════
  CUSTOMIZATION HOOKS
═══════════════════════════════════════════════════════════
*/

// Change difficulty: Adjust spawn interval (line 211, GameScene.tsx)
// Change speed curve: Adjust increaseSpeed logic (gameStore.ts)
// Change lane count: Modify LANE_POSITIONS array (GameScene.tsx)
// Change collision sensitivity: Adjust thresholds (line 146, GameScene.tsx)
// Change entity ratios: Modify Math.random() check (line 214, GameScene.tsx)
// Change wanted poster style: Edit canvas drawing (WantedPoster.tsx)

/*
═══════════════════════════════════════════════════════════
  FILE ARCHITECTURE
═══════════════════════════════════════════════════════════

src/
├── store/
│   └── gameStore.ts              # Global state (Zustand)
│
├── components/
│   ├── GameScene.tsx             # 3D game world (R3F)
│   │   ├── <Player />           # Bike + snare pole
│   │   ├── <Ground />           # Infinite scrolling ground
│   │   ├── <Entity />           # Dogs & obstacles
│   │   └── <Spawner />          # Entity generator
│   │
│   ├── SolanaProvider.tsx        # Wallet context
│   └── WantedPoster.tsx          # Game over UI + minting
│
└── pages/
    ├── _app.tsx                  # Root wrapper (Solana provider)
    └── index.tsx                 # Main game page
        ├── Intro screen
        ├── Playing HUD
        └── Game over overlay

═══════════════════════════════════════════════════════════
  READY TO SHIP! 🚀
═══════════════════════════════════════════════════════════
*/
