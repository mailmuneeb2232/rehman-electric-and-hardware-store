"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import Canvas3D from "./Canvas3D";

interface ProductViewerProps {
  /** hex colour string, e.g. "#6366f1" */
  color?: string;
  shape?: "box" | "sphere" | "torus" | "cylinder";
}

/** Animated mesh used inside the product modal */
function ProductMesh({ color = "#6366f1", shape = "box" }: ProductViewerProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.6;
      meshRef.current.rotation.x += delta * 0.15;
    }
  });

  const geometryMap: Record<string, React.ReactElement> = {
    box: <boxGeometry args={[1.6, 1.6, 1.6]} />,
    sphere: <sphereGeometry args={[1.1, 64, 64]} />,
    torus: <torusGeometry args={[0.9, 0.35, 32, 100]} />,
    cylinder: <cylinderGeometry args={[0.8, 0.8, 1.8, 64]} />,
  };

  return (
    <mesh ref={meshRef} castShadow>
      {geometryMap[shape]}
      <meshStandardMaterial
        color={color}
        metalness={0.75}
        roughness={0.2}
        envMapIntensity={1.2}
      />
    </mesh>
  );
}

/**
 * Self-contained orbit-controlled 3D product viewer.
 * Orbit controls let the user drag to inspect the model from any angle.
 */
export default function ProductViewer({ color = "#6366f1", shape = "box" }: ProductViewerProps) {
  return (
    <Canvas3D className="w-full h-64">
      <ambientLight intensity={0.4} />
      <spotLight position={[5, 8, 5]} angle={0.3} penumbra={1} intensity={2} castShadow />
      <pointLight position={[-5, -5, -5]} intensity={0.5} color="#818cf8" />
      <ProductMesh color={color} shape={shape} />
      <ContactShadows
        position={[0, -1.8, 0]}
        opacity={0.4}
        scale={6}
        blur={2.5}
        far={3}
      />
      <Environment preset="city" />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 1.6}
      />
    </Canvas3D>
  );
}
