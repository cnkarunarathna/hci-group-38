"use client";

import { Navbar } from "@/components/navbar";
import { BentoGrid, BentoGridItem } from "@/components/magicui/bento-grid";
import Marquee from "@/components/magicui/marquee";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { ChevronRight, Play, LayoutTemplate, Box, Palette, Share2, Star } from "lucide-react";
import { FadeIn } from "@/components/FadeIn";
import { motion } from "framer-motion";
import Image from "next/image";

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-black font-sans selection:bg-orange-100">
      <Navbar />

      {/* Hero Section */}
      <section className="relative h-screen w-full flex items-center justify-center text-center px-4 overflow-hidden">
    <div className="absolute inset-0 -z-10">
  <Image
    src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=2674&auto=format&fit=crop"
    alt="Modern Living Room"
    fill
    className="object-cover"
  />

  <div className="absolute inset-0 bg-black/30 md:bg-black/20" />
</div>

        <div className="relative z-10 max-w-5xl mx-auto flex flex-col items-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-4xl md:text-7xl font-extrabold tracking-tight text-black mb-6 uppercase drop-shadow-md"
          >
            Design Your Dream <br className="hidden md:block" /> Home in 3D
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="text-xl md:text-2xl text-primary/60 mb-10 max-w-2xl font-light drop-shadow-sm"
          >
            The easiest way to design your home in 3D. Join millions of users and start creating today.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
            className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center"
          >
            <Link href="/dashboard">
              <button className="h-14 px-10 rounded-full bg-primary text-white text-lg font-bold hover:bg-[#e67e00] transition-all transform hover:scale-105 shadow-lg flex items-center gap-2">
                Create 3D Design Now
              </button>
            </Link>
            <button className="h-14 px-10 rounded-full bg-white text-black border border-neutral-200 text-lg font-bold hover:bg-neutral-100 transition-all flex items-center gap-2">
              Enterprise Solution
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.8 }}
            className="mt-12 flex items-center gap-2 text-white/80 text-sm font-medium bg-black/30 px-4 py-2 rounded-full backdrop-blur-sm"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Watch How It Works</span>
          </motion.div>
        </div>
      </section>



      {/* Features / Process Section */}
      <section className="py-24 bg-neutral-50 border-b border-neutral-200">
        <FadeIn className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-neutral-900 mb-4">Design Professionally in 3 Easy Steps</h2>
          <p className="text-neutral-500 mb-16 max-w-2xl mx-auto">From floor plan to 3D render, Homestyler covers the entire interior design workflow.</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { title: "1. Draw Floor Plan", desc: "Build 2D floor plans with accurate measurements.", icon: LayoutTemplate },
              { title: "2. Decorate", desc: "Drag and drop 3D furniture from our massive catalog.", icon: Palette },
              { title: "3. Render & Share", desc: "Generate photorealistic 720 panoramic renders.", icon: Box },
            ].map((step, idx) => (
              <FadeIn key={idx} delay={idx * 0.2} className="flex flex-col items-center group cursor-pointer">
                <div className="w-20 h-20 rounded-2xl bg-white shadow-sm flex items-center justify-center mb-6 group-hover:shadow-md group-hover:-translate-y-1 transition-all">
                  <step.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">{step.title}</h3>
                <p className="text-neutral-500 text-sm">{step.desc}</p>
              </FadeIn>
            ))}
          </div>
        </FadeIn>
      </section>

      {/* Template Gallery Section */}
      <section className="py-24 max-w-[1440px] mx-auto px-6">
        <FadeIn className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div>
            <h2 className="text-3xl font-bold text-neutral-900 mb-2">Inspirational Designs</h2>
            <div className="flex gap-6 text-sm font-medium text-neutral-500">
              <span className="text-primay border-b-2 border-primary pb-1 cursor-pointer">All</span>
              <span className="hover:text-black cursor-pointer transition-colors">Living Room</span>
              <span className="hover:text-black cursor-pointer transition-colors">Bedroom</span>
              <span className="hover:text-black cursor-pointer transition-colors">Kitchen</span>
            </div>
          </div>
          <Link href="/gallery" className="text-primary font-bold text-sm flex items-center hover:underline">
            View All Designs <ChevronRight className="w-4 h-4 ml-1" />
          </Link>
        </FadeIn>

        <BentoGrid className="grid-cols-1 md:grid-cols-4 md:auto-rows-[280px] gap-6 max-w-none">
          {[
            { title: "Modern Minimalist", img: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=2000&auto=format&fit=crop", col: "md:col-span-2 md:row-span-2" },
            { title: "Scandinavian Loft", img: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=2000&auto=format&fit=crop", col: "md:col-span-1 md:row-span-1" },
            { title: "Luxury Villa", img: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=2000&auto=format&fit=crop", col: "md:col-span-1 md:row-span-1" },
            { title: "Cozy Apartment", img: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=2674&auto=format&fit=crop", col: "md:col-span-1 md:row-span-1" },
            { title: "Industrial Office", img: "https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2000&auto=format&fit=crop", col: "md:col-span-1 md:row-span-1" },
          ].map((item, i) => (
            <FadeIn key={i} delay={i * 0.1} className={cn("relative group rounded-2xl overflow-hidden cursor-pointer", item.col)}>
              <img src={item.img} alt={item.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                <h3 className="text-white font-bold text-lg translate-y-2 group-hover:translate-y-0 transition-transform duration-300">{item.title}</h3>
                <p className="text-white/80 text-sm translate-y-2 group-hover:translate-y-0 transition-transform duration-300 delay-75">View Design</p>
              </div>
            </FadeIn>
          ))}
        </BentoGrid>
      </section>

      {/* Trusted By Marquee */}
      <section className="py-16 border-t border-neutral-100 bg-white">
        <p className="text-center text-xs font-bold text-neutral-400 mb-10 uppercase tracking-widest">Global Partners & Brands</p>
        <Marquee pauseOnHover className="[--duration:30s]">
          {["CBRE", "Herman Miller", "IKEYA", "Steelcase", "Gensler", "HOK", "Perkins&Will", "AECOM"].map((brand) => (
            <div key={brand} className="mx-12 text-2xl font-bold text-neutral-300 hover:text-neutral-800 transition-colors cursor-default grayscale hover:grayscale-0">
              {brand}
            </div>
          ))}
        </Marquee>
      </section>

      {/* CTA Footer */}
      <section className="py-32 bg-black text-white text-center px-6">
        <FadeIn>
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Ready to create your masterpiece?</h2>
          <p className="text-neutral-400 mb-10 text-lg max-w-xl mx-auto">Join the community of 10 million+ designers and visualize your ideas in seconds.</p>
          <Link href="/dashboard">
            <button className="h-14 px-12 rounded-full bg-[#FF8C00] text-white text-lg font-bold hover:bg-[#e67e00] transition-all transform hover:scale-105 shadow-xl shadow-orange-900/20">
              Get Started for Free
            </button>
          </Link>
        </FadeIn>
      </section>

      <footer className="py-8 bg-black text-center text-neutral-600 text-sm border-t border-neutral-900">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between px-6">
          <p>© 2026 Room Designer Clone. All rights reserved.</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-white transition">Privacy</a>
            <a href="#" className="hover:text-white transition">Terms</a>
            <a href="#" className="hover:text-white transition">Cookies</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
