import type { Request, Response } from "express";
import User from "../models/user.model.js";
import Property from "../models/property.model.js";
import Wishlist from "../models/wishlist.model.js";
import Inquiry from "../models/inquiries.model.js";
import { responseUtil, errorResponseUtil } from "../utils/respones.js";
import { STATUS, ENTITY_MESSAGES } from "../config/index.js";
import logger from "../utils/logger.js";

// -------------------- User Analytics -------------------- //
export const userAnalytics = async (req: Request, res: Response) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true }); 
    logger.info(`Total Users: ${totalUsers}, Active Users: ${activeUsers}`);
    return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.USER_FETCHED, { totalUsers, activeUsers });
  } catch (error: any) {
    logger.error("Error occurred during user analytics:", error);
    return errorResponseUtil(res, error);
  }
};

// -------------------- Inquiry Analytics -------------------- //
export const inquiryAnalytics = async (req: Request, res: Response) => {
  try {
    const totalInquiries = await Inquiry.countDocuments();
    const recentInquiries = await Inquiry.find().sort({ createdAt: -1 }).limit(5);
    logger.info(`Total Inquiries: ${totalInquiries}, Recent Inquiries: ${recentInquiries.length}`);
    return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.INQUIRY_FETCHED, { totalInquiries, recentInquiries });
  } catch (error: any) {
    logger.error("Error occurred during inquiry analytics:", error);
    return errorResponseUtil(res, error);
  }
};

// -------------------- Properties Analytics -------------------- //
export const propertiesAnalytics = async (req: Request, res: Response) => {
  try {
    const totalProperties = await Property.countDocuments();
    const availableProperties = await Property.countDocuments({ isAvailable: true });
    logger.info(`Total Properties: ${totalProperties}, Available Properties: ${availableProperties}`);
    return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.PROPERTY_FETCHED, { totalProperties, availableProperties });
  } catch (error: any) {
    logger.error("Error occurred during property analytics:", error);
    return errorResponseUtil(res, error);
  }
};

// -------------------- Wishlist Analytics -------------------- //
export const wishlistAnalytics = async (req: Request, res: Response) => {
  try {
    const totalWishlists = await Wishlist.countDocuments();
    const mostWishlistedProperties = await Wishlist.aggregate([
      { $group: { _id: "$propertyId", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);
    logger.info(`Total Wishlists: ${totalWishlists}, Most Wishlisted Properties: ${mostWishlistedProperties.length}`);
    return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.WISHLIST_ADDED, { totalWishlists, mostWishlistedProperties });
  } catch (error: any) {
    logger.error("Error occurred during wishlist analytics:", error);
    return errorResponseUtil(res, error);
  }
};
