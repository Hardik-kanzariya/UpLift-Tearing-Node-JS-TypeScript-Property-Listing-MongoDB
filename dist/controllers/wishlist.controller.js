// import type { Response, Request } from "express";
// import Wishlist, { type IWishlist } from "../models/wishlist.model.js";
// import Property, { type IProperty } from "../models/property.model.js";
// import mongoose from "mongoose";
import mongoose from "mongoose";
import Wishlist from "../models/wishlist.model.js";
import Property from "../models/property.model.js";
import User from "../models/user.model.js";
import { CustomError } from "../utils/handler.js";
import { STATUS, ENTITY_MESSAGES } from "../config/index.js";
import { responseUtil, errorResponseUtil } from "../utils/respones.js";
import logger from "../utils/logger.js";
// -------------------- Add To Wishlist -------------------- //
export const addToWishlist = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            logger.warn("User not authenticated");
            throw new CustomError(ENTITY_MESSAGES.USER_UNAUTHORIZED, STATUS.UNAUTHORIZED);
        }
        const { propertyId } = req.body;
        if (!propertyId) {
            logger.warn("Property ID is required");
            throw new CustomError(ENTITY_MESSAGES.PROPERTY_ID_IS_REQUIRED, STATUS.BAD_REQUEST);
        }
        if (!mongoose.Types.ObjectId.isValid(propertyId)) {
            logger.warn("Invalid Property ID");
            throw new CustomError(ENTITY_MESSAGES.INVALID_PROPERTY_ID, STATUS.BAD_REQUEST);
        }
        const existing = await Wishlist.findOne({ userId: user._id, propertyId });
        if (existing) {
            logger.warn("Property already in wishlist");
            throw new CustomError(ENTITY_MESSAGES.PROPERTY_ALREADY_IN_WISHLIST, STATUS.BAD_REQUEST);
        }
        const newItem = await Wishlist.create({ userId: user._id, propertyId });
        logger.info("Property added to wishlist successfully");
        return responseUtil(res, STATUS.CREATED, ENTITY_MESSAGES.WISHLIST_ADDED, newItem);
    }
    catch (error) {
        logger.error("Error occurred while adding to wishlist:", error);
        return errorResponseUtil(res, error);
    }
};
// -------------------- Get Wishlist -------------------- //
export const getToWishlist = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            logger.warn("User not authenticated");
            throw new CustomError(ENTITY_MESSAGES.USER_UNAUTHORIZED, STATUS.UNAUTHORIZED);
        }
        const { page = "1", limit = "10", search = "", sortBy = "asc", priceMin = "0", priceMax } = req.query;
        const pageNum = parseInt(page, 10);
        const limitNum = parseInt(limit, 10);
        const skip = (pageNum - 1) * limitNum;
        const sortOrder = sortBy.toLowerCase() === "desc" ? -1 : 1;
        const regex = new RegExp(search, "i");
        const priceFilter = { $gte: Number(priceMin) };
        if (priceMax && priceMax !== "Infinity")
            priceFilter.$lte = Number(priceMax);
        const propertyMatch = {
            $or: [{ title: { $regex: regex } }, { description: { $regex: regex } }, { address: { $regex: regex } }],
            price: priceFilter,
        };
        const allItems = await Wishlist.find({ userId: user._id })
            .populate({ path: "propertyId", match: propertyMatch, model: Property })
            .exec();
        const filteredItems = allItems.filter(item => item.propertyId);
        if (!filteredItems.length) {
            logger.info("No wishlisted properties found");
            throw new CustomError(ENTITY_MESSAGES.NO_WISHLISTED_PROPERTIES_FOUND, STATUS.NOT_FOUND);
        }
        filteredItems.sort((a, b) => {
            const priceA = a.propertyId.price;
            const priceB = b.propertyId.price;
            return sortOrder === 1 ? priceA - priceB : priceB - priceA;
        });
        const paginatedItems = filteredItems.slice(skip, skip + limitNum);
        const totalCount = filteredItems.length;
        const totalPages = Math.ceil(totalCount / limitNum);
        logger.info("Wishlist fetched successfully");
        return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.WISHLIST_FETCHED, {
            wishlist: paginatedItems.map(item => item.toObject()),
            page: pageNum,
            limit: limitNum,
            totalCount,
            totalPages,
        });
    }
    catch (error) {
        logger.error("Error occurred while fetching wishlist:", error);
        return errorResponseUtil(res, error);
    }
};
// -------------------- Delete Wishlist -------------------- //
export const deleteToWishlist = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            logger.warn("User not authenticated");
            throw new CustomError(ENTITY_MESSAGES.USER_UNAUTHORIZED, STATUS.UNAUTHORIZED);
        }
        const isAdmin = user.role === "admin";
        const { wishlistId, propertyId } = req.body;
        let deleteItem = null;
        // Admin deletion by wishlistId
        if (isAdmin && wishlistId) {
            if (!mongoose.Types.ObjectId.isValid(wishlistId)) {
                logger.warn("Invalid wishlist ID");
                throw new CustomError(ENTITY_MESSAGES.INVALID_WISHLIST_ID, STATUS.BAD_REQUEST);
            }
            deleteItem = await Wishlist.findByIdAndDelete(wishlistId);
            if (!deleteItem) {
                logger.warn("Wishlist not found");
                throw new CustomError(ENTITY_MESSAGES.WISHLIST_REMOVED, STATUS.NOT_FOUND);
            }
        }
        // User deletion by propertyId
        else if (propertyId) {
            if (!mongoose.Types.ObjectId.isValid(propertyId)) {
                logger.warn("Invalid Property ID");
                throw new CustomError(ENTITY_MESSAGES.INVALID_PROPERTY_ID, STATUS.BAD_REQUEST);
            }
            deleteItem = await Wishlist.findOneAndDelete({ userId: user._id, propertyId });
            if (!deleteItem) {
                logger.warn("Property not found in wishlist");
                throw new CustomError(ENTITY_MESSAGES.PROPERTY_NOT_FOUND_IN_WISHLIST, STATUS.NOT_FOUND);
            }
        }
        else {
            logger.warn("Provide propertyId (user) or wishlistId (admin)");
            throw new CustomError(ENTITY_MESSAGES.PROVIDE_PROPERTY_OR_WISHLIST_ID, STATUS.BAD_REQUEST);
        }
        logger.info("Wishlist item deleted successfully");
        return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.WISHLIST_REMOVED, deleteItem);
    }
    catch (error) {
        logger.error("Error occurred while deleting wishlist item:", error);
        return errorResponseUtil(res, error);
    }
};
//# sourceMappingURL=wishlist.controller.js.map