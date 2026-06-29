"use client";

import React, { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial, Environment, Stars, Torus } from "@react-three/drei";
import * as THREE from "three";

/** The floating hero model — styled as a stylised premium headphone shell */
function HeadphoneModel({ hovered }: { hovered: boolean }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += delta * (hovered ? 1.8 : 0.5);
    groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.4) * 0.08;
  });

  const color = hovered ? "#a5b4fc" : "#6366f1";

  return (
    <group ref={groupRef}>
      {/* Main driver cup — left */}
      <mesh position={[-1.1, 0, 0]} castShadow>
        <cylinderGeometry args={[0.55, 0.55, 0.28, 64]} />
        <meshStandardMaterial color={color} metalness={0.9} roughness={0.12} />
      </mesh>

      {/* Main driver cup — right */}
      <mesh position={[1.1, 0, 0]} castShadow>
        <cylinderGeometry args={[0.55, 0.55, 0.28, 64]} />
        <meshStandardMaterial color={color} metalness={0.9} roughness={0.12} />
      </mesh>

      {/* Headband arc */}
      <mesh position={[0, 0.7, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[1.1, 0.1, 24, 120, Math.PI]} />
        <meshStandardMaterial color="#818cf8" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Driver detail rings */}
      {([-1.1, 1.1] as number[]).map((x) => (
        <mesh key={x} position={[x, 0, 0.16]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.3, 0.04, 16, 60]} />
          <meshStandardMaterial color="#c7d2fe" metalness={1} roughness={0.05} />
        </mesh>
      ))}

      {/* Ambient glow orb */}
      <mesh>
        <sphereGeometry args={[2.2, 32, 32]} />
        <MeshDistortMaterial
          color={hovered ? "#4338ca" : "#312e81"}
          transparent
          opacity={0.08}
          distort={0.3}
          speed={2}
          roughness={0}
        />
      </mesh>
    </group>
  );
}

/** Decorative orbiting ring */
function OrbitRing() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.x += delta * 0.3;
      ref.current.rotation.z += delta * 0.15;
    }
  });
  return (
    <mesh ref={ref} rotation={[Math.PI / 3, 0, 0]}>
      <Torus args={[2.8, 0.03, 12, 200]}>
        <meshStandardMaterial color="#6366f1" transparent opacity={0.35} />
      </Torus>
    </mesh>
  );
}

export default function HeroScene() {
  const [hovered, setHovered] = useState(false);

  return (
    <>
      <Stars radius={80} depth={50} count={3500} factor={4} saturation={0.5} fade speed={1} />
      <ambientLight intensity={0.3} />
      <pointLight position={[5, 5, 5]} intensity={2.5} color="#818cf8" />
      <pointLight position={[-5, -5, 5]} intensity={1} color="#4f46e5" />
      <spotLight
        position={[0, 8, 4]}
        angle={0.35}
        penumbra={0.9}
        intensity={3}
        color="#e0e7ff"
        castShadow
      />

      <Float speed={2.5} rotationIntensity={0.2} floatIntensity={0.6}>
        <group
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
        >
          <HeadphoneModel hovered={hovered} />
        </group>
      </Float>

      <OrbitRing />
      <Environment preset="night" />
    </>
  );
}
