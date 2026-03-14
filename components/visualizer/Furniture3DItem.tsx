"use client";

import React, {
  useMemo,
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";
import { FurnitureItem, useStore } from "@/store/useStore";
import * as THREE from "three";
import { useGLTF, Html, Line } from "@react-three/drei";
import { useThree, useFrame } from "@react-three/fiber";
import { RotateCw } from "lucide-react";
import { toProxiedUrl } from "@/utils";
import { clampItemToRooms, getContainingRoomId } from "@/lib/floorplan";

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
      return "/models/tableCoffee.glb";
  }
};

// Shared floor plane for raycasting
const FLOOR_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

export const Furniture3DItem = ({
  item,
  orbitRef,
}: {
  item: FurnitureItem;
  orbitRef?: React.RefObject<any>;
}) => {
  const { activeItem, rooms, setActiveItem, updateFurniture } = useStore();
  const isActive = activeItem === item.id;
  const groupRef = useRef<THREE.Group>(null);
  const { camera, gl } = useThree();

  // Drag state
  const isDragging = useRef(false);
  const isRotating = useRef(false);
  const dragStartPos = useRef(new THREE.Vector3());
  const itemStartPos = useRef({ x: item.x, y: item.y });
  const dragRoomId = useRef<string | null>(null);
  const rotateStartX = useRef(0);
  const rotateStartAngle = useRef(0);
  const [rotatingAngle, setRotatingAngle] = useState<number | null>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const modelPath = toProxiedUrl(item.modelPath ?? getModelForType(item.type));
  const { scene } = useGLTF(modelPath);

  const clonedScene = useMemo(() => scene.clone(), [scene]);

  const { material, activeMaterial } = useMemo(() => {
    const isWireframe = item.shading === "wireframe";
    const isFlat = item.shading === "flat";

    if (isFlat) {
      return {
        material: new THREE.MeshBasicMaterial({ color: item.color }),
        activeMaterial: new THREE.MeshBasicMaterial({ color: "#3b82f6" }),
      };
    }

    return {
      material: new THREE.MeshStandardMaterial({
        color: item.color,
        roughness: 0.3,
        metalness: 0.1,
        wireframe: isWireframe,
      }),
      activeMaterial: new THREE.MeshStandardMaterial({
        color: item.color,
        roughness: 0.3,
        metalness: 0.1,
        emissive: new THREE.Color("#3b82f6"),
        emissiveIntensity: 0.3,
        wireframe: isWireframe,
      }),
    };
  }, [item.color, item.shading]);

  // Clone materials once per scene load so each canvas instance has its own
  // material objects — prevents cross-instance emissive/tint mutations.
  useEffect(() => {
    if (!item.textured) return;
    clonedScene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.material = (child.material as THREE.Material).clone();
      }
    });
  }, [clonedScene, item.textured]);

  // Apply per-instance material properties (tint colour + selection highlight).
  useEffect(() => {
    if (item.textured) {
      // Preserve baked PBR textures; apply user tint via material.color multiplier.
      // White (#ffffff) = neutral (original texture colours unchanged).
      clonedScene.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          const mat = child.material as THREE.MeshStandardMaterial;
          if (mat?.isMeshStandardMaterial) {
            mat.color.set(item.color || "#ffffff");
            mat.emissive.set(isActive ? "#1d4ed8" : "#000000");
            mat.emissiveIntensity = isActive ? 0.12 : 0;
          }
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      return;
    }
    // Legacy: apply flat colour override for low-poly models
    clonedScene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.material = isActive ? activeMaterial : material;
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }, [
    clonedScene,
    isActive,
    material,
    activeMaterial,
    item.textured,
    item.color,
  ]);

  // Load and apply override textures when the user clicks a preset in the Properties Panel.
  // Each override URL replaces the corresponding PBR slot on all mesh materials.
  useEffect(() => {
    if (!item.textured || !item.overrideTextures) return;
    const { diffuse, normal, arm } = item.overrideTextures;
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
        tex.flipY = false; // GLTF convention
        tex.colorSpace = colorSpace;
        // GLTF default wrap is REPEAT — match it so tileable textures render correctly.
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        clonedScene.traverse((child) => {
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
      // Cancel in-flight loads but do NOT dispose textures that are already
      // applied to materials — disposing them would cause a black flash.
      cancelled = true;
    };
  }, [clonedScene, item.textured, item.overrideTextures]);

  // Animate the selection ring opacity while an item is selected
  useFrame(({ clock }) => {
    if (ringRef.current) {
      (ringRef.current.material as THREE.MeshBasicMaterial).opacity =
        0.25 + 0.2 * Math.sin(clock.getElapsedTime() * 3.5);
    }
  });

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
      // Center X and Z, and place the model's bottom exactly at Y=0
      offsetVector: [-center.x, -min.y, -center.z] as [number, number, number],
    };
  }, [scene, w, h, d]);

  const rad = (-item.rotation * Math.PI) / 180;

  // Get floor intersection point from pointer event
  const getFloorPoint = useCallback(
    (e: any): THREE.Vector3 | null => {
      const rect = gl.domElement.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
      const pt = new THREE.Vector3();
      raycaster.ray.intersectPlane(FLOOR_PLANE, pt);
      return pt;
    },
    [camera, gl],
  );

  // Pointer move on the window for drag/rotate
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!isActive) return;

      if (isDragging.current) {
        const pt = getFloorPoint(e);
        if (!pt) return;
        const dx = pt.x - dragStartPos.current.x;
        const dz = pt.z - dragStartPos.current.z;
        const rawX = itemStartPos.current.x + dx;
        const rawY = itemStartPos.current.y + dz;
        const { x, y } = clampItemToRooms(
          rawX,
          rawY,
          item,
          rooms,
          dragRoomId.current ?? undefined,
        );

        updateFurniture(item.id, {
          x,
          y,
        });
      }

      if (isRotating.current) {
        const dx = e.clientX - rotateStartX.current;
        const newRotation = rotateStartAngle.current - dx * 0.5; // 0.5 degrees per pixel
        updateFurniture(item.id, { rotation: newRotation });
        setRotatingAngle(Math.round(((newRotation % 360) + 360) % 360));
      }
    };

    const onUp = () => {
      isDragging.current = false;
      isRotating.current = false;
      setRotatingAngle(null);
      document.body.style.cursor = "auto";
      if (orbitRef?.current) orbitRef.current.enabled = true;
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [isActive, item.id, item, rooms, getFloorPoint, updateFurniture]);

  return (
    <group ref={groupRef} position={[item.x, 0, item.y]}>
      {/* Pulsing selection ring on the floor */}
      {isActive && (
        <mesh
          ref={ringRef}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 2, 0]}
        >
          <ringGeometry
            args={[Math.max(w, d) * 0.55, Math.max(w, d) * 0.55 + 14, 64]}
          />
          <meshBasicMaterial
            color="#3b82f6"
            transparent
            opacity={0.4}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Stem line from the top of the item up to the rotate handle */}
      {isActive && (
        <Line
          points={
            [
              [0, h * 0.95, 0],
              [0, h + 42, 0],
            ] as [number, number, number][]
          }
          color="#3b82f6"
          lineWidth={1.5}
          opacity={0.6}
          transparent
        />
      )}

      {/* Rotate handle — lives in the position group so it never tilts with the model */}
      {isActive && (
        <Html position={[0, h + 55, 0]} center zIndexRange={[100, 0]}>
          <div
            className="flex flex-col items-center gap-1.5 select-none"
            onPointerDown={(e) => {
              e.stopPropagation();
              isRotating.current = true;
              rotateStartX.current = e.clientX;
              rotateStartAngle.current = item.rotation;
              document.body.style.cursor = "ew-resize";
              if (orbitRef?.current) orbitRef.current.enabled = false;
            }}
          >
            <div
              className={`w-9 h-9 bg-white border-2 rounded-full flex items-center justify-center shadow-lg transition-colors ${
                rotatingAngle !== null
                  ? "border-orange-400 bg-orange-50"
                  : "border-blue-500 hover:bg-blue-50"
              }`}
              style={{ cursor: "ew-resize" }}
            >
              <RotateCw
                className={`w-4 h-4 ${
                  rotatingAngle !== null ? "text-orange-500" : "text-blue-500"
                }`}
              />
            </div>
            <div className="text-[10px] font-semibold bg-slate-900/80 text-white px-2 py-0.5 rounded-full whitespace-nowrap border border-white/10 pointer-events-none backdrop-blur-sm">
              {rotatingAngle !== null ? `${rotatingAngle}°` : "Rotate"}
            </div>
          </div>
        </Html>
      )}

      {/* Model — rotation applied in this inner group only */}
      <group rotation={[0, rad, 0]}>
        <group
          onPointerDown={(e) => {
            e.stopPropagation();
            setActiveItem(item.id);

            if (e.shiftKey) {
              // Shift + drag = rotate
              isRotating.current = true;
              rotateStartX.current = e.nativeEvent.clientX;
              rotateStartAngle.current = item.rotation;
              document.body.style.cursor = "ew-resize";
              if (orbitRef?.current) orbitRef.current.enabled = false;
            } else if (e.button === 0) {
              // Left-click drag = move
              const pt = getFloorPoint(e.nativeEvent);
              if (pt) {
                isDragging.current = true;
                dragStartPos.current.copy(pt);
                itemStartPos.current = { x: item.x, y: item.y };
                dragRoomId.current = getContainingRoomId(item, rooms);
                document.body.style.cursor = "grabbing";
                if (orbitRef?.current) orbitRef.current.enabled = false;
              }
            }
          }}
          onPointerOver={() => {
            if (isActive) document.body.style.cursor = "grab";
            else document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            if (!isDragging.current && !isRotating.current)
              document.body.style.cursor = "auto";
          }}
        >
          <group scale={scaleVector}>
            <primitive object={clonedScene} position={offsetVector} />
          </group>
        </group>
      </group>
    </group>
  );
};
