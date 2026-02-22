import mongoose, { Schema, Document } from 'mongoose';

export interface IDesign extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  roomConfig: any; // Storing the whole roomConfig object from Zustand
  furniture: any[]; // Storing the array of furniture items from Zustand
  thumbnail?: string; // Base64 or URL to a preview image
  createdAt: Date;
  updatedAt: Date;
}

const DesignSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Please provide a design name'],
    },
    description: String,
    roomConfig: {
      type: Schema.Types.Mixed,
      required: true,
    },
    furniture: {
      type: [Schema.Types.Mixed],
      default: [],
    },
    thumbnail: String,
  },
  { timestamps: true }
);

export default mongoose.models.Design || mongoose.model<IDesign>('Design', DesignSchema);
