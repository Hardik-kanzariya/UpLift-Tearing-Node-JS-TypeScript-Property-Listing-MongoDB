import mongoose, { Schema, Model } from "mongoose";
import type { IUser, IProperty, IInquiry } from "../types/types.js";




const inquirySchema: Schema<IInquiry> = new Schema({
    from: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    to: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    propertyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Property",
        required: true,
    },
    message: {
        type: String,
        required: true
    }

}, { timestamps: true });

const inquiry: Model<IInquiry> = mongoose.model<IInquiry>("Inquiry", inquirySchema)

export default inquiry;