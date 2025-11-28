'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { useRef, useState, useEffect } from 'react';
import * as THREE from 'three';
import { useGameStore } from '@/store/gameStore';

// Lane positions - optimized for racing game feel
const LANE_POSITIONS = [-2.5, 0, 2.5];
const LANE_LERP_SPEED = 0.18;
const HOUSE_OFFSET = 8; // Distance of houses from center road
const ROAD_WIDTH = 12;

// Player Component - Canvas-drawn 3D bike and driver
function Player() {
  const playerRef = useRef<THREE.Group>(null);
  const snareRef = useRef<THREE.Mesh>(null);
  const wheelFrontRef = useRef<THREE.Mesh>(null);
  const wheelBackRef = useRef<THREE.Mesh>(null);
  const wheelRotation = useRef(0);
  const tiltRef = useRef(0);
  const { lane, isSnaring, speed, selectedVehicle, selectedTool } = useGameStore();
  
  // Get vehicle color
  const vehicleColors = {
    default: '#4a9eff',
    sport: '#ff4444',
    chopper: '#ff8800',
    superbike: '#8800ff',
  };
  const vehicleColor = vehicleColors[selectedVehicle];
  
  // Get tool color and emissive
  const toolColors = {
    default: { color: '#555', emissive: '#000000', intensity: 0 },
    golden: { color: '#ffd700', emissive: '#ffd700', intensity: 0.5 },
    electric: { color: '#00ffff', emissive: '#00ffff', intensity: 0.8 },
    laser: { color: '#ff00ff', emissive: '#ff00ff', intensity: 1.2 },
  };
  const toolColor = toolColors[selectedTool];

  useFrame((state, delta) => {
    if (playerRef.current) {
      // Smooth lane switching
      const targetX = LANE_POSITIONS[lane + 1];
      const currentX = playerRef.current.position.x;
      playerRef.current.position.x = THREE.MathUtils.lerp(
        currentX,
        targetX,
        LANE_LERP_SPEED
      );
      
      // Calculate lean angle based on lane change
      const xDiff = targetX - currentX;
      tiltRef.current = THREE.MathUtils.lerp(
        tiltRef.current,
        xDiff * 0.5,
        0.15
      );
      playerRef.current.rotation.z = tiltRef.current;
      
      // Engine vibration effect
      playerRef.current.position.y = 0.5 + Math.sin(state.clock.elapsedTime * 12) * 0.03;
    }

    // Rotate wheels
    wheelRotation.current += speed * delta * 2;
    if (wheelFrontRef.current) {
      wheelFrontRef.current.rotation.x = wheelRotation.current;
    }
    if (wheelBackRef.current) {
      wheelBackRef.current.rotation.x = wheelRotation.current;
    }

    // Animate snare pole
    if (snareRef.current) {
      snareRef.current.scale.z = THREE.MathUtils.lerp(
        snareRef.current.scale.z,
        isSnaring ? 2.5 : 0.1,
        0.25
      );
    }
  });

  return (
    <group ref={playerRef} position={[0, 0.5, 0]}>
      {/* Motorbike Body */}
      <group>
        {/* Main bike frame */}
        <mesh castShadow position={[0, 0, 0]}>
          <boxGeometry args={[0.4, 0.3, 1.2]} />
          <meshStandardMaterial color={vehicleColor} metalness={0.7} roughness={0.3} />
        </mesh>
        
        {/* Seat */}
        <mesh castShadow position={[0, 0.2, 0.1]}>
          <boxGeometry args={[0.35, 0.15, 0.5]} />
          <meshStandardMaterial color="#8b4513" />
        </mesh>
        
        {/* Gas tank */}
        <mesh castShadow position={[0, 0.1, -0.3]}>
          <boxGeometry args={[0.3, 0.25, 0.4]} />
          <meshStandardMaterial color="#87ceeb" metalness={0.8} roughness={0.2} />
        </mesh>
        
        {/* Handlebars */}
        <mesh castShadow position={[0, 0.4, -0.6]}>
          <cylinderGeometry args={[0.02, 0.02, 0.6, 8]} />
          <meshStandardMaterial color="#333" metalness={0.9} />
        </mesh>
        <mesh castShadow rotation={[0, 0, Math.PI / 2]} position={[0, 0.4, -0.6]}>
          <cylinderGeometry args={[0.03, 0.03, 0.5, 8]} />
          <meshStandardMaterial color="#222" />
        </mesh>
        
        {/* Front Wheel */}
        <mesh ref={wheelFrontRef} castShadow position={[0, -0.2, -0.8]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.3, 0.3, 0.15, 16]} />
          <meshStandardMaterial color="#1a1a1a" metalness={0.3} roughness={0.7} />
        </mesh>
        {/* Front wheel rim */}
        <mesh position={[0, -0.2, -0.8]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.15, 0.15, 0.16, 16]} />
          <meshStandardMaterial color="#888" metalness={0.9} />
        </mesh>
        
        {/* Back Wheel */}
        <mesh ref={wheelBackRef} castShadow position={[0, -0.2, 0.7]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.3, 0.3, 0.15, 16]} />
          <meshStandardMaterial color="#1a1a1a" metalness={0.3} roughness={0.7} />
        </mesh>
        {/* Back wheel rim */}
        <mesh position={[0, -0.2, 0.7]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.15, 0.15, 0.16, 16]} />
          <meshStandardMaterial color="#888" metalness={0.9} />
        </mesh>
        
        {/* Exhaust pipe */}
        <mesh castShadow position={[0.25, -0.1, 0.5]}>
          <cylinderGeometry args={[0.05, 0.05, 0.6, 8]} />
          <meshStandardMaterial color="#444" metalness={0.8} />
        </mesh>
        
        {/* Headlight */}
        <mesh position={[0, 0.15, -0.85]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshStandardMaterial color="#ffff00" emissive="#ffff00" emissiveIntensity={0.5} />
        </mesh>
      </group>
      
      {/* Driver */}
      <group position={[0, 0.5, 0]}>
        {/* Body */}
        <mesh castShadow position={[0, 0.3, 0]}>
          <capsuleGeometry args={[0.15, 0.4, 8, 16]} />
          <meshStandardMaterial color="#2c5f8d" />
        </mesh>
        
        {/* Head */}
        <mesh castShadow position={[0, 0.75, 0]}>
          <sphereGeometry args={[0.12, 16, 16]} />
          <meshStandardMaterial color="#ffdbac" />
        </mesh>
        
        {/* Helmet */}
        <mesh castShadow position={[0, 0.8, 0]}>
          <sphereGeometry args={[0.14, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#ff0000" metalness={0.6} roughness={0.4} />
        </mesh>
        
        {/* Arms */}
        <mesh castShadow position={[-0.15, 0.35, -0.2]} rotation={[0.5, 0, 0.3]}>
          <capsuleGeometry args={[0.05, 0.3, 4, 8]} />
          <meshStandardMaterial color="#2c5f8d" />
        </mesh>
        <mesh castShadow position={[0.15, 0.35, -0.2]} rotation={[0.5, 0, -0.3]}>
          <capsuleGeometry args={[0.05, 0.3, 4, 8]} />
          <meshStandardMaterial color="#2c5f8d" />
        </mesh>
      </group>
      
      {/* Snare Pole */}
      <group position={[0, 0.8, -1]} rotation={[0, 0, 0]}>
        <mesh ref={snareRef} position={[0, 0, -1.2]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 2.5, 8]} />
          <meshStandardMaterial 
            color={toolColor.color} 
            emissive={toolColor.emissive}
            emissiveIntensity={toolColor.intensity}
            metalness={0.95} 
            roughness={0.05} 
          />
        </mesh>
        {isSnaring && (
          <group position={[0, 0, -2.5]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.35, 0.03, 8, 20]} />
              <meshStandardMaterial 
                color={toolColor.color} 
                emissive={toolColor.emissive} 
                emissiveIntensity={toolColor.intensity * 1.5}
              />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}

// Road with lane markings - Professional racing game style
function Road() {
  const roadGroupRef = useRef<THREE.Group>(null);
  const { speed, status } = useGameStore();

  useFrame(() => {
    if (roadGroupRef.current && status === 'playing') {
      roadGroupRef.current.position.z += speed * 0.025;
      if (roadGroupRef.current.position.z >= 100) {
        roadGroupRef.current.position.z -= 100;
      }
    }
  });

  return (
    <group ref={roadGroupRef}>
      {/* Main road surface - darker asphalt */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[ROAD_WIDTH, 100]} />
        <meshStandardMaterial 
          color="#1a1a1a" 
          roughness={0.95}
          metalness={0.05}
        />
      </mesh>
      
      {/* Road duplicate for seamless scrolling */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -100]} receiveShadow>
        <planeGeometry args={[ROAD_WIDTH, 100]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.95} metalness={0.05} />
      </mesh>
      
      {/* Center double yellow lines */}
      {Array.from({ length: 40 }).map((_, i) => (
        <group key={`center-group-${i}`}>
          <mesh
            position={[-0.15, 0.01, -i * 2.5]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[0.12, 1.8]} />
            <meshStandardMaterial 
              color="#ffdd00" 
              emissive="#ffdd00" 
              emissiveIntensity={0.4}
            />
          </mesh>
          <mesh
            position={[0.15, 0.01, -i * 2.5]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[0.12, 1.8]} />
            <meshStandardMaterial 
              color="#ffdd00" 
              emissive="#ffdd00" 
              emissiveIntensity={0.4}
            />
          </mesh>
        </group>
      ))}
      
      {/* Side white dashed lines - left */}
      {Array.from({ length: 40 }).map((_, i) => (
        <mesh
          key={`left-${i}`}
          position={[-2.5, 0.01, -i * 2.5]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[0.15, 1.5]} />
          <meshStandardMaterial color="#ffffff" opacity={0.8} transparent depthWrite={false} />
        </mesh>
      ))}
      
      {/* Side white dashed lines - right */}
      {Array.from({ length: 40 }).map((_, i) => (
        <mesh
          key={`right-${i}`}
          position={[2.5, 0.01, -i * 2.5]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[0.15, 1.5]} />
          <meshStandardMaterial color="#ffffff" opacity={0.8} transparent depthWrite={false} />
        </mesh>
      ))}
      
      {/* Road edges - solid white */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-ROAD_WIDTH / 2, 0.01, 0]}>
        <planeGeometry args={[0.2, 100]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[ROAD_WIDTH / 2, 0.01, 0]}>
        <planeGeometry args={[0.2, 100]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      {/* Road edges duplicate */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-ROAD_WIDTH / 2, 0.01, -100]}>
        <planeGeometry args={[0.2, 100]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[ROAD_WIDTH / 2, 0.01, -100]}>
        <planeGeometry args={[0.2, 100]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      
      {/* Sidewalks/shoulders */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-9, 0.03, 0]} receiveShadow>
        <planeGeometry args={[6, 100]} />
        <meshStandardMaterial color="#3d3d3d" roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[9, 0.03, 0]} receiveShadow>
        <planeGeometry args={[6, 100]} />
        <meshStandardMaterial color="#3d3d3d" roughness={0.9} />
      </mesh>
      {/* Sidewalks duplicate */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-9, 0.03, -100]} receiveShadow>
        <planeGeometry args={[6, 100]} />
        <meshStandardMaterial color="#3d3d3d" roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[9, 0.03, -100]} receiveShadow>
        <planeGeometry args={[6, 100]} />
        <meshStandardMaterial color="#3d3d3d" roughness={0.9} />
      </mesh>
      
      {/* Dirt/grass beyond sidewalks */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-15, -0.05, 0]} receiveShadow>
        <planeGeometry args={[12, 100]} />
        <meshStandardMaterial color="#4a5a3a" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[15, -0.05, 0]} receiveShadow>
        <planeGeometry args={[12, 100]} />
        <meshStandardMaterial color="#4a5a3a" roughness={1} />
      </mesh>
      {/* Grass duplicate */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-15, -0.05, -100]} receiveShadow>
        <planeGeometry args={[12, 100]} />
        <meshStandardMaterial color="#4a5a3a" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[15, -0.05, -100]} receiveShadow>
        <planeGeometry args={[12, 100]} />
        <meshStandardMaterial color="#4a5a3a" roughness={1} />
      </mesh>
    </group>
  );
}

