"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Cuboid, Menu, X, ArrowRight, LayoutDashboard } from "lucide-react";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { data: session } = useSession();

  return (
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
            { label: "Marketplace", href: "/marketplace" },
            { label: "Features", href: "/#features" },
            { label: "How it Works", href: "/#how-it-works" },
            { label: "Benefits", href: "/#benefits" },
            { label: "About", href: "/about" },
          ].map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="relative hover:text-orange-600 dark:hover:text-orange-400 transition-colors group py-1"
            >
              {item.label}
              <span className="absolute -bottom-0.5 left-0 w-0 h-0.5 bg-linear-gradient-to-r from-orange-600 to-amber-500 rounded-full transition-all duration-300 group-hover:w-full" />
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {session ? (
            <Link href="/dashboard">
              <Button className="bg-zinc-900 border-0 hover:bg-zinc-800 text-white text-sm font-medium transition-all duration-300">
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Dashboard
              </Button>
            </Link>
          ) : (
            <>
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
            </>
          )}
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
              { label: "Marketplace", href: "/marketplace" },
              { label: "Features", href: "/#features" },
              { label: "How it Works", href: "/#how-it-works" },
              { label: "Benefits", href: "/#benefits" },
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
              {session ? (
                <Link href="/dashboard" className="flex-1">
                  <Button className="w-full bg-zinc-900 hover:bg-zinc-800 text-white border-0 text-sm">
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Dashboard
                  </Button>
                </Link>
              ) : (
                <>
                  <Link href="/login" className="flex-1">
                    <Button variant="outline" className="w-full text-sm">
                      Log in
                    </Button>
                  </Link>
                  <Link href="/register" className="flex-1">
                    <Button className="w-full bg-linear-to-r from-orange-600 to-amber-500 text-white text-sm border-0">
                      Get Started
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </motion.header>
  );
}
