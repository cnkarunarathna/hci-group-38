'use client';

import React, { useMemo } from 'react';
import { useStore } from '@/store/useStore';
import * as THREE from 'three';

export const Room3D = () => {
  const { roomConfig } = useStore();

  const wallHeight = 250;
  const wallThickness = 10;
  const w = roomConfig.width;
  const l = roomConfig.length;

  // ✅ Stable floor material
  const floorMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: roomConfig.colorScheme,
        roughness: 1,
        metalness: 0,
      }),
    [roomConfig.colorScheme]
  );

  // ✅ Clean wall material (NO transparency, NO DoubleSide)
  const wallMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#f1f5f9',
        roughness: 1,
        metalness: 0,
      }),
    []
  );

  return (
    <group>
      {/* ================= FLOOR ================= */}
      <mesh
        receiveShadow
        rotation={[-Math.PI / 2, 0, 0]}
        position={[w / 2, 0, l / 2]}
      >
        <planeGeometry args={[w, l]} />
        <primitive object={floorMaterial} attach="material" />
      </mesh>

      {/* ================= WALLS ================= */}

      {/* Back Wall */}
      <mesh
        position={[w / 2, wallHeight / 2, l]}
        castShadow={false}
        receiveShadow={false}
      >
        <boxGeometry args={[w, wallHeight, wallThickness]} />
        <primitive object={wallMaterial} attach="material" />
      </mesh>

      {/* Front Wall */}
      <mesh
        position={[w / 2, wallHeight / 2, 0]}
        castShadow={false}
        receiveShadow={false}
      >
        <boxGeometry args={[w, wallHeight, wallThickness]} />
        <primitive object={wallMaterial} attach="material" />
      </mesh>

      {/* Left Wall */}
      <mesh
        position={[0, wallHeight / 2, l / 2]}
        castShadow={false}
        receiveShadow={false}
      >
        <boxGeometry args={[wallThickness, wallHeight, l]} />
        <primitive object={wallMaterial} attach="material" />
      </mesh>

      {/* Right Wall */}
      <mesh
        position={[w, wallHeight / 2, l / 2]}
        castShadow={false}
        receiveShadow={false}
      >
        <boxGeometry args={[wallThickness, wallHeight, l]} />
        <primitive object={wallMaterial} attach="material" />
      </mesh>

      {/* ================= GRID (Z-FIGHT FIXED) ================= */}
      <gridHelper
        args={[Math.max(w, l), Math.max(w, l) / 50]}
        position={[w / 2, 1, l / 2]} // 👈 raised to prevent z-fighting
      />
    </group>
  );
};