// House on the side of the road - Canvas-drawn Vietnamese style buildings
function House({ side, zPosition, randomOffset }: { side: 'left' | 'right', zPosition: number, randomOffset: number }) {
  const xPos = side === 'left' ? -HOUSE_OFFSET : HOUSE_OFFSET;
  const rotation = side === 'left' ? Math.PI / 2 : -Math.PI / 2;
  const actualZ = zPosition - randomOffset;

  return (
    <group position={[xPos, 0, actualZ]} rotation={[0, rotation, 0]}>
      {/* Foundation */}
      <mesh castShadow receiveShadow position={[0, 0.1, 0]}>
        <boxGeometry args={[2.2, 0.2, 1.8]} />
        <meshStandardMaterial color="#8b7355" />
      </mesh>
      
      {/* Main Walls */}
      <mesh castShadow receiveShadow position={[0, 1, 0]}>
        <boxGeometry args={[2, 1.6, 1.6]} />
        <meshStandardMaterial color="#f5e6d3" />
      </mesh>
      
      {/* Roof - Vietnamese style cone */}
      <mesh castShadow receiveShadow position={[0, 2.2, 0]}>
        <coneGeometry args={[1.5, 0.8, 4]} />
        <meshStandardMaterial color="#8b4513" />
      </mesh>
      
      {/* Door */}
      <mesh castShadow position={[1.01, 0.6, 0]}>
        <boxGeometry args={[0.02, 0.9, 0.5]} />
        <meshStandardMaterial color="#654321" />
      </mesh>
      
      {/* Windows */}
      <mesh castShadow position={[1.01, 1.3, -0.5]}>
        <boxGeometry args={[0.02, 0.3, 0.3]} />
        <meshStandardMaterial color="#87ceeb" />
      </mesh>
      <mesh castShadow position={[1.01, 1.3, 0.5]}>
        <boxGeometry args={[0.02, 0.3, 0.3]} />
        <meshStandardMaterial color="#87ceeb" />
      </mesh>
      
      {/* Decorative trim */}
      <mesh castShadow position={[0, 1.85, 0]}>
        <boxGeometry args={[2.3, 0.1, 1.9]} />
        <meshStandardMaterial color="#cd853f" />
      </mesh>
    </group>
  );
}

