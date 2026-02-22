import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

// Load environment variables from .env.local
dotenv.config({ path: ".env.local" });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error(
    "Please define the MONGODB_URI environment variable inside .env.local",
  );
}

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["customer", "designer", "admin"],
      default: "customer",
    },
  },
  { timestamps: true },
);

const User = mongoose.models.User || mongoose.model("User", UserSchema);

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI as string);
    console.log("Connected to MongoDB");

    // Clear existing test users if they exist
    await User.deleteMany({
      email: {
        $in: [
          "admin@example.com",
          "designer@example.com",
          "customer@example.com",
        ],
      },
    });
    console.log("Cleared old test users.");

    // Create Admin
    const adminPassword = await bcrypt.hash("admin123", 10);
    const admin = new User({
      name: "System Admin",
      email: "admin@example.com",
      password: adminPassword,
      role: "admin",
    });

    // Create Designer
    const designerPassword = await bcrypt.hash("designer123", 10);
    const designer = new User({
      name: "Lead Designer",
      email: "designer@example.com",
      password: designerPassword,
      role: "designer",
    });

    // Create Customer
    const customerPassword = await bcrypt.hash("customer123", 10);
    const customer = new User({
      name: "Demo Customer",
      email: "customer@example.com",
      password: customerPassword,
      role: "customer",
    });

    await admin.save();
    await designer.save();
    await customer.save();

    console.log("Successfully seeded database with test users:");
    console.log("Admin: admin@example.com / admin123");
    console.log("Designer: designer@example.com / designer123");
    console.log("Customer: customer@example.com / customer123");

    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
}

seed();
