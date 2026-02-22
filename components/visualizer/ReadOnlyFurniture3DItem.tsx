"use client";

import React, { useMemo } from "react";
import { FurnitureItem } from "@/store/useStore";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";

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
      return "/models/tableCoffee.glb";
  }
};

export const ReadOnlyFurniture3DItem = ({ item }: { item: FurnitureItem }) => {
  const modelPath = item.modelPath ?? getModelForType(item.type);
  const { scene } = useGLTF(modelPath);

  const clonedScene = useMemo(() => scene.clone(), [scene]);

  const material = useMemo(() => {
    const isWireframe = item.shading === "wireframe";
    const isFlat = item.shading === "flat";

    if (isFlat) {
      return new THREE.MeshBasicMaterial({ color: item.color });
    }

    return new THREE.MeshStandardMaterial({
      color: item.color,
      roughness: 0.2, // Slightly glossier for public preview
      metalness: 0.15,
      wireframe: isWireframe,
      envMapIntensity: 1.2,
    });
  }, [item.color, item.shading]);

  React.useEffect(() => {
    clonedScene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.material = material;
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }, [clonedScene, material]);

  const w = item.width * item.scale;
  const d = item.depth * item.scale;
  const h = item.height * item.scale;

  const { scaleVector, offsetVector } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const min = box.min;

    if (size.x === 0 || size.y === 0 || size.z === 0) {
      return {
        scaleVector: [1, 1, 1] as [number, number, number],
        offsetVector: [0, 0, 0] as [number, number, number],
      };
    }

    return {
      scaleVector: [w / size.x, h / size.y, d / size.z] as [
        number,
        number,
        number,
      ],
      offsetVector: [-center.x, -min.y, -center.z] as [number, number, number],
    };
  }, [scene, w, h, d]);

  const rad = (-item.rotation * Math.PI) / 180;

  return (
    <group position={[item.x, 0, item.y]} rotation={[0, rad, 0]}>
      <group scale={scaleVector}>
        <primitive object={clonedScene} position={offsetVector} />
      </group>
    </group>
  );
};
