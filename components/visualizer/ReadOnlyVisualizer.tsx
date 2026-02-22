import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, ContactShadows } from "@react-three/drei";
import { RoomConfig, FurnitureItem } from "@/store/useStore";
import { ReadOnlyRoom3D } from "./ReadOnlyRoom3D";
import { ReadOnlyFurniture3DItem } from "./ReadOnlyFurniture3DItem";

export const ReadOnlyVisualizer = ({
  roomConfig,
  furnitureLayout,
  mini = false,
}: {
  roomConfig: RoomConfig;
  furnitureLayout: FurnitureItem[];
  mini?: boolean;
}) => {
  const maxSize = Math.max(roomConfig.width, roomConfig.length);

  return (
    <div
      className={`w-full h-full relative flex flex-col cursor-move overflow-hidden ${mini ? "" : "bg-slate-900 border-none rounded-b-xl"}`}
    >
      {!mini && (
        <>
          <div className="absolute top-4 left-4 bg-black/40 text-white/90 px-3 py-1.5 rounded-lg text-xs font-medium backdrop-blur-md pointer-events-none z-10 border border-white/10 uppercase tracking-widest flex items-center gap-2 shadow-sm">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Interactive 3D View
          </div>
          <div className="absolute top-4 right-4 bg-black/40 text-white/70 px-3 py-1.5 rounded-lg text-xs font-mono backdrop-blur-md pointer-events-none z-10 border border-white/10 shadow-sm flex items-center gap-2">
            Drag to Rotate • Scroll to Zoom
          </div>
        </>
      )}

      <Canvas
        shadows
        camera={{
          position: [0, maxSize * 1.2, maxSize * 1.5],
          fov: 45,
          near: 1,
          far: 5000,
        }}
        gl={{
          antialias: true,
          logarithmicDepthBuffer: true,
          toneMappingExposure: 1.2,
          alpha: true,
        }}
      >
        {!mini && <color attach="background" args={["#0f172a"]} />}

        {/* Studio Lighting Setup */}
        <ambientLight intensity={0.7} />
        <hemisphereLight
          intensity={0.3}
          color="#ffffff"
          groundColor="#475569"
        />

        <directionalLight
          position={[maxSize, 800, maxSize]}
          intensity={1.5}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-bias={-0.0001}
          shadow-camera-near={10}
          shadow-camera-far={4000}
          shadow-camera-left={-maxSize}
          shadow-camera-right={maxSize}
          shadow-camera-top={maxSize}
          shadow-camera-bottom={-maxSize}
        />

        <spotLight
          position={[-maxSize, 1000, 0]}
          intensity={0.8}
          angle={Math.PI / 4}
          penumbra={0.5}
          castShadow
        />

        <Suspense fallback={null}>
          <group position={[-roomConfig.width / 2, 0, -roomConfig.length / 2]}>
            <ReadOnlyRoom3D roomConfig={roomConfig} />
            {furnitureLayout.map((item) => (
              <ReadOnlyFurniture3DItem key={item.id} item={item} />
            ))}
          </group>

          <ContactShadows
            position={[0, 0.01, 0]}
            opacity={0.6}
            scale={maxSize * 1.5}
            blur={2.5}
            far={maxSize / 2}
            resolution={512}
            color="#000000"
          />

          <Environment preset="apartment" />
        </Suspense>

        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.08}
          minDistance={100}
          maxDistance={maxSize * 3}
          maxPolarAngle={Math.PI / 2 - 0.05} // Prevent camera from going below ground
          autoRotate
          autoRotateSpeed={0.5}
        />
      </Canvas>
    </div>
  );
};
