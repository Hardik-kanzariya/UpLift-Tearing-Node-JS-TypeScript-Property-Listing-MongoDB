// import type { Request, Response } from "express";
// import User, { type IUser } from "../models/user.model.js";
// import Property, { type IProperty } from "../models/property.model.js";
// import Review, { type IReview } from "../models/review.model.js";
// import mongoose from "mongoose";
import Review from "../models/review.model.js";
import Property from "../models/property.model.js";
import User from "../models/user.model.js";
import { responseUtil, errorResponseUtil } from "../utils/respones.js";
import { STATUS, ENTITY_MESSAGES } from "../config/index.js";
import logger from "../utils/logger.js";
import mongoose from "mongoose";
// -------------------- Create Review -------------------- //
export const createReview = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            logger.error("User not authenticated");
            throw new Error("User not authenticated");
        }
        const { propertyId, rating, comment } = req.body;
        const review = await Review.create({
            reviewerId: user._id,
            propertyId,
            rating,
            comment,
        });
        logger.info(`Review created with ID: ${review._id}`);
        return responseUtil(res, STATUS.CREATED, ENTITY_MESSAGES.REVIEW_ADDED, review);
    }
    catch (error) {
        logger.error("Error occurred while creating review:", error);
        return errorResponseUtil(res, error);
    }
};
// -------------------- Get Reviews By Property -------------------- //
export const getReviewsById = async (req, res) => {
    try {
        const { id } = req.params;
        const reviews = await Review.find({ propertyId: id }).populate("reviewerId", "-password");
        if (!reviews || reviews.length === 0) {
            logger.error(`No reviews found for property ID: ${id}`);
            return responseUtil(res, STATUS.NOT_FOUND, ENTITY_MESSAGES.REVIEW_NOT_FOUND);
        }
        logger.info(`Fetched ${reviews.length} reviews for property ID: ${id}`);
        return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.REVIEW_ADDED, reviews);
    }
    catch (error) {
        logger.error("Error occurred while fetching reviews:", error);
        return errorResponseUtil(res, error);
    }
};
// -------------------- Update Review -------------------- //
export const updateReviewsById = async (req, res) => {
    try {
        const user = req.user;
        const { id } = req.params;
        const { rating, comment } = req.body;
        const updatedReview = await Review.findOneAndUpdate({ _id: id, reviewerId: user._id }, { rating, comment }, { new: true });
        if (!updatedReview) {
            logger.error(`Review not found or not authorized for ID: ${id}`);
            return responseUtil(res, STATUS.NOT_FOUND, ENTITY_MESSAGES.REVIEW_NOT_FOUND);
        }
        logger.info(`Review updated with ID: ${id}`);
        return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.INQUIRY_UPDATED, updatedReview);
    }
    catch (error) {
        logger.error("Error occurred while updating review:", error);
        return errorResponseUtil(res, error);
    }
};
// -------------------- Delete Review -------------------- //
export const deleteReviewById = async (req, res) => {
    try {
        const user = req.user;
        const { id } = req.params;
        const deletedReview = await Review.findOneAndDelete({ _id: id, reviewerId: user._id });
        if (!deletedReview) {
            logger.error(`Review not found or not authorized for ID: ${id}`);
            return responseUtil(res, STATUS.NOT_FOUND, ENTITY_MESSAGES.REVIEW_NOT_FOUND);
        }
        logger.info(`Review deleted with ID: ${id}`);
        return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.REVIEW_DELETED, deletedReview);
    }
    catch (error) {
        logger.error("Error occurred while deleting review:", error);
        return errorResponseUtil(res, error);
    }
};
// -------------------- Get Review Stats -------------------- //
export const getReviewStats = async (req, res) => {
    try {
        const { id } = req.params;
        // console.log("📌 Fetching stats for:", id);
        const stats = await Review.aggregate([
            {
                $match: {
                    propertyId: new mongoose.Types.ObjectId(id),
                },
            },
            {
                $group: {
                    _id: "$propertyId",
                    averageRating: { $avg: "$rating" },
                    totalReviews: { $sum: 1 },
                },
            },
        ]);
        // console.log("📊 Stats:", stats);
        return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.REVIEW_ADDED, stats[0] || { averageRating: 0, totalReviews: 0 });
    }
    catch (error) {
        return errorResponseUtil(res, error);
    }
};
//# sourceMappingURL=review.controller.js.map