// Scenery props component
type SceneryType = 'tree' | 'streetlight' | 'sign' | 'bush';

function SceneryItem({ side, zPosition, type }: { side: 'left' | 'right', zPosition: number, type: SceneryType }) {
  const xPos = side === 'left' ? -HOUSE_OFFSET - 3 : HOUSE_OFFSET + 3;
  
  const renderScenery = () => {
    switch (type) {
      case 'tree':
        return (
          <group>
            {/* Trunk */}
            <mesh castShadow position={[0, 0.5, 0]}>
              <cylinderGeometry args={[0.15, 0.2, 1, 8]} />
              <meshStandardMaterial color="#8b4513" />
            </mesh>
            {/* Foliage */}
            <mesh castShadow position={[0, 1.5, 0]}>
              <coneGeometry args={[0.7, 1.2, 8]} />
              <meshStandardMaterial color="#228b22" />
            </mesh>
            <mesh castShadow position={[0, 2.2, 0]}>
              <coneGeometry args={[0.5, 0.9, 8]} />
              <meshStandardMaterial color="#32cd32" />
            </mesh>
          </group>
        );
      
      case 'streetlight':
        return (
          <group>
            {/* Pole */}
            <mesh castShadow position={[0, 2, 0]}>
              <cylinderGeometry args={[0.05, 0.08, 4, 8]} />
              <meshStandardMaterial color="#555" metalness={0.8} />
            </mesh>
            {/* Light */}
            <mesh position={[0, 4.2, 0]}>
              <sphereGeometry args={[0.15, 16, 16]} />
              <meshStandardMaterial 
                color="#ffff88" 
                emissive="#ffff00" 
                emissiveIntensity={0.8}
              />
            </mesh>
            {/* Light base */}
            <mesh castShadow position={[0, 4, 0]}>
              <cylinderGeometry args={[0.12, 0.08, 0.2, 8]} />
              <meshStandardMaterial color="#333" />
            </mesh>
          </group>
        );
      
      case 'sign':
        return (
          <group>
            {/* Pole */}
            <mesh castShadow position={[0, 1, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 2, 8]} />
              <meshStandardMaterial color="#666" />
            </mesh>
            {/* Sign board */}
            <mesh castShadow position={[0, 2, 0]}>
              <boxGeometry args={[0.6, 0.4, 0.05]} />
              <meshStandardMaterial color="#ff6600" />
            </mesh>
          </group>
        );
      
      case 'bush':
        return (
          <group>
            <mesh castShadow position={[0, 0.3, 0]}>
              <sphereGeometry args={[0.4, 12, 12]} />
              <meshStandardMaterial color="#2d5016" roughness={0.9} />
            </mesh>
            <mesh castShadow position={[0.2, 0.25, 0.2]}>
              <sphereGeometry args={[0.3, 10, 10]} />
              <meshStandardMaterial color="#3d6926" roughness={0.9} />
            </mesh>
          </group>
        );
      
      default:
        return null;
    }
  };
  
  return (
    <group position={[xPos, 0, zPosition]}>
      {renderScenery()}
    </group>
  );
}

