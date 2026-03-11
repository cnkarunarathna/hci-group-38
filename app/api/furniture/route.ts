import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { Furniture } from '@/models/Furniture';

// Helper to connect to the database (since this is an API route)
const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable");
}

let cached = (global as any).mongoose;
if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

async function connectDB() {
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI as string).then((mongoose) => mongoose);
  }
  cached.conn = await cached.promise;
  return cached.conn;
}

export async function GET(req: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const availableOnly = searchParams.get('available') === 'true';

    const query = availableOnly ? { isAvailable: true } : {};
    const models = await Furniture.find(query).sort({ category: 1, label: 1 });
    
    return NextResponse.json(models);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const body = await req.json();
    
    const newModel = new Furniture(body);
    await newModel.save();
    
    return NextResponse.json(newModel, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
