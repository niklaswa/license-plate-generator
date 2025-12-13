'use client';

import React, { Suspense, useRef, useEffect, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, useGLTF, Environment, ContactShadows, Center, Bounds, useBounds, useTexture } from '@react-three/drei';
import * as THREE from 'three';

interface CarModelProps {
  plateTexture: string | null;
}

// License plate as a separate 3D plane
function LicensePlate3D({ texture }: { texture: THREE.Texture | null }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Fixed position on Tesla Model 3 trunk cover
  const position = { x: -13.7, y: 2.8, z: 9.95 };
  const rotation = { x: 0, y: -1.65, z: 0 };
  const scale = 2.7;
  
  // EU plate dimensions ratio: 520mm x 110mm = ~4.7:1
  const plateWidth = 0.52 * scale;
  const plateHeight = 0.11 * scale;
  
  if (!texture) return null;
  
  return (
    <mesh
      ref={meshRef}
      position={[position.x, position.y, position.z]}
      rotation={[rotation.x, rotation.y, rotation.z]}
    >
      <planeGeometry args={[plateWidth, plateHeight]} />
      <meshStandardMaterial 
        map={texture} 
        metalness={0.1} 
        roughness={0.6}
      />
    </mesh>
  );
}

function CarModel({ plateTexture }: CarModelProps) {
  const { scene } = useGLTF('/tesla-model-3-2024/source/2024_tesla_model_3.glb');
  const modelRef = useRef<THREE.Group>(null);
  const [plateTextureObj, setPlateTextureObj] = useState<THREE.Texture | null>(null);
  
  // Clone the scene to avoid mutation issues
  const clonedScene = useMemo(() => scene.clone(), [scene]);
  
  // Load plate texture
  useEffect(() => {
    if (plateTexture) {
      const loader = new THREE.TextureLoader();
      loader.load(plateTexture, (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        setPlateTextureObj(texture);
      });
    }
  }, [plateTexture]);
  
  // Log mesh names on first load to help find plate position
  useEffect(() => {
    console.log('=== Car Model Meshes ===');
    clonedScene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        console.log('Mesh:', child.name, 'Position:', child.position);
      }
    });
  }, [clonedScene]);
  
  // Subtle rotation animation
  useFrame((state) => {
    if (modelRef.current) {
      modelRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.1;
    }
  });
  
  return (
    <group ref={modelRef}>
      <primitive object={clonedScene} scale={1} />
      <LicensePlate3D texture={plateTextureObj} />
    </group>
  );
}

// Auto-fit camera to model bounds
function FitToView() {
  const bounds = useBounds();
  useEffect(() => {
    bounds.refresh().clip().fit();
  }, [bounds]);
  return null;
}

interface CarPreview3DProps {
  plateTexture: string | null;
}

export default function CarPreview3D({ plateTexture }: CarPreview3DProps) {
  const [isClient, setIsClient] = useState(false);
  
  useEffect(() => {
    setIsClient(true);
  }, []);
  
  if (!isClient) {
    return (
      <div className="w-full h-[400px] bg-gradient-to-b from-gray-800 to-gray-900 rounded-lg flex items-center justify-center">
        <div className="text-white">Loading 3D Preview...</div>
      </div>
    );
  }
  
  return (
    <div className="w-full h-[400px] bg-gradient-to-b from-gray-800 to-gray-900 rounded-lg overflow-hidden">
      <Canvas
        shadows
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
        camera={{ position: [5, 2, 5], fov: 50 }}
      >
        {/* Lighting */}
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[10, 10, 5]}
          intensity={1}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <directionalLight position={[-10, 10, -5]} intensity={0.5} />
        <spotLight
          position={[0, 10, 0]}
          angle={0.3}
          penumbra={1}
          intensity={0.5}
        />
        
        {/* Environment for reflections */}
        <Environment preset="city" />
        
        {/* Car Model - centered and fit to view */}
        <Suspense fallback={null}>
          <Bounds fit clip observe margin={1.2}>
            <FitToView />
            <Center>
              <CarModel plateTexture={plateTexture} />
            </Center>
          </Bounds>
          <ContactShadows
            position={[0, -1.5, 0]}
            opacity={0.5}
            scale={20}
            blur={2}
            far={10}
          />
        </Suspense>
        
        {/* Controls - Shift+Drag to pan */}
        <OrbitControls
          makeDefault
          enablePan={true}
          enableZoom={true}
          minDistance={3}
          maxDistance={20}
          minPolarAngle={0}
          maxPolarAngle={Math.PI / 2}
          panSpeed={0.5}
          screenSpacePanning={true}
        />
      </Canvas>
      
      {/* Instructions overlay */}
      <div className="absolute bottom-2 left-2 text-white/60 text-xs">
        🖱️ Drag: rotate • Shift+Drag: pan • Scroll: zoom
      </div>
      
      {/* Attribution */}
      <div className="absolute bottom-2 right-2 text-white/40 text-xs">
        <a 
          href="https://skfb.ly/p9oqv" 
          target="_blank" 
          rel="noopener noreferrer"
          className="hover:text-white/60"
        >
          Tesla Model 3 2024 by brandonleong28
        </a>
        {' '}(CC BY 4.0)
      </div>
    </div>
  );
}

// Preload the model
useGLTF.preload('/tesla-model-3-2024/source/2024_tesla_model_3.glb');
