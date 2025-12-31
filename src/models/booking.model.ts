import mongoose, { Schema } from "mongoose";
import type { IBooking } from "../types/types.js";

const bookingSchema = new Schema<IBooking>(
  {
    buyerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    serviceId: { type: Schema.Types.ObjectId, ref: "Service", required: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    message: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model<IBooking>("Booking", bookingSchema);
