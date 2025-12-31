import express, { Router } from "express";
import { verifyToken } from "../middleware/auth.utils.js";
import { validate, reviewValidation } from "../validation/schemas.js";
import * as reviewController from "../controllers/review.controller.js";
const routes = express.Router();
routes.post("/", verifyToken, validate(reviewValidation), reviewController.createReview);
routes.get('/stats/:id', verifyToken, reviewController.getReviewStats);
routes.get('/:id', verifyToken, reviewController.getReviewsById);
routes.put("/:id", verifyToken, validate(reviewValidation), reviewController.updateReviewsById);
routes.delete("/:id", verifyToken, reviewController.deleteReviewById);
export default routes;
//# sourceMappingURL=review.route.js.map