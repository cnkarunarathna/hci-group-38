"use client";

import React, { Suspense, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { Move, RotateCw, ZoomIn } from "lucide-react";
import { OrbitControls, Environment, ContactShadows } from "@react-three/drei";
import { useStore } from "@/store/useStore";
import { Room3D } from "./Room3D";
import { Furniture3DItem } from "./Furniture3DItem";
import { getFloorPlanBounds } from "@/lib/floorplan";

// Global shared ref to disable orbit controls during drag
export const orbitControlsRef = { current: null as any };

export const Visualizer = () => {
  const { furnitureLayout, rooms, setActiveItem } = useStore();
  const localOrbitRef = useRef<any>(null);

  // Expose to window so Furniture3DItem can disable/enable during drag
  React.useEffect(() => {
    orbitControlsRef.current = localOrbitRef.current;
  });

  const bounds = getFloorPlanBounds(rooms);
  const centerX = (bounds.minX + bounds.maxX) / 2;
  const centerY = (bounds.minY + bounds.maxY) / 2;
  const maxSize = Math.max(bounds.width, bounds.height);

  return (
    <div className="w-full h-full bg-slate-900 overflow-hidden relative shadow-inner flex flex-col">
      <div className="absolute top-4 left-4 z-10 flex items-center gap-2 pointer-events-none flex-wrap">
        <span className="bg-white/15 text-white/90 text-[10px] font-bold px-2.5 py-1 rounded-full border border-white/20 backdrop-blur-md tracking-wide">
          3D Preview
        </span>
        <span className="bg-white/10 text-white/70 text-[10px] px-2.5 py-1 rounded-full border border-white/10 backdrop-blur-md flex items-center gap-1.5">
          <Move className="w-3 h-3" /> Drag to move
        </span>
        <span className="bg-white/10 text-white/70 text-[10px] px-2.5 py-1 rounded-full border border-white/10 backdrop-blur-md flex items-center gap-1.5">
          <RotateCw className="w-3 h-3" /> Handle to rotate
        </span>
        <span className="bg-white/10 text-white/70 text-[10px] px-2.5 py-1 rounded-full border border-white/10 backdrop-blur-md flex items-center gap-1.5">
          <ZoomIn className="w-3 h-3" /> Scroll to zoom
        </span>
        <span className="bg-emerald-400/10 text-emerald-100 text-[10px] px-2.5 py-1 rounded-full border border-emerald-300/20 backdrop-blur-md">
          Near walls fade automatically
        </span>
      </div>

      <Canvas
        shadows
        camera={{
          position: [0, maxSize * 1.5, maxSize * 1.5],
          fov: 50,
          near: 1,
          far: 5000,
        }}
        gl={{
          antialias: true,
          logarithmicDepthBuffer: true,
        }}
        onPointerMissed={() => setActiveItem(null)}
      >
        <color attach="background" args={["#0f172a"]} />

        {/* Better Lighting Setup */}
        <ambientLight intensity={0.6} />

        <directionalLight
          position={[maxSize, 1000, maxSize]}
          intensity={1.2}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-bias={-0.0001}
          shadow-camera-near={0.5}
          shadow-camera-far={4000}
          shadow-camera-left={-maxSize * 2}
          shadow-camera-right={maxSize * 2}
          shadow-camera-top={maxSize * 2}
          shadow-camera-bottom={-maxSize * 2}
        />

        <Suspense fallback={null}>
          <group position={[-centerX, 0, -centerY]}>
            <Room3D />
            {furnitureLayout.map((item) => (
              <Furniture3DItem
                key={item.id}
                item={item}
                orbitRef={localOrbitRef}
              />
            ))}
          </group>

          <ContactShadows
            position={[0, 0.01, 0]}
            opacity={0.4}
            scale={maxSize}
            blur={2}
            far={maxSize}
          />

          <Environment preset="city" />
        </Suspense>

        <OrbitControls
          ref={localOrbitRef}
          makeDefault
          enableDamping
          dampingFactor={0.05}
          minDistance={200}
          maxDistance={4000}
        />
      </Canvas>
    </div>
  );
};
