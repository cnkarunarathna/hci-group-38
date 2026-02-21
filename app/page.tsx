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
import { Cuboid, LayoutTemplate, Palette, Save } from "lucide-react";
import { motion, Variants } from "framer-motion";

const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
    },
  },
};

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 font-sans dark:bg-zinc-950 overflow-x-hidden">
      {/* Header */}
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="sticky top-0 z-50 w-full border-b border-zinc-200 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/80"
      >
        <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-2">
            <Cuboid className="h-6 w-6 text-orange-600 dark:text-orange-500" />
            <span className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              VizuRoom
            </span>
          </div>
          <nav className="hidden md:flex gap-6 text-sm font-medium text-zinc-600 dark:text-zinc-400">
            <Link
              href="#features"
              className="relative hover:text-orange-600 dark:hover:text-orange-400 transition-colors group"
            >
              Features
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-orange-600 transition-all group-hover:w-full"></span>
            </Link>
            <Link
              href="#how-it-works"
              className="relative hover:text-orange-600 dark:hover:text-orange-400 transition-colors group"
            >
              How it Works
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-orange-600 transition-all group-hover:w-full"></span>
            </Link>
            <Link
              href="/about"
              className="relative hover:text-orange-600 dark:hover:text-orange-400 transition-colors group"
            >
              About
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-orange-600 transition-all group-hover:w-full"></span>
            </Link>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button
                variant="ghost"
                className="text-sm font-medium hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
              >
                Log in
              </Button>
            </Link>
            <Link href="/register">
              <Button className="bg-orange-600 text-white hover:bg-orange-700 dark:bg-orange-600 dark:hover:bg-orange-500 text-sm font-medium transition-transform hover:scale-105">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </motion.header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-white dark:bg-zinc-950 py-24 sm:py-32">
          {/* Decorative background elements */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.5 }}
            className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-orange-100/50 via-white to-white dark:from-orange-900/20 dark:via-zinc-950 dark:to-zinc-950"
          ></motion.div>

          <div className="container mx-auto px-4 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="flex flex-col gap-6 lg:max-w-lg"
              >
                <motion.h1
                  variants={fadeUpVariants}
                  className="text-5xl sm:text-6xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 leading-[1.1]"
                >
                  Visualise Furniture in{" "}
                  <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-600 to-amber-500">
                    Your Space
                  </span>
                </motion.h1>
                <motion.p
                  variants={fadeUpVariants}
                  className="text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed"
                >
                  Empower your in-store designers with our real-time 2D & 3D
                  layout editor. Create, configure, and visualize stunning room
                  designs instantly.
                </motion.p>
                <motion.div
                  variants={fadeUpVariants}
                  className="flex flex-col sm:flex-row gap-4 mt-4"
                >
                  <Link href="/login">
                    <Button
                      size="lg"
                      className="group w-full sm:w-auto bg-orange-600 text-white hover:bg-orange-700 dark:bg-orange-600 dark:hover:bg-orange-500 shadow-lg shadow-orange-600/20 transition-all duration-300 hover:shadow-orange-600/40 hover:-translate-y-1"
                    >
                      Start Designing
                    </Button>
                  </Link>
                  <Link href="#features">
                    <Button
                      size="lg"
                      variant="outline"
                      className="w-full sm:w-auto border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800 transition-all duration-300 hover:-translate-y-1"
                    >
                      Explore Features
                    </Button>
                  </Link>
                </motion.div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.9, rotate: -2 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
                className="relative"
              >
                <div className="absolute -inset-1 rounded-2xl bg-linear-to-tr from-orange-500 to-amber-300 opacity-30 blur-2xl animate-pulse"></div>
                <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-zinc-200/50 dark:border-zinc-800/50 bg-white dark:bg-zinc-900 aspect-4/3 group">
                  <Image
                    src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&q=80&w=2000"
                    alt="Modern living room interior design"
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-1000 ease-in-out"
                    priority
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section
          id="features"
          className="py-24 bg-zinc-50 dark:bg-zinc-950/50 relative"
        >
          <div className="container mx-auto px-4 sm:px-8">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={fadeUpVariants}
              className="text-center max-w-2xl mx-auto mb-16"
            >
              <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
                Everything you need to design
              </h2>
              <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">
                A complete suite of tools built specifically for interior design
                professionals to create immersive visualizations.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {[
                {
                  title: "2D Layout Editor",
                  desc: "Intuitive drag-and-drop interface for precise furniture placement and room dimension configuration.",
                  icon: LayoutTemplate,
                },
                {
                  title: "3D Visualisation",
                  desc: "Instantly view designs in a fully interactive 3D environment with realistic lighting and shading.",
                  icon: Cuboid,
                },
                {
                  title: "Colour & Materials",
                  desc: "Apply dynamic color schemes and adjust furniture materials with global or selective shading options.",
                  icon: Palette,
                },
                {
                  title: "Portfolio Management",
                  desc: "Save, edit, and organize client designs securely. Review previous works with seamless usability.",
                  icon: Save,
                },
              ].map((feature, idx) => (
                <motion.div
                  key={idx}
                  variants={fadeUpVariants}
                  whileHover={{ y: -8 }}
                >
                  <Card className="border-0 shadow-sm bg-white dark:bg-zinc-900 hover:shadow-xl hover:shadow-orange-900/10 dark:hover:shadow-orange-900/10 transition-all duration-300 h-full group">
                    <CardHeader>
                      <div className="w-12 h-12 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-orange-600 transition-all duration-300">
                        <feature.icon className="h-6 w-6 text-orange-600 dark:text-orange-400 group-hover:text-white transition-colors duration-300" />
                      </div>
                      <CardTitle className="text-xl group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                        {feature.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-base text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-700 dark:group-hover:text-zinc-300 transition-colors">
                        {feature.desc}
                      </CardDescription>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 bg-white dark:bg-zinc-950">
          <div className="container mx-auto px-4 sm:px-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="relative rounded-3xl overflow-hidden bg-zinc-900 dark:bg-zinc-900 shadow-2xl group"
            >
              <div className="absolute inset-0">
                <Image
                  src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&q=80&w=2000"
                  alt="Interior background"
                  fill
                  className="object-cover opacity-40 mix-blend-overlay group-hover:scale-105 transition-transform duration-1000"
                />
                <div className="absolute inset-0 bg-linear-to-r from-zinc-900 via-zinc-900/90 to-transparent"></div>
              </div>

              <div className="relative p-10 sm:p-20 lg:p-24 max-w-3xl z-10">
                <motion.h2
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2, duration: 0.6 }}
                  className="text-3xl sm:text-4xl font-bold text-white mb-6"
                >
                  Ready to transform your design workflow?
                </motion.h2>
                <motion.p
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3, duration: 0.6 }}
                  className="text-zinc-300 text-lg mb-10 max-w-xl"
                >
                  Join our platform today and start crafting breathtaking room
                  visualizations that will amaze your clients. No credit card
                  required.
                </motion.p>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.6 }}
                  className="flex flex-col sm:flex-row gap-4"
                >
                  <Link href="/register">
                    <Button
                      size="lg"
                      className="w-full sm:w-auto bg-orange-500 text-white hover:bg-orange-600 border-0 text-base font-semibold shadow-xl shadow-orange-900/20 hover:-translate-y-1 transition-transform duration-300"
                    >
                      Create Designer Account
                    </Button>
                  </Link>
                  <Link href="/login">
                    <Button
                      size="lg"
                      variant="outline"
                      className="w-full sm:w-auto border-zinc-500 text-zinc-200 hover:bg-zinc-800 hover:text-white bg-transparent text-base font-medium hover:-translate-y-1 transition-all duration-300"
                    >
                      Log In
                    </Button>
                  </Link>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-900 py-12">
        <div className="container mx-auto px-4 sm:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <Cuboid className="h-5 w-5 text-zinc-900 dark:text-zinc-50" />
            <span className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
              VizuRoom
            </span>
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            © {new Date().getFullYear()} PUSL3122 Group 38. All rights reserved.
          </p>
          <div className="flex gap-4">
            <Link
              href="#"
              className="text-zinc-500 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
            >
              Terms
            </Link>
            <Link
              href="#"
              className="text-zinc-500 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
            >
              Privacy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