// Houses Manager - spawns houses on both sides with variety
function HousesManager() {
  const housesRef = useRef<THREE.Group>(null);
  const sceneryRef = useRef<THREE.Group>(null);
  const { speed, status } = useGameStore();
  const [houseOffsets] = useState(() => Array.from({ length: 20 }, () => Math.random() * 2));
  const [sceneryTypes] = useState(() => {
    const types: SceneryType[] = ['tree', 'streetlight', 'sign', 'bush'];
    return Array.from({ length: 40 }, () => types[Math.floor(Math.random() * types.length)]);
  });

  useFrame(() => {
    if (housesRef.current && status === 'playing') {
      housesRef.current.position.z += speed * 0.025;
      if (housesRef.current.position.z >= 70) {
        housesRef.current.position.z -= 140;
      }
    }
    
    if (sceneryRef.current && status === 'playing') {
      sceneryRef.current.position.z += speed * 0.025;
      if (sceneryRef.current.position.z >= 70) {
        sceneryRef.current.position.z -= 140;
      }
    }
  });

  return (
    <>
      <group ref={housesRef}>
        {/* Houses on left side - first set */}
        {Array.from({ length: 20 }).map((_, i) => (
          <House key={`left-${i}`} side="left" zPosition={-i * 7} randomOffset={houseOffsets[i]} />
        ))}
        {/* Houses on right side - first set */}
        {Array.from({ length: 20 }).map((_, i) => (
          <House key={`right-${i}`} side="right" zPosition={-i * 7} randomOffset={houseOffsets[i]} />
        ))}
        {/* Duplicate houses for seamless loop - second set */}
        {Array.from({ length: 20 }).map((_, i) => (
          <House key={`left-dup-${i}`} side="left" zPosition={-i * 7 - 140} randomOffset={houseOffsets[i]} />
        ))}
        {Array.from({ length: 20 }).map((_, i) => (
          <House key={`right-dup-${i}`} side="right" zPosition={-i * 7 - 140} randomOffset={houseOffsets[i]} />
        ))}
      </group>
      
      {/* Random scenery items */}
      <group ref={sceneryRef}>
        {Array.from({ length: 40 }).map((_, i) => (
          <SceneryItem 
            key={`scenery-left-${i}`} 
            side="left" 
            zPosition={-i * 3.5} 
            type={sceneryTypes[i]}
          />
        ))}
        {Array.from({ length: 40 }).map((_, i) => (
          <SceneryItem 
            key={`scenery-right-${i}`} 
            side="right" 
            zPosition={-i * 3.5 - 1.75} 
            type={sceneryTypes[(i + 20) % 40]}
          />
        ))}
      </group>
    </>
  );
}

