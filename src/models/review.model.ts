import mongoose, { Schema, Model } from "mongoose";
import type { IUser,IProperty,IReview } from "../types/types.js";


const reviewsSchema: Schema<IReview> = new Schema({
    propertyId: {
        type: Schema.Types.ObjectId,
        ref: "Property",
        required: true
    },
    reviewerId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 10,
    },
    comment: {
        type: String,
        required: true
    },
    isOwner: {
        type: Boolean,
        default: false
    },
},
    { timestamps: true });

const Review: Model<IReview> = mongoose.model<IReview>("Review", reviewsSchema);
export default Review;