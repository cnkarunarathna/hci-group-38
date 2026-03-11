"use client";

import React, { useMemo, useRef } from "react";
import { useStore } from "@/store/useStore";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const AutoHidingWall = ({
  position,
  args,
  material,
  hideCondition,
}: {
  position: [number, number, number];
  args: [number, number, number];
  material: THREE.Material;
  hideCondition: (camPos: THREE.Vector3) => boolean;
}) => {
  const meshRef = useRef<THREE.Mesh>(null!);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.visible = !hideCondition(state.camera.position);
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={position}
      castShadow={false}
      receiveShadow={false}
    >
      <boxGeometry args={args} />
      <primitive object={material} attach="material" />
    </mesh>
  );
};

export const Room3D = () => {
  const { roomConfig } = useStore();

  const wallHeight = 250;
  const wallThickness = 10;
  const w = roomConfig.width;
  const l = roomConfig.length;

  // ✅ Stable floor material
  const floorMaterial = useMemo(() => {
    if (roomConfig.shading === "flat") {
      return new THREE.MeshBasicMaterial({
        color: roomConfig.colorScheme,
        side: THREE.DoubleSide,
      });
    }
    return new THREE.MeshStandardMaterial({
      color: roomConfig.colorScheme,
      roughness: 1,
      metalness: 0,
      wireframe: roomConfig.shading === "wireframe",
      side: THREE.DoubleSide,
    });
  }, [roomConfig.colorScheme, roomConfig.shading]);

  // ✅ Clean wall material (NO transparency, NO DoubleSide)
  const wallMaterial = useMemo(() => {
    if (roomConfig.shading === "flat") {
      return new THREE.MeshBasicMaterial({ color: roomConfig.wallColor });
    }
    return new THREE.MeshStandardMaterial({
      color: roomConfig.wallColor,
      roughness: 1,
      metalness: 0,
      wireframe: roomConfig.shading === "wireframe",
    });
  }, [roomConfig.wallColor, roomConfig.shading]);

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
      <AutoHidingWall
        position={[w / 2, wallHeight / 2, l]}
        args={[w, wallHeight, wallThickness]}
        material={wallMaterial}
        hideCondition={(camPos) => camPos.z > 0}
      />

      {/* Front Wall */}
      <AutoHidingWall
        position={[w / 2, wallHeight / 2, 0]}
        args={[w, wallHeight, wallThickness]}
        material={wallMaterial}
        hideCondition={(camPos) => camPos.z < 0}
      />

      {/* Left Wall */}
      <AutoHidingWall
        position={[0, wallHeight / 2, l / 2]}
        args={[wallThickness, wallHeight, l]}
        material={wallMaterial}
        hideCondition={(camPos) => camPos.x < 0}
      />

      {/* Right Wall */}
      <AutoHidingWall
        position={[w, wallHeight / 2, l / 2]}
        args={[wallThickness, wallHeight, l]}
        material={wallMaterial}
        hideCondition={(camPos) => camPos.x > 0}
      />

      {/* ================= GRID (Z-FIGHT FIXED) ================= */}
      {/* 
        The built-in gridHelper only creates square grids centered at 0,0,0.
        To make a rectangular grid that fits exactly over our floor, we need to create
        a custom grid using LineSegments or adjust the texture. We can use a custom material on a plane
        to render a perfect grid. 
      */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[w / 2, 1, l / 2]}>
        <planeGeometry args={[w, l]} />
        <meshBasicMaterial
          color="#aaaaaa"
          transparent
          opacity={0.3}
          wireframe={false}
          side={THREE.DoubleSide}
          map={new THREE.TextureLoader().load(
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50"><rect width="50" height="50" fill="none" stroke="%23ffffff" stroke-width="1"/></svg>',
            (texture) => {
              texture.wrapS = THREE.RepeatWrapping;
              texture.wrapT = THREE.RepeatWrapping;
              texture.repeat.set(w / 50, l / 50); // 50cm grid size
              texture.needsUpdate = true;
            },
          )}
        />
      </mesh>
    </group>
  );
};
