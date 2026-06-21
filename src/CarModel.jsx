import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

// Wheel Component
function Wheel({ position, rotationX, isLeft, rimType }) {
  const wheelRef = useRef();

  useFrame((state, delta) => {
    if (wheelRef.current) {
      // Rotate tires as the car moves
      wheelRef.current.rotation.x += rotationX;
    }
  });

  const rimColor = rimType === 'carbon' ? '#1c1c1f' : '#e2e2e7';
  const rimMetalness = rimType === 'carbon' ? 0.6 : 0.95;
  const rimRoughness = rimType === 'carbon' ? 0.4 : 0.15;

  return (
    <group position={position}>
      {/* Outer Tire */}
      <mesh ref={wheelRef} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.42, 0.42, 0.24, 32]} />
        <meshStandardMaterial color="#121214" roughness={0.85} metalness={0.1} />
        
        {/* Tire Treads (Subtle Detail) */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.41, 0.11, 8, 32]} />
          <meshStandardMaterial color="#1a1a1c" roughness={0.9} />
        </mesh>

        {/* Inner Hub / Rim Base */}
        <mesh rotation={[0, 0, 0]} position={[0, 0, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.25, 16]} />
          <meshStandardMaterial color={rimColor} roughness={rimRoughness} metalness={rimMetalness} />
        </mesh>

        {/* Spokes (Procedural Rim design) */}
        {Array.from({ length: 6 }).map((_, i) => {
          const angle = (i * Math.PI) / 3;
          return (
            <mesh
              key={i}
              position={[Math.sin(angle) * 0.15, 0, Math.cos(angle) * 0.15]}
              rotation={[0, angle, 0]}
            >
              <boxGeometry args={[0.04, 0.26, 0.04]} />
              <meshStandardMaterial color={rimColor} roughness={rimRoughness} metalness={rimMetalness} />
            </mesh>
          );
        })}

        {/* Center Cap */}
        <mesh position={[0, 0.13 * (isLeft ? 1 : -1), 0]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshBasicMaterial color="#00f0ff" />
        </mesh>
      </mesh>
    </group>
  );
}

// Emissive Flowing Battery Cells (Drivetrain Phase)
function BatteryPack({ visible, opacity }) {
  if (!visible) return null;

  return (
    <group position={[0, -0.22, 0]}>
      {/* Battery Tray */}
      <mesh>
        <boxGeometry args={[1.2, 0.08, 2.2]} />
        <meshStandardMaterial color="#0b0f19" roughness={0.5} metalness={0.8} transparent opacity={opacity} />
      </mesh>

      {/* Grid of Battery Cells */}
      {Array.from({ length: 6 }).map((_, zIdx) => {
        const zPos = -0.9 + zIdx * 0.36;
        return Array.from({ length: 4 }).map((_, xIdx) => {
          const xPos = -0.45 + xIdx * 0.3;
          return (
            <mesh key={`${zIdx}-${xIdx}`} position={[xPos, 0.06, zPos]}>
              <cylinderGeometry args={[0.08, 0.08, 0.08, 8]} />
              <meshStandardMaterial
                color="#00f0ff"
                emissive="#00f0ff"
                emissiveIntensity={2.0 * opacity}
                transparent
                opacity={opacity}
              />
            </mesh>
          );
        });
      })}

      {/* Drivetrain Power Cables */}
      <mesh position={[0, 0.06, 1.25]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.5, 8]} />
        <meshStandardMaterial color="#ff5e00" emissive="#ff5e00" emissiveIntensity={opacity} transparent opacity={opacity} />
      </mesh>
      <mesh position={[0, 0.06, -1.25]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.5, 8]} />
        <meshStandardMaterial color="#ff5e00" emissive="#ff5e00" emissiveIntensity={opacity} transparent opacity={opacity} />
      </mesh>
    </group>
  );
}

