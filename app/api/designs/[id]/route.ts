import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/mongodb";
import Design from "@/models/Design";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await dbConnect();
    const design = await Design.findById(id).populate("userId", "name");

    if (!design) {
      return NextResponse.json({ message: "Design not found" }, { status: 404 });
    }

    return NextResponse.json(design);
  } catch (error) {
    console.error("GET Design Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const design = await Design.findById(id);

    if (!design) {
      return NextResponse.json({ message: "Design not found" }, { status: 404 });
    }

    if (design.userId.toString() !== (session.user as any).id) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const updates = await req.json();
    const updatedDesign = await Design.findByIdAndUpdate(id, updates, {
      new: true,
    });

    return NextResponse.json(updatedDesign);
  } catch (error) {
    console.error("PUT Design Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const design = await Design.findById(id);

    if (!design) {
      return NextResponse.json({ message: "Design not found" }, { status: 404 });
    }

    if (design.userId.toString() !== (session.user as any).id) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    await Design.findByIdAndDelete(id);
    return NextResponse.json({ message: "Design deleted successfully" });
  } catch (error) {
    console.error("DELETE Design Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
