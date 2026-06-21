import React, { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useScroll, Grid, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import CarModel from './CarModel';
import CarModel2 from './CarModel2';

// Wind Tunnel Particles for Aerodynamics Phase
function AerodynamicParticles({ active }) {
  const count = 40;
  const meshRef = useRef();

  // Generate initial random particles streaming along the car body
  const particles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: (Math.random() - 0.5) * 1.5, // Spread across car width
        y: -0.2 + Math.random() * 0.7,   // Car height range
        z: (Math.random() - 0.5) * 10,   // Long stream path
        speed: 8 + Math.random() * 6,    // Speed of airflow
        scale: 0.05 + Math.random() * 0.1,
      });
    }
    return arr;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    particles.forEach((p, i) => {
      // Stream particles from front (positive z) to back (negative z)
      p.z -= p.speed * delta;

      // Reset particle to front if it goes past the car rear
      if (p.z < -5) {
        p.z = 5;
        p.x = (Math.random() - 0.5) * 1.4;
        p.y = -0.2 + Math.random() * 0.65;
      }

      // Add a wave effect (aerodynamic flow deflection) over the hood/windshield area
      let currentY = p.y;
      // If particle is near the hood (z between 0.8 and 1.8) deflect upwards
      if (p.z > 0.8 && p.z < 1.8) {
        const factor = (1.8 - p.z) / 1.0;
        currentY += factor * 0.25;
      }
      // If particle is near windshield/roof (z between -0.6 and 0.8) deflect higher
      else if (p.z >= -0.6 && p.z <= 0.8) {
        currentY += 0.25 + (0.8 - p.z) * 0.15;
      }

      dummy.position.set(p.x, currentY, p.z);
      dummy.scale.set(0.04, 0.04, 0.35); // Long stretched particle lines
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  // Smooth opacity fade based on whether stage is active
  const matRef = useRef();
  useFrame((state, delta) => {
    if (matRef.current) {
      const targetOpacity = active ? 0.8 : 0.0;
      matRef.current.opacity = THREE.MathUtils.lerp(matRef.current.opacity, targetOpacity, 6 * delta);
    }
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial
        ref={matRef}
        color="#00f0ff"
        transparent
        opacity={0}
        blending={THREE.AdditiveBlending}
      />
    </instancedMesh>
  );
}

export default function Scene({ paintColor, rimType }) {
  const scroll = useScroll();
  const { camera } = useThree();
  const carGroupRef = useRef();

  // References for animating state variables smoothly
  const stateValues = useRef({
    wheelSpeed: 0,
    doorOpen: 0,
    glassBody: false,
    glassBodyOpacity: 0,
    particlesActive: false,
  });

  // Setup camera targets and path checkpoints
  const camPos = useMemo(() => new THREE.Vector3(), []);
  const camLookAt = useMemo(() => new THREE.Vector3(), []);
  const carRot = useMemo(() => new THREE.Euler(), []);

  useFrame((state, delta) => {
    // Current scroll offset (ranges from 0 to 1)
    const r = scroll.offset;

    // Define camera position and target checkpoints based on scroll phases
    let targetCamPos = new THREE.Vector3(3.6, 0.6, 5.0); // 1. Hero
    let targetLookAt = new THREE.Vector3(0, 0, 0);
    let targetCarRot = new THREE.Euler(0, -0.4, 0); // Gentle angle
    
    let isGlass = false;
    let isParticles = false;
    let targetWheelSpeed = 0;
    let targetDoorOpen = 0;

    if (r < 0.22) {
      // Phase 1: Hero Intro (r: 0.0 - 0.22)
      // Transition from start angle to ready angle
      const t = r / 0.22;
      targetCamPos.set(
        THREE.MathUtils.lerp(3.6, 3.2, t),
        THREE.MathUtils.lerp(0.6, 0.5, t),
        THREE.MathUtils.lerp(5.0, 4.8, t)
      );
      targetLookAt.set(0, 0, 0);
      // Spinning wheels as the presentation starts
      targetWheelSpeed = 0.8;
      // Idle car hovering
      targetCarRot.set(
        Math.sin(state.clock.getElapsedTime() * 1.5) * 0.02,
        -0.4 + r * 0.5 + Math.cos(state.clock.getElapsedTime() * 0.8) * 0.01,
        0
      );
    } else if (r >= 0.22 && r < 0.48) {
      // Phase 2: Aerodynamics / Wind Tunnel (r: 0.22 - 0.48)
      // Car turns to show perfect side profile
      const t = (r - 0.22) / 0.26;
      targetCamPos.set(
        THREE.MathUtils.lerp(3.2, 4.5, t),
        THREE.MathUtils.lerp(0.5, 0.15, t),
        THREE.MathUtils.lerp(4.8, 0.0, t)
      );
      targetLookAt.set(0, 0.1, 0);
      targetCarRot.set(0, THREE.MathUtils.lerp(-0.4 + 0.22 * 0.5, 0, t), 0);
      
      targetWheelSpeed = 1.6; // High speed
      isParticles = true;     // Activate wind tunnel particles
    } else if (r >= 0.48 && r < 0.70) {
      // Phase 3: Drivetrain / Battery (r: 0.48 - 0.70)
      // Car turns to elevated front-quarter view. Shell becomes transparent glass.
      const t = (r - 0.48) / 0.22;
      targetCamPos.set(
        THREE.MathUtils.lerp(4.5, -2.8, t),
        THREE.MathUtils.lerp(0.15, 2.2, t),
        THREE.MathUtils.lerp(0.0, 3.2, t)
      );
      targetLookAt.set(0, -0.2, 0);
      targetCarRot.set(
        0,
        THREE.MathUtils.lerp(0, Math.PI * 0.65, t),
        0
      );
      
      targetWheelSpeed = 0.3; // Slow spin
      isGlass = true;        // Show interior & battery
    } else if (r >= 0.70 && r < 0.86) {
      // Phase 4: Cabin Technology & Scissor Doors (r: 0.70 - 0.86)
      // Zoom close to doors. Scissor doors swing open. Underglow shines.
      const t = (r - 0.70) / 0.16;
      targetCamPos.set(
        THREE.MathUtils.lerp(-2.8, -1.8, t),
        THREE.MathUtils.lerp(2.2, 0.42, t),
        THREE.MathUtils.lerp(3.2, 0.7, t)
      );
      // Shift lookat slightly to focus on cabin door hinge area
      targetLookAt.set(
        THREE.MathUtils.lerp(0, -0.3, t),
        THREE.MathUtils.lerp(-0.2, 0.08, t),
        THREE.MathUtils.lerp(0, 0.1, t)
      );
      targetCarRot.set(0, Math.PI * 0.65, 0);

      targetWheelSpeed = 0;
      targetDoorOpen = Math.min(1.0, t * 1.3); // Open doors upwards
    } else {
      // Phase 5: Final Configurator & Pre-order (r: 0.86 - 1.0)
      // Doors close. Camera transitions to hero-style showcase. Platform rotates.
      const t = (r - 0.86) / 0.14;
      targetCamPos.set(
        THREE.MathUtils.lerp(-1.8, 3.4, t),
        THREE.MathUtils.lerp(0.42, 0.8, t),
        THREE.MathUtils.lerp(0.7, 4.4, t)
      );
      targetLookAt.set(
        THREE.MathUtils.lerp(-0.3, 0.0, t),
        THREE.MathUtils.lerp(0.08, -0.05, t),
        THREE.MathUtils.lerp(0.1, 0.0, t)
      );

      targetWheelSpeed = 0.1; // Slow display turn
      targetDoorOpen = Math.max(0.0, 1.0 - t * 4.0); // Close doors quickly
      
      // Auto rotate the car continuously on the stage in this final phase
      const spinAngle = Math.PI * 0.65 - t * (Math.PI * 0.65) + state.clock.getElapsedTime() * 0.15;
      targetCarRot.set(0, spinAngle, 0);
    }

    // Lerp camera and car state variables for extreme smoothness
    camera.position.lerp(targetCamPos, 5 * delta);
    camLookAt.lerp(targetLookAt, 5 * delta);
    camera.lookAt(camLookAt);

    if (carGroupRef.current) {
      // Lerp car rotations
      carRot.set(targetCarRot.x, targetCarRot.y, targetCarRot.z);
      carGroupRef.current.quaternion.slerp(new THREE.Quaternion().setFromEuler(carRot), 6 * delta);

      // Subtle breathing motion for luxury feel
      carGroupRef.current.position.y = Math.sin(state.clock.getElapsedTime() * 1.5) * 0.03 - 0.1;
    }

    // Lerp wheel speeds, door openings, and state toggles
    stateValues.current.wheelSpeed = THREE.MathUtils.lerp(stateValues.current.wheelSpeed, targetWheelSpeed, 4 * delta);
    stateValues.current.doorOpen = THREE.MathUtils.lerp(stateValues.current.doorOpen, targetDoorOpen, 6 * delta);
    stateValues.current.glassBody = isGlass;
    stateValues.current.particlesActive = isParticles;
  });

  return (
    <>
      {/* Dynamic Aerodynamic Wind Stream Lines */}
      {/* <AerodynamicParticles active={stateValues.current.particlesActive} /> */}

      {/* Car Model Wrapper */}
      <group ref={carGroupRef} position={[0, -0.1, 0]}>
        <CarModel2
          paintColor={paintColor}
          wheelSpeed={stateValues.current.wheelSpeed}
          doorOpenProgress={stateValues.current.doorOpen}
          glassBody={stateValues.current.glassBody}
          rimType={rimType}
        />
      </group>

      {/* Lights Setup */}
      <ambientLight intensity={0.65} color="#121225" />
      
      {/* Studio Key Light (casts shadows) */}
      <directionalLight
        castShadow
        position={[8, 12, 10]}
        intensity={2.8}
        color="#ffffff"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={25}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
        shadow-bias={-0.0005}
      />

      {/* Cyber Rim Light (Pink/Purple) */}
      <directionalLight
        position={[-10, 5, -8]}
        intensity={2.2}
        color="#b500ff"
      />

      {/* Fill Light (Soft Blue) */}
      <directionalLight
        position={[2, -3, 8]}
        intensity={1.0}
        color="#00f0ff"
      />

      {/* Ground shadows underneath the vehicle */}
      <ContactShadows
        position={[0, -0.68, 0]}
        opacity={0.7}
        scale={12}
        blur={2.4}
        far={1.6}
      />

      {/* Cyber Grid Floor Floor */}
      <Grid
        position={[0, -0.68, 0]}
        args={[30, 30]}
        cellSize={0.4}
        cellThickness={0.8}
        cellColor="#0e1526"
        sectionSize={2.0}
        sectionThickness={1.2}
        sectionColor="#00c8ff"
        fadeDistance={18}
        infiniteGrid
      />

      {/* Subtle Fog for depth */}
      <fog attach="fog" args={['#050508', 5, 20]} />
    </>
  );
}
