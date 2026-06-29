"use client";

import React, { Suspense } from "react";
import { Canvas, CanvasProps } from "@react-three/fiber";
import { Preload } from "@react-three/drei";

interface Canvas3DProps extends Partial<CanvasProps> {
  children: React.ReactNode;
  className?: string;
}

/**
 * Reusable WebGL viewport container.
 * Wraps @react-three/fiber Canvas with Suspense boundary, sensible defaults,
 * and Preload to warm up assets before first render.
 */
export default function Canvas3D({ children, className = "", ...canvasProps }: Canvas3DProps) {
  return (
    <div className={`w-full h-full ${className}`}>
      <Canvas
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 5], fov: 50 }}
        {...canvasProps}
      >
        <Suspense fallback={null}>
          {children}
          <Preload all />
        </Suspense>
      </Canvas>
    </div>
  );
}
