"use client";

import { ReadOnlyVisualizer } from "@/components/visualizer/ReadOnlyVisualizer";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  ShieldAlert,
  Home,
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
  Sofa,
  EyeOff,
  Eye,
  Upload,
  FileBox,
  Cuboid,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  useEffect,
  useState,
  useCallback,
  useRef,
  type Dispatch,
  type SetStateAction,
} from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/* ── animation variants ── */
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
};
const stagger = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
};
const cardAnim = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: "easeOut" as const },
  },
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

type FurnitureRow = {
  _id: string;
  file: string;
  label: string;
  category: string;
  width: number;
  depth: number;
  height: number;
  isAvailable: boolean;
};

type PendingItems = Record<string, boolean>;

function setPendingItem(
  setState: Dispatch<SetStateAction<PendingItems>>,
  key: string,
  isPending: boolean,
) {
  setState((prev) => {
    if (isPending) {
      return { ...prev, [key]: true };
    }

    const next = { ...prev };
    delete next[key];
    return next;
  });
}

async function getApiMessage(response: Response, fallback: string) {
  try {
    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const data = (await response.json()) as {
        message?: string;
        error?: string;
      };

      if (typeof data.message === "string" && data.message.trim()) {
        return data.message;
      }

      if (typeof data.error === "string" && data.error.trim()) {
        return data.error;
      }
    }

    const text = await response.text();
    return text.trim() || fallback;
  } catch {
    return fallback;
  }
}

const TABS = [
  "overview",
  "users",
  "designs",
  "furniture",
  "add-designer",
] as const;
type Tab = (typeof TABS)[number];

const ROLE_COLORS: Record<string, string> = {
  admin:
    "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200/50",
  designer:
    "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200/50",
  customer:
    "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400 border-zinc-200/50",
};

