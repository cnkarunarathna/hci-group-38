"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { RoomConfig } from "@/store/useStore";

export const ReadOnlyRoom3D = ({ roomConfig }: { roomConfig: any }) => {
  const width = roomConfig.width || 500;
  const length = roomConfig.length || 500;
  const colorScheme = roomConfig.colorScheme || roomConfig.color || "#e2e8f0";
  const wallColor = roomConfig.wallColor || "#f1f5f9";

  // Pre-create materials to avoid re-creating them on every render
  const floorMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: colorScheme,
        roughness: 0.8,
        metalness: 0.1,
      }),
    [colorScheme],
  );

  const wallMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: wallColor,
        roughness: 0.9,
        metalness: 0.05,
      }),
    [wallColor],
  );

  const wallHeight = 250; // Standard wall height
  const wallThickness = 10;

  return (
    <group>
      {/* Floor */}
      <mesh
        position={[width / 2, -0.1, length / 2]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[width, length]} />
        <primitive object={floorMaterial} />
      </mesh>

      {/* Walls Group */}
      <group position={[width / 2, wallHeight / 2, length / 2]}>
        {/* Back Wall */}
        <mesh
          position={[0, 0, -length / 2 - wallThickness / 2]}
          receiveShadow
          castShadow
        >
          <boxGeometry
            args={[width + wallThickness * 2, wallHeight, wallThickness]}
          />
          <primitive object={wallMaterial} />
        </mesh>

        {/* Front Wall (Optional - usually left open for viewing, but adding a low rim is nice) */}
        <mesh
          position={[0, -wallHeight / 2 + 10, length / 2 + wallThickness / 2]}
          receiveShadow
          castShadow
        >
          <boxGeometry args={[width + wallThickness * 2, 20, wallThickness]} />
          <primitive object={wallMaterial} />
        </mesh>

        {/* Left Wall */}
        <mesh
          position={[-width / 2 - wallThickness / 2, 0, 0]}
          receiveShadow
          castShadow
        >
          <boxGeometry args={[wallThickness, wallHeight, length]} />
          <primitive object={wallMaterial} />
        </mesh>

        {/* Right Wall */}
        <mesh
          position={[width / 2 + wallThickness / 2, 0, 0]}
          receiveShadow
          castShadow
        >
          <boxGeometry args={[wallThickness, wallHeight, length]} />
          <primitive object={wallMaterial} />
        </mesh>
      </group>
    </group>
  );
};
