import mongoose from "mongoose";

const FurnitureSchema = new mongoose.Schema(
  {
    file: { type: String, required: true },
    label: { type: String, required: true },
    category: { type: String, required: true },
    width: { type: Number, required: true },
    depth: { type: Number, required: true },
    height: { type: Number, required: true },
    isAvailable: { type: Boolean, default: true },
    modelPath: { type: String }, // full S3 HTTPS URL to .gltf
    textured: { type: Boolean, default: false }, // true = preserve PBR materials
  },
  { timestamps: true },
);

export const Furniture =
  mongoose.models.Furniture || mongoose.model("Furniture", FurnitureSchema);
