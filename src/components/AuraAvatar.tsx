import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial, Float, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { HealthData } from '../types';

function AvatarCore({ healthData }: { healthData: HealthData }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Map health metrics to visual distortions
  const distortion = healthData.mood === 'recovery' ? 0.05 : healthData.stressLevel / 100;
  const speed = healthData.mood === 'recovery' ? 0.5 : (healthData.mood === 'energetic' ? 3 : 1);
  
  let color = '#00FFCC'; // Default mint
  if (healthData.mood === 'recovery') color = '#A855F7'; // Soft violet
  else if (healthData.hydration < 30) color = '#FFB300'; // Amber
  
  const isGoalMet = healthData.hydration >= 100 || healthData.proteinGoal >= 100;

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
      // Pulse effect based on HRV
      const pulseBase = Math.sin(state.clock.elapsedTime * (healthData.hrv / 20)) * 0.05;
      const pulseGoal = isGoalMet ? Math.sin(state.clock.elapsedTime * 10) * 0.02 : 0;
      meshRef.current.scale.setScalar(1 + pulseBase + pulseGoal);
    }
  });

  return (
    <Float speed={speed} rotationIntensity={0.5} floatIntensity={0.5}>
      <Sphere ref={meshRef} args={[1, 64, 64]}>
        <MeshDistortMaterial
          color={color}
          speed={speed}
          distort={distortion}
          radius={1}
          emissive={isGoalMet ? '#FFFFFF' : color}
          emissiveIntensity={isGoalMet ? 1 : 0.5}
          roughness={0.1}
          metalness={1}
        />
      </Sphere>
    </Float>
  );
}

export default function AuraAvatar({ healthData }: { healthData: HealthData }) {
  return (
    <div className="w-full h-[400px] relative">
      <Canvas camera={{ position: [0, 0, 4], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <spotLight position={[-10, 10, 10]} angle={0.15} penumbra={1} />
        <AvatarCore healthData={healthData} />
        <Environment preset="night" />
      </Canvas>
      
      {/* Bio-luminescent particles overlay could be added here */}
      <div className="absolute inset-0 pointer-events-none bg-radial-gradient from-transparent to-obsidian opacity-50" />
    </div>
  );
}
