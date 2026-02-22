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
import {
  Users,
  Settings,
  LogOut,
  ShieldAlert,
  Plus,
  Loader2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // State for creating designer
  const [designerData, setDesignerData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [creating, setCreating] = useState(false);
  const [createMsg, setCreateMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleCreateDesigner = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setCreateMsg(null);

    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(designerData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to create designer");

      setCreateMsg({
        type: "success",
        text: "Designer account created successfully.",
      });
      setDesignerData({ name: "", email: "", password: "" });
    } catch (err: any) {
      setCreateMsg({ type: "error", text: err.message });
    } finally {
      setCreating(false);
    }
  };

  useEffect(() => {
    if (
      status === "unauthenticated" ||
      (session && session.user.role !== "admin")
    ) {
      router.push("/dashboard");
    }
  }, [status, session, router]);

  if (status === "loading" || !session || session.user.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <p className="text-zinc-500">Loading admin portal...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex justify-between items-center bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <ShieldAlert className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                Admin Portal
              </h1>
              <p className="text-sm text-zinc-500">
                Welcome back, {session.user.name}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={() => signOut({ callbackUrl: "/login" })}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-semibold">
                User Management
              </CardTitle>
              <Users className="w-5 h-5 text-zinc-500" />
            </CardHeader>
            <CardContent>
              <CardDescription>
                Manage designer accounts, view system activity, and configure
                application settings.
              </CardDescription>
              <Button className="mt-4 w-full">View Users</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-semibold">
                System Settings
              </CardTitle>
              <Settings className="w-5 h-5 text-zinc-500" />
            </CardHeader>
            <CardContent>
              <CardDescription>
                Configure global parameters, update 3D rendering profiles, and
                check database health.
              </CardDescription>
              <Button variant="outline" className="mt-4 w-full">
                System Configuration
              </Button>
            </CardContent>
          </Card>
          <Card className="col-span-1 md:col-span-2 mt-6">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-semibold">
                Quick Action: Add Designer
              </CardTitle>
              <Plus className="w-5 h-5 text-zinc-500" />
            </CardHeader>
            <CardContent>
              <CardDescription className="mb-4">
                Manually provision accounts for Lead Designers to grant them
                elevated access to the 2D Canvas.
              </CardDescription>
              {createMsg && (
                <div
                  className={`p-3 mb-4 rounded border text-sm ${createMsg.type === "success" ? "bg-green-50 border-green-200 text-green-700" : "bg-red-50 border-red-200 text-red-700"}`}
                >
                  {createMsg.text}
                </div>
              )}
              <form
                onSubmit={handleCreateDesigner}
                className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end"
              >
                <div className="space-y-2">
                  <Label htmlFor="dName">Name</Label>
                  <Input
                    id="dName"
                    required
                    placeholder="Alice Designer"
                    value={designerData.name}
                    onChange={(e) =>
                      setDesignerData({ ...designerData, name: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dEmail">Email</Label>
                  <Input
                    id="dEmail"
                    type="email"
                    required
                    placeholder="alice@example.com"
                    value={designerData.email}
                    onChange={(e) =>
                      setDesignerData({
                        ...designerData,
                        email: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dPass">Password</Label>
                  <Input
                    id="dPass"
                    type="password"
                    required
                    placeholder="••••••••"
                    minLength={6}
                    value={designerData.password}
                    onChange={(e) =>
                      setDesignerData({
                        ...designerData,
                        password: e.target.value,
                      })
                    }
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-zinc-900 text-white"
                  disabled={creating}
                >
                  {creating ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4 mr-2" />
                  )}
                  {creating ? "Creating..." : "Create Designer"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
