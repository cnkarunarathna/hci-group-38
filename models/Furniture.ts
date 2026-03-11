import mongoose from 'mongoose';

const FurnitureSchema = new mongoose.Schema({
  file: { type: String, required: true },
  label: { type: String, required: true },
  category: { type: String, required: true },
  width: { type: Number, required: true },
  depth: { type: Number, required: true },
  height: { type: Number, required: true },
  isAvailable: { type: Boolean, default: true },
}, { timestamps: true });

export const Furniture = mongoose.models.Furniture || mongoose.model('Furniture', FurnitureSchema);
