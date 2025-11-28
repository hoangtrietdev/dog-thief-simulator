'use client';

import { useGameStore, VEHICLES, TOOLS, VehicleType, ToolType } from '@/store/gameStore';

export default function Shop() {
  const { 
    solanaBalance, 
    selectedVehicle, 
    selectedTool,
    purchaseVehicle,
    purchaseTool,
    closeShop 
  } = useGameStore();

  const handlePurchaseVehicle = (vehicleType: VehicleType) => {
    const vehicle = VEHICLES[vehicleType];
    if (solanaBalance >= vehicle.cost || vehicleType === 'default') {
      purchaseVehicle(vehicleType, vehicle.cost);
    }
  };

  const handlePurchaseTool = (toolType: ToolType) => {
    const tool = TOOLS[toolType];
    if (solanaBalance >= tool.cost || toolType === 'default') {
      purchaseTool(toolType, tool.cost);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-95 flex items-center justify-center p-4">
      <div className="bg-gradient-to-b from-zinc-800 to-zinc-900 p-8 rounded-lg shadow-2xl max-w-4xl w-full border-4 border-yellow-600 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-5xl font-bold text-yellow-500 mb-2">🏪 SHOP</h1>
          <div className="bg-zinc-700 inline-block px-6 py-2 rounded-lg">
            <p className="text-2xl font-bold text-green-400">
              💰 {solanaBalance} SOL
            </p>
          </div>
        </div>

        {/* Vehicles Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-yellow-400 mb-4">🏍️ VEHICLES</h2>
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(VEHICLES).map(([key, vehicle]) => {
              const vehicleType = key as VehicleType;
              const isSelected = selectedVehicle === vehicleType;
              const canAfford = solanaBalance >= vehicle.cost || vehicleType === 'default';

              return (
                <div 
                  key={key}
                  className={`p-4 rounded-lg border-2 ${
                    isSelected 
                      ? 'border-green-400 bg-green-900 bg-opacity-30' 
                      : 'border-zinc-600 bg-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xl font-bold text-white">{vehicle.name}</h3>
                    {isSelected && <span className="text-green-400 text-sm">✓ EQUIPPED</span>}
                  </div>
                  
                  {/* Color preview */}
                  <div 
                    className="w-full h-20 rounded mb-3"
                    style={{ backgroundColor: vehicle.color }}
                  />

                  {vehicleType === 'default' ? (
                    <button
                      onClick={() => handlePurchaseVehicle(vehicleType)}
                      disabled={isSelected}
                      className={`w-full py-2 rounded font-bold ${
                        isSelected
                          ? 'bg-green-600 text-white cursor-default'
                          : 'bg-zinc-600 hover:bg-zinc-500 text-white'
                      }`}
                    >
                      {isSelected ? 'EQUIPPED' : 'EQUIP'}
                    </button>
                  ) : (
                    <button
                      onClick={() => handlePurchaseVehicle(vehicleType)}
                      disabled={!canAfford || isSelected}
                      className={`w-full py-2 rounded font-bold ${
                        isSelected
                          ? 'bg-green-600 text-white cursor-default'
                          : canAfford
                            ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
                            : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      {isSelected ? 'EQUIPPED' : `BUY ${vehicle.cost} SOL`}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Tools Section */}
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-yellow-400 mb-4">🪝 SNARE TOOLS</h2>
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(TOOLS).map(([key, tool]) => {
              const toolType = key as ToolType;
              const isSelected = selectedTool === toolType;
              const canAfford = solanaBalance >= tool.cost || toolType === 'default';

              return (
                <div 
                  key={key}
                  className={`p-4 rounded-lg border-2 ${
                    isSelected 
                      ? 'border-green-400 bg-green-900 bg-opacity-30' 
                      : 'border-zinc-600 bg-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xl font-bold text-white">{tool.name}</h3>
                    {isSelected && <span className="text-green-400 text-sm">✓ EQUIPPED</span>}
                  </div>
                  
                  {/* Color preview with glow effect */}
                  <div 
                    className="w-full h-20 rounded mb-3 flex items-center justify-center"
                    style={{ 
                      backgroundColor: tool.color,
                      boxShadow: `0 0 20px ${tool.color}`
                    }}
                  >
                    <div className="text-4xl">🪝</div>
                  </div>

                  {toolType === 'default' ? (
                    <button
                      onClick={() => handlePurchaseTool(toolType)}
                      disabled={isSelected}
                      className={`w-full py-2 rounded font-bold ${
                        isSelected
                          ? 'bg-green-600 text-white cursor-default'
                          : 'bg-zinc-600 hover:bg-zinc-500 text-white'
                      }`}
                    >
                      {isSelected ? 'EQUIPPED' : 'EQUIP'}
                    </button>
                  ) : (
                    <button
                      onClick={() => handlePurchaseTool(toolType)}
                      disabled={!canAfford || isSelected}
                      className={`w-full py-2 rounded font-bold ${
                        isSelected
                          ? 'bg-green-600 text-white cursor-default'
                          : canAfford
                            ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
                            : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      {isSelected ? 'EQUIPPED' : `BUY ${tool.cost} SOL`}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Close button */}
        <button
          onClick={closeShop}
          className="w-full bg-red-700 hover:bg-red-800 text-white font-bold py-3 px-6 rounded-lg text-xl transition-all transform hover:scale-105 active:scale-95"
        >
          CLOSE SHOP
        </button>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-gray-400 text-sm">
            Earn SOL by minting milestones. Spend it here to upgrade your gear!
          </p>
        </div>
      </div>
    </div>
  );
}
