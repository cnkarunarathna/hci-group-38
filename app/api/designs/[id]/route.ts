import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/mongodb";
import Design from "@/models/Design";
import type { DoorOpening, FurnitureItem, RoomNode } from "@/store/useStore";

// Default item dimensions to allow recreation of Zustand state
const ITEM_DEFAULTS: Record<
  string,
  { width: number; depth: number; height: number }
> = {
  Chair: { width: 50, depth: 50, height: 90 },
  Table: { width: 120, depth: 80, height: 75 },
  Sofa: { width: 200, depth: 90, height: 85 },
  Bed: { width: 160, depth: 200, height: 50 },
};

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    await dbConnect();
    const design = await Design.findById(id).populate("userId", "name").lean();

    if (!design) {
      return NextResponse.json(
        { message: "Design not found" },
        { status: 404 },
      );
    }

    // Map Backend DB to flat Zustand State payload for Editor
    const mappedFurnitureLayout: FurnitureItem[] = (
      design.furnitureLayout || []
    ).map((dbItem: any) => {
      const type = dbItem.itemId || "Table";
      const defaults = ITEM_DEFAULTS[type] || {
        width: 100,
        depth: 100,
        height: 100,
      };

      return {
        id: dbItem.id || dbItem._id?.toString(),
        type: type,
        modelPath: dbItem.modelPath || undefined,
        textured: dbItem.textured ?? false,
        x: dbItem.position?.x ?? 100,
        y: dbItem.position?.z ?? 100, // Z in backend maps to Y in 2D canvas
        rotation: dbItem.rotation?.y ?? 0,
        scale: dbItem.scale?.x ?? 1,
        color: dbItem.color || "#3b82f6",
        width: dbItem.width ?? defaults.width,
        depth: dbItem.depth ?? defaults.depth,
        height: dbItem.height ?? defaults.height,
        shading: dbItem.shading || "standard",
        overrideTextures: dbItem.overrideTextures
          ? {
              diffuse: dbItem.overrideTextures.diffuse || undefined,
              normal: dbItem.overrideTextures.normal || undefined,
              arm: dbItem.overrideTextures.arm || undefined,
            }
          : undefined,
        texturePresetSlug: dbItem.texturePresetSlug || undefined,
      };
    });

    const mappedRoomConfig = {
      width: design.roomConfig?.width || 500,
      length: design.roomConfig?.length || 500,
      shape: design.roomConfig?.shape || "rectangular",
      colorScheme: design.roomConfig?.color || "#e2e8f0",
      wallColor: design.roomConfig?.wallColor || "#f1f5f9",
      shading: design.roomConfig?.shading || "standard",
    };

    const mappedRooms: RoomNode[] = (design.rooms || []).length
      ? (design.rooms || []).map((room: any) => ({
          id: room.id,
          name: room.name || "Room",
          x: room.x ?? 0,
          y: room.y ?? 0,
          width: room.width ?? mappedRoomConfig.width,
          length: room.length ?? mappedRoomConfig.length,
          shape: room.shape || "rectangular",
          colorScheme: room.colorScheme || mappedRoomConfig.colorScheme,
          wallColor: room.wallColor || mappedRoomConfig.wallColor,
          shading: room.shading || mappedRoomConfig.shading,
        }))
      : [
          {
            id: "room-1",
            name: "Room 1",
            x: 0,
            y: 0,
            width: mappedRoomConfig.width,
            length: mappedRoomConfig.length,
            shape: mappedRoomConfig.shape,
            colorScheme: mappedRoomConfig.colorScheme,
            wallColor: mappedRoomConfig.wallColor,
            shading: mappedRoomConfig.shading,
          },
        ];

    const mappedDoors: DoorOpening[] = (design.doorOpenings || []).map(
      (door: any) => ({
        id: door.id,
        roomAId: door.roomAId,
        roomBId: door.roomBId,
        orientation: door.orientation,
        x: door.x,
        y: door.y,
        width: door.width,
      }),
    );

    return NextResponse.json({
      ...design,
      roomConfig: mappedRoomConfig,
      rooms: mappedRooms,
      doorOpenings: mappedDoors,
      furnitureLayout: mappedFurnitureLayout,
    });
  } catch (error) {
    console.error("GET Design Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> },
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
      return NextResponse.json(
        { message: "Design not found" },
        { status: 404 },
      );
    }

    if (design.userId.toString() !== (session.user as any).id) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();

    // Partial updates like toggling 'isPublished' should bypass re-mapping furniture
    // if 'furniture' is not array sent from Editor.
    let updates: any = {};
    if (body.name) updates.name = body.name;
    if (body.isPublished !== undefined) updates.isPublished = body.isPublished;

    if (body.roomConfig) {
      updates.roomConfig = {
        width: body.roomConfig.width,
        length: body.roomConfig.length,
        shape: body.roomConfig.shape || "rectangular",
        color: body.roomConfig.colorScheme,
        wallColor: body.roomConfig.wallColor || "#f1f5f9",
        shading: body.roomConfig.shading || "standard",
      };
    }

    if (body.rooms) {
      updates.rooms = (body.rooms as RoomNode[]).map((room) => ({
        id: room.id,
        name: room.name,
        x: room.x,
        y: room.y,
        width: room.width,
        length: room.length,
        shape: room.shape || "rectangular",
        colorScheme: room.colorScheme,
        wallColor: room.wallColor || "#f1f5f9",
        shading: room.shading || "standard",
      }));
    }

    if (body.doors) {
      updates.doorOpenings = (body.doors as DoorOpening[]).map((door) => ({
        id: door.id,
        roomAId: door.roomAId,
        roomBId: door.roomBId,
        orientation: door.orientation,
        x: door.x,
        y: door.y,
        width: door.width,
      }));
    }

    if (body.furniture) {
      updates.furnitureLayout = body.furniture.map((item: FurnitureItem) => ({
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
      }));
    }

    const updatedDesign = await Design.findByIdAndUpdate(
      id,
      { $set: updates },
      {
        new: true,
      },
    );

    return NextResponse.json(updatedDesign);
  } catch (error) {
    console.error("PUT Design Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> },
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
      return NextResponse.json(
        { message: "Design not found" },
        { status: 404 },
      );
    }

    const sessionUserId = (session.user as any).id;
    const designUserId = design.userId.toString();
    console.log(
      "[DELETE] sessionUserId:",
      sessionUserId,
      "designUserId:",
      designUserId,
    );

    if (!sessionUserId || designUserId !== sessionUserId) {
      return NextResponse.json(
        {
          message: `Forbidden: design owned by ${designUserId}, session is ${sessionUserId}`,
        },
        { status: 403 },
      );
    }

    await Design.findByIdAndDelete(id);
    return NextResponse.json({ message: "Design deleted successfully" });
  } catch (error) {
    console.error("DELETE Design Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}
