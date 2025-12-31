import mongoose, { Schema } from "mongoose";
const appointmentSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    propertyId: { type: Schema.Types.ObjectId, ref: "Property", required: true },
    day: { type: String, required: true },
    slot: { type: String, required: true }
}, { timestamps: true });
appointmentSchema.index({ propertyId: 1, day: 1, slot: 1 }, { unique: true });
export default mongoose.model("Appointment", appointmentSchema);
//# sourceMappingURL=appointment.model.js.map