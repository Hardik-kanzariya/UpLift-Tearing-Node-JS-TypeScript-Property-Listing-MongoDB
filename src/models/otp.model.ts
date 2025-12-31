import mongoose, { Schema, Model } from "mongoose";
import type { IUser, IOtp} from "../types/types.js";

const otpSchema: Schema<IOtp> = new Schema({
    otp: {
        type: Number,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    purpose: {
        type: String,
        enum: ["emailVerification", "resetPassword", "twoFactor"],
        required: true
    }
}, { timestamps: true });

const Otp: Model<IOtp> = mongoose.model<IOtp>("Otp", otpSchema);
export default Otp;
