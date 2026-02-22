"use client";

import { useEditorStore } from "@/store/editorStore";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Grid, Environment, Box } from "@react-three/drei";
import { Suspense } from "react";

// The room walls and floor
function Room() {
  const { roomConfig } = useEditorStore();
  
  // Centers the room around 0,0,0
  const w = roomConfig.width;
  const l = roomConfig.length;
  const h = roomConfig.height;

  // Floor is drawn slightly below 0 to avoid z-fighting with furniture easily
  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[w, l]} />
        <meshStandardMaterial color={roomConfig.floorColor} roughness={0.8} />
      </mesh>
      
      {/* Back Wall (Z = -l/2) */}
      <mesh position={[0, h / 2, -l / 2]} receiveShadow>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial color={roomConfig.wallColor} />
      </mesh>

      {/* Left Wall (X = -w/2) */}
      <mesh position={[-w / 2, h / 2, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[l, h]} />
        <meshStandardMaterial color={roomConfig.wallColor} />
      </mesh>

      {/* Right Wall (X = w/2) */}
      <mesh position={[w / 2, h / 2, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[l, h]} />
        <meshStandardMaterial color={roomConfig.wallColor} />
      </mesh>
      
      {/* Optional: Grid helper on the floor for alignment */}
      <Grid 
        args={[w, l]} 
        position={[0, 0, 0]} 
        cellColor="#e5e5e5" 
        sectionColor="#a3a3a3" 
        fadeDistance={20} 
      />
    </group>
  );
}

// Map the furniture items into 3D boxes
function Furniture() {
  const { furniture, selectedFurnitureId, selectFurniture } = useEditorStore();

  return (
    <group>
      {furniture.map((item) => {
        const isSelected = selectedFurnitureId === item.id;
        
        // Basic dimensions
        const boxArgs: [number, number, number] = [
          item.dimensions.width, 
          item.dimensions.height, 
          item.dimensions.depth
        ];

        return (
          <mesh 
            key={item.id}
            position={[item.position.x, item.position.y, item.position.z]}
            rotation={[item.rotation.x, item.rotation.y, item.rotation.z]}
            scale={[item.scale.x, item.scale.y, item.scale.z]}
            onClick={(e) => {
              e.stopPropagation();
              selectFurniture(item.id);
            }}
            castShadow
            receiveShadow
          >
            <boxGeometry args={boxArgs} />
            <meshStandardMaterial 
              color={item.color} 
              emissive={isSelected ? "#333333" : "#000000"} 
              roughness={0.5} 
            />
            
            {/* Outline if selected */}
            {isSelected && (
              <Box args={[boxArgs[0] + 0.05, boxArgs[1] + 0.05, boxArgs[2] + 0.05]}>
                <meshBasicMaterial color="#f97316" wireframe />
              </Box>
            )}
          </mesh>
        );
      })}
    </group>
  );
}

export function Visualizer3D() {
  const { selectFurniture } = useEditorStore();

  return (
    <div className="w-full h-full bg-zinc-900 cursor-crosshair">
      <Canvas shadows camera={{ position: [5, 5, 5], fov: 50 }} onPointerMissed={() => selectFurniture(null)}>
        <color attach="background" args={["#18181b"]} /> {/* zinc-900 */}
        
        {/* Lights */}
        <ambientLight intensity={0.5} />
        <directionalLight 
          castShadow 
          position={[10, 20, 10]} 
          intensity={1.5} 
          shadow-mapSize={[1024, 1024]} 
        />
        <pointLight position={[-10, 10, -10]} intensity={0.5} color="#e5e7eb" />
        
        {/* Environment map for realistic reflections */}
        <Suspense fallback={null}>
          <Environment preset="apartment" />
        </Suspense>

        {/* Scene Objects */}
        <Room />
        <Furniture />

        {/* Controls */}
        <OrbitControls makeDefault minDistance={2} maxDistance={20} maxPolarAngle={Math.PI / 2 - 0.05} />
      </Canvas>
      
      {/* Overlay info */}
      <div className="absolute bottom-4 left-4 text-xs font-mono text-zinc-500 bg-black/40 px-3 py-1.5 rounded backdrop-blur-sm pointer-events-none">
        Left Click & Drag: Orbit | Right Click: Pan | Scroll: Zoom
      </div>
    </div>
  );
}
