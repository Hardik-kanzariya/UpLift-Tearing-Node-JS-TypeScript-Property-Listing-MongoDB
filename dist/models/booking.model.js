import mongoose, { Schema } from "mongoose";
const bookingSchema = new Schema({
    buyerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    serviceId: { type: Schema.Types.ObjectId, ref: "Service", required: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    message: { type: String },
}, { timestamps: true });
export default mongoose.model("Booking", bookingSchema);
//# sourceMappingURL=booking.model.js.map