import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/mongodb";
import Design from "@/models/Design";

/** GET /api/admin/designs  – all designs with owner info */
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
    }

    await dbConnect();
    const designs = await Design.find({})
      .populate("userId", "name email")
      .sort({ updatedAt: -1 })
      .lean();

    return NextResponse.json(designs);
  } catch {
    return NextResponse.json(
      { message: "Failed to fetch designs." },
      { status: 500 },
    );
  }
}

/** PATCH /api/admin/designs?id=...  – toggle isPublished */
export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ message: "Design ID required" }, { status: 400 });
    }

    const body = await req.json();
    await dbConnect();

    const design = await Design.findByIdAndUpdate(
      id,
      { isPublished: body.isPublished },
      { new: true },
    );

    if (!design) {
      return NextResponse.json({ message: "Design not found" }, { status: 404 });
    }

    return NextResponse.json(design);
  } catch {
    return NextResponse.json(
      { message: "Failed to update design." },
      { status: 500 },
    );
  }
}

/** DELETE /api/admin/designs?id=...  – hard-delete a design */
export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ message: "Design ID required" }, { status: 400 });
    }

    await dbConnect();
    const deleted = await Design.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ message: "Design not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Design deleted successfully." });
  } catch {
    return NextResponse.json(
      { message: "Failed to delete design." },
      { status: 500 },
    );
  }
}
