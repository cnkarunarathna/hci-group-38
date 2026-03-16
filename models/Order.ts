import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    designId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Design",
    },
    orderId: {
      type: String,
      required: true,
      unique: true,
    },
    paymentId: {
      type: String,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: "LKR",
    },
    status: {
      type: String,
      enum: ["pending", "success", "failed", "cancelled"],
      default: "pending",
    },
    designName: {
      type: String,
    },
    customizationSnapshot: {
      baseDesignUpdatedAt: { type: String },
      roomColors: [
        {
          roomId: { type: String },
          roomName: { type: String },
          floorColor: { type: String },
          wallColor: { type: String },
        },
      ],
      furnitureColors: [
        {
          furnitureId: { type: String },
          type: { type: String },
          color: { type: String },
          textured: { type: Boolean },
          texturePresetSlug: { type: String },
        },
      ],
    },
  },
  { timestamps: true },
);

export default mongoose.models.Order || mongoose.model("Order", OrderSchema);
