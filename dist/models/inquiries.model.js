import mongoose, { Schema, Model } from "mongoose";
const inquirySchema = new Schema({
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
const inquiry = mongoose.model("Inquiry", inquirySchema);
export default inquiry;
//# sourceMappingURL=inquiries.model.js.map