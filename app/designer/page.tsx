"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Cuboid, LayoutTemplate, Palette, LogOut, Plus } from "lucide-react";
import { useEffect } from "react";

export default function DesignerDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (
      status === "unauthenticated" ||
      (session && session.user.role !== "designer")
    ) {
      router.push("/dashboard");
    }
  }, [status, session, router]);

  if (status === "loading" || !session || session.user.role !== "designer") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <p className="text-zinc-500">Loading designer portal...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex justify-between items-center bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
              <Palette className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                Designer Portal
              </h1>
              <p className="text-sm text-zinc-500">
                Logged in as {session.user.name}
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <Button className="bg-linear-to-r from-orange-600 to-amber-500 border-0 hover:-translate-y-0.5 transition-all shadow-md">
              <Plus className="w-4 h-4 mr-2" />
              New Layout
            </Button>
            <Button
              variant="outline"
              onClick={() => signOut({ callbackUrl: "/login" })}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-semibold">2D Editor</CardTitle>
              <LayoutTemplate className="w-5 h-5 text-zinc-500" />
            </CardHeader>
            <CardContent>
              <CardDescription>
                Start managing furniture layouts across a 2D floorplan.
              </CardDescription>
              <Button className="mt-4 w-full bg-zinc-900 dark:bg-zinc-50 text-white dark:text-zinc-900">
                Open 2D Canvas
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-semibold">
                3D Visualizer
              </CardTitle>
              <Cuboid className="w-5 h-5 text-zinc-500" />
            </CardHeader>
            <CardContent>
              <CardDescription>
                Enter immersive mode to construct room designs via Three.js.
              </CardDescription>
              <Button variant="outline" className="mt-4 w-full">
                Open Viewer
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
