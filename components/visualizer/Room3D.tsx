'use client';

import React, { useMemo } from 'react';
import { useStore } from '@/store/useStore';
import * as THREE from 'three';

export const Room3D = () => {
  const { roomConfig } = useStore();
  
  // Materials that only re-create when color changes
  const floorMaterial = useMemo(() => new THREE.MeshStandardMaterial({ 
    color: roomConfig.colorScheme,
    roughness: 0.8,
  }), [roomConfig.colorScheme]);

  const wallMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#f8fafc',
    roughness: 0.9,
    transparent: true,
    opacity: 0.2, // very transparent to see from outside clearly
    side: THREE.DoubleSide
  }), []);

  const wallHeight = 250; // standard room height e.g., 250cm
  const w = roomConfig.width;
  const l = roomConfig.length;
  const t = 10; // wall thickness

  return (
    <group>
      {/* Floor - centered at (w/2, 0, l/2) to match 2D Canvas coordinate mapping */}
      <mesh 
        receiveShadow 
        rotation={[-Math.PI / 2, 0, 0]} 
        position={[w/2, 0, l/2]}
      >
        <planeGeometry args={[w, l]} />
        <primitive object={floorMaterial} attach="material" />
      </mesh>
      
      {/* Bottom Wall near Z=l (Y=l in 2D) */}
      <mesh position={[w/2, wallHeight/2, l]} castShadow receiveShadow>
        <boxGeometry args={[w, wallHeight, t]} />
        <primitive object={wallMaterial} attach="material" />
      </mesh>
      
      {/* Top Wall near Z=0 (Y=0 in 2D) */}
      <mesh position={[w/2, wallHeight/2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, wallHeight, t]} />
        <primitive object={wallMaterial} attach="material" />
      </mesh>
      
      {/* Left Wall near X=0 */}
      <mesh position={[0, wallHeight/2, l/2]} castShadow receiveShadow>
        <boxGeometry args={[t, wallHeight, l]} />
        <primitive object={wallMaterial} attach="material" />
      </mesh>
      
      {/* Right Wall near X=w */}
      <mesh position={[w, wallHeight/2, l/2]} castShadow receiveShadow>
        <boxGeometry args={[t, wallHeight, l]} />
        <primitive object={wallMaterial} attach="material" />
      </mesh>
      
      <gridHelper 
        args={[Math.max(w, l) * 2, Math.max(w, l) / 50, '#cccccc', '#dddddd']} 
        position={[w/2, 0.1, l/2]} 
      />
    </group>
  );
};
