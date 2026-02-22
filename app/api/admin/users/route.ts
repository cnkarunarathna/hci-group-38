import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { z } from "zod";

const createDesignerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export async function POST(req: Request) {
  try {
    // 1. Verify User is Admin
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "admin") {
      return NextResponse.json(
        { message: "Unauthorized. Only admins can create designer accounts." },
        { status: 403 },
      );
    }

    const body = await req.json();
    const { name, email, password } = createDesignerSchema.parse(body);

    await dbConnect();

    // 2. Check for duplicate user
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { message: "A user with this email already exists." },
        { status: 400 },
      );
    }

    // 3. Hash Password & Create User
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "designer", // Hardcode the designer role for this specific endpoint
    });

    return NextResponse.json(
      { message: "Designer account created successfully!", userId: user._id },
      { status: 201 },
    );
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { message: (error as any).errors[0].message },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { message: "An error occurred while creating the designer account." },
      { status: 500 },
    );
  }
}
