import mongoose, { Schema, Model } from "mongoose";

import type { IUser,IProperty,IWishlist } from "../types/types.js";

const wishlistSchema: Schema<IWishlist> = new Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    propertyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Property",
        required: true
    }
}, { timestamps: true });

const Wishlist: Model<IWishlist> = mongoose.model<IWishlist>("Wishlist", wishlistSchema);

export default Wishlist;
