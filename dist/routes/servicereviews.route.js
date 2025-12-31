import express, { Router } from "express";
import * as ServiceReviewsController from "../controllers/servicereviews.controller.js";
import { authorizeRoles, verifyToken } from "../middleware/auth.utils.js";
import { ROLES } from "../constants/roles.js";
const routes = express.Router();
routes.post("/", verifyToken, authorizeRoles(ROLES.USER), ServiceReviewsController.createReview);
routes.get("/get-all", verifyToken, ServiceReviewsController.getAllReviews);
routes.get("/provider/:serviceProviderId", verifyToken, ServiceReviewsController.getReviewsByServiceProvider);
export default routes;
//# sourceMappingURL=servicereviews.route.js.map