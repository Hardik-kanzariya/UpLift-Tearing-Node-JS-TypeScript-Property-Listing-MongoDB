import mongoose, { Schema, Document, Model } from "mongoose";
import type { IProperty } from "../types/types.js";


const propertySchema: Schema<IProperty> = new Schema({
    ownerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    price: {
        type: Number,
        required: true,
    },
    location: {
        type: {
            type: String,
            enum: ["Point"],
            default: "Point",
        },
        coordinates: {
            type: [Number], // [longitude, latitude]
            required: true,
        }
    },
    isAvailable: {
        type: Boolean,
        default: true
    },
    profileImage: {
        type: String,
    },
    address: {
        type: String,
        required: true
    },
    isApproved: {
      type: Boolean,
      default: false,   // owner add → pending
    },
    serviceId: {
    type: Schema.Types.ObjectId,
    ref: "Service",
    required: false,
  },
}, { timestamps: true });

const Property: Model<IProperty> = mongoose.model<IProperty>("Property", propertySchema);

export default Property;