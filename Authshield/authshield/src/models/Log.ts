import mongoose, { Schema, Document, Model } from "mongoose";

export interface ILog extends Document {
  timestamp: string;
  user: string;
  ip: string;
  event_type: string;
  status: string;
  raw_message: string;
}

const LogSchema = new Schema<ILog>(
  {
    timestamp: { type: String, required: true },
    user: { type: String, required: true },
    ip: { type: String, required: true },
    event_type: { type: String, required: true, index: true },
    status: { type: String, required: true },
    raw_message: { type: String, required: true },
  },
  {
    // No extra timestamps — we use our own `timestamp` field
    timestamps: false,
  }
);

// Compound index for efficient querying by event type + time
LogSchema.index({ event_type: 1, timestamp: -1 });

const Log: Model<ILog> =
  mongoose.models.Log || mongoose.model<ILog>("Log", LogSchema);

export default Log;
