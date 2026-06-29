"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart, X, Filter } from "lucide-react";
import dynamic from "next/dynamic";
import { useCart } from "@/context/CartContext";

const ProductViewer = dynamic(() => import("@/components/ProductViewer"), { ssr: false });

// ─── Product catalogue ────────────────────────────────────────────────────────
export interface Product {
  id: string;
  name: string;
  category: "Laptops" | "Audio" | "Wearables" | "Hardware";
  price: number;
  rating: number;
  /** CSS colour string used as both mesh colour and thumbnail swatch */
  color: string;
  shape: "box" | "sphere" | "torus" | "cylinder";
  description: string;
  specs: string[];
}

const PRODUCTS: Product[] = [
  {
    id: "p1",
    name: "ProBook Ultra X1",
    category: "Laptops",
    price: 285000,
    rating: 4.8,
    color: "#6366f1",
    shape: "box",
    description: "14-inch OLED display, Intel Core i9, 32 GB LPDDR5 RAM, dedicated GPU. Built for creators.",
    specs: ["Intel Core i9-13900H", "32 GB LPDDR5", "1 TB NVMe SSD", "OLED 2.8K 120 Hz"],
  },
  {
    id: "p2",
    name: "NovaSound Pro Max",
    category: "Audio",
    price: 42000,
    rating: 4.9,
    color: "#10b981",
    shape: "torus",
    description: "Hybrid ANC, 40-hour battery, premium drivers tuned by acoustic engineers.",
    specs: ["40 mm planar drivers", "Active Noise Cancellation", "40 h battery", "Bluetooth 5.3"],
  },
  {
    id: "p3",
    name: "Apex Watch Series 5",
    category: "Wearables",
    price: 38500,
    rating: 4.7,
    color: "#f59e0b",
    shape: "cylinder",
    description: "Health & fitness tracker with AMOLED display, GPS, SpO2 and ECG sensors.",
    specs: ["1.8\" AMOLED", "GPS + GLONASS", "SpO2 & ECG", "5 ATM water-resistant"],
  },
  {
    id: "p4",
    name: "Titan Soldering Station",
    category: "Hardware",
    price: 12500,
    rating: 4.6,
    color: "#ef4444",
    shape: "cylinder",
    description: "Professional 80 W digital soldering station with auto-sleep and rapid heat-up.",
    specs: ["80 W output", "200–480 °C range", "1 s heat-up", "Digital PID control"],
  },
  {
    id: "p5",
    name: "ZenBook Air Pro",
    category: "Laptops",
    price: 198000,
    rating: 4.7,
    color: "#8b5cf6",
    shape: "box",
    description: "Ultra-thin chassis, AMD Ryzen 9, 16 GB RAM, perfect for professionals on the go.",
    specs: ["AMD Ryzen 9 7940HS", "16 GB DDR5", "512 GB NVMe", "IPS 2.5K 60 Hz"],
  },
  {
    id: "p6",
    name: "BassCore Studio Buds",
    category: "Audio",
    price: 18000,
    rating: 4.5,
    color: "#06b6d4",
    shape: "sphere",
    description: "True wireless earbuds with spatial audio, 3D surround, and a 28-hour case.",
    specs: ["10 mm dynamic drivers", "Spatial Audio", "28 h case life", "IPX5 sweat-proof"],
  },
  {
    id: "p7",
    name: "FitBand Pulse X",
    category: "Wearables",
    price: 9500,
    rating: 4.4,
    color: "#f97316",
    shape: "cylinder",
    description: "Lightweight fitness band with continuous heart-rate, 14-day battery and sleep tracking.",
    specs: ["1.4\" TFT display", "24/7 heart rate", "14-day battery", "Sleep analysis"],
  },
  {
    id: "p8",
    name: "PrecisionCut Multitool",
    category: "Hardware",
    price: 8800,
    rating: 4.3,
    color: "#64748b",
    shape: "box",
    description: "Professional oscillating multitool with variable-speed dial and 12-piece blade set.",
    specs: ["400 W motor", "10,000–22,000 OPM", "12-piece blade kit", "Quick-change chuck"],
  },
  {
    id: "p9",
    name: "QuantumPad Creator",
    category: "Laptops",
    price: 155000,
    rating: 4.6,
    color: "#0ea5e9",
    shape: "box",
    description: "2-in-1 convertible with stylus support, 4 K display and all-day battery life.",
    specs: ["Intel Core i7-1365U", "16 GB LPDDR4X", "512 GB SSD", "4 K IPS touch"],
  },
];

const CATEGORIES = ["All", "Laptops", "Audio", "Wearables", "Hardware"] as const;
type CategoryFilter = (typeof CATEGORIES)[number];

