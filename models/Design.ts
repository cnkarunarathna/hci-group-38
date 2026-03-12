import mongoose from "mongoose";

const DesignSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: [true, "Please provide a name for this design."],
    },
    roomConfig: {
      width: { type: Number, required: true },
      length: { type: Number, required: true },
      shape: { type: String, default: "rectangle" },
      color: { type: String, default: "#ffffff" },
      wallColor: { type: String, default: "#f1f5f9" },
      shading: { type: String, default: "standard" },
    },
    rooms: [
      {
        id: { type: String, required: true },
        name: { type: String, required: true },
        x: { type: Number, required: true },
        y: { type: Number, required: true },
        width: { type: Number, required: true },
        length: { type: Number, required: true },
        shape: { type: String, default: "rectangular" },
        colorScheme: { type: String, default: "#ffffff" },
        wallColor: { type: String, default: "#f1f5f9" },
        shading: { type: String, default: "standard" },
      },
    ],
    doorOpenings: [
      {
        id: { type: String, required: true },
        roomAId: { type: String, required: true },
        roomBId: { type: String, required: true },
        orientation: {
          type: String,
          enum: ["vertical", "horizontal"],
          required: true,
        },
        x: { type: Number, required: true },
        y: { type: Number, required: true },
        width: { type: Number, required: true },
      },
    ],
    furnitureLayout: [
      {
        id: String,
        itemId: String,
        position: { x: Number, y: Number, z: Number },
        rotation: { x: Number, y: Number, z: Number },
        scale: { x: Number, y: Number, z: Number },
        color: String,
        width: Number,
        depth: Number,
        height: Number,
        modelPath: String,
        textured: { type: Boolean, default: false },
        shading: { type: String, default: "standard" },
        overrideTextures: {
          diffuse: { type: String, default: null },
          normal: { type: String, default: null },
          arm: { type: String, default: null },
        },
        texturePresetSlug: { type: String, default: null },
      },
    ],
    thumbnail: {
      type: String,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

export default mongoose.models.Design || mongoose.model("Design", DesignSchema);
