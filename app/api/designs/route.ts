import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/mongodb";
import Design from "@/models/Design";

export async function GET(req: Request) {
  try {
    await dbConnect();
    const url = new URL(req.url);
    const publishedOnly = url.searchParams.get("published");

    // If requesting public gallery
    if (publishedOnly === "true") {
      const publicDesigns = await Design.find({ isPublished: true })
        .populate("userId", "name")
        .sort({ updatedAt: -1 });
      return NextResponse.json(publicDesigns);
    }

    // Otherwise require auth
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const designs = await Design.find({ userId: (session.user as any).id }).sort({ updatedAt: -1 });
    return NextResponse.json(designs);
  } catch (error) {
    console.error("GET Designs error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const body = await req.json();

    const newDesign = await Design.create({
      userId: (session.user as any).id,
      name: body.name || "Untitled Room",
      roomConfig: body.roomConfig,
      furnitureLayout: body.furniture || [],
      thumbnail: body.thumbnail || "",
      isPublished: body.isPublished || false,
    });

    return NextResponse.json(newDesign, { status: 201 });
  } catch (error) {
    console.error("POST Design error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
