// import mongoose, { Schema } from "mongoose";
// import type { IService } from "../types/types.js";
// const serviceSchema = new Schema<IService>(
//   {
//     serviceProviderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
//     name: { type: String, required: true },
//     description: { type: String },
//     price: { type: Number, required: true },
//     availability: {
//       type: [
//         {
//           day: {
//             type: String,
//             required: true,
//             enum: [
//               "Monday",
//               "Tuesday",
//               "Wednesday",
//               "Thursday",
//               "Friday",
//               "Saturday",
//               "Sunday"
//             ]
//           },
//           slots: {
//             type: [
//               {
//                 start: { type: String, required: true }, // "10:00 AM"
//                 end: { type: String, required: true }    // "08:00 PM"
//               }
//             ],
//             required: true
//           }
//         }
//       ],
//       default: []
//     },
//     bookingsCount: { type: Number, default: 0 }
//   },
//   { timestamps: true }
// );
// export default mongoose.model<IService>("Service", serviceSchema);
import mongoose, { Schema } from "mongoose";
const serviceSchema = new Schema({
    serviceProviderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    availability: { type: [String], default: [] },
    bookingsCount: { type: Number, default: 0 },
}, { timestamps: true });
export default mongoose.model("Service", serviceSchema);
//# sourceMappingURL=service.model.js.map