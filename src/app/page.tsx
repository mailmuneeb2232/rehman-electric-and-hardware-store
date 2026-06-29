"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { ArrowRight, Shield, Zap, Star, Truck } from "lucide-react";
import dynamic from "next/dynamic";
import Canvas3D from "@/components/Canvas3D";

// Lazy-load the Three.js scene to avoid SSR issues
const HeroScene = dynamic(() => import("@/components/HeroScene"), { ssr: false });

const features = [
  { icon: Zap, title: "Latest Tech", description: "Cutting-edge electronics from global brands." },
  { icon: Shield, title: "Genuine Products", description: "100% authentic with manufacturer warranty." },
  { icon: Truck, title: "Fast Delivery", description: "Nationwide shipping in 24–48 hours." },
  { icon: Star, title: "Top Rated", description: "Thousands of satisfied customers nationwide." },
];

function FeatureCard({
  icon: Icon,
  title,
  description,
  index,
}: (typeof features)[0] & { index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.12 }}
      className="bg-gray-900/60 border border-indigo-500/10 rounded-2xl p-6 hover:border-indigo-500/40 hover:bg-gray-900 transition-all group"
    >
      <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center mb-4 group-hover:bg-indigo-600/30 transition-colors">
        <Icon size={20} className="text-indigo-400" />
      </div>
      <h3 className="text-white font-semibold mb-1.5">{title}</h3>
      <p className="text-gray-400 text-sm leading-relaxed">{description}</p>
    </motion.div>
  );
}

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* ─── Hero ─── */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* 3D canvas fills full background */}
        <div className="absolute inset-0 z-0">
          <Canvas3D camera={{ position: [0, 0, 7], fov: 45 }}>
            <HeroScene />
          </Canvas3D>
        </div>

        {/* Radial gradient overlay for readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-gray-950/90 via-gray-950/60 to-transparent z-10 pointer-events-none" />

        {/* Hero copy */}
        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="max-w-xl"
          >
            <span className="inline-block text-indigo-400 text-xs font-semibold tracking-[0.2em] uppercase mb-4 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 rounded-full">
              Premium Electronics
            </span>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white leading-[1.05] tracking-tight mb-6">
              Power Your{" "}
              <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
                World
              </span>
            </h1>
            <p className="text-gray-300 text-lg leading-relaxed mb-8 max-w-md">
              Explore Rehman Electric's premium lineup of laptops, audio gear, wearables and
              hardware — where innovation meets reliability.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/shop"
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-all hover:gap-3"
              >
                Shop Now <ArrowRight size={18} />
              </Link>
              <Link
                href="/about"
                className="flex items-center gap-2 px-6 py-3 rounded-xl border border-indigo-500/30 hover:border-indigo-500/60 text-gray-300 hover:text-white font-semibold transition-colors"
              >
                Our Story
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 text-gray-500"
        >
          <span className="text-xs tracking-widest uppercase">Scroll</span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 1.6 }}
            className="w-px h-8 bg-gradient-to-b from-indigo-400 to-transparent"
          />
        </motion.div>
      </section>

      {/* ─── Features ─── */}
      <section className="py-24 bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">
              Why Choose{" "}
              <span className="text-indigo-400">Rehman Electric</span>
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto text-sm leading-relaxed">
              We've been serving Pakistan's tech enthusiasts with genuine products,
              competitive prices, and expert support since day one.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((f, i) => (
              <FeatureCard key={f.title} {...f} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA Banner ─── */}
      <section className="py-20 bg-gradient-to-br from-indigo-900/30 via-gray-950 to-gray-950 border-t border-indigo-500/10">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-3xl sm:text-4xl font-bold text-white mb-4"
          >
            Ready to upgrade your setup?
          </motion.h2>
          <p className="text-gray-400 mb-8 text-sm">
            Discover hundreds of products in our catalog — everything from flagship laptops to
            precision hardware tools.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-base transition-all hover:gap-3"
          >
            Browse the Store <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}
