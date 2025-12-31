import mongoose, { Schema} from "mongoose";
import type { IReviewService } from "../types/types.js";

const reviewSchema = new Schema<IReviewService>(
  {
    reviewBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    serviceProviderId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    ratings: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    message: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model<IReviewService>("ServiceReview", reviewSchema);
