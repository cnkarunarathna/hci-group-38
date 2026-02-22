'use client';

import React, { useMemo } from 'react';
import { FurnitureItem, useStore } from '@/store/useStore';
import * as THREE from 'three';

export const Furniture3DItem = ({ item }: { item: FurnitureItem }) => {
  const { activeItem, setActiveItem } = useStore();
  const isActive = activeItem === item.id;

  const { material, activeMaterial } = useMemo(() => {
    return {
      material: new THREE.MeshStandardMaterial({
        color: item.color,
        roughness: 0.3,
        metalness: 0.1,
      }),
      activeMaterial: new THREE.MeshStandardMaterial({
        color: item.color,
        roughness: 0.3,
        metalness: 0.1,
        emissive: new THREE.Color('#3b82f6'),
        emissiveIntensity: 0.3,
      })
    };
  }, [item.color]);

  // Calculate scaled dimensions
  const w = item.width * item.scale;
  const d = item.depth * item.scale;
  const h = item.height * item.scale;

  // Transform 2D coordinates and rotation to 3D space
  // Rotation in 2D is clockwise. 3D rotates around Y axis.
  const rad = (-item.rotation * Math.PI) / 180;

  return (
    <mesh
      position={[item.x, h / 2, item.y]}
      rotation={[0, rad, 0]}
      castShadow
      receiveShadow
      onClick={(e) => {
        e.stopPropagation();
        setActiveItem(item.id);
      }}
      onPointerOver={(e) => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(e) => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Simple Box Representation. For a real app we would load glTF models based on item.type */}
      {item.type === 'Table' && item.width === item.depth ? (
        <cylinderGeometry args={[w / 2, w / 2, h, 32]} />
      ) : (
        <boxGeometry args={[w, h, d]} />
      )}
      <primitive object={isActive ? activeMaterial : material} attach="material" />
    </mesh>
  );
};
