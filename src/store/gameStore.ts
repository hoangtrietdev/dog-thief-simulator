import { create } from 'zustand';

export type GameStatus = 'intro' | 'playing' | 'gameover' | 'shop';

export type VehicleType = 'default' | 'sport' | 'chopper' | 'superbike';
export type ToolType = 'default' | 'golden' | 'electric' | 'laser';

interface GameState {
  // Core State
  status: GameStatus;
  score: number;
  highScore: number;
  mintedMilestones: number[]; // Track which milestones have been minted
  solanaBalance: number; // Virtual Solana balance from minting
  selectedVehicle: VehicleType;
  selectedTool: ToolType;
  lane: number; // -1 (left), 0 (center), 1 (right)
  speed: number;
  isSnaring: boolean;
  
  // Actions
  startGame: () => void;
  endGame: () => void;
  resetGame: () => void;
  moveLeft: () => void;
  moveRight: () => void;
  setSnaring: (snaring: boolean) => void;
  catchDog: () => void;
  increaseSpeed: () => void;
  setHighScore: (score: number) => void;
  addMintedMilestone: (milestone: number) => void;
  addSolanaBalance: (amount: number) => void;
  purchaseVehicle: (vehicle: VehicleType, cost: number) => boolean;
  purchaseTool: (tool: ToolType, cost: number) => boolean;
  openShop: () => void;
  closeShop: () => void;
}

export const useGameStore = create<GameState>((set) => ({
  // Initial State
  status: 'intro',
  score: 0,
  highScore: 0,
  mintedMilestones: [],
  solanaBalance: 0,
  selectedVehicle: 'default',
  selectedTool: 'default',
  lane: 0, // Start in center lane
  speed: 5,
  isSnaring: false,

  // Start the game
  startGame: () =>
    set({
      status: 'playing',
      score: 0,
      lane: 0,
      speed: 5,
      isSnaring: false,
    }),

  // End the game
  endGame: () =>
    set((state) => ({
      status: 'gameover',
      isSnaring: false,
      highScore: Math.max(state.score, state.highScore),
    })),

  // Reset to intro
  resetGame: () =>
    set({
      status: 'intro',
      score: 0,
      lane: 0,
      speed: 5,
      isSnaring: false,
    }),

  // Move left (clamp to -1)
  moveLeft: () =>
    set((state) => ({
      lane: Math.max(state.lane - 1, -1),
    })),

  // Move right (clamp to 1)
  moveRight: () =>
    set((state) => ({
      lane: Math.min(state.lane + 1, 1),
    })),

  // Toggle snaring state
  setSnaring: (snaring: boolean) =>
    set({
      isSnaring: snaring,
    }),

  // Increment score when catching a dog
  catchDog: () =>
    set((state) => ({
      score: state.score + 1,
    })),

  // Gradually increase speed
  increaseSpeed: () =>
    set((state) => ({
      speed: Math.min(state.speed + 0.1, 15), // Cap at 15
    })),

  // Set high score
  setHighScore: (score: number) =>
    set({ highScore: score }),

  // Add minted milestone
  addMintedMilestone: (milestone: number) =>
    set((state) => ({
      mintedMilestones: [...state.mintedMilestones, milestone],
    })),

  // Add Solana balance
  addSolanaBalance: (amount: number) =>
    set((state) => ({
      solanaBalance: state.solanaBalance + amount,
    })),

  // Purchase vehicle
  purchaseVehicle: (vehicle: VehicleType, cost: number) => {
    let success = false;
    set((state) => {
      if (state.solanaBalance >= cost) {
        success = true;
        return {
          selectedVehicle: vehicle,
          solanaBalance: state.solanaBalance - cost,
        };
      }
      return state;
    });
    return success;
  },

  // Purchase tool
  purchaseTool: (tool: ToolType, cost: number) => {
    let success = false;
    set((state) => {
      if (state.solanaBalance >= cost) {
        success = true;
        return {
          selectedTool: tool,
          solanaBalance: state.solanaBalance - cost,
        };
      }
      return state;
    });
    return success;
  },

  // Open shop
  openShop: () =>
    set({ status: 'shop' }),

  // Close shop
  closeShop: () =>
    set({ status: 'intro' }),
}));

// Milestone system
export const MILESTONES = [5, 10, 15, 20, 30, 50, 75, 100];

export const getNextMilestone = (score: number, mintedMilestones: number[]): number | null => {
  for (const milestone of MILESTONES) {
    if (score >= milestone && !mintedMilestones.includes(milestone)) {
      return milestone;
    }
  }
  return null;
};

// Shop items
export const VEHICLES = {
  default: { name: 'Classic Bike', cost: 0, color: '#4a9eff' },
  sport: { name: 'Sport Bike', cost: 25, color: '#ff4444' },
  chopper: { name: 'Chopper', cost: 50, color: '#ff8800' },
  superbike: { name: 'Super Bike', cost: 100, color: '#8800ff' },
};

export const TOOLS = {
  default: { name: 'Basic Net', cost: 0, color: '#555555' },
  golden: { name: 'Golden Net', cost: 30, color: '#ffd700' },
  electric: { name: 'Electric Net', cost: 60, color: '#00ffff' },
  laser: { name: 'Laser Net', cost: 120, color: '#ff00ff' },
};

