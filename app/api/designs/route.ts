import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/mongodb";
import Design from "@/models/Design";
import { FurnitureItem } from "@/store/useStore";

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

    // Map frontend flat state to backend nested expected objects
    const mappedFurniture = (body.furniture || []).map((item: FurnitureItem) => ({
      id: item.id,
      itemId: item.type,
      position: { x: item.x, y: 0, z: item.y }, // Backend z corresponds to frontend y
      rotation: { x: 0, y: item.rotation, z: 0 },
      scale: { x: item.scale, y: item.scale, z: item.scale },
      color: item.color,
    }));

    const newDesign = await Design.create({
      userId: (session.user as any).id,
      name: body.name || "Untitled Room",
      roomConfig: {
        width: body.roomConfig?.width || 500,
        length: body.roomConfig?.length || 500,
        shape: "rectangle",
        color: body.roomConfig?.colorScheme || "#ffffff"
      },
      furnitureLayout: mappedFurniture,
      thumbnail: body.thumbnail || "",
      isPublished: body.isPublished || false,
    });

    return NextResponse.json(newDesign, { status: 201 });
  } catch (error) {
    console.error("POST Design error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