export default function CarModel({
  paintColor = '#3a3d52',
  wheelSpeed = 0,
  doorOpenProgress = 0,
  wireframe = false,
  glassBody = false,
  rimType = 'sport',
}) {
  const bodyRef = useRef();

  // Scissor Door Angles (opens upwards and forwards)
  const leftDoorRotationY = -0.15 * doorOpenProgress;
  const leftDoorRotationZ = 0.8 * doorOpenProgress;
  const leftDoorPositionX = -0.05 * doorOpenProgress;
  const leftDoorPositionY = 0.35 * doorOpenProgress;

  const rightDoorRotationY = 0.15 * doorOpenProgress;
  const rightDoorRotationZ = -0.8 * doorOpenProgress;
  const rightDoorPositionX = 0.05 * doorOpenProgress;
  const rightDoorPositionY = 0.35 * doorOpenProgress;

  // Materials Config
  const bodyOpacity = glassBody ? 0.15 : 1.0;
  const bodyMetalness = glassBody ? 0.1 : 0.95;
  const bodyRoughness = glassBody ? 0.05 : 0.18;

  return (
    <group ref={bodyRef}>
      {/* 1. CHASSIS / UNDERCARRIAGE */}
      <mesh position={[0, -0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.12, 4.2]} />
        <meshStandardMaterial
          color="#0f0f12"
          roughness={0.6}
          metalness={0.8}
          wireframe={wireframe}
        />
      </mesh>

      {/* 2. MAIN BODY - LOWER SHELL */}
      <mesh position={[0, -0.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.76, 0.24, 4.3]} />
        <meshPhysicalMaterial
          color={paintColor}
          roughness={bodyRoughness}
          metalness={bodyMetalness}
          clearcoat={glassBody ? 0.0 : 1.0}
          clearcoatRoughness={0.1}
          transparent={glassBody}
          opacity={bodyOpacity}
          wireframe={wireframe}
        />
      </mesh>

      {/* 3. FRONT HOOD & AERODYNAMIC WEDGES */}
      <group position={[0, -0.02, 1.45]}>
        <mesh castShadow receiveShadow rotation={[-0.14, 0, 0]}>
          <boxGeometry args={[1.74, 0.18, 1.3]} />
          <meshPhysicalMaterial
            color={paintColor}
            roughness={bodyRoughness}
            metalness={bodyMetalness}
            clearcoat={glassBody ? 0.0 : 1.0}
            clearcoatRoughness={0.1}
            transparent={glassBody}
            opacity={bodyOpacity}
            wireframe={wireframe}
          />
        </mesh>
      </group>

      {/* Front Air Splitter */}
      <mesh position={[0, -0.24, 2.15]}>
        <boxGeometry args={[1.8, 0.06, 0.3]} />
        <meshStandardMaterial color="#020202" roughness={0.5} metalness={0.9} wireframe={wireframe} />
      </mesh>

      {/* 4. REAR TAIL DECK & DIFFUSER */}
      <group position={[0, 0.02, -1.5]}>
        <mesh castShadow receiveShadow rotation={[0.08, 0, 0]}>
          <boxGeometry args={[1.72, 0.2, 1.2]} />
          <meshPhysicalMaterial
            color={paintColor}
            roughness={bodyRoughness}
            metalness={bodyMetalness}
            clearcoat={glassBody ? 0.0 : 1.0}
            transparent={glassBody}
            opacity={bodyOpacity}
            wireframe={wireframe}
          />
        </mesh>
        
        {/* Active Aerodynamic Spoiler */}
        <mesh position={[0, 0.16 + 0.1 * doorOpenProgress, -0.4]} rotation={[0.02 - 0.1 * doorOpenProgress, 0, 0]}>
          <boxGeometry args={[1.65, 0.04, 0.35]} />
          <meshStandardMaterial color="#08080a" roughness={0.3} metalness={0.9} wireframe={wireframe} />
        </mesh>
      </group>

      {/* Rear Diffuser */}
      <mesh position={[0, -0.25, -2.15]} rotation={[0.2, 0, 0]}>
        <boxGeometry args={[1.7, 0.1, 0.4]} />
        <meshStandardMaterial color="#020202" roughness={0.5} metalness={0.9} />
      </mesh>

      {/* 5. CABIN / ROOF & WINDSHIELD (Tinted Glass) */}
      <mesh position={[0, 0.28, -0.2]} castShadow>
        <boxGeometry args={[1.3, 0.52, 1.8]} />
        <meshPhysicalMaterial
          color="#0d0e12"
          roughness={0.05}
          metalness={0.1}
          transparent
          opacity={glassBody ? 0.15 : 0.82}
          transmission={0.8}
          thickness={1.5}
          wireframe={wireframe}
        />
      </mesh>

      {/* Windshield Glass */}
      <mesh position={[0, 0.22, 0.95]} rotation={[-0.7, 0, 0]} castShadow>
        <boxGeometry args={[1.28, 0.05, 1.1]} />
        <meshPhysicalMaterial
          color="#0c0c0e"
          roughness={0.02}
          metalness={0.1}
          transparent
          opacity={glassBody ? 0.15 : 0.88}
          transmission={0.95}
          thickness={0.8}
          wireframe={wireframe}
        />
      </mesh>

      {/* 6. SCISSOR DOORS (Left / Right Sides) */}
      {/* Left Door */}
      <group
        position={[-0.88 + leftDoorPositionX, 0.06 + leftDoorPositionY, 0.1]}
        rotation={[0, leftDoorRotationY, leftDoorRotationZ]}
      >
        <mesh castShadow>
          {/* Hinge offset is adjusted by translating geometry */}
          <boxGeometry args={[0.08, 0.48, 1.5]} />
          <meshPhysicalMaterial
            color={paintColor}
            roughness={bodyRoughness}
            metalness={bodyMetalness}
            clearcoat={glassBody ? 0.0 : 1.0}
            transparent={glassBody}
            opacity={bodyOpacity}
            wireframe={wireframe}
          />
        </mesh>
        
        {/* Side Mirror */}
        <mesh position={[-0.1, 0.22, 0.6]} rotation={[0, 0.2, 0.1]}>
          <boxGeometry args={[0.18, 0.06, 0.12]} />
          <meshStandardMaterial color="#0d0e12" roughness={0.3} metalness={0.8} />
        </mesh>
      </group>

      {/* Right Door */}
      <group
        position={[0.88 + rightDoorPositionX, 0.06 + rightDoorPositionY, 0.1]}
        rotation={[0, rightDoorRotationY, rightDoorRotationZ]}
      >
        <mesh castShadow>
          <boxGeometry args={[0.08, 0.48, 1.5]} />
          <meshPhysicalMaterial
            color={paintColor}
            roughness={bodyRoughness}
            metalness={bodyMetalness}
            clearcoat={glassBody ? 0.0 : 1.0}
            transparent={glassBody}
            opacity={bodyOpacity}
            wireframe={wireframe}
          />
        </mesh>
        
        {/* Side Mirror */}
        <mesh position={[0.1, 0.22, 0.6]} rotation={[0, -0.2, -0.1]}>
          <boxGeometry args={[0.18, 0.06, 0.12]} />
          <meshStandardMaterial color="#0d0e12" roughness={0.3} metalness={0.8} />
        </mesh>
      </group>

      {/* 7. HIGH-TECH GLOW LIGHTS */}
      {/* Laser Cyan Headlights */}
      <group position={[0, -0.06, 2.1]}>
        {/* Left Headlight */}
        <mesh position={[-0.68, 0, 0]} rotation={[0, 0, -0.1]}>
          <boxGeometry args={[0.26, 0.03, 0.08]} />
          <meshStandardMaterial
            color="#00f0ff"
            emissive="#00f0ff"
            emissiveIntensity={4}
            toneMapped={false}
          />
        </mesh>
        <pointLight position={[-0.68, 0, 0.1]} color="#00f0ff" intensity={1.5} distance={3.0} />

        {/* Right Headlight */}
        <mesh position={[0.68, 0, 0]} rotation={[0, 0, 0.1]}>
          <boxGeometry args={[0.26, 0.03, 0.08]} />
          <meshStandardMaterial
            color="#00f0ff"
            emissive="#00f0ff"
            emissiveIntensity={4}
            toneMapped={false}
          />
        </mesh>
        <pointLight position={[0.68, 0, 0.1]} color="#00f0ff" intensity={1.5} distance={3.0} />
      </group>

      {/* Laser Red Tail Light Strip */}
      <group position={[0, 0.04, -2.12]}>
        <mesh>
          <boxGeometry args={[1.62, 0.02, 0.05]} />
          <meshStandardMaterial
            color="#ff003c"
            emissive="#ff003c"
            emissiveIntensity={5}
            toneMapped={false}
          />
        </mesh>
        <pointLight position={[0, 0, -0.1]} color="#ff003c" intensity={1.2} distance={3.0} />
      </group>

      {/* Underglow (Cyan LED Strips) */}
      <group position={[0, -0.29, 0]}>
        {/* Underglow glow representation - lights up the floor grid */}
        <pointLight position={[0, -0.05, 0.8]} color="#00f0ff" intensity={1.8} distance={2.5} />
        <pointLight position={[0, -0.05, -0.8]} color="#00f0ff" intensity={1.8} distance={2.5} />
      </group>

      {/* 8. DRIVETRAIN & BATTERY CELLS (Shown inside on transparent mode) */}
      <BatteryPack visible={glassBody || wireframe} opacity={glassBody ? 1.0 : 0.0} />

      {/* 9. WHEELS (Positioned at wheels arches) */}
      {/* Front Left */}
      <Wheel
        position={[-0.92, -0.22, 1.42]}
        rotationX={wheelSpeed}
        isLeft={true}
        rimType={rimType}
      />
      {/* Front Right */}
      <Wheel
        position={[0.92, -0.22, 1.42]}
        rotationX={wheelSpeed}
        isLeft={false}
        rimType={rimType}
      />
      {/* Rear Left */}
      <Wheel
        position={[-0.92, -0.22, -1.36]}
        rotationX={wheelSpeed}
        isLeft={true}
        rimType={rimType}
      />
      {/* Rear Right */}
      <Wheel
        position={[0.92, -0.22, -1.36]}
        rotationX={wheelSpeed}
        isLeft={false}
        rimType={rimType}
      />
    </group>
  );
}
