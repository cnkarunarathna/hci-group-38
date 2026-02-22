import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import dbConnect from "@/lib/mongodb";
import Design from "@/models/Design";

export async function GET(req: Request, props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    await dbConnect();
    const design = await Design.findOne({ _id: id, userId: (session.user as any).id });
    
    if (!design) return NextResponse.json({ message: "Not found" }, { status: 404 });
    return NextResponse.json(design);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request, props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    await dbConnect();
    
    const design = await Design.findOneAndUpdate(
      { _id: id, userId: (session.user as any).id },
      { $set: body },
      { new: true }
    );
    
    if (!design) return NextResponse.json({ message: "Not found" }, { status: 404 });
    return NextResponse.json(design);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    await dbConnect();
    const design = await Design.findOneAndDelete({ _id: id, userId: (session.user as any).id });
    
    if (!design) return NextResponse.json({ message: "Not found" }, { status: 404 });
    return NextResponse.json({ message: "Design deleted" });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
