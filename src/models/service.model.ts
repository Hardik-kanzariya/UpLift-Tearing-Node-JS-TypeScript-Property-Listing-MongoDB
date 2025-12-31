import mongoose, { Schema } from "mongoose";
import type { IService , IUser} from "../types/types.js";



const serviceSchema = new Schema<IService>(
  {
    serviceProviderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    availability: { type: [String], default: [] },
    bookingsCount: { type: Number, default: 0 },

  },
  { timestamps: true }
);

export default mongoose.model<IService>("Service", serviceSchema);
