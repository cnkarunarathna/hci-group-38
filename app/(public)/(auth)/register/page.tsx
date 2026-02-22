"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Sofa, Loader2 } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password }),
      });

      if (res.ok) {
        router.push("/login?success=Account created");
      } else {
        const data = await res.json();
        setError(data.message || "Something went wrong");
        setLoading(false);
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-row-reverse">
      {/* Right side panel with image (Reversed for distinction from login) */}
      <div className="hidden w-1/2 lg:block relative">
        <Image
          src="/images/auth-bg.png"
          alt="Modern furniture room"
          fill
          className="object-cover"
          style={{ transform: "scaleX(-1)" }} // Flip image lightly for variation
          priority
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex flex-col justify-end p-12 text-white">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Sofa className="h-8 w-8" />
              <span className="text-2xl font-bold tracking-tight">
                RoomCraft
              </span>
            </div>
            <h1 className="text-4xl font-semibold mb-4 leading-tight">
              Join the Design <br /> Revolution
            </h1>
            <p className="text-lg text-gray-200 max-w-md">
              Create an account to start building, saving, and rendering your
              stunning 3D room layouts.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Left side panel */}
      <div className="flex w-full items-center justify-center p-8 lg:w-1/2 bg-zinc-50/50 dark:bg-zinc-950/50">
        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="border-none shadow-2xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border border-zinc-200/50 dark:border-zinc-800/50">
            <CardHeader className="space-y-2 pb-6">
              <div className="mb-4 flex justify-center lg:hidden">
                <Sofa className="h-10 w-10 text-orange-600 dark:text-orange-500" />
              </div>
              <CardTitle className="text-3xl text-center font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                Create Account
              </CardTitle>
              <CardDescription className="text-center text-base text-zinc-500 dark:text-zinc-400">
                Fill in your details to get started
              </CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-4 rounded-lg bg-red-50 dark:bg-red-900/20 p-4 text-sm font-medium text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/50"
                >
                  {error}
                </motion.div>
              )}
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label
                    htmlFor="name"
                    className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Full Name
                  </Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="h-11 border-zinc-200 dark:border-zinc-800 bg-zinc-100/50 dark:bg-zinc-900/50 focus:bg-white dark:focus:bg-zinc-900 transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="email"
                    className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="h-11 border-zinc-200 dark:border-zinc-800 bg-zinc-100/50 dark:bg-zinc-900/50 focus:bg-white dark:focus:bg-zinc-900 transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="password"
                    className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Password
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    className="h-11 border-zinc-200 dark:border-zinc-800 bg-zinc-100/50 dark:bg-zinc-900/50 focus:bg-white dark:focus:bg-zinc-900 transition-colors"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full h-11 text-base font-medium mt-2 shadow-md shadow-orange-500/10 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-orange-500/25 bg-linear-to-r from-orange-600 to-amber-500 text-white hover:from-orange-700 hover:to-amber-600 border-0"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    "Create Account"
                  )}
                </Button>
              </form>
            </CardContent>
            <CardFooter className="flex flex-col space-y-4 pt-4 border-t border-zinc-200/60 dark:border-zinc-800/60 mt-6">
              <p className="text-center text-sm text-zinc-500 dark:text-zinc-400 w-full">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-orange-600 dark:text-orange-400 hover:underline"
                >
                  Sign in instead
                </Link>
              </p>
            </CardFooter>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
