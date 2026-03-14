import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/mongodb";
import Design from "@/models/Design";
import type { DoorOpening, FurnitureItem, RoomNode } from "@/store/useStore";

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

    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const designs = await Design.find({
      userId: (session.user as any).id,
    }).sort({ updatedAt: -1 });
    return NextResponse.json(designs);
  } catch (error) {
    console.error("GET Designs error:", error);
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

    await dbConnect();
    const body = await req.json();

    // Map frontend flat state to backend nested expected objects
    const mappedFurniture = (body.furniture || []).map(
      (item: FurnitureItem) => ({
        id: item.id,
        itemId: item.type,
        modelPath: item.modelPath,
        textured: item.textured ?? false,
        position: { x: item.x ?? 0, y: 0, z: item.y ?? 0 },
        rotation: { x: 0, y: item.rotation ?? 0, z: 0 },
        scale: { x: item.scale ?? 1, y: item.scale ?? 1, z: item.scale ?? 1 },
        color: item.color,
        width: item.width,
        depth: item.depth,
        height: item.height,
        shading: item.shading,
        overrideTextures: item.overrideTextures ?? null,
        texturePresetSlug: item.texturePresetSlug ?? null,
      }),
    );

    const mappedRooms = ((body.rooms as RoomNode[] | undefined) || []).map(
      (room) => ({
        id: room.id,
        name: room.name,
        x: room.x,
        y: room.y,
        width: room.width,
        length: room.length,
        shape: room.shape || "rectangular",
        colorScheme:
          room.colorScheme || body.roomConfig?.colorScheme || "#ffffff",
        wallColor: room.wallColor || body.roomConfig?.wallColor || "#f1f5f9",
        shading: room.shading || body.roomConfig?.shading || "standard",
      }),
    );

    const mappedDoors = ((body.doors as DoorOpening[] | undefined) || []).map(
      (door) => ({
        id: door.id,
        roomAId: door.roomAId,
        roomBId: door.roomBId,
        orientation: door.orientation,
        x: door.x,
        y: door.y,
        width: door.width,
      }),
    );

    const newDesign = await Design.create({
      userId: (session.user as any).id,
      name: body.name || "Untitled Room",
      roomConfig: {
        width: body.roomConfig?.width || 500,
        length: body.roomConfig?.length || 500,
        shape: body.roomConfig?.shape || "rectangular",
        color: body.roomConfig?.colorScheme || "#ffffff",
        wallColor: body.roomConfig?.wallColor || "#f1f5f9",
        shading: body.roomConfig?.shading || "standard",
      },
      rooms: mappedRooms,
      doorOpenings: mappedDoors,
      furnitureLayout: mappedFurniture,
      thumbnail: body.thumbnail || "",
      isPublished: body.isPublished || false,
    });

    return NextResponse.json(newDesign, { status: 201 });
  } catch (error) {
    console.error("POST Design error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}