// ─── Star rating ──────────────────────────────────────────────────────────────
function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          className={`text-xs ${i < Math.floor(rating) ? "text-yellow-400" : "text-gray-600"}`}
        >
          ★
        </span>
      ))}
      <span className="text-gray-400 text-xs ml-1">{rating}</span>
    </div>
  );
}

// ─── Product card ─────────────────────────────────────────────────────────────
function ProductCard({
  product,
  onPreview,
}: {
  product: Product;
  onPreview: (p: Product) => void;
}) {
  const { addToCart } = useCart();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden hover:border-indigo-500/40 transition-all group flex flex-col"
    >
      {/* Colour thumbnail */}
      <button
        onClick={() => onPreview(product)}
        className="h-44 w-full flex items-center justify-center transition-all"
        style={{ background: `linear-gradient(135deg, ${product.color}33, ${product.color}11)` }}
        aria-label={`View 3D preview of ${product.name}`}
      >
        <div
          className="w-16 h-16 rounded-2xl opacity-80 group-hover:opacity-100 transition-opacity group-hover:scale-110 transition-transform duration-300"
          style={{ backgroundColor: product.color }}
        />
        <span className="absolute mt-28 text-[10px] text-gray-500 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
          3D Preview
        </span>
      </button>

      <div className="p-5 flex flex-col flex-1">
        <span className="text-indigo-400 text-[10px] font-semibold uppercase tracking-wider mb-1">
          {product.category}
        </span>
        <h3 className="text-white font-semibold text-base mb-1 leading-snug">{product.name}</h3>
        <Stars rating={product.rating} />
        <p className="text-gray-400 text-xs leading-relaxed mt-2 line-clamp-2 flex-1">
          {product.description}
        </p>

        <div className="flex items-center justify-between mt-4">
          <span className="text-indigo-300 font-bold text-lg">
            PKR {product.price.toLocaleString()}
          </span>
          <button
            onClick={() =>
              addToCart({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.color,
                category: product.category,
              })
            }
            className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-white text-xs font-semibold transition-colors"
          >
            <ShoppingCart size={13} />
            Add
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── 3D Product Modal ─────────────────────────────────────────────────────────
function ProductModal({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const { addToCart } = useCart();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.85, opacity: 0, y: 30 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="bg-gray-950 border border-indigo-500/20 rounded-3xl overflow-hidden max-w-2xl w-full shadow-2xl shadow-indigo-500/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 3D viewer */}
        <div className="h-64 bg-gray-900 relative">
          <ProductViewer color={product.color} shape={product.shape} />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-gray-800/80 backdrop-blur flex items-center justify-center text-gray-400 hover:text-white transition-colors z-10"
          >
            <X size={15} />
          </button>
        </div>

        {/* Details */}
        <div className="p-6">
          <span className="text-indigo-400 text-[10px] font-semibold uppercase tracking-wider">
            {product.category}
          </span>
          <h2 className="text-white font-bold text-2xl mt-1 mb-2">{product.name}</h2>
          <Stars rating={product.rating} />
          <p className="text-gray-400 text-sm leading-relaxed mt-3">{product.description}</p>

          <ul className="mt-4 grid grid-cols-2 gap-2">
            {product.specs.map((spec) => (
              <li
                key={spec}
                className="text-gray-300 text-xs bg-gray-900 border border-gray-800 rounded-lg px-3 py-2"
              >
                {spec}
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between mt-6">
            <span className="text-indigo-300 font-extrabold text-2xl">
              PKR {product.price.toLocaleString()}
            </span>
            <button
              onClick={() => {
                addToCart({
                  id: product.id,
                  name: product.name,
                  price: product.price,
                  image: product.color,
                  category: product.category,
                });
                onClose();
              }}
              className="flex items-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-white font-semibold transition-colors"
            >
              <ShoppingCart size={16} /> Add to Cart
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function ShopPage() {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("All");
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);

  const filtered =
    activeCategory === "All"
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === activeCategory);

  return (
    <div className="min-h-screen pt-20 pb-16 bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="py-10">
          <h1 className="text-4xl font-bold text-white mb-2">
            Our <span className="text-indigo-400">Store</span>
          </h1>
          <p className="text-gray-400 text-sm">
            {PRODUCTS.length} products across {CATEGORIES.length - 1} categories
          </p>
        </div>

        {/* Category filters */}
        <div className="flex items-center gap-2 flex-wrap mb-8">
          <Filter size={16} className="text-gray-500 mr-1" />
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${
                activeCategory === cat
                  ? "bg-indigo-600 border-indigo-500 text-white"
                  : "bg-gray-900 border-gray-700 text-gray-400 hover:border-indigo-500/40 hover:text-gray-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onPreview={setPreviewProduct}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Product modal */}
      <AnimatePresence>
        {previewProduct && (
          <ProductModal product={previewProduct} onClose={() => setPreviewProduct(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
