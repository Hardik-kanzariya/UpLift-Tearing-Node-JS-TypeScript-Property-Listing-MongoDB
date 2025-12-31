import mongoose, { Schema, Model } from "mongoose";
const otpSchema = new Schema({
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
const Otp = mongoose.model("Otp", otpSchema);
export default Otp;
//# sourceMappingURL=otp.model.js.map