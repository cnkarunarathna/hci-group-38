"use client";

import React, { useMemo, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { toProxiedUrl } from "@/utils";
import { getFloorPlanBounds } from "@/lib/floorplan";

// Pre-load common models so they are ready instantly
useGLTF.preload("/models/chairModernCushion.glb");
useGLTF.preload("/models/tableCoffee.glb");
useGLTF.preload("/models/loungeSofa.glb");
useGLTF.preload("/models/bedDouble.glb");

const getModelForType = (type: string) => {
  switch (type) {
    case "Chair":
      return "/models/chairModernCushion.glb";
    case "Table":
      return "/models/tableCoffee.glb";
    case "Sofa":
      return "/models/loungeSofa.glb";
    case "Bed":
      return "/models/bedDouble.glb";
    default:
      return "/models/tableCoffee.glb"; // Fallback
  }
};

const StaticRoom3D = ({
  width,
  length,
  floorColor,
  wallColor,
  shading,
}: any) => {
  const wallHeight = 250;
  const wallThickness = 10;
  const w = width;
  const l = length;

  const floorMaterial = useMemo(() => {
    if (shading === "flat") {
      return new THREE.MeshBasicMaterial({
        color: floorColor,
        side: THREE.DoubleSide,
      });
    }
    return new THREE.MeshStandardMaterial({
      color: floorColor,
      roughness: 1,
      metalness: 0,
      wireframe: shading === "wireframe",
      side: THREE.DoubleSide,
    });
  }, [floorColor, shading]);

  const wallMaterial = useMemo(() => {
    if (shading === "flat") {
      return new THREE.MeshBasicMaterial({ color: wallColor });
    }
    return new THREE.MeshStandardMaterial({
      color: wallColor,
      roughness: 1,
      metalness: 0,
      wireframe: shading === "wireframe",
    });
  }, [wallColor, shading]);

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
      {/* Left Wall */}
      <mesh
        position={[0, wallHeight / 2, l / 2]}
        castShadow={false}
        receiveShadow={false}
      >
        <boxGeometry args={[wallThickness, wallHeight, l]} />
        <primitive object={wallMaterial} attach="material" />
      </mesh>
    </group>
  );
};

const StaticFurniture3DItem = ({ item }: { item: any }) => {
  const modelPath = toProxiedUrl(
    item.modelPath ?? getModelForType(item.itemId),
  );
  const { scene } = useGLTF(modelPath);

  const clonedScene = useMemo(() => scene.clone(), [scene]);

  const material = useMemo(() => {
    const isWireframe = item.shading === "wireframe";
    const isFlat = item.shading === "flat";

    if (isFlat) return new THREE.MeshBasicMaterial({ color: item.color });

    return new THREE.MeshStandardMaterial({
      color: item.color,
      roughness: 0.3,
      metalness: 0.1,
      wireframe: isWireframe,
    });
  }, [item.color, item.shading]);

  // Apply materials — skip override for PBR-textured Polyhaven models
  useMemo(() => {
    if (item.textured) {
      clonedScene.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      return;
    }
    clonedScene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.material = material;
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }, [clonedScene, material, item.textured]);

  const scaleUniform = item.scale?.x ?? item.scale ?? 1;
  const w = (item.width ?? 100) * scaleUniform;
  const d = (item.depth ?? 100) * scaleUniform;
  const h = (item.height ?? 75) * scaleUniform;

  const scaleVector = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    if (size.x === 0 || size.y === 0 || size.z === 0)
      return [1, 1, 1] as [number, number, number];
    return [w / size.x, h / size.y, d / size.z] as [number, number, number];
  }, [scene, w, h, d]);

  const rad = (-(item.rotation?.y || 0) * Math.PI) / 180;

  return (
    <group
      position={[item.position.x, 0, item.position.z]}
      rotation={[0, rad, 0]}
    >
      <primitive object={clonedScene} scale={scaleVector} />
    </group>
  );
};

export const DesignThumbnail3D = ({ design }: { design: any }) => {
  if (!design) {
    return <div className="w-full h-full bg-zinc-200 dark:bg-zinc-800" />;
  }

  // Support both multi-room and legacy single-room formats
  const isMultiRoom = design.rooms && design.rooms.length > 0;

  let effectiveRooms = [];
  let maxSize = 500;

  let centerX = 0;
  let centerY = 0;

  if (isMultiRoom) {
    effectiveRooms = design.rooms;
    const bounds = getFloorPlanBounds(effectiveRooms);
    maxSize = Math.max(bounds.width, bounds.height);
    centerX = (bounds.minX + bounds.maxX) / 2;
    centerY = (bounds.minY + bounds.maxY) / 2;
  } else if (design.roomConfig) {
    const {
      width = 500,
      length = 500,
      colorScheme = "#ffffff",
      wallColor = "#cbd5e1",
      shading = "standard",
    } = design.roomConfig;
    effectiveRooms = [
      {
        id: "default-room",
        name: "Room",
        x: 0,
        y: 0,
        width,
        length,
        shape: "rectangular" as const,
        colorScheme,
        wallColor,
        shading: shading as "standard" | "flat" | "wireframe",
      },
    ];
    maxSize = Math.max(width, length);
    centerX = width / 2;
    centerY = length / 2;
  } else {
    return <div className="w-full h-full bg-zinc-200 dark:bg-zinc-800" />;
  }

  return (
    <div className="w-full h-full bg-slate-900 pointer-events-none">
      <Canvas
        shadows
        camera={{
          position: [maxSize * 1.5, maxSize * 1.5, maxSize * 1.5],
          fov: 45,
          near: 1,
          far: 5000,
        }}
        gl={{ antialias: true }}
      >
        <color attach="background" args={["#0f172a"]} />
        <ambientLight intensity={0.6} />
        <directionalLight
          position={[maxSize, 1000, maxSize]}
          intensity={1.2}
          castShadow
        />

        <Suspense fallback={null}>
          {/* Centre the whole scene, matching ReadOnlyVisualizer behaviour */}
          <group position={[-centerX, 0, -centerY]}>
            {/* Render rooms at their world-space positions */}
            {effectiveRooms.map((room: any) => (
              <group key={room.id} position={[room.x, 0, room.y]}>
                <StaticRoom3D
                  width={room.width}
                  length={room.length}
                  floorColor={room.colorScheme}
                  wallColor={room.wallColor}
                  shading={room.shading}
                />
              </group>
            ))}
            {/* Furniture positions are in the same world-space */}
            {design.furnitureLayout?.map((item: any) => (
              <StaticFurniture3DItem
                key={item.id || Math.random()}
                item={item}
              />
            ))}
          </group>
          <Environment preset="city" />
        </Suspense>
      </Canvas>
    </div>
  );
};
