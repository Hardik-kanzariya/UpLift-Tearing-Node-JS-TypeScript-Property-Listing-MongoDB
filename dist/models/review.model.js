import mongoose, { Schema, Model } from "mongoose";
const reviewsSchema = new Schema({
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
}, { timestamps: true });
const Review = mongoose.model("Review", reviewsSchema);
export default Review;
//# sourceMappingURL=review.model.js.map