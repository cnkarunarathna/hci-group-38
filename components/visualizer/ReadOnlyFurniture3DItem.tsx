"use client";

import React, { useMemo } from "react";
import { FurnitureItem } from "@/store/useStore";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { toProxiedUrl } from "@/utils";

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

export const ReadOnlyFurniture3DItem = ({ item }: { item: any }) => {
  // Handle both flat FurnitureItem format and DB nested format
  const type = item.itemId || item.type;
  const modelPath = toProxiedUrl(item.modelPath ?? getModelForType(type));
  const gltf = useGLTF(modelPath as string) as any;
  const scene = gltf.scene;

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
    if (item.textured) {
      clonedScene.traverse((child: THREE.Object3D) => {
        if (child instanceof THREE.Mesh) {
          // Clone material per instance to prevent cross-instance mutations
          child.material = (child.material as THREE.Material).clone();
          const mat = child.material as THREE.MeshStandardMaterial;
          if (mat?.isMeshStandardMaterial) {
            // Apply tint colour (white = neutral, original PBR colours preserved)
            mat.color.set(item.color || "#ffffff");
          }
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      return;
    }
    clonedScene.traverse((child: THREE.Object3D) => {
      if (child instanceof THREE.Mesh) {
        child.material = material;
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }, [clonedScene, material, item.textured, item.color]);

  // Apply override textures saved in the design (so marketplace view reflects editor choices).
  React.useEffect(() => {
    if (!item.textured || !item.overrideTextures) return;
    const { diffuse, normal, arm } = item.overrideTextures as {
      diffuse?: string;
      normal?: string;
      arm?: string;
    };
    if (!diffuse && !normal && !arm) return;

    const loader = new THREE.TextureLoader();
    let cancelled = false;

    function applyTexture(
      url: string,
      assign: (mat: THREE.MeshStandardMaterial, tex: THREE.Texture) => void,
      colorSpace: THREE.ColorSpace = THREE.LinearSRGBColorSpace,
    ) {
      loader.load(url, (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        tex.flipY = false;
        tex.colorSpace = colorSpace;
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        clonedScene.traverse((child: THREE.Object3D) => {
          if (child instanceof THREE.Mesh) {
            const mat = child.material as THREE.MeshStandardMaterial;
            if (mat?.isMeshStandardMaterial) {
              assign(mat, tex);
              mat.needsUpdate = true;
            }
          }
        });
      });
    }

    if (diffuse) {
      applyTexture(
        diffuse,
        (mat, tex) => {
          mat.map = tex;
        },
        THREE.SRGBColorSpace,
      );
    }
    if (normal) {
      applyTexture(normal, (mat, tex) => {
        mat.normalMap = tex;
      });
    }
    if (arm) {
      applyTexture(arm, (mat, tex) => {
        mat.aoMap = tex;
        mat.roughnessMap = tex;
        mat.metalnessMap = tex;
      });
    }

    return () => {
      // Cancel in-flight loads but do NOT dispose applied textures.
      cancelled = true;
    };
  }, [clonedScene, item.textured, item.overrideTextures]);

  const scale = item.scale?.x !== undefined ? item.scale.x : item.scale || 1;
  const w = item.width * scale;
  const d = item.depth * scale;
  const h = item.height * scale;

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

  const rotationY =
    item.rotation?.y !== undefined ? item.rotation.y : item.rotation || 0;
  const posX = item.position?.x !== undefined ? item.position.x : item.x || 0;
  const posZ = item.position?.z !== undefined ? item.position.z : item.y || 0;

  const rad = (-rotationY * Math.PI) / 180;

  return (
    <group position={[posX, 0, posZ]} rotation={[0, rad, 0]}>
      <group scale={scaleVector}>
        <primitive object={clonedScene} position={offsetVector} />
      </group>
    </group>
  );
};
