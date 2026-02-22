"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Cuboid,
  LayoutTemplate,
  Palette,
  Save,
  MonitorPlay,
  MousePointerClick,
  Zap,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Star,
  Users,
  Layers,
  Eye,
  Shield,
  Quote,
  ChevronRight,
  Box,
  Ruler,
  RotateCcw,
  Menu,
  X,
} from "lucide-react";
import { motion, Variants, useMotionValue, useTransform, animate, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";

/* --------------- Animation Variants --------------- */

const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

const fadeInVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.8 },
  },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.1,
    },
  },
};

const scaleUpVariants: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

const slideInLeft: Variants = {
  hidden: { opacity: 0, x: -60 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

const slideInRight: Variants = {
  hidden: { opacity: 0, x: 60 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

/* --------------- Counter Component --------------- */

function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  const count = useMotionValue(0);
  const rounded = useTransform(count, (v) => Math.round(v));
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (isInView) {
      const controls = animate(count, target, {
        duration: 2,
        ease: "easeOut",
      });
      const unsubscribe = rounded.on("change", (v) => setDisplayValue(v));
      return () => {
        controls.stop();
        unsubscribe();
      };
    }
  }, [isInView, count, target, rounded]);

  return (
    <span ref={ref}>
      {displayValue}
      {suffix}
    </span>
  );
}

/* --------------- Floating Geometry --------------- */

function FloatingShape({
  className,
  delay = 0,
  duration = 6,
}: {
  className?: string;
  delay?: number;
  duration?: number;
}) {
  return (
    <motion.div
      className={className}
      animate={{
        y: [0, -20, 0],
        rotate: [0, 10, -5, 0],
      }}
      transition={{
        duration,
        repeat: Infinity,
        repeatType: "reverse",
        ease: "easeInOut",
        delay,
      }}
    />
  );
}

/* --------------- Main Component --------------- */

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 font-sans dark:bg-zinc-950 overflow-x-hidden">
      {/* ==================== HEADER ==================== */}
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="sticky top-0 z-50 w-full border-b border-zinc-200/60 bg-white/70 backdrop-blur-xl dark:border-zinc-800/60 dark:bg-zinc-950/70"
      >
        <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="relative">
              <div className="absolute inset-0 rounded-lg bg-orange-500/20 blur-md group-hover:bg-orange-500/40 transition-all duration-500" />
              <Cuboid className="relative h-7 w-7 text-orange-600 dark:text-orange-500 group-hover:rotate-12 transition-transform duration-300" />
            </div>
            <span className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              VizuRoom
            </span>
          </Link>

          <nav className="hidden md:flex gap-8 text-sm font-medium text-zinc-600 dark:text-zinc-400">
            {[
              { label: "Features", href: "#features" },
              { label: "How it Works", href: "#how-it-works" },
              { label: "Benefits", href: "#benefits" },
              { label: "About", href: "/about" },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="relative hover:text-orange-600 dark:hover:text-orange-400 transition-colors group py-1"
              >
                {item.label}
                <span className="absolute -bottom-0.5 left-0 w-0 h-0.5 bg-linear-to-r from-orange-600 to-amber-500 rounded-full transition-all duration-300 group-hover:w-full" />
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link href="/login">
              <Button
                variant="ghost"
                className="text-sm font-medium hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
              >
                Log in
              </Button>
            </Link>
            <Link href="/register">
              <Button className="bg-linear-to-r from-orange-600 to-amber-500 text-white hover:from-orange-700 hover:to-amber-600 text-sm font-medium transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-orange-500/25 border-0">
                Get Started
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5 text-zinc-700 dark:text-zinc-300" />
            ) : (
              <Menu className="h-5 w-5 text-zinc-700 dark:text-zinc-300" />
            )}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white/95 dark:bg-zinc-950/95 backdrop-blur-xl border-t border-zinc-200/60 dark:border-zinc-800/60"
          >
            <div className="container mx-auto px-4 py-4 flex flex-col gap-3">
              {[
                { label: "Features", href: "#features" },
                { label: "How it Works", href: "#how-it-works" },
                { label: "Benefits", href: "#benefits" },
                { label: "About", href: "/about" },
              ].map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-orange-600 py-2 transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              <div className="flex gap-3 pt-3 border-t border-zinc-200/60 dark:border-zinc-800/60">
                <Link href="/login" className="flex-1">
                  <Button variant="outline" className="w-full text-sm">Log in</Button>
                </Link>
                <Link href="/register" className="flex-1">
                  <Button className="w-full bg-linear-to-r from-orange-600 to-amber-500 text-white text-sm border-0">
                    Get Started
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </motion.header>

      <main className="flex-1">
        {/* ==================== HERO SECTION ==================== */}
        <section className="relative overflow-hidden bg-white dark:bg-zinc-950 py-20 sm:py-28 lg:py-36">
          {/* Animated mesh gradient background */}
          <div className="absolute inset-0 -z-10">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(251,146,60,0.15),transparent)] dark:bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(251,146,60,0.08),transparent)]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,rgba(251,191,36,0.08),transparent)] dark:bg-[radial-gradient(circle_at_80%_80%,rgba(251,191,36,0.04),transparent)]" />

            {/* Grid pattern */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.02)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-size-[60px_60px]" />
          </div>

          {/* Floating geometric shapes */}
          <FloatingShape
            className="absolute top-20 left-[10%] w-16 h-16 rounded-2xl bg-linear-to-br from-orange-400/20 to-amber-300/10 border border-orange-300/20 dark:border-orange-600/10 backdrop-blur-sm hidden lg:block"
            delay={0}
            duration={7}
          />
          <FloatingShape
            className="absolute top-40 right-[15%] w-12 h-12 rounded-full bg-linear-to-br from-amber-400/15 to-orange-300/10 border border-amber-300/20 dark:border-amber-600/10 backdrop-blur-sm hidden lg:block"
            delay={1.5}
            duration={5}
          />
          <FloatingShape
            className="absolute bottom-32 left-[20%] w-10 h-10 rounded-lg rotate-45 bg-linear-to-br from-orange-500/10 to-amber-400/10 border border-orange-200/20 dark:border-orange-700/10 backdrop-blur-sm hidden lg:block"
            delay={3}
            duration={8}
          />
          <FloatingShape
            className="absolute bottom-20 right-[8%] w-14 h-14 rounded-xl bg-linear-to-br from-amber-300/15 to-orange-400/10 border border-amber-200/20 dark:border-amber-700/10 backdrop-blur-sm hidden lg:block"
            delay={2}
            duration={6}
          />

          <div className="container mx-auto px-4 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="flex flex-col gap-6 lg:max-w-xl"
              >
                {/* Badge */}
                <motion.div variants={fadeUpVariants}>
                  <Badge className="w-fit bg-orange-100/80 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200/50 dark:border-orange-800/30 hover:bg-orange-100 font-medium px-4 py-1.5 text-xs uppercase tracking-wider backdrop-blur-sm">
                    <Sparkles className="h-3 w-3 mr-1.5" />
                    Furniture Visualisation Platform
                  </Badge>
                </motion.div>

                {/* Heading */}
                <motion.h1
                  variants={fadeUpVariants}
                  className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 leading-[1.08]"
                >
                  Design Rooms in{" "}
                  <span className="relative">
                    <span className="relative z-10 text-transparent bg-clip-text bg-linear-to-r from-orange-600 via-amber-500 to-orange-500">
                      Real Time
                    </span>
                    <motion.span
                      className="absolute -bottom-1 left-0 w-full h-3 bg-linear-to-r from-orange-300/40 to-amber-300/40 dark:from-orange-600/20 dark:to-amber-600/20 rounded-full z-0"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ delay: 1, duration: 0.8, ease: "easeOut" }}
                      style={{ originX: 0 }}
                    />
                  </span>
                </motion.h1>

                {/* Subtitle */}
                <motion.p
                  variants={fadeUpVariants}
                  className="text-lg sm:text-xl text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-lg"
                >
                  Empower your in-store designers with a real-time{" "}
                  <strong className="text-zinc-800 dark:text-zinc-300">2D &amp; 3D layout editor</strong>.
                  Create, configure, and visualise stunning room designs instantly.
                </motion.p>

                {/* CTA Buttons */}
                <motion.div
                  variants={fadeUpVariants}
                  className="flex flex-col sm:flex-row gap-4 mt-2"
                >
                  <Link href="/login">
                    <Button
                      size="lg"
                      className="group w-full sm:w-auto bg-linear-to-r from-orange-600 to-amber-500 text-white hover:from-orange-700 hover:to-amber-600 shadow-lg shadow-orange-600/20 transition-all duration-300 hover:shadow-xl hover:shadow-orange-600/30 hover:-translate-y-1 border-0 text-base font-semibold px-8"
                    >
                      Start Designing
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                  <Link href="#features">
                    <Button
                      size="lg"
                      variant="outline"
                      className="w-full sm:w-auto border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all duration-300 hover:-translate-y-1 text-base font-medium px-8"
                    >
                      Explore Features
                    </Button>
                  </Link>
                </motion.div>

                {/* Trust indicators */}
                <motion.div
                  variants={fadeUpVariants}
                  className="flex items-center gap-6 mt-4 pt-6 border-t border-zinc-200/60 dark:border-zinc-800/60"
                >
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-green-600 dark:text-green-500" />
                    <span className="text-xs text-zinc-500 dark:text-zinc-500 font-medium">Secure Auth</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-amber-600 dark:text-amber-500" />
                    <span className="text-xs text-zinc-500 dark:text-zinc-500 font-medium">Real-time 3D</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-blue-600 dark:text-blue-500" />
                    <span className="text-xs text-zinc-500 dark:text-zinc-500 font-medium">HCI Compliant</span>
                  </div>
                </motion.div>
              </motion.div>

              {/* Hero Image */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 1, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.3 }}
                className="relative"
              >
                {/* Glow effect */}
                <div className="absolute -inset-4 rounded-3xl bg-linear-to-tr from-orange-500/20 via-amber-400/10 to-orange-600/20 blur-3xl animate-pulse-slow" />

                {/* Main image container */}
                <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-zinc-900/10 dark:shadow-black/30 border border-zinc-200/50 dark:border-zinc-800/50 bg-white dark:bg-zinc-900 aspect-4/3 group">
                  <Image
                    src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&q=80&w=2000"
                    alt="Modern living room interior design with elegant furniture"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-2000 ease-out"
                    priority
                  />

                  {/* Overlay gradient */}
                  <div className="absolute inset-0 bg-linear-to-t from-zinc-900/40 via-transparent to-transparent" />

                  {/* Floating UI mockup card */}
                  <motion.div
                    className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-auto sm:max-w-[280px] p-4 rounded-xl bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-white/50 dark:border-zinc-700/50 shadow-xl"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.2, duration: 0.8 }}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-8 h-8 rounded-lg bg-linear-to-br from-orange-500 to-amber-400 flex items-center justify-center">
                        <Cuboid className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Living Room</p>
                        <p className="text-xs text-zinc-500">4.5m × 3.2m</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <div className="flex-1 h-1.5 rounded-full bg-orange-500/80" />
                      <div className="flex-1 h-1.5 rounded-full bg-amber-400/60" />
                      <div className="w-8 h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-700" />
                    </div>
                  </motion.div>
                </div>

                {/* Side floating badge */}
                <motion.div
                  className="absolute -right-3 top-8 sm:-right-4 sm:top-12 px-3 py-2 rounded-xl bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-white/50 dark:border-zinc-700/50 shadow-lg hidden sm:flex items-center gap-2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1.5, duration: 0.6 }}
                >
                  <Eye className="h-4 w-4 text-orange-500" />
                  <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">3D Preview</span>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ==================== STATS SECTION ==================== */}
        <section className="relative py-16 bg-zinc-900 dark:bg-zinc-900 overflow-hidden">
          {/* Background pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(251,146,60,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(251,146,60,0.03)_1px,transparent_1px)] bg-size-[40px_40px]" />
          <div className="absolute inset-0 bg-linear-to-r from-orange-600/5 via-transparent to-amber-600/5" />

          <div className="container mx-auto px-4 sm:px-8 relative z-10">
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
              className="grid grid-cols-2 md:grid-cols-4 gap-8"
            >
              {[
                { value: 100, suffix: "+", label: "Room Designs", icon: Box },
                { value: 50, suffix: "+", label: "Furniture Models", icon: Layers },
                { value: 2, suffix: "D & 3D", label: "Multi-View Editor", icon: Eye },
                { value: 99, suffix: "%", label: "HCI Compliance", icon: Shield },
              ].map((stat, idx) => (
                <motion.div
                  key={idx}
                  variants={fadeUpVariants}
                  className="text-center group"
                >
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-orange-500/10 border border-orange-500/20 mb-4 group-hover:bg-orange-500/20 group-hover:scale-110 transition-all duration-300">
                    <stat.icon className="h-5 w-5 text-orange-400" />
                  </div>
                  <div className="text-3xl sm:text-4xl font-extrabold text-white mb-1 tracking-tight">
                    <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                  </div>
                  <p className="text-sm text-zinc-400 font-medium">{stat.label}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ==================== FEATURES SECTION (Bento Grid) ==================== */}
        <section
          id="features"
          className="py-24 sm:py-32 bg-zinc-50 dark:bg-zinc-950/50 relative"
        >
          {/* Subtle background */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(251,146,60,0.04),transparent_50%)] dark:bg-[radial-gradient(circle_at_30%_20%,rgba(251,146,60,0.02),transparent_50%)]" />

          <div className="container mx-auto px-4 sm:px-8 relative z-10">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={staggerContainer}
              className="text-center max-w-2xl mx-auto mb-16"
            >
              <motion.div variants={fadeUpVariants}>
                <Badge className="mb-4 bg-orange-100/80 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200/50 dark:border-orange-800/30 hover:bg-orange-100 font-medium px-4 py-1.5 text-xs uppercase tracking-wider">
                  Core Features
                </Badge>
              </motion.div>
              <motion.h2
                variants={fadeUpVariants}
                className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50"
              >
                Everything you need to{" "}
                <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-600 to-amber-500">
                  design
                </span>
              </motion.h2>
              <motion.p
                variants={fadeUpVariants}
                className="mt-5 text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed"
              >
                A complete suite of tools built specifically for interior design
                professionals to create immersive visualisations.
              </motion.p>
            </motion.div>

            {/* Bento Grid */}
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5"
            >
              {[
                {
                  title: "2D Layout Editor",
                  desc: "Intuitive drag-and-drop interface for precise furniture placement with grid snapping and real-time dimension labels.",
                  icon: LayoutTemplate,
                  gradient: "from-blue-500 to-cyan-400",
                  span: "lg:col-span-2",
                },
                {
                  title: "3D Visualisation",
                  desc: "Instantly view designs in a fully interactive 3D environment with realistic lighting, shading, and camera controls.",
                  icon: Cuboid,
                  gradient: "from-orange-500 to-amber-400",
                  span: "",
                },
                {
                  title: "Colour & Materials",
                  desc: "Apply dynamic colour schemes and material textures with global or selective shading controls.",
                  icon: Palette,
                  gradient: "from-purple-500 to-pink-400",
                  span: "",
                },
                {
                  title: "Undo & Redo",
                  desc: "Mistake-proof workflow with full undo/redo history for error correction, aligned with HCI principles.",
                  icon: RotateCcw,
                  gradient: "from-green-500 to-emerald-400",
                  span: "",
                },
                {
                  title: "Scale & Rotate",
                  desc: "Precisely scale and rotate furniture to fit room constraints with live measurement overlays.",
                  icon: Ruler,
                  gradient: "from-amber-500 to-yellow-400",
                  span: "",
                },
                {
                  title: "Portfolio Management",
                  desc: "Save, edit, and organise client designs securely. Review and present previous works with seamless usability.",
                  icon: Save,
                  gradient: "from-rose-500 to-orange-400",
                  span: "lg:col-span-2",
                },
              ].map((feature, idx) => (
                <motion.div
                  key={idx}
                  variants={scaleUpVariants}
                  whileHover={{ y: -6, transition: { duration: 0.3 } }}
                  className={feature.span}
                >
                  <Card className="relative border-0 bg-white dark:bg-zinc-900 hover:shadow-xl hover:shadow-zinc-900/5 dark:hover:shadow-orange-900/5 transition-all duration-500 h-full group overflow-hidden">
                    {/* Gradient top border */}
                    <div className={`absolute top-0 left-0 right-0 h-[2px] bg-linear-to-r ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

                    <CardHeader className="pb-3">
                      <div className={`w-12 h-12 rounded-xl bg-linear-to-br ${feature.gradient} flex items-center justify-center mb-4 group-hover:scale-110 group-hover:shadow-lg transition-all duration-300`}>
                        <feature.icon className="h-6 w-6 text-white" />
                      </div>
                      <CardTitle className="text-xl font-bold group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors duration-300">
                        {feature.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed group-hover:text-zinc-700 dark:group-hover:text-zinc-300 transition-colors">
                        {feature.desc}
                      </CardDescription>
                    </CardContent>

                    {/* Hover glow */}
                    <div className={`absolute -bottom-8 -right-8 w-32 h-32 rounded-full bg-linear-to-br ${feature.gradient} opacity-0 group-hover:opacity-5 blur-2xl transition-opacity duration-500`} />
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ==================== HOW IT WORKS ==================== */}
        <section
          id="how-it-works"
          className="py-24 sm:py-32 bg-white dark:bg-zinc-950 relative overflow-hidden"
        >
          {/* Background decoration */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(251,146,60,0.04),transparent_50%)]" />

          <div className="container mx-auto px-4 sm:px-8 relative z-10">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={staggerContainer}
              className="text-center max-w-2xl mx-auto mb-20"
            >
              <motion.div variants={fadeUpVariants}>
                <Badge className="mb-4 bg-zinc-100 text-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 border-0 font-medium px-4 py-1.5 text-xs uppercase tracking-wider">
                  Simple Workflow
                </Badge>
              </motion.div>
              <motion.h2
                variants={fadeUpVariants}
                className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50"
              >
                How VizuRoom Works
              </motion.h2>
              <motion.p
                variants={fadeUpVariants}
                className="mt-5 text-lg text-zinc-600 dark:text-zinc-400"
              >
                Design stunning rooms in three simple steps — from configuration to visualisation.
              </motion.p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 relative">
              {/* Animated connecting line for desktop */}
              <motion.div
                className="hidden md:block absolute top-[72px] left-[16.67%] right-[16.67%] h-[2px] z-0"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, delay: 0.5, ease: "easeInOut" }}
                style={{ originX: 0 }}
              >
                <div className="w-full h-full bg-linear-to-r from-orange-400 via-amber-400 to-orange-400 rounded-full" />
              </motion.div>

              {[
                {
                  step: "01",
                  title: "Configure Room",
                  desc: "Input precise room dimensions and select a predefined room shape that matches your client's space.",
                  icon: LayoutTemplate,
                  color: "from-orange-500 to-red-500",
                },
                {
                  step: "02",
                  title: "Place Furniture",
                  desc: "Drag, drop, scale, and rotate furniture pieces in the 2D layout editor for optimal arrangement.",
                  icon: MousePointerClick,
                  color: "from-amber-500 to-orange-500",
                },
                {
                  step: "03",
                  title: "Visualise & Present",
                  desc: "Instantly switch to the 3D viewer to showcase the design with realistic lighting and colours.",
                  icon: MonitorPlay,
                  color: "from-yellow-500 to-amber-500",
                },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-50px" }}
                  variants={fadeUpVariants}
                  custom={idx}
                  className="relative z-10 flex flex-col items-center text-center group"
                >
                  {/* Step circle */}
                  <motion.div
                    className={`w-[88px] h-[88px] rounded-2xl bg-linear-to-br ${item.color} flex items-center justify-center mb-8 shadow-xl shadow-orange-500/10 group-hover:shadow-orange-500/20 group-hover:scale-110 transition-all duration-500`}
                    whileHover={{ rotate: 5 }}
                  >
                    <item.icon className="h-9 w-9 text-white" />
                  </motion.div>

                  {/* Step number */}
                  <div className="text-6xl font-black text-zinc-100 dark:text-zinc-900 absolute top-20 pointer-events-none select-none">
                    {item.step}
                  </div>

                  <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-3 relative z-10">
                    {item.title}
                  </h3>
                  <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-xs relative z-10">
                    {item.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== BENEFITS SECTION ==================== */}
        <section
          id="benefits"
          className="py-24 sm:py-32 bg-zinc-50 dark:bg-zinc-950/50 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(251,146,60,0.04),transparent_50%)]" />

          <div className="container mx-auto px-4 sm:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-20 items-center">
              {/* Left: Image with overlay elements */}
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-100px" }}
                variants={slideInLeft}
                className="relative order-2 lg:order-1"
              >
                <div className="absolute -inset-4 bg-linear-to-tr from-orange-500/10 to-amber-300/10 rounded-3xl blur-3xl" />
                <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-zinc-900/10 dark:shadow-black/30 border border-zinc-200/50 dark:border-zinc-800/50 bg-white dark:bg-zinc-900 aspect-4/3 group">
                  <Image
                    src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=2000"
                    alt="Interior design platform interface"
                    fill
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-2000"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-zinc-900/50 via-transparent to-transparent" />
                </div>

                {/* Floating stats card */}
                <motion.div
                  className="absolute -bottom-4 -right-4 sm:-bottom-6 sm:-right-6 p-4 rounded-xl bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border border-zinc-200/80 dark:border-zinc-700/50 shadow-xl"
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.6 }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                      <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">HCI Compliant</p>
                      <p className="text-xs text-zinc-500">Usability Tested</p>
                    </div>
                  </div>
                </motion.div>
              </motion.div>

              {/* Right: Benefits list */}
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-100px" }}
                variants={staggerContainer}
                className="order-1 lg:order-2"
              >
                <motion.div variants={fadeUpVariants}>
                  <Badge className="mb-4 bg-green-100/80 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200/50 dark:border-green-800/30 hover:bg-green-100 font-medium px-4 py-1.5 text-xs uppercase tracking-wider">
                    Why VizuRoom
                  </Badge>
                </motion.div>

                <motion.h2
                  variants={fadeUpVariants}
                  className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 mb-6"
                >
                  Built on{" "}
                  <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-600 to-amber-500">
                    HCI Principles
                  </span>
                </motion.h2>

                <motion.p
                  variants={fadeUpVariants}
                  className="text-lg text-zinc-600 dark:text-zinc-400 mb-10 leading-relaxed"
                >
                  Engineered with Human-Computer Interaction principles at its core — ensuring
                  usability, accessibility, and a seamless designer experience.
                </motion.p>

                <div className="space-y-6">
                  {[
                    {
                      title: "Lightning Fast Workflow",
                      desc: "Minimal steps per task mean you can create compelling visualisations during live consultations.",
                      icon: Zap,
                      color: "bg-amber-100 dark:bg-amber-900/30",
                      iconColor: "text-amber-600 dark:text-amber-400",
                    },
                    {
                      title: "Zero Learning Curve",
                      desc: "Intuitive design patterns and clear affordances make it effortless for any designer to master.",
                      icon: Sparkles,
                      color: "bg-purple-100 dark:bg-purple-900/30",
                      iconColor: "text-purple-600 dark:text-purple-400",
                    },
                    {
                      title: "Real-time 2D–3D Sync",
                      desc: "Changes in the 2D layout editor are immediately reflected in the immersive 3D viewer.",
                      icon: CheckCircle2,
                      color: "bg-green-100 dark:bg-green-900/30",
                      iconColor: "text-green-600 dark:text-green-400",
                    },
                    {
                      title: "Accessible Design",
                      desc: "Colour contrast compliance, readable typography, and intuitive navigation for inclusive use.",
                      icon: Users,
                      color: "bg-blue-100 dark:bg-blue-900/30",
                      iconColor: "text-blue-600 dark:text-blue-400",
                    },
                  ].map((benefit, idx) => (
                    <motion.div
                      key={idx}
                      variants={fadeUpVariants}
                      className="flex gap-4 group"
                    >
                      <div className="shrink-0 mt-0.5">
                        <div className={`w-11 h-11 rounded-xl ${benefit.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                          <benefit.icon className={`h-5 w-5 ${benefit.iconColor}`} />
                        </div>
                      </div>
                      <div>
                        <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                          {benefit.title}
                        </h4>
                        <p className="mt-1 text-zinc-600 dark:text-zinc-400 leading-relaxed">
                          {benefit.desc}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ==================== TESTIMONIALS SECTION ==================== */}
        <section className="py-24 sm:py-32 bg-white dark:bg-zinc-950 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(251,146,60,0.04),transparent_40%)]" />

          <div className="container mx-auto px-4 sm:px-8 relative z-10">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={staggerContainer}
              className="text-center max-w-2xl mx-auto mb-16"
            >
              <motion.div variants={fadeUpVariants}>
                <Badge className="mb-4 bg-zinc-100 text-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 border-0 font-medium px-4 py-1.5 text-xs uppercase tracking-wider">
                  Testimonials
                </Badge>
              </motion.div>
              <motion.h2
                variants={fadeUpVariants}
                className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50"
              >
                Loved by Designers
              </motion.h2>
              <motion.p
                variants={fadeUpVariants}
                className="mt-5 text-lg text-zinc-600 dark:text-zinc-400"
              >
                See what professionals say about using VizuRoom in their workflow.
              </motion.p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              {[
                {
                  quote: "VizuRoom has completely transformed how I present designs to clients. The 2D to 3D workflow is seamless and incredibly intuitive.",
                  name: "Sarah Chen",
                  role: "Senior Interior Designer",
                  rating: 5,
                },
                {
                  quote: "The drag-and-drop editor saves me hours of work. I can now create stunning visualisations during live consultations with customers.",
                  name: "Michael Brooks",
                  role: "Furniture Store Manager",
                  rating: 5,
                },
                {
                  quote: "Finally, a tool that respects good UX principles. The undo/redo and real-time preview make it a joy to use every day.",
                  name: "Emily Rodriguez",
                  role: "Store Designer",
                  rating: 5,
                },
              ].map((testimonial, idx) => (
                <motion.div key={idx} variants={scaleUpVariants}>
                  <Card className="border-0 bg-zinc-50 dark:bg-zinc-900/50 h-full relative group hover:shadow-lg hover:shadow-zinc-900/5 transition-all duration-500">
                    <div className="absolute top-0 left-0 right-0 h-[2px] bg-linear-to-r from-orange-500 to-amber-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-t-lg" />
                    <CardContent className="p-8">
                      {/* Stars */}
                      <div className="flex gap-1 mb-5">
                        {Array.from({ length: testimonial.rating }).map((_, i) => (
                          <Star
                            key={i}
                            className="h-4 w-4 fill-amber-400 text-amber-400"
                          />
                        ))}
                      </div>

                      {/* Quote */}
                      <Quote className="h-8 w-8 text-orange-200 dark:text-orange-900/50 mb-4" />
                      <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed mb-8 text-[15px]">
                        {testimonial.quote}
                      </p>

                      {/* Author */}
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-linear-to-br from-orange-400 to-amber-400 flex items-center justify-center text-white font-bold text-sm">
                          {testimonial.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                            {testimonial.name}
                          </p>
                          <p className="text-xs text-zinc-500">
                            {testimonial.role}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ==================== CTA SECTION ==================== */}
        <section className="py-24 sm:py-32 bg-zinc-50 dark:bg-zinc-950/50">
          <div className="container mx-auto px-4 sm:px-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="relative rounded-3xl overflow-hidden shadow-2xl group"
            >
              {/* Background image */}
              <div className="absolute inset-0">
                <Image
                  src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&q=80&w=2000"
                  alt="Interior background"
                  fill
                  className="object-cover opacity-30 mix-blend-overlay group-hover:scale-[1.03] transition-transform duration-2000"
                />
                <div className="absolute inset-0 bg-linear-to-br from-zinc-900 via-zinc-900/95 to-zinc-800" />
                {/* Animated gradient overlay */}
                <div className="absolute inset-0 bg-linear-to-r from-orange-600/10 via-transparent to-amber-600/10 animate-gradient-shift" />
              </div>

              {/* Floating decorative shapes */}
              <FloatingShape
                className="absolute top-8 right-12 w-20 h-20 rounded-full bg-orange-500/5 border border-orange-500/10 hidden lg:block"
                delay={0}
                duration={8}
              />
              <FloatingShape
                className="absolute bottom-12 right-32 w-14 h-14 rounded-xl bg-amber-500/5 border border-amber-500/10 hidden lg:block"
                delay={2}
                duration={6}
              />

              <div className="relative p-10 sm:p-16 lg:p-20 z-10">
                <div className="max-w-2xl">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1, duration: 0.6 }}
                    viewport={{ once: true }}
                  >
                    <Badge className="mb-6 bg-orange-500/10 text-orange-400 border-orange-500/20 hover:bg-orange-500/20 font-medium px-4 py-1.5 text-xs uppercase tracking-wider">
                      Get Started Today
                    </Badge>
                  </motion.div>

                  <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.6 }}
                    viewport={{ once: true }}
                    className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mb-6 leading-tight"
                  >
                    Ready to transform your{" "}
                    <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-amber-400">
                      design workflow
                    </span>
                    ?
                  </motion.h2>

                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.6 }}
                    viewport={{ once: true }}
                    className="text-zinc-400 text-lg mb-10 max-w-xl leading-relaxed"
                  >
                    Join our platform today and start crafting breathtaking room
                    visualisations that will amaze your clients. Set up your designer
                    account in seconds.
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.6 }}
                    viewport={{ once: true }}
                    className="flex flex-col sm:flex-row gap-4"
                  >
                    <Link href="/register">
                      <Button
                        size="lg"
                        className="group w-full sm:w-auto bg-linear-to-r from-orange-500 to-amber-500 text-white hover:from-orange-600 hover:to-amber-600 border-0 text-base font-semibold shadow-xl shadow-orange-900/30 hover:-translate-y-1 transition-all duration-300 px-8"
                      >
                        Create Designer Account
                        <ChevronRight className="ml-1.5 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </Link>
                    <Link href="/login">
                      <Button
                        size="lg"
                        variant="outline"
                        className="w-full sm:w-auto border-zinc-600 text-zinc-300 hover:bg-zinc-800 hover:text-white hover:border-zinc-500 bg-transparent text-base font-medium hover:-translate-y-1 transition-all duration-300 px-8"
                      >
                        Log In
                      </Button>
                    </Link>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* ==================== FOOTER ==================== */}
      <footer className="bg-white dark:bg-zinc-950 border-t border-zinc-200/60 dark:border-zinc-900 relative">
        <div className="container mx-auto px-4 sm:px-8">
          {/* Top row */}
          <div className="py-12 grid grid-cols-1 md:grid-cols-4 gap-10">
            {/* Brand */}
            <div className="md:col-span-2">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="relative">
                  <Cuboid className="h-6 w-6 text-orange-600 dark:text-orange-500" />
                </div>
                <span className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                  VizuRoom
                </span>
              </div>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm leading-relaxed">
                A furniture room design &amp; visualisation system built with modern web
                technologies. Developed as part of the PUSL3122 – HCI, Computer Graphics
                &amp; Visualisation module.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 mb-4 uppercase tracking-wider">
                Product
              </h4>
              <ul className="space-y-3">
                {[
                  { label: "Features", href: "#features" },
                  { label: "How it Works", href: "#how-it-works" },
                  { label: "Benefits", href: "#benefits" },
                ].map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-zinc-500 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Roles */}
            <div>
              <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 mb-4 uppercase tracking-wider">
                Access
              </h4>
              <ul className="space-y-3">
                {[
                  { label: "Designer Login", href: "/login" },
                  { label: "Register", href: "/register" },
                  { label: "About", href: "/about" },
                ].map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-zinc-500 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom row */}
          <div className="py-6 border-t border-zinc-200/60 dark:border-zinc-800/60 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-xs text-zinc-500 dark:text-zinc-500">
              © {new Date().getFullYear()} PUSL3122 Group 38 — HCI, Computer Graphics &amp; Visualisation. All rights reserved.
            </p>
            <div className="flex gap-6">
              <Link
                href="#"
                className="text-xs text-zinc-500 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
              >
                Terms
              </Link>
              <Link
                href="#"
                className="text-xs text-zinc-500 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
              >
                Privacy
              </Link>
              <Link
                href="#"
                className="text-xs text-zinc-500 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
              >
                Accessibility
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