// Dog Entity - Canvas-drawn 3D dog
interface DogProps {
  initialZ: number;
  lane: number;
  fromSide: 'left' | 'right';
  id: string;
}

function Dog({ initialZ, lane, fromSide }: DogProps) {
  const dogRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Mesh>(null);
  const legAnimRef = useRef(0);
  const { speed, status, isSnaring, catchDog, lane: playerLane } = useGameStore();
  const [isDead, setIsDead] = useState(false);
  const animationProgress = useRef(0);
  const hasBarked = useRef(false);

  // Play bark sound when dog appears
  useEffect(() => {
    if (!hasBarked.current) {
      const barkAudio = new Audio('/sounds/bark.mp3');
      barkAudio.volume = 0.3;
      barkAudio.play().catch(() => {});
      hasBarked.current = true;
    }
  }, []);

  useFrame((state, delta) => {
    if (dogRef.current && !isDead && status === 'playing') {
      // Move towards player
      dogRef.current.position.z += speed * 0.025;
      
      // Animate entering from house to lane
      if (animationProgress.current < 1) {
        animationProgress.current += delta * 2;
        const startX = fromSide === 'left' ? -HOUSE_OFFSET : HOUSE_OFFSET;
        const targetX = LANE_POSITIONS[lane + 1];
        dogRef.current.position.x = THREE.MathUtils.lerp(
          startX,
          targetX,
          Math.min(animationProgress.current, 1)
        );
      }
      
      // Running animation
      legAnimRef.current += delta * 10;
      dogRef.current.position.y = 0.3 + Math.abs(Math.sin(legAnimRef.current)) * 0.08;
      
      // Tail wag
      if (tailRef.current) {
        tailRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 8) * 0.5;
      }

      // Check collision - easier to catch with larger range
      const playerX = LANE_POSITIONS[playerLane + 1];
      const distX = Math.abs(dogRef.current.position.x - playerX);
      const distZ = Math.abs(dogRef.current.position.z - 0);

      // Larger collision range for catching (1.8 instead of 1.2) and easier X distance (1.5 instead of 1)
      if (distZ < 1.8 && distX < 1.5) {
        if (isSnaring) {
          catchDog();
          setIsDead(true);
          
          const audio = new Audio('/sounds/catch_dog.mp3');
          audio.volume = 0.5;
          audio.play().catch(() => {});
        }
        // Removed game over when hitting dog without snaring - dogs just pass by now
      }

      // Remove dog if it passes the player
      if (dogRef.current.position.z > 5) {
        setIsDead(true);
      }
    }
  });

  if (isDead) return null;

  const startX = fromSide === 'left' ? -HOUSE_OFFSET : HOUSE_OFFSET;
  const lookAtAngle = fromSide === 'left' ? Math.PI / 2 : -Math.PI / 2;

  return (
    <group ref={dogRef} position={[startX, 0.3, initialZ]} rotation={[0, lookAtAngle, 0]} scale={1.5}>
      {/* Dog Body - improved with rounded shape */}
      <mesh castShadow position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.18, 0.5, 8, 16]} />
        <meshStandardMaterial color="#d2691e" roughness={0.8} />
      </mesh>
      
      {/* Dog Head - more rounded */}
      <mesh castShadow position={[0.45, 0.1, 0]}>
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshStandardMaterial color="#d2691e" roughness={0.8} />
      </mesh>
      
      {/* Snout - elongated */}
      <mesh castShadow position={[0.62, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.08, 0.12, 8, 8]} />
        <meshStandardMaterial color="#8b4513" roughness={0.9} />
      </mesh>
      
      {/* Nose */}
      <mesh castShadow position={[0.72, 0.05, 0]}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshStandardMaterial color="#000000" />
      </mesh>
      
      {/* Eyes */}
      <mesh castShadow position={[0.55, 0.15, -0.1]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial color="#000000" />
      </mesh>
      <mesh castShadow position={[0.55, 0.15, 0.1]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial color="#000000" />
      </mesh>
      
      {/* Ears - floppy */}
      <mesh castShadow position={[0.35, 0.25, -0.15]} rotation={[0.3, 0, -0.3]}>
        <boxGeometry args={[0.15, 0.22, 0.05]} />
        <meshStandardMaterial color="#a0522d" roughness={0.9} />
      </mesh>
      <mesh castShadow position={[0.35, 0.25, 0.15]} rotation={[0.3, 0, 0.3]}>
        <boxGeometry args={[0.15, 0.22, 0.05]} />
        <meshStandardMaterial color="#a0522d" roughness={0.9} />
      </mesh>
      
      {/* Legs - more defined */}
      <mesh castShadow position={[0.25, -0.25, -0.12]}>
        <capsuleGeometry args={[0.05, 0.25, 6, 8]} />
        <meshStandardMaterial color="#a0522d" />
      </mesh>
      <mesh castShadow position={[0.25, -0.25, 0.12]}>
        <capsuleGeometry args={[0.05, 0.25, 6, 8]} />
        <meshStandardMaterial color="#a0522d" />
      </mesh>
      <mesh castShadow position={[-0.2, -0.25, -0.12]}>
        <capsuleGeometry args={[0.05, 0.25, 6, 8]} />
        <meshStandardMaterial color="#a0522d" />
      </mesh>
      <mesh castShadow position={[-0.2, -0.25, 0.12]}>
        <capsuleGeometry args={[0.05, 0.25, 6, 8]} />
        <meshStandardMaterial color="#a0522d" />
      </mesh>
      
      {/* Paws */}
      {[0.25, 0.25, -0.2, -0.2].map((x, i) => (
        <mesh key={i} castShadow position={[x, -0.4, i % 2 === 0 ? -0.12 : 0.12]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshStandardMaterial color="#000000" />
        </mesh>
      ))}
      
      {/* Tail - curved and fluffy */}
      <mesh ref={tailRef} castShadow position={[-0.35, 0.15, 0]} rotation={[0, 0, 0.5]}>
        <capsuleGeometry args={[0.045, 0.3, 8, 12]} />
        <meshStandardMaterial color="#d2691e" roughness={0.7} />
      </mesh>
      
      {/* Collar */}
      <mesh castShadow position={[0.25, 0.12, 0]}>
        <torusGeometry args={[0.12, 0.02, 8, 16]} />
        <meshStandardMaterial color="#ff0000" metalness={0.3} roughness={0.7} />
      </mesh>
    </group>
  );
}

// Obstacle Entity
interface ObstacleProps {
  initialZ: number;
  lane: number;
  id: string;
}

// Canvas-drawn obstacle types
type ObstacleVariant = 'chair' | 'table' | 'human' | 'barrier' | 'police' | 'car';

function Obstacle({ initialZ, lane }: ObstacleProps) {
  const obstacleRef = useRef<THREE.Group>(null);
  const { speed, status, endGame, lane: playerLane } = useGameStore();
  const [isDead, setIsDead] = useState(false);
  const [obstacleType] = useState<ObstacleVariant>(() => {
    const types: ObstacleVariant[] = ['chair', 'table', 'human', 'barrier', 'police', 'car'];
    return types[Math.floor(Math.random() * types.length)];
  });
  const [rotation] = useState(() => Math.random() * Math.PI * 2);

  useFrame(() => {
    if (obstacleRef.current && !isDead && status === 'playing') {
      obstacleRef.current.position.z += speed * 0.025;

      // Check collision
      const playerX = LANE_POSITIONS[playerLane + 1];
      const obstacleX = LANE_POSITIONS[lane + 1];
      const distX = Math.abs(playerX - obstacleX);
      const distZ = Math.abs(obstacleRef.current.position.z - 0);

      if (distZ < 1 && distX < 1) {
        endGame();
        setIsDead(true);
        
        const audio = new Audio('/sounds/crash.mp3');
        audio.volume = 0.6;
        audio.play().catch(() => {});
      }

      if (obstacleRef.current.position.z > 5) {
        setIsDead(true);
      }
    }
  });

  if (isDead) return null;

  const xPos = LANE_POSITIONS[lane + 1];

  // Render different obstacle types
  const renderObstacle = () => {
    switch (obstacleType) {
      case 'chair':
        return (
          <group rotation={[0, rotation, 0]} scale={1.2}>
            {/* Chair seat */}
            <mesh castShadow position={[0, 0.25, 0]}>
              <boxGeometry args={[0.4, 0.05, 0.4]} />
              <meshStandardMaterial color="#ff6b6b" />
            </mesh>
            {/* Chair back */}
            <mesh castShadow position={[0, 0.5, -0.18]}>
              <boxGeometry args={[0.4, 0.5, 0.05]} />
              <meshStandardMaterial color="#ff6b6b" />
            </mesh>
            {/* Chair legs */}
            {[[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]].map(([x, z], i) => (
              <mesh key={i} castShadow position={[x, 0, z]}>
                <cylinderGeometry args={[0.02, 0.02, 0.5, 8]} />
                <meshStandardMaterial color="#cc5555" />
              </mesh>
            ))}
          </group>
        );

      case 'table':
        return (
          <group rotation={[0, rotation, 0]} scale={1.5}>
            {/* Table top */}
            <mesh castShadow position={[0, 0.5, 0]}>
              <boxGeometry args={[0.8, 0.05, 0.6]} />
              <meshStandardMaterial color="#8b6f47" />
            </mesh>
            {/* Table legs */}
            {[[-0.35, -0.25], [0.35, -0.25], [-0.35, 0.25], [0.35, 0.25]].map(([x, z], i) => (
              <mesh key={i} castShadow position={[x, 0.25, z]}>
                <cylinderGeometry args={[0.03, 0.03, 0.5, 8]} />
                <meshStandardMaterial color="#6b5737" />
              </mesh>
            ))}
          </group>
        );

      case 'human':
        return (
          <group rotation={[0, rotation, 0]} scale={2.0}>
            {/* Body */}
            <mesh castShadow position={[0, 0.6, 0]}>
              <capsuleGeometry args={[0.15, 0.5, 8, 16]} />
              <meshStandardMaterial color="#4a90e2" />
            </mesh>
            {/* Head */}
            <mesh castShadow position={[0, 1.15, 0]}>
              <sphereGeometry args={[0.15, 16, 16]} />
              <meshStandardMaterial color="#ffdbac" />
            </mesh>
            {/* Arms */}
            <mesh castShadow position={[-0.2, 0.7, 0]} rotation={[0, 0, 0.5]}>
              <capsuleGeometry args={[0.05, 0.35, 4, 8]} />
              <meshStandardMaterial color="#4a90e2" />
            </mesh>
            <mesh castShadow position={[0.2, 0.7, 0]} rotation={[0, 0, -0.5]}>
              <capsuleGeometry args={[0.05, 0.35, 4, 8]} />
              <meshStandardMaterial color="#4a90e2" />
            </mesh>
            {/* Legs */}
            <mesh castShadow position={[-0.08, 0.15, 0]}>
              <capsuleGeometry args={[0.06, 0.3, 4, 8]} />
              <meshStandardMaterial color="#2c5f8d" />
            </mesh>
            <mesh castShadow position={[0.08, 0.15, 0]}>
              <capsuleGeometry args={[0.06, 0.3, 4, 8]} />
              <meshStandardMaterial color="#2c5f8d" />
            </mesh>
          </group>
        );

      case 'barrier':
        return (
          <group rotation={[0, rotation, 0]} scale={1.8}>
            {/* Barrier base */}
            <mesh castShadow position={[0, 0.1, 0]}>
              <boxGeometry args={[0.6, 0.15, 0.6]} />
              <meshStandardMaterial color="#ff6600" />
            </mesh>
            {/* Barrier stripes */}
            <mesh castShadow position={[0, 0.45, 0]}>
              <boxGeometry args={[0.1, 0.7, 0.1]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh castShadow position={[-0.25, 0.3, 0]} rotation={[0, 0, 0.3]}>
              <boxGeometry args={[0.6, 0.08, 0.08]} />
              <meshStandardMaterial color="#ff6600" />
            </mesh>
            <mesh castShadow position={[0.25, 0.3, 0]} rotation={[0, 0, -0.3]}>
              <boxGeometry args={[0.6, 0.08, 0.08]} />
              <meshStandardMaterial color="#ff6600" />
            </mesh>
          </group>
        );

      case 'police':
        return (
          <group rotation={[0, rotation, 0]} scale={2.2}>
            {/* Body */}
            <mesh castShadow position={[0, 0.6, 0]}>
              <capsuleGeometry args={[0.18, 0.5, 8, 16]} />
              <meshStandardMaterial color="#000080" />
            </mesh>
            {/* Head */}
            <mesh castShadow position={[0, 1.2, 0]}>
              <sphereGeometry args={[0.16, 16, 16]} />
              <meshStandardMaterial color="#ffdbac" />
            </mesh>
            {/* Police hat */}
            <mesh castShadow position={[0, 1.35, 0]}>
              <cylinderGeometry args={[0.18, 0.15, 0.15, 16]} />
              <meshStandardMaterial color="#000080" />
            </mesh>
            <mesh castShadow position={[0, 1.42, 0]}>
              <cylinderGeometry args={[0.12, 0.12, 0.05, 16]} />
              <meshStandardMaterial color="#000080" />
            </mesh>
            {/* Badge */}
            <mesh castShadow position={[0, 0.75, 0.19]}>
              <boxGeometry args={[0.08, 0.08, 0.02]} />
              <meshStandardMaterial color="#ffd700" metalness={0.8} />
            </mesh>
            {/* Arms */}
            <mesh castShadow position={[-0.23, 0.65, 0]} rotation={[0, 0, 0.8]}>
              <capsuleGeometry args={[0.06, 0.35, 4, 8]} />
              <meshStandardMaterial color="#000080" />
            </mesh>
            <mesh castShadow position={[0.23, 0.65, 0]} rotation={[0, 0, -0.8]}>
              <capsuleGeometry args={[0.06, 0.35, 4, 8]} />
              <meshStandardMaterial color="#000080" />
            </mesh>
            {/* Legs */}
            <mesh castShadow position={[-0.09, 0.15, 0]}>
              <capsuleGeometry args={[0.07, 0.3, 4, 8]} />
              <meshStandardMaterial color="#000050" />
            </mesh>
            <mesh castShadow position={[0.09, 0.15, 0]}>
              <capsuleGeometry args={[0.07, 0.3, 4, 8]} />
              <meshStandardMaterial color="#000050" />
            </mesh>
          </group>
        );

      case 'car':
        return (
          <group rotation={[0, rotation, 0]} scale={2.5}>
            {/* Car body */}
            <mesh castShadow position={[0, 0.2, 0]}>
              <boxGeometry args={[0.6, 0.3, 1]} />
              <meshStandardMaterial color="#e74c3c" metalness={0.6} roughness={0.3} />
            </mesh>
            {/* Car top/cabin */}
            <mesh castShadow position={[0, 0.5, -0.1]}>
              <boxGeometry args={[0.5, 0.3, 0.5]} />
              <meshStandardMaterial color="#c0392b" metalness={0.5} roughness={0.4} />
            </mesh>
            {/* Windows */}
            <mesh castShadow position={[0, 0.5, 0.05]}>
              <boxGeometry args={[0.48, 0.25, 0.02]} />
              <meshStandardMaterial color="#87ceeb" transparent opacity={0.6} />
            </mesh>
            {/* Wheels */}
            {[[-0.25, -0.35], [-0.25, 0.35], [0.25, -0.35], [0.25, 0.35]].map(([x, z], i) => (
              <mesh key={i} castShadow position={[x, 0, z]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.12, 0.12, 0.15, 16]} />
                <meshStandardMaterial color="#1a1a1a" />
              </mesh>
            ))}
            {/* Headlights */}
            <mesh castShadow position={[-0.2, 0.2, 0.51]}>
              <sphereGeometry args={[0.05, 8, 8]} />
              <meshStandardMaterial color="#ffff00" emissive="#ffff00" emissiveIntensity={0.5} />
            </mesh>
            <mesh castShadow position={[0.2, 0.2, 0.51]}>
              <sphereGeometry args={[0.05, 8, 8]} />
              <meshStandardMaterial color="#ffff00" emissive="#ffff00" emissiveIntensity={0.5} />
            </mesh>
          </group>
        );

      default:
        return null;
    }
  };

  return (
    <group ref={obstacleRef} position={[xPos, 0.3, initialZ]}>
      {renderObstacle()}
    </group>
  );
}

// Spawner Component
function Spawner() {
  const [dogs, setDogs] = useState<DogProps[]>([]);
  const [obstacles, setObstacles] = useState<ObstacleProps[]>([]);
  const spawnTimerRef = useRef(0);
  const { status, increaseSpeed, score } = useGameStore();

  useFrame((state, delta) => {
    if (status !== 'playing') {
      if (dogs.length > 0) setDogs([]);
      if (obstacles.length > 0) setObstacles([]);
      spawnTimerRef.current = 0;
      return;
    }

    spawnTimerRef.current += delta;

    // Spawn faster as score increases: start at 1.8s, reduce to 0.8s at score 50+
    const spawnInterval = Math.max(0.8, 1.8 - (score / 50));
    
    if (spawnTimerRef.current > spawnInterval) {
      spawnTimerRef.current = 0;

      // Random lane
      const lane = Math.floor(Math.random() * 3) - 1;
      
      // Random choice: 60% obstacles, 40% dogs from houses
      const spawnDog = Math.random() < 0.4;

      if (spawnDog) {
        // Dogs come from left or right houses
        const fromSide = Math.random() > 0.5 ? 'left' : 'right';
        const newDog: DogProps = {
          initialZ: -18,
          lane,
          fromSide,
          id: `dog-${Date.now()}-${Math.random()}`,
        };
        setDogs((prev) => [...prev, newDog]);
      } else {
        // Spawn obstacle only (no dogs from spawner)
        const newObstacle: ObstacleProps = {
          initialZ: -18,
          lane,
          id: `obstacle-${Date.now()}-${Math.random()}`,
        };
        setObstacles((prev) => [...prev, newObstacle]);
      }

      increaseSpeed();
    }
  });

  return (
    <>
      {dogs.map((dog) => (
        <Dog key={dog.id} {...dog} />
      ))}
      {obstacles.map((obstacle) => (
        <Obstacle key={obstacle.id} {...obstacle} />
      ))}
    </>
  );
}

// Main Scene Component - Extreme Motorbike Style
export default function GameScene() {
  const { status } = useGameStore();

  if (status !== 'playing') return null;

  return (
    <Canvas
      shadows
      camera={{ position: [0, 3, 6], fov: 80, near: 0.1, far: 1000 }}
      className="w-full h-full"
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.2,
      }}
    >
      {/* Clear sky gradient */}
      <color attach="background" args={['#87CEEB']} />
      
      {/* Ambient light - bright daytime */}
      <ambientLight intensity={0.8} color="#fff5e6" />
      
      {/* Sun - main directional light (higher for dramatic shadows) */}
      <directionalLight
        position={[15, 20, 10]}
        intensity={2}
        color="#fffaed"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-25}
        shadow-camera-right={25}
        shadow-camera-top={25}
        shadow-camera-bottom={-25}
        shadow-camera-near={0.5}
        shadow-camera-far={60}
        shadow-bias={-0.00005}
      />
      
      {/* Fill light from opposite side */}
      <directionalLight
        position={[-10, 12, -8]}
        intensity={0.5}
        color="#b3d9ff"
      />
      
      {/* Hemisphere light for natural outdoor look */}
      <hemisphereLight
        args={['#87CEEB', '#7ba05b', 0.7]}
      />
      
      {/* Point light above player for extra visibility */}
      <pointLight
        position={[0, 5, 2]}
        intensity={0.6}
        distance={15}
        color="#ffffff"
      />
      
      {/* Atmospheric fog - reduces draw distance realistically */}
      <fog attach="fog" args={['#b8dde8', 20, 60]} />

      {/* Game World */}
      <Road />
      <HousesManager />
      <Player />
      <Spawner />
    </Canvas>
  );
}
