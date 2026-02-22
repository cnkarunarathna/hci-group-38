"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  ShieldAlert,
  LogOut,
  Users,
  LayoutTemplate,
  Plus,
  Loader2,
  Trash2,
  Globe,
  Lock,
  Search,
  UserCog,
  Sparkles,
} from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";

/* ── animation variants ── */
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] as const } },
};
const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};
const cardAnim = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" as const } },
};

type UserRow = {
  _id: string;
  name: string;
  email: string;
  role: "customer" | "designer" | "admin";
  createdAt: string;
};

type DesignRow = {
  _id: string;
  name: string;
  isPublished: boolean;
  updatedAt: string;
  furnitureLayout?: unknown[];
  userId?: { _id: string; name: string; email: string };
};

const TABS = ["overview", "users", "designs", "add-designer"] as const;
type Tab = (typeof TABS)[number];

const ROLE_COLORS: Record<string, string> = {
  admin:    "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200/50",
  designer: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200/50",
  customer: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400 border-zinc-200/50",
};

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<Tab>("overview");

  const [users, setUsers] = useState<UserRow[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [userSearch, setUserSearch] = useState("");

  const [designs, setDesigns] = useState<DesignRow[]>([]);
  const [loadingDesigns, setLoadingDesigns] = useState(true);

  const [designerData, setDesignerData] = useState({ name: "", email: "", password: "" });
  const [creating, setCreating] = useState(false);
  const [createMsg, setCreateMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  /* ── auth guard ── */
  useEffect(() => {
    if (status === "unauthenticated" || (session && session.user.role !== "admin")) {
      router.push("/dashboard");
    }
  }, [status, session, router]);

  /* ── data fetching ── */
  const fetchUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const res = await fetch("/api/admin/users");
      if (res.ok) setUsers(await res.json());
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  const fetchDesigns = useCallback(async () => {
    setLoadingDesigns(true);
    try {
      const res = await fetch("/api/admin/designs");
      if (res.ok) setDesigns(await res.json());
    } finally {
      setLoadingDesigns(false);
    }
  }, []);

  useEffect(() => {
    if (status === "authenticated" && session?.user.role === "admin") {
      fetchUsers();
      fetchDesigns();
    }
  }, [status, session, fetchUsers, fetchDesigns]);

  /* ── user actions ── */
  const changeRole = async (id: string, role: string) => {
    const res = await fetch(`/api/admin/users?id=${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    if (res.ok) {
      setUsers((prev) => prev.map((u) => (u._id === id ? { ...u, role: role as UserRow["role"] } : u)));
    }
  };

  const deleteUser = async (id: string) => {
    if (!confirm("Delete this user? This cannot be undone.")) return;
    const res = await fetch(`/api/admin/users?id=${id}`, { method: "DELETE" });
    if (res.ok) setUsers((prev) => prev.filter((u) => u._id !== id));
  };

  /* ── design actions ── */
  const togglePublish = async (id: string, current: boolean) => {
    const res = await fetch(`/api/admin/designs?id=${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !current }),
    });
    if (res.ok) {
      setDesigns((prev) => prev.map((d) => (d._id === id ? { ...d, isPublished: !current } : d)));
    }
  };

  const deleteDesign = async (id: string) => {
    if (!confirm("Delete this design? This cannot be undone.")) return;
    const res = await fetch(`/api/admin/designs?id=${id}`, { method: "DELETE" });
    if (res.ok) setDesigns((prev) => prev.filter((d) => d._id !== id));
  };

  /* ── create designer ── */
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
      setCreateMsg({ type: "success", text: "Designer account created successfully." });
      setDesignerData({ name: "", email: "", password: "" });
      fetchUsers();
    } catch (err: unknown) {
      setCreateMsg({ type: "error", text: (err as Error).message });
    } finally {
      setCreating(false);
    }
  };

  /* ── derived stats ── */
  const stats = {
    totalUsers:   users.length,
    designers:    users.filter((u) => u.role === "designer").length,
    totalDesigns: designs.length,
    published:    designs.filter((d) => d.isPublished).length,
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase()),
  );

  /* ── loading / guard ── */
  if (status === "loading" || !session || session.user.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-600 to-amber-500 flex items-center justify-center animate-pulse">
            <ShieldAlert className="w-5 h-5 text-white" />
          </div>
          <p className="text-sm text-zinc-500 font-medium">Loading admin portal...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-950 overflow-x-hidden">

      {/* ───── NAVBAR ───── */}
      <header className="sticky top-0 z-50 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-600 to-amber-500 flex items-center justify-center">
              <ShieldAlert className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-zinc-900 dark:text-zinc-50">Admin Portal</span>
            <Badge className="bg-orange-100/80 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200/50 dark:border-orange-800/30 font-medium text-xs">
              {session.user.name || session.user.email}
            </Badge>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="text-zinc-600 dark:text-zinc-400"
          >
            <LogOut className="w-4 h-4 mr-1.5" />
            Sign Out
          </Button>
        </div>
      </header>

      {/* ───── HERO STRIP ───── */}
      <section className="relative bg-white dark:bg-zinc-950 border-b border-zinc-200/60 dark:border-zinc-800/60 py-10 sm:py-14 overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(251,146,60,0.12),transparent)] dark:bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(251,146,60,0.06),transparent)]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.012)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.012)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.012)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.012)_1px,transparent_1px)] bg-[size:60px_60px]" />
        </div>

        <div className="container mx-auto px-4 sm:px-8 text-center">
          <motion.div variants={stagger} initial="hidden" animate="visible" className="flex flex-col items-center gap-4">
            <motion.div variants={fadeUp}>
              <Badge className="bg-orange-100/80 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200/50 dark:border-orange-800/30 font-medium px-4 py-1.5 text-xs uppercase tracking-wider">
                <Sparkles className="h-3 w-3 mr-1.5" />
                System Administration
              </Badge>
            </motion.div>
            <motion.h1 variants={fadeUp} className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
              Admin{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500">
                Dashboard
              </span>
            </motion.h1>
            <motion.p variants={fadeUp} className="text-zinc-500 dark:text-zinc-400 text-sm max-w-md">
              Manage users, moderate designs, and configure the platform.
            </motion.p>
          </motion.div>

          {/* ── stat cards ── */}
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 max-w-3xl mx-auto"
          >
            {[
              { label: "Total Users",   value: stats.totalUsers,   icon: Users,          color: "text-orange-600" },
              { label: "Designers",     value: stats.designers,    icon: UserCog,         color: "text-amber-600" },
              { label: "Total Designs", value: stats.totalDesigns, icon: LayoutTemplate,  color: "text-orange-500" },
              { label: "Published",     value: stats.published,    icon: Globe,           color: "text-green-600" },
            ].map((s) => (
              <motion.div
                key={s.label}
                variants={cardAnim}
                className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 flex flex-col gap-1 shadow-sm hover:shadow-md hover:shadow-orange-500/5 transition-shadow"
              >
                <s.icon className={`w-5 h-5 ${s.color} mb-1`} />
                <span className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">{s.value}</span>
                <span className="text-xs text-zinc-500">{s.label}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ───── TABS ───── */}
      <div className="container mx-auto px-4 sm:px-8 pt-6">
        <div className="flex gap-1 p-1 bg-zinc-100 dark:bg-zinc-900 rounded-xl w-fit">
          {(
            [
              { id: "overview",      label: "Overview",      icon: Sparkles },
              { id: "users",         label: "Users",         icon: Users },
              { id: "designs",       label: "Designs",       icon: LayoutTemplate },
              { id: "add-designer",  label: "Add Designer",  icon: Plus },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === id
                  ? "bg-white dark:bg-zinc-800 text-orange-600 dark:text-orange-400 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* ───── MAIN CONTENT ───── */}
      <main className="flex-1 container mx-auto px-4 sm:px-8 py-8">

        {/* ══ OVERVIEW TAB ══ */}
        {activeTab === "overview" && (
          <motion.div variants={stagger} initial="hidden" animate="visible" className="space-y-6">
            <motion.h2 variants={fadeUp} className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
              Platform Overview
            </motion.h2>
            <motion.div variants={stagger} className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* recent users */}
              <motion.div variants={cardAnim}>
                <Card className="border-0 bg-white dark:bg-zinc-900 shadow-sm">
                  <CardContent className="p-6">
                    <h3 className="font-semibold text-zinc-900 dark:text-zinc-50 mb-4 flex items-center gap-2">
                      <Users className="w-4 h-4 text-orange-500" /> Recent Users
                    </h3>
                    {loadingUsers ? (
                      <div className="space-y-2">
                        {[1, 2, 3].map((i) => (
                          <div key={i} className="h-10 rounded-lg bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
                        ))}
                      </div>
                    ) : (
                      <ul className="space-y-2">
                        {users.slice(0, 5).map((u) => (
                          <li key={u._id} className="flex items-center justify-between py-2 border-b border-zinc-50 dark:border-zinc-800 last:border-0">
                            <div>
                              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">{u.name}</p>
                              <p className="text-xs text-zinc-400">{u.email}</p>
                            </div>
                            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${ROLE_COLORS[u.role]}`}>
                              {u.role}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setActiveTab("users")}
                      className="mt-4 text-orange-600 hover:text-orange-700 hover:bg-orange-50 dark:hover:bg-orange-900/20 w-full"
                    >
                      View All Users →
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>

              {/* recent designs */}
              <motion.div variants={cardAnim}>
                <Card className="border-0 bg-white dark:bg-zinc-900 shadow-sm">
                  <CardContent className="p-6">
                    <h3 className="font-semibold text-zinc-900 dark:text-zinc-50 mb-4 flex items-center gap-2">
                      <LayoutTemplate className="w-4 h-4 text-orange-500" /> Recent Designs
                    </h3>
                    {loadingDesigns ? (
                      <div className="space-y-2">
                        {[1, 2, 3].map((i) => (
                          <div key={i} className="h-10 rounded-lg bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
                        ))}
                      </div>
                    ) : (
                      <ul className="space-y-2">
                        {designs.slice(0, 5).map((d) => (
                          <li key={d._id} className="flex items-center justify-between py-2 border-b border-zinc-50 dark:border-zinc-800 last:border-0">
                            <div>
                              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">{d.name}</p>
                              <p className="text-xs text-zinc-400">{d.userId?.name || "Unknown"}</p>
                            </div>
                            {d.isPublished ? (
                              <span className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400 font-medium">
                                <Globe className="w-3 h-3" /> Public
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-xs text-zinc-400 font-medium">
                                <Lock className="w-3 h-3" /> Private
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setActiveTab("designs")}
                      className="mt-4 text-orange-600 hover:text-orange-700 hover:bg-orange-50 dark:hover:bg-orange-900/20 w-full"
                    >
                      View All Designs →
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          </motion.div>
        )}

        {/* ══ USERS TAB ══ */}
        {activeTab === "users" && (
          <motion.div variants={stagger} initial="hidden" animate="visible" className="space-y-4">
            <motion.div variants={fadeUp} className="flex items-center justify-between flex-wrap gap-3">
              <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">User Management</h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
                <Input
                  placeholder="Search users…"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="pl-9 w-64 h-9 text-sm"
                />
              </div>
            </motion.div>

            {loadingUsers ? (
              <div className="space-y-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-14 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 animate-pulse" />
                ))}
              </div>
            ) : (
              <motion.div variants={stagger} className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
                      <th className="text-left py-3 px-5 font-medium text-zinc-500 text-xs uppercase tracking-wide">Name</th>
                      <th className="text-left py-3 px-5 font-medium text-zinc-500 text-xs uppercase tracking-wide hidden sm:table-cell">Email</th>
                      <th className="text-left py-3 px-5 font-medium text-zinc-500 text-xs uppercase tracking-wide">Role</th>
                      <th className="text-left py-3 px-5 font-medium text-zinc-500 text-xs uppercase tracking-wide hidden md:table-cell">Joined</th>
                      <th className="py-3 px-5" />
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-zinc-400 text-sm">No users found.</td>
                      </tr>
                    )}
                    {filteredUsers.map((u) => (
                      <motion.tr
                        key={u._id}
                        variants={cardAnim}
                        className="border-b border-zinc-50 dark:border-zinc-800 last:border-0 hover:bg-orange-50/30 dark:hover:bg-orange-900/5 transition-colors"
                      >
                        <td className="py-3 px-5 font-medium text-zinc-900 dark:text-zinc-50">{u.name}</td>
                        <td className="py-3 px-5 text-zinc-400 hidden sm:table-cell">{u.email}</td>
                        <td className="py-3 px-5">
                          {u.role === "admin" ? (
                            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${ROLE_COLORS[u.role]}`}>
                              admin
                            </span>
                          ) : (
                            <select
                              value={u.role}
                              onChange={(e) => changeRole(u._id, e.target.value)}
                              className="text-xs border border-zinc-200 dark:border-zinc-700 rounded-lg px-2 py-1 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-orange-500/30"
                            >
                              <option value="customer">customer</option>
                              <option value="designer">designer</option>
                            </select>
                          )}
                        </td>
                        <td className="py-3 px-5 text-zinc-400 text-xs hidden md:table-cell">
                          {new Date(u.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                        </td>
                        <td className="py-3 px-5">
                          {u.role !== "admin" && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => deleteUser(u._id)}
                              className="text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 h-7 w-7 p-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          )}
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* ══ DESIGNS TAB ══ */}
        {activeTab === "designs" && (
          <motion.div variants={stagger} initial="hidden" animate="visible" className="space-y-5">
            <motion.h2 variants={fadeUp} className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
              Design Moderation
            </motion.h2>

            {loadingDesigns ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 animate-pulse">
                    <div className="aspect-video bg-zinc-100 dark:bg-zinc-800" />
                    <div className="p-5 space-y-3">
                      <div className="h-4 w-2/3 rounded bg-zinc-200 dark:bg-zinc-700" />
                      <div className="h-3 w-1/3 rounded bg-zinc-100 dark:bg-zinc-800" />
                    </div>
                  </div>
                ))}
              </div>
            ) : designs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-600 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-600/20">
                  <LayoutTemplate className="w-8 h-8 text-white" />
                </div>
                <p className="text-zinc-500 text-sm">No designs in the system yet.</p>
              </div>
            ) : (
              <motion.div variants={stagger} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {designs.map((d) => (
                  <motion.div
                    key={d._id}
                    variants={cardAnim}
                    whileHover={{ y: -4, transition: { duration: 0.2 } }}
                    className="group"
                  >
                    <Card className="overflow-hidden flex flex-col border-0 bg-white dark:bg-zinc-900 shadow-sm hover:shadow-xl hover:shadow-orange-900/5 transition-all duration-500 relative">
                      {/* Top gradient border on hover */}
                      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-orange-500 to-amber-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10" />

                      {/* thumbnail placeholder */}
                      <div className="aspect-video relative overflow-hidden bg-gradient-to-br from-orange-50 to-amber-50 dark:from-zinc-800 dark:to-zinc-900 flex items-center justify-center">
                        <LayoutTemplate className="w-10 h-10 text-orange-200 dark:text-zinc-700" />
                        {d.isPublished && (
                          <div className="absolute top-3 left-3 flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold text-green-700 dark:text-green-400 bg-green-100/90 dark:bg-green-900/50 border border-green-200/50 dark:border-green-700/30 z-10 backdrop-blur-sm">
                            <Globe className="w-3 h-3" /> Public
                          </div>
                        )}
                        {/* hover actions */}
                        <div className="absolute inset-0 bg-zinc-900/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3 z-10">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => deleteDesign(d._id)}
                            className="bg-white/10 border-white/20 text-white hover:bg-rose-500/20 hover:border-rose-400/40 hover:text-rose-300"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>

                      <CardContent className="p-4 flex flex-col gap-3 flex-1">
                        <div>
                          <h3 className="font-bold text-zinc-900 dark:text-zinc-50 text-sm truncate group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                            {d.name}
                          </h3>
                          <p className="text-xs text-zinc-400 mt-0.5">
                            by {d.userId?.name || "Unknown"} ·{" "}
                            {new Date(d.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800">
                          <span className="text-xs text-zinc-500 flex items-center gap-1.5">
                            {d.isPublished ? (
                              <><Globe className="w-3.5 h-3.5 text-green-500" /><span className="text-green-600 dark:text-green-400 font-medium">Public</span></>
                            ) : (
                              <><Lock className="w-3.5 h-3.5" />Private</>
                            )}
                          </span>
                          <Switch
                            checked={d.isPublished}
                            onCheckedChange={() => togglePublish(d._id, d.isPublished)}
                          />
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </motion.div>
        )}

        {/* ══ ADD DESIGNER TAB ══ */}
        {activeTab === "add-designer" && (
          <motion.div variants={stagger} initial="hidden" animate="visible" className="max-w-xl">
            <motion.h2 variants={fadeUp} className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-5">
              Create Designer Account
            </motion.h2>
            <motion.div variants={cardAnim}>
              <Card className="border-0 bg-white dark:bg-zinc-900 shadow-sm">
                <CardContent className="p-6">
                  <p className="text-sm text-zinc-500 mb-6">
                    Provision a new Designer account. The user will be able to log in and access the Design Studio immediately.
                  </p>

                  {createMsg && (
                    <div
                      className={`p-3 mb-5 rounded-xl border text-sm ${
                        createMsg.type === "success"
                          ? "bg-green-50 border-green-200 text-green-700 dark:bg-green-900/20 dark:border-green-700/30 dark:text-green-400"
                          : "bg-red-50 border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-700/30 dark:text-red-400"
                      }`}
                    >
                      {createMsg.text}
                    </div>
                  )}

                  <form onSubmit={handleCreateDesigner} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="dName">Full Name</Label>
                      <Input
                        id="dName"
                        required
                        placeholder="Alice Designer"
                        value={designerData.name}
                        onChange={(e) => setDesignerData({ ...designerData, name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="dEmail">Email Address</Label>
                      <Input
                        id="dEmail"
                        type="email"
                        required
                        placeholder="alice@example.com"
                        value={designerData.email}
                        onChange={(e) => setDesignerData({ ...designerData, email: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="dPass">Password</Label>
                      <Input
                        id="dPass"
                        type="password"
                        required
                        placeholder="••••••••"
                        minLength={6}
                        value={designerData.password}
                        onChange={(e) => setDesignerData({ ...designerData, password: e.target.value })}
                      />
                    </div>
                    <Button
                      type="submit"
                      className="w-full bg-gradient-to-r from-orange-600 to-amber-500 text-white hover:from-orange-700 hover:to-amber-600 shadow-md shadow-orange-600/20 border-0 hover:-translate-y-0.5 transition-all"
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
            </motion.div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
