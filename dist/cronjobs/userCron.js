import cron from "node-cron";
import Property from "../models/property.model.js";
import Review from "../models/review.model.js";
// Cron job scheduled to run every hour at minute 0
cron.schedule("0 * * * *", async () => {
    try {
        const twelveHoursAgo = new Date(Date.now() - 12 * 60 * 60 * 1000);
        // Fetch all properties with only _id and ownerId
        const properties = await Property.find({}, "_id ownerId").exec();
        for (const property of properties) {
            const ownerReviewCount = await Review.countDocuments({
                propertyId: property._id,
                isOwner: true, // owner reviews only
                createdAt: { $gte: twelveHoursAgo },
            });
            // Count normal user reviews
            const userReviewCount = await Review.countDocuments({
                propertyId: property._id,
                isOwner: false, // user reviews
                createdAt: { $gte: twelveHoursAgo },
            });
            console.log(`Property ${property._id} - Owner Reviews: ${ownerReviewCount}, User Reviews: ${userReviewCount}`);
            // Update property with the latest counts
            await Property.findByIdAndUpdate(property._id, {
                ownerReviewCount,
                userReviewCount,
            });
        }
        console.log("Cron Job: Property review counts updated ✅");
    }
    catch (err) {
        console.error("Cron Job Error:", err.message || err);
    }
});
//# sourceMappingURL=userCron.js.map