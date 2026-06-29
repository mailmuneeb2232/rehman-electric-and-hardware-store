"use client";

import React, { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Users, Award, MapPin, Clock } from "lucide-react";

const milestones = [
  { year: "2010", title: "Founded", description: "Started as a small hardware shop in Lahore, Pakistan." },
  { year: "2014", title: "Electronics Division", description: "Expanded product line to premium consumer electronics." },
  { year: "2018", title: "Online Store Launch", description: "Launched e-commerce, reaching customers across Pakistan." },
  { year: "2022", title: "50,000+ Customers", description: "Reached a major milestone of 50,000 satisfied buyers." },
  { year: "2024", title: "National Presence", description: "Opened warehouses in Karachi, Lahore, and Islamabad." },
];

const stats = [
  { icon: Users, value: "50,000+", label: "Customers Served" },
  { icon: Award, value: "14 Years", label: "In Business" },
  { icon: MapPin, value: "3 Cities", label: "Warehouse Locations" },
  { icon: Clock, value: "24/7", label: "Customer Support" },
];

function RevealBlock({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-950 pt-20 pb-16">
      {/* Hero */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-900/20 to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.span
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-block text-indigo-400 text-xs font-semibold tracking-[0.2em] uppercase mb-4 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 rounded-full"
          >
            Our Story
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-5xl sm:text-6xl font-extrabold text-white tracking-tight mb-6"
          >
            Built on{" "}
            <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
              Trust
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-gray-400 text-lg max-w-2xl mx-auto leading-relaxed"
          >
            Rehman Electric & Hardware Store started with a simple mission: provide Pakistanis
            with genuine, high-quality electronics at fair prices — and back every sale with
            real human support.
          </motion.p>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 border-y border-indigo-500/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map(({ icon: Icon, value, label }, i) => (
              <RevealBlock key={label} delay={i * 0.1} className="text-center">
                <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/20 flex items-center justify-center mx-auto mb-3">
                  <Icon size={20} className="text-indigo-400" />
                </div>
                <div className="text-3xl font-extrabold text-white">{value}</div>
                <div className="text-gray-400 text-sm mt-1">{label}</div>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealBlock className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-white mb-4">
                Our <span className="text-indigo-400">Mission</span>
              </h2>
              <p className="text-gray-400 leading-relaxed mb-4">
                We believe everyone deserves access to premium technology without the fear of
                counterfeit products. Our team hand-picks every product, verifies authenticity,
                and offers post-sale support you can actually rely on.
              </p>
              <p className="text-gray-400 leading-relaxed">
                From the student purchasing their first laptop to the engineer sourcing precision
                hardware tools — we're committed to serving every customer with the same care and
                attention to detail.
              </p>
            </div>
            <div className="bg-gradient-to-br from-indigo-900/20 to-violet-900/10 border border-indigo-500/20 rounded-3xl p-8">
              <blockquote className="text-white text-lg font-medium leading-relaxed italic">
                "Technology should empower people, not confuse them. We're here to make sure
                every Pakistani can trust the device in their hands."
              </blockquote>
              <p className="text-indigo-400 text-sm mt-4 font-semibold">
                — Muhammad Rehman, Founder
              </p>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-16 bg-gray-900/30">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealBlock>
            <h2 className="text-3xl font-bold text-white text-center mb-12">
              Our <span className="text-indigo-400">Journey</span>
            </h2>
          </RevealBlock>
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-6 top-0 bottom-0 w-px bg-indigo-500/20" />
            <div className="flex flex-col gap-10">
              {milestones.map((m, i) => (
                <RevealBlock key={m.year} delay={i * 0.1} className="flex gap-8 items-start">
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-indigo-600/20 border-2 border-indigo-500/40 flex items-center justify-center text-indigo-400 font-bold text-xs z-10">
                    {m.year}
                  </div>
                  <div className="pt-2">
                    <h3 className="text-white font-semibold text-base">{m.title}</h3>
                    <p className="text-gray-400 text-sm mt-1">{m.description}</p>
                  </div>
                </RevealBlock>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
