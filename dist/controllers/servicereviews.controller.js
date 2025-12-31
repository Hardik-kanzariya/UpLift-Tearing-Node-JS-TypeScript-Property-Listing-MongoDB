import { ServiceReviewSchema } from "../validation/schemas.js";
import { CustomError } from "../utils/handler.js";
import { responseUtil, errorResponseUtil } from "../utils/respones.js";
import { STATUS, ENTITY_MESSAGES } from "../config/index.js";
import ServiceReviews from "../models/ServiceReviews.model.js";
import logger from "../utils/logger.js";
/* -------------------- Create Review -------------------- */
export const createReview = async (req, res) => {
    try {
        const { error, value } = ServiceReviewSchema.validate(req.body);
        if (error) {
            logger.error(`Validation Error: ${error.message}`);
            throw new CustomError(ENTITY_MESSAGES.VALIDATION_ERROR, STATUS.BAD_REQUEST, error);
        }
        const newReview = await ServiceReviews.create(value);
        logger.info(`Review created successfully with ID: ${newReview._id}`);
        return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.REVIEW_ADDED, newReview);
    }
    catch (error) {
        logger.error("Error occurred while creating review:", error);
        return errorResponseUtil(res, error);
    }
};
/* -------------------- Get All Reviews -------------------- */
export const getAllReviews = async (req, res) => {
    try {
        const reviews = await ServiceReviews.find()
            .populate("reviewBy", "username email")
            .populate("serviceProviderId", "username email");
        if (!reviews.length) {
            logger.warn("No reviews found.");
            throw new CustomError(ENTITY_MESSAGES.SERVICE_REVIEWS_NOT_FOUND, STATUS.NOT_FOUND);
        }
        logger.info(`Fetched ${reviews.length} reviews.`);
        return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.ALL_SERVICE_REVIEWS_FETCHED, reviews);
    }
    catch (error) {
        logger.error("Error occurred while fetching all reviews:", error);
        return errorResponseUtil(res, error);
    }
};
/* -------------------- Get Reviews by Service Provider -------------------- */
export const getReviewsByServiceProvider = async (req, res) => {
    try {
        const { serviceProviderId } = req.params;
        const reviews = await ServiceReviews.find({ serviceProviderId })
            .populate("reviewBy", "username email")
            .sort({ createdAt: -1 });
        if (!reviews.length) {
            logger.warn(`No reviews found for service provider ID: ${serviceProviderId}`);
            throw new CustomError(ENTITY_MESSAGES.SERVICE_REVIEWS_NOT_FOUND, STATUS.NOT_FOUND);
        }
        // calculate average rating
        const avgRating = reviews.reduce((sum, r) => sum + (r.ratings || 0), 0) / reviews.length;
        logger.info(`Fetched ${reviews.length} reviews for service provider ID: ${serviceProviderId}`);
        return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.SERVICE_REVIEWS_FETCHED, {
            averageRating: avgRating.toFixed(1),
            totalReviews: reviews.length,
            reviews,
        });
    }
    catch (error) {
        logger.error("Error occurred while fetching reviews by service provider:", error);
        return errorResponseUtil(res, error);
    }
};
//# sourceMappingURL=servicereviews.controller.js.map