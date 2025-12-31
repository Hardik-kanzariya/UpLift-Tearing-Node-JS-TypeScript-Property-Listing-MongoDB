import mongoose, { Schema, Model } from "mongoose";
const wishlistSchema = new Schema({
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
const Wishlist = mongoose.model("Wishlist", wishlistSchema);
export default Wishlist;
//# sourceMappingURL=wishlist.model.js.map