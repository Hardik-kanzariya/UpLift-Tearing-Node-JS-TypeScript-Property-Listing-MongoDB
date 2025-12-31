import express, { Router } from "express";
import * as analyticsController from "../controllers/analytics.controller.js";
const routes = express.Router();
routes.get("/user", analyticsController.userAnalytics);
routes.get("/inquiries", analyticsController.inquiryAnalytics);
routes.get("/properties", analyticsController.propertiesAnalytics);
routes.get("/wishlist", analyticsController.wishlistAnalytics);
export default routes;
//# sourceMappingURL=analytics.route.js.map