const TAB_ITEMS = [
  { id: "overview", label: "Overview", icon: Sparkles },
  { id: "users", label: "Users", icon: Users },
  { id: "designs", label: "Designs", icon: LayoutTemplate },
  { id: "furniture", label: "Furniture", icon: Sofa },
  { id: "add-designer", label: "Add Designer", icon: Plus },
] as const;

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<Tab>("overview");

  const [users, setUsers] = useState<UserRow[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [userSearch, setUserSearch] = useState("");

  const [designs, setDesigns] = useState<DesignRow[]>([]);
  const [loadingDesigns, setLoadingDesigns] = useState(true);

  const [furniture, setFurniture] = useState<FurnitureRow[]>([]);
  const [loadingFurniture, setLoadingFurniture] = useState(true);
  const [furnitureSearch, setFurnitureSearch] = useState("");
  const [newFurniture, setNewFurniture] = useState({
    label: "",
    category: "",
    width: 100,
    depth: 100,
    height: 100,
  });
  const [glbFile, setGlbFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [extractingDims, setExtractingDims] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [addingFurniture, setAddingFurniture] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [polyhavenZipFile, setPolyhavenZipFile] = useState<File | null>(null);
  const [polyhavenUploading, setPolyhavenUploading] = useState(false);
  const [polyhavenError, setPolyhavenError] = useState<string | null>(null);
  const [newPolyhavenFurniture, setNewPolyhavenFurniture] = useState({
    label: "",
    category: "",
    slug: "",
    width: 100,
    depth: 100,
    height: 100,
  });
  const polyhavenInputRef = useRef<HTMLInputElement>(null);

  const [designerData, setDesignerData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [creating, setCreating] = useState(false);
  const [pendingRoleChanges, setPendingRoleChanges] = useState<PendingItems>(
    {},
  );
  const [pendingUserDeletes, setPendingUserDeletes] = useState<PendingItems>(
    {},
  );
  const [pendingPublishToggles, setPendingPublishToggles] =
    useState<PendingItems>({});
  const [pendingDesignDeletes, setPendingDesignDeletes] =
    useState<PendingItems>({});
  const [pendingAvailabilityToggles, setPendingAvailabilityToggles] =
    useState<PendingItems>({});
  const [pendingFurnitureDeletes, setPendingFurnitureDeletes] =
    useState<PendingItems>({});

  /* ── auth guard ── */
  useEffect(() => {
    if (
      status === "unauthenticated" ||
      (session && session.user.role !== "admin")
    ) {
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

  const fetchFurniture = useCallback(async () => {
    setLoadingFurniture(true);
    try {
      const res = await fetch("/api/furniture");
      if (res.ok) setFurniture(await res.json());
    } finally {
      setLoadingFurniture(false);
    }
  }, []);

  useEffect(() => {
    if (status === "authenticated" && session?.user.role === "admin") {
      fetchUsers();
      fetchDesigns();
      fetchFurniture();
    }
  }, [status, session, fetchUsers, fetchDesigns, fetchFurniture]);

  /* ── user actions ── */
  const changeRole = async (id: string, role: string) => {
    if (pendingRoleChanges[id]) return;

    const user = users.find((entry) => entry._id === id);
    const label = user?.name || user?.email || "User";
    const toastId = `admin-user-role-${id}`;

    setPendingItem(setPendingRoleChanges, id, true);
    toast.loading(`Updating role for ${label}...`, { id: toastId });

    try {
      const res = await fetch(`/api/admin/users?id=${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });

      if (!res.ok) {
        throw new Error(
          await getApiMessage(res, "Failed to update user role."),
        );
      }

      setUsers((prev) =>
        prev.map((u) =>
          u._id === id ? { ...u, role: role as UserRow["role"] } : u,
        ),
      );

      toast.success(`${label} is now a ${role}.`, { id: toastId });
    } catch (err: unknown) {
      toast.error((err as Error).message || "Failed to update user role.", {
        id: toastId,
      });
    } finally {
      setPendingItem(setPendingRoleChanges, id, false);
    }
  };

  const deleteUser = async (id: string) => {
    if (pendingUserDeletes[id]) return;

    const user = users.find((entry) => entry._id === id);
    const label = user?.name || user?.email || "this user";

    if (!confirm(`Delete ${label}? This cannot be undone.`)) return;

    const toastId = `admin-user-delete-${id}`;
    setPendingItem(setPendingUserDeletes, id, true);
    toast.loading(`Deleting ${label}...`, { id: toastId });

    try {
      const res = await fetch(`/api/admin/users?id=${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error(await getApiMessage(res, "Failed to delete user."));
      }

      setUsers((prev) => prev.filter((u) => u._id !== id));
      toast.success(`${label} was deleted.`, { id: toastId });
    } catch (err: unknown) {
      toast.error((err as Error).message || "Failed to delete user.", {
        id: toastId,
      });
    } finally {
      setPendingItem(setPendingUserDeletes, id, false);
    }
  };

  /* ── design actions ── */
  const togglePublish = async (id: string, current: boolean) => {
    if (pendingPublishToggles[id]) return;

    const design = designs.find((entry) => entry._id === id);
    const label = design?.name || "Design";
    const nextState = !current;
    const toastId = `admin-design-publish-${id}`;

    setPendingItem(setPendingPublishToggles, id, true);
    toast.loading(`${nextState ? "Publishing" : "Unpublishing"} ${label}...`, {
      id: toastId,
    });

    try {
      const res = await fetch(`/api/admin/designs?id=${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: nextState }),
      });

      if (!res.ok) {
        throw new Error(await getApiMessage(res, "Failed to update design."));
      }

      setDesigns((prev) =>
        prev.map((d) => (d._id === id ? { ...d, isPublished: nextState } : d)),
      );

      toast.success(
        nextState ? `${label} is now public.` : `${label} is now private.`,
        { id: toastId },
      );
    } catch (err: unknown) {
      toast.error((err as Error).message || "Failed to update design.", {
        id: toastId,
      });
    } finally {
      setPendingItem(setPendingPublishToggles, id, false);
    }
  };

  const deleteDesign = async (id: string) => {
    if (pendingDesignDeletes[id]) return;

    const design = designs.find((entry) => entry._id === id);
    const label = design?.name || "this design";

    if (!confirm(`Delete ${label}? This cannot be undone.`)) return;

    const toastId = `admin-design-delete-${id}`;
    setPendingItem(setPendingDesignDeletes, id, true);
    toast.loading(`Deleting ${label}...`, { id: toastId });

    try {
      const res = await fetch(`/api/admin/designs?id=${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error(await getApiMessage(res, "Failed to delete design."));
      }

      setDesigns((prev) => prev.filter((d) => d._id !== id));
      toast.success(`${label} was deleted.`, { id: toastId });
    } catch (err: unknown) {
      toast.error((err as Error).message || "Failed to delete design.", {
        id: toastId,
      });
    } finally {
      setPendingItem(setPendingDesignDeletes, id, false);
    }
  };

  /* ── furniture actions ── */
  const toggleFurnitureAvailability = async (id: string, current: boolean) => {
    if (pendingAvailabilityToggles[id]) return;

    const item = furniture.find((entry) => entry._id === id);
    const label = item?.label || "Furniture model";
    const nextState = !current;
    const toastId = `admin-furniture-toggle-${id}`;

    setPendingItem(setPendingAvailabilityToggles, id, true);
    toast.loading(
      `${nextState ? "Making" : "Hiding"} ${label} ${
        nextState ? "available" : "from listings"
      }...`,
      { id: toastId },
    );

    try {
      const res = await fetch(`/api/furniture/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAvailable: nextState }),
      });

      if (!res.ok) {
        throw new Error(
          await getApiMessage(res, "Failed to update furniture availability."),
        );
      }

      setFurniture((prev) =>
        prev.map((f) => (f._id === id ? { ...f, isAvailable: nextState } : f)),
      );

      toast.success(
        nextState
          ? `${label} is now available.`
          : `${label} was hidden from listings.`,
        { id: toastId },
      );
    } catch (err: unknown) {
      toast.error(
        (err as Error).message || "Failed to update furniture availability.",
        { id: toastId },
      );
    } finally {
      setPendingItem(setPendingAvailabilityToggles, id, false);
    }
  };

  const deleteFurniture = async (id: string) => {
    if (pendingFurnitureDeletes[id]) return;

    const item = furniture.find((entry) => entry._id === id);
    const label = item?.label || "this furniture model";

    if (!confirm(`Delete ${label}? This cannot be undone.`)) return;

    const toastId = `admin-furniture-delete-${id}`;
    setPendingItem(setPendingFurnitureDeletes, id, true);
    toast.loading(`Deleting ${label}...`, { id: toastId });

    try {
      const res = await fetch(`/api/furniture/${id}`, { method: "DELETE" });

      if (!res.ok) {
        throw new Error(
          await getApiMessage(res, "Failed to delete furniture model."),
        );
      }

      setFurniture((prev) => prev.filter((f) => f._id !== id));
      toast.success(`${label} was deleted.`, { id: toastId });
    } catch (err: unknown) {
      toast.error(
        (err as Error).message || "Failed to delete furniture model.",
        { id: toastId },
      );
    } finally {
      setPendingItem(setPendingFurnitureDeletes, id, false);
    }
  };

  /* ── extract dimensions from GLB client-side ── */
  const extractDimensions = useCallback(async (file: File) => {
    setExtractingDims(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const loader = new GLTFLoader();
      const gltf = await new Promise<any>((resolve, reject) =>
        loader.parse(arrayBuffer, "", resolve, reject),
      );
      const box = new THREE.Box3().setFromObject(gltf.scene);
      const size = new THREE.Vector3();
      box.getSize(size);
      // GLB units are typically meters — convert to cm
      const w = Math.round(size.x * 100);
      const d = Math.round(size.z * 100);
      const h = Math.round(size.y * 100);
      setNewFurniture((prev) => ({
        ...prev,
        width: w || 100,
        depth: d || 100,
        height: h || 100,
      }));
    } catch (err) {
      console.error("Dimension extraction failed:", err);
    } finally {
      setExtractingDims(false);
    }
  }, []);

  const handleGlbSelect = useCallback(
    (file: File) => {
      if (!file.name.toLowerCase().endsWith(".glb")) {
        setUploadError("Only .glb files are accepted");
        toast.error("Only .glb files are accepted.");
        return;
      }
      setUploadError(null);
      setGlbFile(file);
      // Auto-fill label from filename if empty
      setNewFurniture((prev) => ({
        ...prev,
        label:
          prev.label ||
          file.name
            .replace(/\.glb$/i, "")
            .replace(/([A-Z])/g, " $1")
            .trim(),
      }));
      extractDimensions(file);
    },
    [extractDimensions],
  );

  const handleAddFurniture = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!glbFile) {
      const message = "Please select a GLB file";
      setUploadError(message);
      toast.error(message);
      return;
    }
    setAddingFurniture(true);
    setUploadError(null);
    const uploadToastId = "admin-furniture-upload";
    try {
      // 1. Upload GLB to S3
      setUploading(true);
      toast.loading("Uploading GLB model...", { id: uploadToastId });
      const formData = new FormData();
      formData.append("file", glbFile);
      const uploadRes = await fetch("/api/furniture/upload", {
        method: "POST",
        body: formData,
      });
      if (!uploadRes.ok) {
        throw new Error(await getApiMessage(uploadRes, "Upload failed"));
      }
      const { url } = await uploadRes.json();
      setUploading(false);
      toast.loading("Saving furniture model...", { id: uploadToastId });

      // 2. Save furniture record with S3 URL
      const res = await fetch("/api/furniture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newFurniture, file: url }),
      });
      if (!res.ok) {
        throw new Error(await getApiMessage(res, "Failed to add furniture"));
      }
      setNewFurniture({
        label: "",
        category: "",
        width: 100,
        depth: 100,
        height: 100,
      });
      setGlbFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      await fetchFurniture();
      toast.success("Furniture model added successfully.", {
        id: uploadToastId,
      });
    } catch (err: unknown) {
      console.error(err);
      const message = (err as Error).message || "Failed to add furniture.";
      setUploadError(message);
      setUploading(false);
      toast.error(message, { id: uploadToastId });
    } finally {
      setAddingFurniture(false);
    }
  };

  const handlePolyhavenSelect = useCallback((file: File | null) => {
    if (!file) {
      setPolyhavenZipFile(null);
      return;
    }

    if (!file.name.toLowerCase().endsWith(".zip")) {
      setPolyhavenError("Please select a .zip file from Polyhaven.");
      toast.error("Please select a .zip file from Polyhaven.");
      return;
    }

    const zipBase = file.name.replace(/\.zip$/i, "") || "polyhaven_model";

    setPolyhavenError(null);
    setPolyhavenZipFile(file);
    setNewPolyhavenFurniture((prev) => ({
      ...prev,
      slug: prev.slug || zipBase.toLowerCase().replace(/[^a-z0-9_-]/g, "_"),
      label:
        prev.label ||
        zipBase
          .replace(/[_-]+/g, " ")
          .replace(/\b\w/g, (ch) => ch.toUpperCase()),
    }));
  }, []);

  const handleAddPolyhavenFurniture = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!polyhavenZipFile) {
      const message = "Please choose a Polyhaven ZIP file first.";
      setPolyhavenError(message);
      toast.error(message);
      return;
    }

    if (
      !newPolyhavenFurniture.label ||
      !newPolyhavenFurniture.category ||
      !newPolyhavenFurniture.slug
    ) {
      const message = "Label, category and slug are required.";
      setPolyhavenError(message);
      toast.error(message);
      return;
    }

    setPolyhavenUploading(true);
    setPolyhavenError(null);
    const uploadToastId = "admin-polyhaven-upload";

    try {
      toast.loading("Uploading Polyhaven model...", { id: uploadToastId });
      const formData = new FormData();
      formData.append("label", newPolyhavenFurniture.label);
      formData.append("category", newPolyhavenFurniture.category);
      formData.append("slug", newPolyhavenFurniture.slug);
      formData.append("width", String(newPolyhavenFurniture.width));
      formData.append("depth", String(newPolyhavenFurniture.depth));
      formData.append("height", String(newPolyhavenFurniture.height));

      formData.append("zipFile", polyhavenZipFile);

      const res = await fetch("/api/furniture/upload-polyhaven", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Polyhaven upload failed");
      }

      setPolyhavenZipFile(null);
      setNewPolyhavenFurniture({
        label: "",
        category: "",
        slug: "",
        width: 100,
        depth: 100,
        height: 100,
      });
      if (polyhavenInputRef.current) polyhavenInputRef.current.value = "";
      await fetchFurniture();
      toast.success("Polyhaven furniture model added successfully.", {
        id: uploadToastId,
      });
    } catch (err: unknown) {
      console.error(err);
      const message = (err as Error).message || "Polyhaven upload failed.";
      setPolyhavenError(message);
      toast.error(message, { id: uploadToastId });
    } finally {
      setPolyhavenUploading(false);
    }
  };

  /* ── create designer ── */
  const handleCreateDesigner = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    const toastId = "admin-create-designer";
    try {
      toast.loading("Creating designer account...", { id: toastId });
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(designerData),
      });
      if (!res.ok) {
        throw new Error(await getApiMessage(res, "Failed to create designer"));
      }
      setDesignerData({ name: "", email: "", password: "" });
      await fetchUsers();
      toast.success("Designer account created successfully.", { id: toastId });
    } catch (err: unknown) {
      toast.error((err as Error).message || "Failed to create designer.", {
        id: toastId,
      });
    } finally {
      setCreating(false);
    }
  };

  /* ── derived stats ── */
  const stats = {
    totalUsers: users.length,
    designers: users.filter((u) => u.role === "designer").length,
    totalDesigns: designs.length,
    published: designs.filter((d) => d.isPublished).length,
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase()),
  );

  const filteredFurniture = furniture.filter(
    (item) =>
      item.label.toLowerCase().includes(furnitureSearch.toLowerCase()) ||
      item.category.toLowerCase().includes(furnitureSearch.toLowerCase()),
  );

  const furnitureStats = {
    total: furniture.length,
    available: furniture.filter((item) => item.isAvailable).length,
    hidden: furniture.filter((item) => !item.isAvailable).length,
    categories: new Set(furniture.map((item) => item.category)).size,
  };

  /* ── loading / guard ── */
  if (status === "loading" || !session || session.user.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-600 to-amber-500 flex items-center justify-center animate-pulse">
            <ShieldAlert className="w-5 h-5 text-white" />
          </div>
          <p className="text-sm text-zinc-500 font-medium">
            Loading admin portal...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 overflow-x-hidden">
      <header className="sticky top-0 z-50 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-600 to-amber-500 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Control Center
              </p>
              <p className="text-base font-bold text-zinc-900 dark:text-zinc-50 truncate">
                Admin Panel
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className="hidden sm:inline-flex bg-orange-100/80 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200/50 dark:border-orange-800/30 font-medium text-xs max-w-55 truncate">
              {session.user.name || session.user.email}
            </Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/")}
              className="text-zinc-600 dark:text-zinc-400"
            >
              <Home className="w-4 h-4 mr-1.5" />
              Landing Page
            </Button>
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
        </div>
      </header>

      <div className="container mx-auto px-4 sm:px-8 py-6 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-6 lg:gap-8">
          <aside className="lg:sticky lg:top-24 self-start space-y-4">
            <Card className="bg-white dark:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800/80 py-0 shadow-sm">
              <CardHeader className="pb-4 border-b border-zinc-100 dark:border-zinc-800">
                <CardTitle className="text-base pt-4">Navigation</CardTitle>
                <CardDescription>Switch between admin modules</CardDescription>
              </CardHeader>
              <CardContent className="p-3 space-y-1">
                {TAB_ITEMS.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      activeTab === id
                        ? "bg-orange-50 text-orange-700 dark:bg-orange-900/25 dark:text-orange-300"
                        : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800/70"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="w-4 h-4" />
                      {label}
                    </span>
                    {activeTab === id && (
                      <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
                    )}
                  </button>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-white dark:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800/80 py-0 shadow-sm">
              <CardContent className="p-4">
                <p className="text-xs uppercase tracking-wide text-zinc-500 mb-3">
                  Quick Stats
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-300">
                    <span>Total Users</span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {stats.totalUsers}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-300">
                    <span>Total Designs</span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {stats.totalDesigns}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-300">
                    <span>Published</span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {stats.published}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </aside>

          <section className="min-w-0 space-y-5">
            <motion.div
              variants={stagger}
              initial="hidden"
              animate="visible"
              className="rounded-2xl border border-zinc-200/70 dark:border-zinc-800/70 bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-sm"
            >
              <motion.div
                variants={fadeUp}
                className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4"
              >
                <div>
                  <Badge className="bg-orange-100/80 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200/50 dark:border-orange-800/30 font-medium px-3 py-1 text-[11px] uppercase tracking-wider">
                    <Sparkles className="h-3 w-3 mr-1.5" />
                    System Administration
                  </Badge>
                  <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                    Platform Management
                  </h1>
                  <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                    Monitor platform activity and manage operational workflows.
                  </p>
                </div>
              </motion.div>

              <motion.div
                variants={stagger}
                className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6"
              >
                {[
                  {
                    label: "Total Users",
                    value: stats.totalUsers,
                    icon: Users,
                    color: "text-orange-600",
                  },
                  {
                    label: "Designers",
                    value: stats.designers,
                    icon: UserCog,
                    color: "text-amber-600",
                  },
                  {
                    label: "Total Designs",
                    value: stats.totalDesigns,
                    icon: LayoutTemplate,
                    color: "text-orange-500",
                  },
                  {
                    label: "Published",
                    value: stats.published,
                    icon: Globe,
                    color: "text-green-600",
                  },
                ].map((s) => (
                  <motion.div
                    key={s.label}
                    variants={cardAnim}
                    className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 bg-zinc-50/70 dark:bg-zinc-950/40"
                  >
                    <s.icon className={`w-4 h-4 ${s.color} mb-2`} />
                    <p className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                      {s.value}
                    </p>
                    <p className="text-xs text-zinc-500">{s.label}</p>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>

            <div className="lg:hidden">
              <div className="flex gap-1 p-1 bg-zinc-100 dark:bg-zinc-900 rounded-xl overflow-x-auto">
                {TAB_ITEMS.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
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

            <main className="space-y-8">
              {/* ══ OVERVIEW TAB ══ */}
              {activeTab === "overview" && (
                <motion.div
                  variants={stagger}
                  initial="hidden"
                  animate="visible"
                  className="space-y-6"
                >
                  <motion.h2
                    variants={fadeUp}
                    className="text-xl font-bold text-zinc-900 dark:text-zinc-50"
                  >
                    Platform Overview
                  </motion.h2>
                  <motion.div
                    variants={stagger}
                    className="grid grid-cols-1 md:grid-cols-2 gap-6"
                  >
                    {/* recent users */}
                    <motion.div variants={cardAnim}>
                      <Card className="border-0 bg-white dark:bg-zinc-900 shadow-sm">
                        <CardContent className="p-6">
                          <h3 className="font-semibold text-zinc-900 dark:text-zinc-50 mb-4 flex items-center gap-2">
                            <Users className="w-4 h-4 text-orange-500" /> Recent
                            Users
                          </h3>
                          {loadingUsers ? (
                            <div className="space-y-2">
                              {[1, 2, 3].map((i) => (
                                <div
                                  key={i}
                                  className="h-10 rounded-lg bg-zinc-100 dark:bg-zinc-800 animate-pulse"
                                />
                              ))}
                            </div>
                          ) : (
                            <ul className="space-y-2">
                              {users.slice(0, 5).map((u) => (
                                <li
                                  key={u._id}
                                  className="flex items-center justify-between py-2 border-b border-zinc-50 dark:border-zinc-800 last:border-0"
                                >
                                  <div>
                                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                                      {u.name}
                                    </p>
                                    <p className="text-xs text-zinc-400">
                                      {u.email}
                                    </p>
                                  </div>
                                  <span
                                    className={`text-xs px-2 py-0.5 rounded-full border font-medium ${ROLE_COLORS[u.role]}`}
                                  >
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
                            <LayoutTemplate className="w-4 h-4 text-orange-500" />{" "}
                            Recent Designs
                          </h3>
                          {loadingDesigns ? (
                            <div className="space-y-2">
                              {[1, 2, 3].map((i) => (
                                <div
                                  key={i}
                                  className="h-10 rounded-lg bg-zinc-100 dark:bg-zinc-800 animate-pulse"
                                />
                              ))}
                            </div>
                          ) : (
                            <ul className="space-y-2">
                              {designs.slice(0, 5).map((d) => (
                                <li
                                  key={d._id}
                                  className="flex items-center justify-between py-2 border-b border-zinc-50 dark:border-zinc-800 last:border-0"
                                >
                                  <div>
                                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                                      {d.name}
                                    </p>
                                    <p className="text-xs text-zinc-400">
                                      {d.userId?.name || "Unknown"}
                                    </p>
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
                <motion.div
                  variants={stagger}
                  initial="hidden"
                  animate="visible"
                  className="space-y-4"
                >
                  <motion.div
                    variants={fadeUp}
                    className="flex items-center justify-between flex-wrap gap-3"
                  >
                    <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
                      User Management
                    </h2>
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
                        <div
                          key={i}
                          className="h-14 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 animate-pulse"
                        />
                      ))}
                    </div>
                  ) : (
                    <motion.div
                      variants={stagger}
                      className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm"
                    >
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
                            <th className="text-left py-3 px-5 font-medium text-zinc-500 text-xs uppercase tracking-wide">
                              Name
                            </th>
                            <th className="text-left py-3 px-5 font-medium text-zinc-500 text-xs uppercase tracking-wide hidden sm:table-cell">
                              Email
                            </th>
                            <th className="text-left py-3 px-5 font-medium text-zinc-500 text-xs uppercase tracking-wide">
                              Role
                            </th>
                            <th className="text-left py-3 px-5 font-medium text-zinc-500 text-xs uppercase tracking-wide hidden md:table-cell">
                              Joined
                            </th>
                            <th className="py-3 px-5" />
                          </tr>
                        </thead>
                        <tbody>
                          {filteredUsers.length === 0 && (
                            <tr>
                              <td
                                colSpan={5}
                                className="py-12 text-center text-zinc-400 text-sm"
                              >
                                No users found.
                              </td>
                            </tr>
                          )}
                          {filteredUsers.map((u) => (
                            <motion.tr
                              key={u._id}
                              variants={cardAnim}
                              className="border-b border-zinc-50 dark:border-zinc-800 last:border-0 hover:bg-orange-50/30 dark:hover:bg-orange-900/5 transition-colors"
                            >
                              <td className="py-3 px-5 font-medium text-zinc-900 dark:text-zinc-50">
                                {u.name}
                              </td>
                              <td className="py-3 px-5 text-zinc-400 hidden sm:table-cell">
                                {u.email}
                              </td>
                              <td className="py-3 px-5">
                                {u.role === "admin" ? (
                                  <span
                                    className={`text-xs px-2 py-0.5 rounded-full border font-medium ${ROLE_COLORS[u.role]}`}
                                  >
                                    admin
                                  </span>
                                ) : (
                                  <select
                                    value={u.role}
                                    disabled={pendingRoleChanges[u._id]}
                                    onChange={(e) =>
                                      changeRole(u._id, e.target.value)
                                    }
                                    className="text-xs border border-zinc-200 dark:border-zinc-700 rounded-lg px-2 py-1 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-orange-500/30"
                                  >
                                    <option value="customer">customer</option>
                                    <option value="designer">designer</option>
                                  </select>
                                )}
                              </td>
                              <td className="py-3 px-5 text-zinc-400 text-xs hidden md:table-cell">
                                {new Date(u.createdAt).toLocaleDateString(
                                  "en-US",
                                  {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                  },
                                )}
                              </td>
                              <td className="py-3 px-5">
                                {u.role !== "admin" && (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    disabled={pendingUserDeletes[u._id]}
                                    onClick={() => deleteUser(u._id)}
                                    className="text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 h-7 w-7 p-0"
                                  >
                                    {pendingUserDeletes[u._id] ? (
                                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                      <Trash2 className="w-3.5 h-3.5" />
                                    )}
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
                <motion.div
                  variants={stagger}
                  initial="hidden"
                  animate="visible"
                  className="space-y-5"
                >
                  <motion.h2
                    variants={fadeUp}
                    className="text-xl font-bold text-zinc-900 dark:text-zinc-50"
                  >
                    Design Moderation
                  </motion.h2>

                  {loadingDesigns ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {[1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 animate-pulse"
                        >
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
                      <p className="text-zinc-500 text-sm">
                        No designs in the system yet.
                      </p>
                    </div>
                  ) : (
                    <motion.div
                      variants={stagger}
                      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                    >
                      {designs.map((d) => (
                        <motion.div variants={cardAnim} key={d._id}>
                          <Card className="h-[460px] overflow-hidden flex flex-col group cursor-pointer border-zinc-200/60 dark:border-zinc-800/60 hover:border-orange-500/50 hover:shadow-2xl hover:shadow-orange-500/10 transition-all duration-500 rounded-3xl bg-white dark:bg-zinc-900/50 backdrop-blur-sm">
                            <div className="h-[260px] bg-slate-100 dark:bg-slate-900 border-b border-zinc-100 dark:border-zinc-800 relative overflow-hidden">
                              {/* Hover overlay */}
                              <div className="absolute inset-0 bg-zinc-900/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 flex pt-4 justify-center pointer-events-none">
                                <div className="flex items-center gap-2 bg-white/90 text-zinc-900 px-5 rounded-full font-semibold text-xs transform -translate-y-4 group-hover:translate-y-0 transition-all duration-300 shadow-xl h-8">
                                  <Eye className="w-3 h-3" />
                                  Admin View
                                </div>
                              </div>

                              {/* 3D Preview */}
                              {d.furnitureLayout ? (
                                <div className="w-full h-full pointer-events-none">
                                  <ReadOnlyVisualizer
                                    roomConfig={(d as any).roomConfig}
                                    rooms={(d as any).rooms}
                                    doorOpenings={(d as any).doorOpenings}
                                    furnitureLayout={d.furnitureLayout as any}
                                    mini={true}
                                  />
                                </div>
                              ) : (
                                <div className="absolute inset-0 flex items-center justify-center text-zinc-300">
                                  <Cuboid className="w-16 h-16 opacity-30" />
                                </div>
                              )}

                              {/* Published badge */}
                              {d.isPublished && (
                                <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold text-green-700 dark:text-green-400 bg-green-100/90 dark:bg-green-900/50 border border-green-200/50 dark:border-green-700/30 z-10 backdrop-blur-sm">
                                  <Globe className="w-3 h-3" /> Public
                                </div>
                              )}

                              {/* Delete button */}
                              <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={pendingDesignDeletes[d._id]}
                                  onClick={() => deleteDesign(d._id)}
                                  className="bg-white/10 border-white/20 text-white hover:bg-rose-500/20 hover:border-rose-400/40 hover:text-rose-300"
                                >
                                  {pendingDesignDeletes[d._id] ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  ) : (
                                    <Trash2 className="w-3.5 h-3.5" />
                                  )}
                                </Button>
                              </div>
                            </div>

                            <CardHeader className="p-6 pb-2">
                              <div className="flex justify-between items-start gap-4 mb-2">
                                <CardTitle className="text-xl font-bold leading-tight line-clamp-2 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                                  {d.name}
                                </CardTitle>
                              </div>
                              <CardDescription className="text-sm flex items-center gap-2">
                                <div className="w-5 h-5 rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center text-[10px] font-bold text-zinc-600 dark:text-zinc-400">
                                  {d.userId?.name?.charAt(0) || "U"}
                                </div>
                                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                                  {d.userId?.name || "Unknown Designer"}
                                </span>
                              </CardDescription>
                            </CardHeader>

                            <CardContent className="p-6 pt-4 mt-auto">
                              <div className="flex justify-between items-center pt-4 border-t border-zinc-100 dark:border-zinc-800/80">
                                <div className="flex flex-col">
                                  <span className="text-xs text-zinc-500 font-medium uppercase tracking-wider mb-1">
                                    Visibility
                                  </span>
                                  <span className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                                    {d.isPublished ? (
                                      <>
                                        <Globe className="w-3.5 h-3.5 text-green-500" />
                                        <span className="text-green-600 dark:text-green-400">
                                          Public
                                        </span>
                                      </>
                                    ) : (
                                      <>
                                        <Lock className="w-3.5 h-3.5 text-zinc-400" />
                                        Private
                                      </>
                                    )}
                                  </span>
                                </div>
                                <Switch
                                  checked={d.isPublished}
                                  disabled={pendingPublishToggles[d._id]}
                                  onCheckedChange={() =>
                                    togglePublish(d._id, d.isPublished)
                                  }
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

              {/* ══ FURNITURE TAB ══ */}
              {activeTab === "furniture" && (
                <motion.div
                  variants={stagger}
                  initial="hidden"
                  animate="visible"
                  className="space-y-4"
                >
                  <motion.div
                    variants={fadeUp}
                    className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-sm"
                  >
                    <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
                      <div>
                        <p className="text-[11px] uppercase tracking-wider font-semibold text-orange-600 dark:text-orange-400">
                          Asset Management
                        </p>
                        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">
                          Furniture Model Studio
                        </h2>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                          Upload, classify, and control visibility of catalog
                          models.
                        </p>
                      </div>
                      <div className="relative w-full xl:w-72">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
                        <Input
                          placeholder="Search furniture…"
                          value={furnitureSearch}
                          onChange={(e) => setFurnitureSearch(e.target.value)}
                          className="pl-9 h-9 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
                      {[
                        {
                          label: "Total Models",
                          value: furnitureStats.total,
                          color: "text-zinc-700 dark:text-zinc-300",
                        },
                        {
                          label: "Available",
                          value: furnitureStats.available,
                          color: "text-green-600 dark:text-green-400",
                        },
                        {
                          label: "Hidden",
                          value: furnitureStats.hidden,
                          color: "text-amber-600 dark:text-amber-400",
                        },
                        {
                          label: "Categories",
                          value: furnitureStats.categories,
                          color: "text-orange-600 dark:text-orange-400",
                        },
                      ].map((stat) => (
                        <div
                          key={stat.label}
                          className="rounded-xl border border-zinc-200/70 dark:border-zinc-800/70 bg-zinc-50 dark:bg-zinc-950/50 px-3 py-3"
                        >
                          <p className="text-[11px] uppercase tracking-wide text-zinc-500">
                            {stat.label}
                          </p>
                          <p className={`text-lg font-bold mt-1 ${stat.color}`}>
                            {stat.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  </motion.div>

                  <motion.div
                    variants={fadeUp}
                    className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div>
                        <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                          Add GLB Model
                        </h3>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                          Upload a single GLB file and auto-detect base
                          dimensions.
                        </p>
                      </div>
                      <Badge
                        variant="outline"
                        className="text-[10px] uppercase tracking-wider border-zinc-200 dark:border-zinc-700"
                      >
                        Direct Upload
                      </Badge>
                    </div>
                    <form onSubmit={handleAddFurniture} className="space-y-4">
                      {/* ── GLB File Drop Zone ── */}
                      <div
                        className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200 cursor-pointer group ${
                          glbFile
                            ? "border-green-400 bg-green-50/50 dark:bg-green-900/10 dark:border-green-600"
                            : uploadError
                              ? "border-rose-400 bg-rose-50/50 dark:bg-rose-900/10 dark:border-rose-600"
                              : "border-zinc-300 dark:border-zinc-700 hover:border-orange-400 dark:hover:border-orange-500 hover:bg-orange-50/30 dark:hover:bg-orange-900/5"
                        }`}
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          const file = e.dataTransfer.files?.[0];
                          if (file) handleGlbSelect(file);
                        }}
                      >
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept=".glb"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleGlbSelect(file);
                          }}
                        />
                        {extractingDims ? (
                          <div className="flex flex-col items-center gap-2">
                            <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
                            <p className="text-sm text-zinc-600 dark:text-zinc-400 font-medium">
                              Extracting dimensions…
                            </p>
                          </div>
                        ) : glbFile ? (
                          <div className="flex flex-col items-center gap-2">
                            <CheckCircle2 className="w-8 h-8 text-green-500" />
                            <p className="text-sm text-zinc-700 dark:text-zinc-300 font-medium">
                              {glbFile.name}
                            </p>
                            <p className="text-xs text-zinc-400">
                              {(glbFile.size / 1024 / 1024).toFixed(2)} MB ·
                              Click or drop to replace
                            </p>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-2">
                            <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center group-hover:bg-orange-100 dark:group-hover:bg-orange-900/20 transition-colors">
                              <Upload className="w-5 h-5 text-zinc-400 group-hover:text-orange-500 transition-colors" />
                            </div>
                            <div>
                              <p className="text-sm text-zinc-600 dark:text-zinc-400 font-medium">
                                Drop a{" "}
                                <span className="font-mono text-orange-600 dark:text-orange-400">
                                  .glb
                                </span>{" "}
                                file here or{" "}
                                <span className="text-orange-600 dark:text-orange-400 underline underline-offset-2">
                                  browse
                                </span>
                              </p>
                              <p className="text-xs text-zinc-400 mt-1">
                                Dimensions will be extracted automatically
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      {uploadError && (
                        <div className="flex items-center gap-2 text-sm text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/40 rounded-lg px-3 py-2">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          {uploadError}
                        </div>
                      )}

                      {/* ── Details Grid ── */}
                      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 items-end">
                        <div className="space-y-1.5 col-span-2 lg:col-span-1">
                          <Label htmlFor="fLabel" className="text-xs">
                            Label
                          </Label>
                          <Input
                            id="fLabel"
                            required
                            placeholder="Modern Chair"
                            className="h-8 text-xs"
                            value={newFurniture.label}
                            onChange={(e) =>
                              setNewFurniture({
                                ...newFurniture,
                                label: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="space-y-1.5 col-span-2 lg:col-span-1">
                          <Label htmlFor="fCategory" className="text-xs">
                            Category
                          </Label>
                          <Input
                            id="fCategory"
                            required
                            placeholder="Chairs"
                            className="h-8 text-xs"
                            value={newFurniture.category}
                            onChange={(e) =>
                              setNewFurniture({
                                ...newFurniture,
                                category: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label
                            htmlFor="fWidth"
                            className="text-xs flex items-center gap-1"
                          >
                            Width (cm)
                            {extractingDims && (
                              <Loader2 className="w-3 h-3 animate-spin text-orange-500" />
                            )}
                          </Label>
                          <Input
                            id="fWidth"
                            type="number"
                            required
                            className="h-8 text-xs"
                            value={newFurniture.width}
                            onChange={(e) =>
                              setNewFurniture({
                                ...newFurniture,
                                width: parseInt(e.target.value) || 0,
                              })
                            }
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label
                            htmlFor="fDepth"
                            className="text-xs flex items-center gap-1"
                          >
                            Depth (cm)
                            {extractingDims && (
                              <Loader2 className="w-3 h-3 animate-spin text-orange-500" />
                            )}
                          </Label>
                          <Input
                            id="fDepth"
                            type="number"
                            required
                            className="h-8 text-xs"
                            value={newFurniture.depth}
                            onChange={(e) =>
                              setNewFurniture({
                                ...newFurniture,
                                depth: parseInt(e.target.value) || 0,
                              })
                            }
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label
                            htmlFor="fHeight"
                            className="text-xs flex items-center gap-1"
                          >
                            Height (cm)
                            {extractingDims && (
                              <Loader2 className="w-3 h-3 animate-spin text-orange-500" />
                            )}
                          </Label>
                          <Input
                            id="fHeight"
                            type="number"
                            required
                            className="h-8 text-xs"
                            value={newFurniture.height}
                            onChange={(e) =>
                              setNewFurniture({
                                ...newFurniture,
                                height: parseInt(e.target.value) || 0,
                              })
                            }
                          />
                        </div>
                        <Button
                          type="submit"
                          disabled={addingFurniture || uploading || !glbFile}
                          className="h-8 w-full col-span-2 lg:col-span-1 bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100 text-xs shadow-none"
                        >
                          {addingFurniture ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                              {uploading ? "Uploading…" : "Saving…"}
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5 mr-1" />
                              Add
                            </>
                          )}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setNewFurniture({
                              label: "",
                              category: "",
                              width: 100,
                              depth: 100,
                              height: 100,
                            });
                            setGlbFile(null);
                            setUploadError(null);
                            if (fileInputRef.current)
                              fileInputRef.current.value = "";
                          }}
                          className="h-8 w-full col-span-2 lg:col-span-1 text-xs"
                        >
                          Reset
                        </Button>
                      </div>
                    </form>
                  </motion.div>

                  <motion.div
                    variants={fadeUp}
                    className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div>
                        <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                          Add Polyhaven Textured Model
                        </h3>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                          Upload a Polyhaven ZIP package with textures and build
                          a hosted textured model record.
                        </p>
                      </div>
                      <Badge
                        variant="outline"
                        className="text-[10px] uppercase tracking-wider border-zinc-200 dark:border-zinc-700"
                      >
                        Textured Pipeline
                      </Badge>
                    </div>

                    <form
                      onSubmit={handleAddPolyhavenFurniture}
                      className="space-y-4"
                    >
                      <div
                        className={`relative border-2 border-dashed rounded-xl p-5 text-center transition-all duration-200 cursor-pointer group ${
                          polyhavenZipFile
                            ? "border-green-400 bg-green-50/50 dark:bg-green-900/10 dark:border-green-600"
                            : polyhavenError
                              ? "border-rose-400 bg-rose-50/50 dark:bg-rose-900/10 dark:border-rose-600"
                              : "border-zinc-300 dark:border-zinc-700 hover:border-orange-400 dark:hover:border-orange-500 hover:bg-orange-50/30 dark:hover:bg-orange-900/5"
                        }`}
                        onClick={() => polyhavenInputRef.current?.click()}
                      >
                        <input
                          ref={polyhavenInputRef}
                          type="file"
                          className="hidden"
                          accept=".zip,application/zip,application/x-zip-compressed"
                          onChange={(e) =>
                            handlePolyhavenSelect(e.target.files?.[0] ?? null)
                          }
                        />
                        {polyhavenZipFile ? (
                          <div className="flex flex-col items-center gap-2">
                            <CheckCircle2 className="w-8 h-8 text-green-500" />
                            <p className="text-sm text-zinc-700 dark:text-zinc-300 font-medium">
                              {polyhavenZipFile.name}
                            </p>
                            <p className="text-xs text-zinc-400">
                              {(polyhavenZipFile.size / 1024 / 1024).toFixed(2)}{" "}
                              MB · Click to replace
                            </p>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-2">
                            <div className="w-11 h-11 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center group-hover:bg-orange-100 dark:group-hover:bg-orange-900/20 transition-colors">
                              <FileBox className="w-5 h-5 text-zinc-400 group-hover:text-orange-500 transition-colors" />
                            </div>
                            <p className="text-sm text-zinc-600 dark:text-zinc-400 font-medium">
                              Select Polyhaven ZIP file
                            </p>
                          </div>
                        )}
                      </div>

                      {polyhavenError && (
                        <div className="flex items-center gap-2 text-sm text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/40 rounded-lg px-3 py-2">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          {polyhavenError}
                        </div>
                      )}

                      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 items-end">
                        <div className="space-y-1.5 col-span-2 lg:col-span-1">
                          <Label className="text-xs">Label</Label>
                          <Input
                            required
                            className="h-8 text-xs"
                            value={newPolyhavenFurniture.label}
                            onChange={(e) =>
                              setNewPolyhavenFurniture((prev) => ({
                                ...prev,
                                label: e.target.value,
                              }))
                            }
                          />
                        </div>

                        <div className="space-y-1.5 col-span-2 lg:col-span-1">
                          <Label className="text-xs">Category</Label>
                          <Input
                            required
                            className="h-8 text-xs"
                            value={newPolyhavenFurniture.category}
                            onChange={(e) =>
                              setNewPolyhavenFurniture((prev) => ({
                                ...prev,
                                category: e.target.value,
                              }))
                            }
                          />
                        </div>

                        <div className="space-y-1.5 col-span-2 lg:col-span-1">
                          <Label className="text-xs">Slug</Label>
                          <Input
                            required
                            className="h-8 text-xs font-mono"
                            value={newPolyhavenFurniture.slug}
                            onChange={(e) =>
                              setNewPolyhavenFurniture((prev) => ({
                                ...prev,
                                slug: e.target.value,
                              }))
                            }
                          />
                        </div>

                        <div className="space-y-1.5">
                          <Label className="text-xs">W (cm)</Label>
                          <Input
                            type="number"
                            required
                            className="h-8 text-xs"
                            value={newPolyhavenFurniture.width}
                            onChange={(e) =>
                              setNewPolyhavenFurniture((prev) => ({
                                ...prev,
                                width: parseInt(e.target.value) || 0,
                              }))
                            }
                          />
                        </div>

                        <div className="space-y-1.5">
                          <Label className="text-xs">D (cm)</Label>
                          <Input
                            type="number"
                            required
                            className="h-8 text-xs"
                            value={newPolyhavenFurniture.depth}
                            onChange={(e) =>
                              setNewPolyhavenFurniture((prev) => ({
                                ...prev,
                                depth: parseInt(e.target.value) || 0,
                              }))
                            }
                          />
                        </div>

                        <div className="space-y-1.5">
                          <Label className="text-xs">H (cm)</Label>
                          <Input
                            type="number"
                            required
                            className="h-8 text-xs"
                            value={newPolyhavenFurniture.height}
                            onChange={(e) =>
                              setNewPolyhavenFurniture((prev) => ({
                                ...prev,
                                height: parseInt(e.target.value) || 0,
                              }))
                            }
                          />
                        </div>

                        <Button
                          type="submit"
                          disabled={polyhavenUploading || !polyhavenZipFile}
                          className="h-8 w-full col-span-2 lg:col-span-1 bg-orange-600 hover:bg-orange-700 text-white text-xs shadow-none"
                        >
                          {polyhavenUploading ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                              Uploading…
                            </>
                          ) : (
                            <>
                              <Upload className="w-3.5 h-3.5 mr-1" />
                              Add Polyhaven
                            </>
                          )}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setPolyhavenZipFile(null);
                            setPolyhavenError(null);
                            setNewPolyhavenFurniture({
                              label: "",
                              category: "",
                              slug: "",
                              width: 100,
                              depth: 100,
                              height: 100,
                            });
                            if (polyhavenInputRef.current)
                              polyhavenInputRef.current.value = "";
                          }}
                          className="h-8 w-full col-span-2 lg:col-span-1 text-xs"
                        >
                          Reset
                        </Button>
                      </div>
                    </form>
                  </motion.div>

                  {loadingFurniture ? (
                    <div className="space-y-2">
                      {[1, 2, 3, 4].map((i) => (
                        <div
                          key={i}
                          className="h-14 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 animate-pulse"
                        />
                      ))}
                    </div>
                  ) : (
                    <motion.div
                      variants={stagger}
                      className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm"
                    >
                      <div className="px-5 py-3 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50 text-xs text-zinc-500">
                        Showing {filteredFurniture.length} of {furniture.length}{" "}
                        furniture models
                      </div>
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
                            <th className="text-left py-3 px-5 font-medium text-zinc-500 text-xs uppercase tracking-wide">
                              Model
                            </th>
                            <th className="text-left py-3 px-5 font-medium text-zinc-500 text-xs uppercase tracking-wide hidden sm:table-cell">
                              Category
                            </th>
                            <th className="text-left py-3 px-5 font-medium text-zinc-500 text-xs uppercase tracking-wide hidden md:table-cell">
                              Dimensions (WxDxH)
                            </th>
                            <th className="text-left py-3 px-5 font-medium text-zinc-500 text-xs uppercase tracking-wide">
                              Status
                            </th>
                            <th className="py-3 px-5" />
                          </tr>
                        </thead>
                        <tbody>
                          {filteredFurniture.length === 0 && (
                            <tr>
                              <td
                                colSpan={5}
                                className="py-12 text-center text-zinc-400 text-sm"
                              >
                                No furniture models found.
                              </td>
                            </tr>
                          )}
                          {filteredFurniture.map((f) => (
                            <motion.tr
                              key={f._id}
                              variants={cardAnim}
                              className={`border-b border-zinc-50 dark:border-zinc-800 last:border-0 hover:bg-orange-50/30 dark:hover:bg-orange-900/5 transition-colors ${!f.isAvailable ? "opacity-60 saturate-50" : ""}`}
                            >
                              <td className="py-3 px-5">
                                <p className="font-medium text-zinc-900 dark:text-zinc-50">
                                  {f.label}
                                </p>
                                <p
                                  className="text-xs text-zinc-400 font-mono mt-0.5 truncate max-w-[200px]"
                                  title={f.file}
                                >
                                  {f.file.startsWith("http")
                                    ? f.file.split("/").pop()
                                    : `${f.file}.glb`}
                                </p>
                              </td>
                              <td className="py-3 px-5 text-zinc-500 hidden sm:table-cell">
                                <Badge
                                  variant="outline"
                                  className="font-normal text-[10px] uppercase border-zinc-200 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400 bg-white dark:bg-zinc-800"
                                >
                                  {f.category}
                                </Badge>
                              </td>
                              <td className="py-3 px-5 text-zinc-400 text-xs hidden md:table-cell tracking-wider font-mono">
                                {f.width}
                                <span className="text-zinc-300 dark:text-zinc-600 mx-0.5">
                                  ×
                                </span>
                                {f.depth}
                                <span className="text-zinc-300 dark:text-zinc-600 mx-0.5">
                                  ×
                                </span>
                                {f.height}
                              </td>
                              <td className="py-3 px-5">
                                <div className="flex items-center gap-2">
                                  <Switch
                                    checked={f.isAvailable}
                                    disabled={pendingAvailabilityToggles[f._id]}
                                    onCheckedChange={() =>
                                      toggleFurnitureAvailability(
                                        f._id,
                                        f.isAvailable,
                                      )
                                    }
                                    className="data-[state=checked]:bg-green-500"
                                  />
                                  {f.isAvailable ? (
                                    <Eye className="w-3.5 h-3.5 text-green-500" />
                                  ) : (
                                    <EyeOff className="w-3.5 h-3.5 text-zinc-400" />
                                  )}
                                </div>
                              </td>
                              <td className="py-3 px-5 text-right">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  disabled={pendingFurnitureDeletes[f._id]}
                                  onClick={() => deleteFurniture(f._id)}
                                  className="text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 h-7 w-7 p-0"
                                >
                                  {pendingFurnitureDeletes[f._id] ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  ) : (
                                    <Trash2 className="w-3.5 h-3.5" />
                                  )}
                                </Button>
                              </td>
                            </motion.tr>
                          ))}
                        </tbody>
                      </table>
                    </motion.div>
                  )}
                </motion.div>
              )}

              {/* ══ ADD DESIGNER TAB ══ */}
              {activeTab === "add-designer" && (
                <motion.div
                  variants={stagger}
                  initial="hidden"
                  animate="visible"
                  className="max-w-xl"
                >
                  <motion.h2
                    variants={fadeUp}
                    className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-5"
                  >
                    Create Designer Account
                  </motion.h2>
                  <motion.div variants={cardAnim}>
                    <Card className="border-0 bg-white dark:bg-zinc-900 shadow-sm">
                      <CardContent className="p-6">
                        <p className="text-sm text-zinc-500 mb-6">
                          Provision a new Designer account. The user will be
                          able to log in and access the Design Studio
                          immediately.
                        </p>

                        <form
                          onSubmit={handleCreateDesigner}
                          className="space-y-4"
                        >
                          <div className="space-y-1.5">
                            <Label htmlFor="dName">Full Name</Label>
                            <Input
                              id="dName"
                              required
                              placeholder="Alice Designer"
                              value={designerData.name}
                              onChange={(e) =>
                                setDesignerData({
                                  ...designerData,
                                  name: e.target.value,
                                })
                              }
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
                              onChange={(e) =>
                                setDesignerData({
                                  ...designerData,
                                  email: e.target.value,
                                })
                              }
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
          </section>
        </div>
      </div>
    </div>
  );
}
