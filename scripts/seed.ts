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

const FurnitureSchema = new mongoose.Schema(
  {
    file: { type: String, required: true },
    label: { type: String, required: true },
    category: { type: String, required: true },
    width: { type: Number, required: true },
    depth: { type: Number, required: true },
    height: { type: Number, required: true },
    isAvailable: { type: Boolean, default: true },
    modelPath: { type: String },
    textured: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const Furniture =
  mongoose.models.Furniture || mongoose.model("Furniture", FurnitureSchema);

const MODELS = [
  // Beds
  {
    file: "bedBunk",
    label: "Bunk Bed",
    category: "Beds",
    width: 100,
    depth: 210,
    height: 170,
  },
  {
    file: "bedDouble",
    label: "Double Bed",
    category: "Beds",
    width: 160,
    depth: 210,
    height: 50,
  },
  {
    file: "bedSingle",
    label: "Single Bed",
    category: "Beds",
    width: 100,
    depth: 210,
    height: 50,
  },
  {
    file: "cabinetBed",
    label: "Bed Cabinet",
    category: "Beds",
    width: 50,
    depth: 40,
    height: 55,
  },
  {
    file: "cabinetBedDrawer",
    label: "Bed Cabinet w/ Drawer",
    category: "Beds",
    width: 50,
    depth: 40,
    height: 55,
  },
  {
    file: "cabinetBedDrawerTable",
    label: "Bed Drawer Table",
    category: "Beds",
    width: 60,
    depth: 40,
    height: 70,
  },
  // Benches
  {
    file: "bench",
    label: "Bench",
    category: "Benches",
    width: 130,
    depth: 40,
    height: 45,
  },
  {
    file: "benchCushion",
    label: "Bench w/ Cushion",
    category: "Benches",
    width: 130,
    depth: 40,
    height: 45,
  },
  {
    file: "benchCushionLow",
    label: "Low Bench w/ Cushion",
    category: "Benches",
    width: 130,
    depth: 40,
    height: 40,
  },
  // Bookcases
  {
    file: "bookcaseClosed",
    label: "Bookcase (Closed)",
    category: "Storage",
    width: 80,
    depth: 30,
    height: 180,
  },
  {
    file: "bookcaseClosedDoors",
    label: "Bookcase w/ Doors",
    category: "Storage",
    width: 80,
    depth: 30,
    height: 180,
  },
  {
    file: "bookcaseClosedWide",
    label: "Wide Bookcase",
    category: "Storage",
    width: 120,
    depth: 30,
    height: 180,
  },
  {
    file: "bookcaseOpen",
    label: "Bookcase (Open)",
    category: "Storage",
    width: 80,
    depth: 30,
    height: 180,
  },
  {
    file: "bookcaseOpenLow",
    label: "Low Bookcase (Open)",
    category: "Storage",
    width: 80,
    depth: 30,
    height: 100,
  },
  // Cabinets / TV
  {
    file: "cabinetTelevision",
    label: "TV Cabinet",
    category: "Storage",
    width: 130,
    depth: 40,
    height: 50,
  },
  {
    file: "cabinetTelevisionDoors",
    label: "TV Cabinet w/ Doors",
    category: "Storage",
    width: 130,
    depth: 40,
    height: 50,
  },
  // Chairs
  {
    file: "chair",
    label: "Chair",
    category: "Chairs",
    width: 50,
    depth: 50,
    height: 90,
  },
  {
    file: "chairCushion",
    label: "Chair w/ Cushion",
    category: "Chairs",
    width: 50,
    depth: 55,
    height: 90,
  },
  {
    file: "chairDesk",
    label: "Desk Chair",
    category: "Chairs",
    width: 60,
    depth: 60,
    height: 100,
  },
  {
    file: "chairModernCushion",
    label: "Modern Chair",
    category: "Chairs",
    width: 55,
    depth: 55,
    height: 85,
  },
  {
    file: "chairModernFrameCushion",
    label: "Modern Frame Chair",
    category: "Chairs",
    width: 60,
    depth: 60,
    height: 90,
  },
  {
    file: "chairRounded",
    label: "Rounded Chair",
    category: "Chairs",
    width: 55,
    depth: 55,
    height: 80,
  },
  // Coat Rack
  {
    file: "coatRack",
    label: "Coat Rack",
    category: "Storage",
    width: 40,
    depth: 40,
    height: 150,
  },
  {
    file: "coatRackStanding",
    label: "Standing Coat Rack",
    category: "Storage",
    width: 40,
    depth: 40,
    height: 170,
  },
  // Desks
  {
    file: "desk",
    label: "Desk",
    category: "Desks",
    width: 140,
    depth: 70,
    height: 75,
  },
  {
    file: "deskCorner",
    label: "Corner Desk",
    category: "Desks",
    width: 200,
    depth: 140,
    height: 75,
  },
  // Doors
  {
    file: "doorway",
    label: "Doorway",
    category: "Doors",
    width: 90,
    depth: 20,
    height: 210,
  },
  {
    file: "doorwayFront",
    label: "Doorway (Front)",
    category: "Doors",
    width: 90,
    depth: 20,
    height: 210,
  },
  // Kitchen
  {
    file: "kitchenBarEnd",
    label: "Kitchen Bar End",
    category: "Kitchen",
    width: 60,
    depth: 60,
    height: 90,
  },
  {
    file: "kitchenCabinet",
    label: "Kitchen Cabinet",
    category: "Kitchen",
    width: 60,
    depth: 60,
    height: 90,
  },
  {
    file: "kitchenStoveElectric",
    label: "Electric Stove",
    category: "Kitchen",
    width: 60,
    depth: 60,
    height: 90,
  },
  // Lounge / Sofas
  {
    file: "loungeChair",
    label: "Lounge Chair",
    category: "Sofas",
    width: 80,
    depth: 80,
    height: 90,
  },
  {
    file: "loungeChairRelax",
    label: "Relax Chair",
    category: "Sofas",
    width: 80,
    depth: 95,
    height: 100,
  },
  {
    file: "loungeDesignChair",
    label: "Design Chair",
    category: "Sofas",
    width: 75,
    depth: 75,
    height: 85,
  },
  {
    file: "loungeDesignSofa",
    label: "Design Sofa",
    category: "Sofas",
    width: 160,
    depth: 80,
    height: 85,
  },
  {
    file: "loungeDesignSofaCorner",
    label: "Corner Design Sofa",
    category: "Sofas",
    width: 230,
    depth: 170,
    height: 85,
  },
  {
    file: "loungeSofa",
    label: "Sofa",
    category: "Sofas",
    width: 200,
    depth: 90,
    height: 85,
  },
  {
    file: "loungeSofaCorner",
    label: "Corner Sofa",
    category: "Sofas",
    width: 250,
    depth: 170,
    height: 85,
  },
  {
    file: "loungeSofaLong",
    label: "Long Sofa",
    category: "Sofas",
    width: 250,
    depth: 90,
    height: 85,
  },
  {
    file: "loungeSofaOttoman",
    label: "Sofa Ottoman",
    category: "Sofas",
    width: 80,
    depth: 80,
    height: 45,
  },
  // Rugs
  {
    file: "rugDoormat",
    label: "Doormat",
    category: "Rugs",
    width: 60,
    depth: 40,
    height: 2,
  },
  {
    file: "rugRectangle",
    label: "Rectangle Rug",
    category: "Rugs",
    width: 160,
    depth: 240,
    height: 2,
  },
  {
    file: "rugRound",
    label: "Round Rug",
    category: "Rugs",
    width: 150,
    depth: 150,
    height: 2,
  },
  {
    file: "rugRounded",
    label: "Rounded Rug",
    category: "Rugs",
    width: 160,
    depth: 240,
    height: 2,
  },
  {
    file: "rugSquare",
    label: "Square Rug",
    category: "Rugs",
    width: 150,
    depth: 150,
    height: 2,
  },
  // Stairs
  {
    file: "stairs",
    label: "Stairs",
    category: "Stairs",
    width: 100,
    depth: 200,
    height: 250,
  },
  {
    file: "stairsCorner",
    label: "Corner Stairs",
    category: "Stairs",
    width: 200,
    depth: 200,
    height: 250,
  },
  {
    file: "stairsOpen",
    label: "Open Stairs",
    category: "Stairs",
    width: 100,
    depth: 200,
    height: 250,
  },
  {
    file: "stairsOpenSingle",
    label: "Open Single Stairs",
    category: "Stairs",
    width: 100,
    depth: 200,
    height: 250,
  },
  // Stools
  {
    file: "stoolBar",
    label: "Bar Stool",
    category: "Chairs",
    width: 40,
    depth: 40,
    height: 75,
  },
  {
    file: "stoolBarSquare",
    label: "Square Bar Stool",
    category: "Chairs",
    width: 40,
    depth: 40,
    height: 75,
  },
  // Tables
  {
    file: "table",
    label: "Table",
    category: "Tables",
    width: 120,
    depth: 80,
    height: 75,
  },
  {
    file: "tableCloth",
    label: "Table w/ Cloth",
    category: "Tables",
    width: 120,
    depth: 80,
    height: 75,
  },
  {
    file: "tableCoffee",
    label: "Coffee Table",
    category: "Tables",
    width: 110,
    depth: 60,
    height: 45,
  },
  {
    file: "tableCoffeeGlass",
    label: "Glass Coffee Table",
    category: "Tables",
    width: 110,
    depth: 60,
    height: 45,
  },
  {
    file: "tableCoffeeGlassSquare",
    label: "Square Glass Coffee",
    category: "Tables",
    width: 70,
    depth: 70,
    height: 45,
  },
  {
    file: "tableCoffeeSquare",
    label: "Square Coffee Table",
    category: "Tables",
    width: 70,
    depth: 70,
    height: 45,
  },
  {
    file: "tableCross",
    label: "Cross Table",
    category: "Tables",
    width: 120,
    depth: 80,
    height: 75,
  },
  {
    file: "tableCrossCloth",
    label: "Cross Table w/ Cloth",
    category: "Tables",
    width: 120,
    depth: 80,
    height: 75,
  },
  {
    file: "tableGlass",
    label: "Glass Table",
    category: "Tables",
    width: 120,
    depth: 80,
    height: 75,
  },
  {
    file: "tableRound",
    label: "Round Table",
    category: "Tables",
    width: 100,
    depth: 100,
    height: 75,
  },

  // ─── Polyhaven realistic models (stored on S3) ────────────────────────────
  {
    file: "sofa_01",
    label: "Fabric Sofa",
    category: "Sofas",
    width: 157,
    depth: 66,
    height: 80,
    modelPath:
      "https://hci-group-38.s3.ap-southeast-1.amazonaws.com/models/sofa_01/Sofa_01_1k.gltf",
    textured: true,
  },
  {
    file: "chinese_tea_table",
    label: "Chinese Tea Table",
    category: "Tables",
    width: 80,
    depth: 80,
    height: 45,
    modelPath:
      "https://hci-group-38.s3.ap-southeast-1.amazonaws.com/models/chinese_tea_table/chinese_tea_table_1k.gltf",
    textured: true,
  },
  {
    file: "mid_century_lounge_chair",
    label: "Mid-Century Lounge Chair",
    category: "Chairs",
    width: 75,
    depth: 80,
    height: 85,
    modelPath:
      "https://hci-group-38.s3.ap-southeast-1.amazonaws.com/models/mid_century_lounge_chair/mid_century_lounge_chair_1k.gltf",
    textured: true,
  },
  {
    file: "modern_arm_chair_01",
    label: "Modern Arm Chair",
    category: "Chairs",
    width: 75,
    depth: 75,
    height: 95,
    modelPath:
      "https://hci-group-38.s3.ap-southeast-1.amazonaws.com/models/modern_arm_chair_01/modern_arm_chair_01_1k.gltf",
    textured: true,
  },
  {
    file: "steel_frame_shelves_03",
    label: "Steel Frame Shelves",
    category: "Storage",
    width: 90,
    depth: 40,
    height: 180,
    modelPath:
      "https://hci-group-38.s3.ap-southeast-1.amazonaws.com/models/steel_frame_shelves_03/steel_frame_shelves_03_1k.gltf",
    textured: true,
  },
  {
    file: "wooden_table_02",
    label: "Wooden Dining Table",
    category: "Tables",
    width: 160,
    depth: 85,
    height: 75,
    modelPath:
      "https://hci-group-38.s3.ap-southeast-1.amazonaws.com/models/wooden_table_02/wooden_table_02_1k.gltf",
    textured: true,
  },
];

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

    // Seed Furniture Models
    await Furniture.deleteMany({});
    console.log("Cleared old furniture models.");

    await Furniture.insertMany(
      MODELS.map((model) => ({ ...model, isAvailable: true })),
    );
    console.log(
      `Successfully seeded dataset with ${MODELS.length} furniture models.`,
    );

    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
}

seed();
