"use client";

import { useEffect, useRef, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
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
import { Sofa, Loader2, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

export default function LoginPage() {
  const isDevelopment = process.env.NODE_ENV !== "production";
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const shownSuccessMessageRef = useRef<string | null>(null);

  useEffect(() => {
    const successMessage = searchParams.get("success");

    if (!successMessage || shownSuccessMessageRef.current === successMessage) {
      return;
    }

    shownSuccessMessageRef.current = successMessage;
    toast.success(successMessage);
    router.replace("/login", { scroll: false });
  }, [router, searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const toastId = "auth-login";

    try {
      const trimmedEmail = email.trim();

      if (!trimmedEmail || !/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
        toast.error("Please enter a valid email address.", { id: toastId });
        return;
      }

      if (!password) {
        toast.error("Please enter your password.", { id: toastId });
        return;
      }

      toast.loading("Signing in...", { id: toastId });

      const res = await signIn("credentials", {
        email: trimmedEmail,
        password,
        redirect: false,
      });

      if (res?.error) {
        toast.error("Invalid email or password.", { id: toastId });
        return;
      }

      toast.success("Signed in successfully.", { id: toastId });
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      toast.error("An error occurred. Please try again.", { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full">
      {/* Left side panel with image */}
      <div className="hidden w-1/2 lg:block relative">
        <Image
          src="/images/auth-bg.png"
          alt="Modern furniture room"
          fill
          className="object-cover"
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
              Design Your Perfect <br /> Living Space
            </h1>
            <p className="text-lg text-gray-200 max-w-md">
              The premier visualization tool for bringing interior design
              concepts to life with stunning realism.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Right side panel */}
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
                Welcome Back
              </CardTitle>
              <CardDescription className="text-center text-base text-zinc-500 dark:text-zinc-400">
                Enter your credentials to access your portal
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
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
                  <div className="flex items-center justify-between">
                    <Label
                      htmlFor="password"
                      className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      Password
                    </Label>
                    <Link
                      href="#"
                      className="text-sm text-orange-600 dark:text-orange-400 hover:underline font-medium"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="h-11 border-zinc-200 dark:border-zinc-800 bg-zinc-100/50 dark:bg-zinc-900/50 focus:bg-white dark:focus:bg-zinc-900 transition-colors pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>
                <Button
                  type="submit"
                  className="w-full h-11 text-base font-medium shadow-md shadow-orange-500/10 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-orange-500/25 bg-linear-to-r from-orange-600 to-amber-500 text-white hover:from-orange-700 hover:to-amber-600 border-0"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </Button>
              </form>

              {isDevelopment && (
                <div className="mt-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  <p className="font-medium">Dev test logins:</p>
                  <ul className="mt-1 list-disc pl-4 space-y-0.5">
                    <li>Designer: designer@example.com / designer123</li>
                    <li>Admin: admin@example.com / admin123</li>
                    <li>Customer: customer@example.com / customer123</li>
                  </ul>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex flex-col space-y-4 pt-4 border-t border-zinc-200/60 dark:border-zinc-800/60 mt-6">
              <p className="text-center text-sm text-zinc-500 dark:text-zinc-400 w-full">
                Don't have an account?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-orange-600 dark:text-orange-400 hover:underline"
                >
                  Create one now
                </Link>
              </p>
            </CardFooter>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
