import mongoose, { Schema, Model } from "mongoose";
import { ROLES } from "../constants/roles.js";
const roleEnumValues = [
    ROLES.ADMIN,
    ROLES.USER,
    ROLES.OWNER,
    ROLES.SERVICE_PROVIDER,
];
const userSchema = new Schema({
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    role: { type: String, enum: roleEnumValues, default: ROLES.USER },
    services: [{ type: String }], // plumber, gardening, painting etc.
    lastReviewedAt: { type: Date, default: null },
    recentReviewCount: { type: Number, default: 0 },
    availability: {
        type: [
            {
                day: {
                    type: String,
                    required: true,
                    enum: [
                        "Monday",
                        "Tuesday",
                        "Wednesday",
                        "Thursday",
                        "Friday",
                        "Saturday",
                        "Sunday",
                    ],
                },
                slots: [
                    {
                        start: { type: String, required: true },
                        end: { type: String, required: true },
                    },
                ],
            },
        ],
        default: [],
    },
    favorites: [{ type: Schema.Types.ObjectId, ref: "Property", default: [] }],
}, { timestamps: true });
const User = mongoose.model("User", userSchema);
export default User;
//# sourceMappingURL=user.model.js.map