import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import dbConnect from "@/lib/mongodb";
import Design from "@/models/Design";

// POST saves a new design
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { name, description, roomConfig, furniture, thumbnail } = body;

    if (!name || !roomConfig) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    await dbConnect();

    const newDesign = await Design.create({
      userId: (session.user as any).id,
      name,
      description,
      roomConfig,
      furniture,
      thumbnail
    });

    return NextResponse.json(newDesign, { status: 201 });
  } catch (error) {
    console.error("Save design error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

// GET lists user designs
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    // Fetch designs but omit large arrays for the listing response
    const designs = await Design.find({ userId: (session.user as any).id })
      .select("-roomConfig -furniture")
      .sort({ updatedAt: -1 });

    return NextResponse.json(designs, { status: 200 });
  } catch (error) {
    console.error("Fetch designs error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
