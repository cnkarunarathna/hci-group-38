'use client';

import React, { Suspense, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import { useStore } from '@/store/useStore';
import { Room3D } from './Room3D';
import { Furniture3DItem } from './Furniture3DItem';

// Global shared ref to disable orbit controls during drag
export const orbitControlsRef = { current: null as any };

export const Visualizer = () => {
  const { furnitureLayout, roomConfig, setActiveItem } = useStore();
  const localOrbitRef = useRef<any>(null);

  // Expose to window so Furniture3DItem can disable/enable during drag
  React.useEffect(() => {
    orbitControlsRef.current = localOrbitRef.current;
  });

  const maxSize = Math.max(roomConfig.width, roomConfig.length);

  return (
    <div className="w-full h-full bg-slate-900 overflow-hidden relative shadow-inner flex flex-col">
      <div className="absolute top-4 left-4 bg-white/10 text-white/90 px-3 py-1 rounded-full text-xs font-mono backdrop-blur-md pointer-events-none z-10 border border-white/20">
        3D Preview — Drag: Move | Shift+Drag: Rotate | Scroll: Zoom
      </div>

      <Canvas
        shadows
        camera={{
          position: [0, maxSize * 1.5, maxSize * 1.5],
          fov: 50,
          near: 1,
          far: 5000
        }}
        gl={{
          antialias: true,
          logarithmicDepthBuffer: true
        }}
        onPointerMissed={() => setActiveItem(null)}
      >
        <color attach="background" args={['#0f172a']} />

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
          <group position={[-roomConfig.width / 2, 0, -roomConfig.length / 2]}>
            <Room3D />
            {furnitureLayout.map((item) => (
              <Furniture3DItem key={item.id} item={item} orbitRef={localOrbitRef} />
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