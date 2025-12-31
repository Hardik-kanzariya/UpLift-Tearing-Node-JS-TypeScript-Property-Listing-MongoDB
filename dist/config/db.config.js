import mongoose from "mongoose";
import logger from "../utils/logger.js";
const dbconnect = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || "");
        logger.info("✅ MongoDB Connected");
    }
    catch (err) {
        logger.error("❌ MongoDB connection error:", err);
    }
};
export default dbconnect;
//# sourceMappingURL=db.config.js.map