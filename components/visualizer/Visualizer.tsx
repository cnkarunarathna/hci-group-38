'use client';

import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import { useStore } from '@/store/useStore';
import { Room3D } from './Room3D';
import { Furniture3DItem } from './Furniture3DItem';

export const Visualizer = () => {
  const { furnitureLayout, roomConfig } = useStore();

  return (
    <div className="w-full h-full bg-slate-900 overflow-hidden relative shadow-inner flex flex-col">
      <div className="absolute top-4 left-4 bg-white/10 text-white/90 px-3 py-1 rounded-full text-xs font-mono backdrop-blur-md pointer-events-none z-10 border border-white/20">
        3D Preview (Drag: Rotate | Scroll: Zoom)
      </div>
      
      <Canvas shadows camera={{ position: [0, Math.max(roomConfig.width, roomConfig.length) * 1.5, Math.max(roomConfig.width, roomConfig.length) * 1.5], fov: 50 }}>
        <color attach="background" args={['#0f172a']} />
        
        <ambientLight intensity={0.5} />
        <directionalLight 
          castShadow 
          position={[roomConfig.width, 1000, roomConfig.length]} 
          intensity={1.5} 
          shadow-mapSize={[1024, 1024]} 
          shadow-camera-far={2000}
          shadow-camera-left={-1000}
          shadow-camera-right={1000}
          shadow-camera-top={1000}
          shadow-camera-bottom={-1000}
        />
        
        <Suspense fallback={null}>
          {/* We position the group so that the center of the room is at 0,0,0 based on its width and length */}
          <group position={[-roomConfig.width / 2, 0, -roomConfig.length / 2]}>
            <Room3D />
            {furnitureLayout.map(item => (
              <Furniture3DItem key={item.id} item={item} />
            ))}
          </group>
          <ContactShadows position={[0, -0.5, 0]} opacity={0.5} scale={2000} blur={2} far={100} />
          <Environment preset="city" />
        </Suspense>

        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
};
