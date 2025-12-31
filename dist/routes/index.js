import express, { Router } from "express";
import authRoute from "./auth.route.js";
import userRoute from "./user.route.js";
import analyticsRoute from "./analytics.route.js";
import propertyRoute from "./property.route.js";
import inquiryRoute from "./inquiry.route.js";
import wishlistRoute from "./wishlist.route.js";
import reviewRoute from "./review.route.js";
import { ROLES } from "../constants/roles.js";
import serviceRoute from "./service.route.js";
import serviceReviewRoute from "./servicereviews.route.js";
import { verifyToken, authorizeRoles } from "../middleware/auth.utils.js";
const routes = express.Router();
routes.use("/auth", authRoute);
routes.use("/user", userRoute);
routes.use("/properties", propertyRoute);
routes.use("/inquiries", inquiryRoute);
routes.use("/wishlist", wishlistRoute);
routes.use("/analytics", verifyToken, authorizeRoles(ROLES.ADMIN, ROLES.OWNER), analyticsRoute);
routes.use("/reviews", verifyToken, reviewRoute);
// Service Routes
routes.use("/services", verifyToken, serviceRoute);
// Service Reviews
routes.use("/service-reviews", verifyToken, serviceReviewRoute);
export default routes;
//# sourceMappingURL=index.js.map