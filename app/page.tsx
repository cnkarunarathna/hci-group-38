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

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 font-sans dark:bg-zinc-950">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-zinc-200 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/80">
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
              className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
            >
              Features
            </Link>
            <Link
              href="#how-it-works"
              className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
            >
              How it Works
            </Link>
            <Link
              href="/about"
              className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
            >
              About
            </Link>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" className="text-sm font-medium">
                Log in
              </Button>
            </Link>
            <Link href="/register">
              <Button className="bg-orange-600 text-white hover:bg-orange-700 dark:bg-orange-600 dark:hover:bg-orange-500 text-sm font-medium">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-white dark:bg-zinc-950 py-24 sm:py-32">
          {/* Decorative background elements */}
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-orange-100/50 via-white to-white dark:from-orange-900/20 dark:via-zinc-950 dark:to-zinc-950"></div>

          <div className="container mx-auto px-4 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="flex flex-col gap-6 lg:max-w-lg">
                <Badge
                  variant="secondary"
                  className="w-fit bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 hover:bg-orange-200 dark:hover:bg-orange-900/50 border-orange-200 dark:border-orange-800/50"
                >
                  <span className="flex h-2 w-2 rounded-full bg-orange-500 mr-2 animate-pulse"></span>
                  New 3D Engine v2.0
                </Badge>
                <h1 className="text-5xl sm:text-6xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 leading-[1.1]">
                  Visualise Furniture in{" "}
                  <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-600 to-amber-500">
                    Your Space
                  </span>
                </h1>
                <p className="text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Empower your in-store designers with our real-time 2D & 3D
                  layout editor. Create, configure, and visualize stunning room
                  designs instantly.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 mt-4">
                  <Link href="/login">
                    <Button
                      size="lg"
                      className="w-full sm:w-auto bg-orange-600 text-white hover:bg-orange-700 dark:bg-orange-600 dark:hover:bg-orange-500 shadow-lg shadow-orange-600/20 transition-all duration-300 hover:shadow-orange-600/40 hover:-translate-y-0.5"
                    >
                      Start Designing
                    </Button>
                  </Link>
                  <Link href="#features">
                    <Button
                      size="lg"
                      variant="outline"
                      className="w-full sm:w-auto border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800 transition-all duration-300"
                    >
                      Explore Features
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="relative">
                <div className="absolute -inset-1 rounded-2xl bg-linear-to-tr from-orange-500 to-amber-300 opacity-30 blur-2xl"></div>
                <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-zinc-200/50 dark:border-zinc-800/50 bg-white dark:bg-zinc-900 aspect-4/3">
                  <Image
                    src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&q=80&w=2000"
                    alt="Modern living room interior design"
                    fill
                    className="object-cover hover:scale-105 transition-transform duration-700 ease-in-out"
                    priority
                  />
                  {/* Floating UI Element */}
                  {/* <div className="absolute bottom-6 left-6 right-6 p-4 rounded-xl bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md shadow-lg border border-white/20 dark:border-zinc-700/50 transform translate-y-0 hover:-translate-y-1 transition-transform duration-300">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-orange-100 dark:bg-orange-900/50 rounded-lg">
                          <Palette className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                            Warm Minimalism
                          </p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            Color scheme applied
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className="border-green-500/30 text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-500/10"
                      >
                        In Sync
                      </Badge>
                    </div>
                  </div> */}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section
          id="features"
          className="py-24 bg-zinc-50 dark:bg-zinc-950/50 relative"
        >
          <div className="container mx-auto px-4 sm:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
                Everything you need to design
              </h2>
              <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">
                A complete suite of tools built specifically for interior design
                professionals to create immersive visualizations.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="border-0 shadow-sm bg-white dark:bg-zinc-900 hover:shadow-md transition-shadow group">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                    <LayoutTemplate className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                  </div>
                  <CardTitle className="text-xl">2D Layout Editor</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base text-zinc-600 dark:text-zinc-400">
                    Intuitive drag-and-drop interface for precise furniture
                    placement and room dimension configuration.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm bg-white dark:bg-zinc-900 hover:shadow-md transition-shadow group">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                    <Cuboid className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                  </div>
                  <CardTitle className="text-xl">3D Visualisation</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base text-zinc-600 dark:text-zinc-400">
                    Instantly view designs in a fully interactive 3D environment
                    with realistic lighting and shading.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm bg-white dark:bg-zinc-900 hover:shadow-md transition-shadow group">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                    <Palette className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                  </div>
                  <CardTitle className="text-xl">Colour & Materials</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base text-zinc-600 dark:text-zinc-400">
                    Apply dynamic color schemes and adjust furniture materials
                    with global or selective shading options.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm bg-white dark:bg-zinc-900 hover:shadow-md transition-shadow group">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                    <Save className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                  </div>
                  <CardTitle className="text-xl">
                    Portfolio Management
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base text-zinc-600 dark:text-zinc-400">
                    Save, edit, and organize client designs securely. Review
                    previous works with seamless usability.
                  </CardDescription>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 bg-white dark:bg-zinc-950">
          <div className="container mx-auto px-4 sm:px-8">
            <div className="relative rounded-3xl overflow-hidden bg-zinc-900 dark:bg-zinc-900 shadow-2xl">
              <div className="absolute inset-0">
                <Image
                  src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&q=80&w=2000"
                  alt="Interior background"
                  fill
                  className="object-cover opacity-40 mix-blend-overlay"
                />
                <div className="absolute inset-0 bg-linear-to-r from-zinc-900 via-zinc-900/90 to-transparent"></div>
              </div>

              <div className="relative p-10 sm:p-20 lg:p-24 max-w-3xl">
                <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
                  Ready to transform your design workflow?
                </h2>
                <p className="text-zinc-300 text-lg mb-10 max-w-xl">
                  Join our platform today and start crafting breathtaking room
                  visualizations that will amaze your clients. No credit card
                  required.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link href="/register">
                    <Button
                      size="lg"
                      className="w-full sm:w-auto bg-orange-500 text-white hover:bg-orange-600 border-0 text-base font-semibold shadow-xl shadow-orange-900/20"
                    >
                      Create Designer Account
                    </Button>
                  </Link>
                  <Link href="/login">
                    <Button
                      size="lg"
                      variant="outline"
                      className="w-full sm:w-auto border-zinc-500 text-zinc-200 hover:bg-zinc-800 hover:text-white bg-transparent text-base font-medium"
                    >
                      Log In
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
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
