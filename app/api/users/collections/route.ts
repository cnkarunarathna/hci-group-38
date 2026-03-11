import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const user = await User.findById((session.user as any).id)
      .populate({
        path: "savedDesigns",
        populate: { path: "userId", select: "name" },
      })
      .lean();

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json(user.savedDesigns || []);
  } catch (error) {
    console.error("GET collections error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { designId } = await req.json();
    if (!designId) {
      return NextResponse.json(
        { message: "designId is required" },
        { status: 400 },
      );
    }

    await dbConnect();
    await User.findByIdAndUpdate((session.user as any).id, {
      $addToSet: { savedDesigns: designId },
    });

    return NextResponse.json({ message: "Design saved to collection" });
  } catch (error) {
    console.error("POST collections error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(req.url);
    const designId = url.searchParams.get("designId");
    if (!designId) {
      return NextResponse.json(
        { message: "designId is required" },
        { status: 400 },
      );
    }

    await dbConnect();
    await User.findByIdAndUpdate((session.user as any).id, {
      $pull: { savedDesigns: designId },
    });

    return NextResponse.json({ message: "Design removed from collection" });
  } catch (error) {
    console.error("DELETE collections error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}
