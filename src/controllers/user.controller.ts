import "dotenv/config";
import bcrypt from "bcrypt";
import { type IUser } from "../types/types.js";
import User from "../models/user.model.js";
import Otp from "../models/otp.model.js";
import Review from "../models/review.model.js";
import { sendMail } from "../utils/sendMail.js";
import { isInvalidObjectIds } from "../utils/idvalidation.js";
import type { Request, Response, NextFunction } from "express";
import { responseUtil, errorResponseUtil } from "../utils/respones.js";
import { CustomError } from "../utils/handler.js";
import { STATUS, ENTITY_MESSAGES } from "../config/index.js";
import logger from "../utils/logger.js";
import jwt from "jsonwebtoken";
import Property from "../models/property.model.js";
import { type IProperty } from "../types/types.js";

// -------------------- Helper -------------------- //
const generateOtp = (): number => Math.floor(100000 + Math.random() * 900000);

// -------------------- Get Current User -------------------- //
export const getUser = async (req: Request, res: Response) => {
  try {
    if (!req.user)
      throw new CustomError(ENTITY_MESSAGES.USER_NOT_FOUND, STATUS.NOT_FOUND);

    const user = await User.findById(req.user._id)
      .select("-password")
      .populate("favorites");

    logger.info(`User fetched successfully: ${req.user._id}`);
    return responseUtil(
      res,
      STATUS.SUCCESS,
      ENTITY_MESSAGES.USER_FETCHED,
      user
    );
  } catch (error) {
    logger.error("Error in getUser:", error);
    return errorResponseUtil(res, error);
  }
};

// -------------------- Get All Users -------------------- //
export const getUserAll = async (_req: Request, res: Response) => {
  try {
    const users: IUser[] = await User.find()
      .select("-password")
      .populate("favorites");
    if (!users || users.length === 0) {
      logger.warn("No users found");
      throw new CustomError(ENTITY_MESSAGES.USER_NOT_FOUND, STATUS.NOT_FOUND);
    }
    logger.info(`Fetched all users, count: ${users.length}`);
    return responseUtil(
      res,
      STATUS.SUCCESS,
      ENTITY_MESSAGES.USER_FETCHED,
      users
    );
  } catch (error) {
    logger.error("Error in getUserAll:", error);
    return errorResponseUtil(res, error);
  }
};

// -------------------- Get User By ID -------------------- //
export const getUserById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (isInvalidObjectIds([id])) {
      logger.warn("Invalid user ID format:", id);
      throw new CustomError(
        ENTITY_MESSAGES.USER_INVALID_ID,
        STATUS.BAD_REQUEST
      );
    }

    const user: IUser | null = await User.findById(id)
      .select("-password")
      .populate("favorites");
    if (!user) {
      logger.warn("User not found with ID:", id);
      throw new CustomError(ENTITY_MESSAGES.USER_NOT_FOUND, STATUS.NOT_FOUND);
    }

    return responseUtil(
      res,
      STATUS.SUCCESS,
      ENTITY_MESSAGES.USER_FETCHED,
      user
    );
  } catch (error) {
    logger.error("Error in getUserById:", error);
    return errorResponseUtil(res, error);
  }
};

// -------------------- Get All Users -------------------- //
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = (req.query.search as string) || "";

    const filter = {
      $or: [
        { username: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ],
    };

    const users = await User.find(filter)
      .skip((page - 1) * limit)
      .limit(limit)
      .select("-password")
      .populate("favorites");

    const total = await User.countDocuments(filter);

    return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.USER_FETCHED, {
      users,
      total,
      page,
      limit,
    });
  } catch (err) {
    logger.error("Error in getAllUsers:", err);
    return errorResponseUtil(res, err);
  }
};

// -------------------- Update User -------------------- //
export const updateUser = async (req: Request, res: Response) => {
  try {
    const userId = req.params.id;
    const update: Partial<IUser> = req.body;

    logger.info(`Update request for user ID: ${userId}`);

    if (isInvalidObjectIds([userId])) {
      logger.warn("Invalid user ID format:", userId);
      throw new CustomError(
        ENTITY_MESSAGES.USER_INVALID_ID,
        STATUS.BAD_REQUEST
      );
    }

    const user: IUser | null = await User.findByIdAndUpdate(userId, update, {
      new: true,
    }).select("-password");
    if (!user) {
      logger.warn("User not found with ID:", userId);
      throw new CustomError(ENTITY_MESSAGES.USER_NOT_FOUND, STATUS.NOT_FOUND);
    }
    logger.info(`User ID: ${userId} updated successfully`);
    return responseUtil(
      res,
      STATUS.SUCCESS,
      ENTITY_MESSAGES.USER_UPDATED,
      user
    );
  } catch (error) {
    // console.log("Authorization header:", req.headers.authorization);
    // console.log("Cookies token:", req.cookies?.token);
    logger.error("Error updating user", { error });
    return errorResponseUtil(res, error);
  }
};

// -------------------- Add Property to Favorites -------------------- //
export const addFavorite = async (req: Request, res: Response) => {
  try {
    if (!req.user)
      throw new CustomError(
        ENTITY_MESSAGES.USER_UNAUTHORIZED,
        STATUS.UNAUTHORIZED
      );

    const { propertyId } = req.body as { propertyId: string };
    if (!propertyId)
      throw new CustomError(
        ENTITY_MESSAGES.PROPERTY_ID_IS_REQUIRED,
        STATUS.BAD_REQUEST
      );

    const user = await User.findById(req.user._id);
    if (!user)
      throw new CustomError(ENTITY_MESSAGES.USER_NOT_FOUND, STATUS.NOT_FOUND);

    user.favorites = user.favorites || [];
    if (!user.favorites.includes(propertyId)) user.favorites.push(propertyId);

    await user.save();
    const populatedUser = await user.populate("favorites");

    logger.info(
      `Property ${propertyId} added to favorites for user ${req.user._id}`
    );
    return responseUtil(
      res,
      STATUS.SUCCESS,
      ENTITY_MESSAGES.PROPERTY_ADDED_TO_FAVORITES,
      populatedUser.favorites
    );
  } catch (error) {
    logger.error("Error in addFavorite:", error);
    return errorResponseUtil(res, error);
  }
};

// -------------------- Remove Property from Favorites -------------------- //
export const removeFavorite = async (req: Request, res: Response) => {
  try {
    if (!req.user)
      throw new CustomError(
        ENTITY_MESSAGES.USER_UNAUTHORIZED,
        STATUS.UNAUTHORIZED
      );

    const { propertyId } = req.body as { propertyId: string };
    if (!propertyId)
      throw new CustomError(ENTITY_MESSAGES.PROPERTY_ID_IS_REQUIRED, STATUS.BAD_REQUEST);

    const user = await User.findById(req.user._id);
    if (!user)
      throw new CustomError(ENTITY_MESSAGES.USER_NOT_FOUND, STATUS.NOT_FOUND);

    user.favorites = (user.favorites || []).filter(
      (id) => id.toString() !== propertyId
    );
    await user.save();

    const populatedUser = await user.populate("favorites");
    logger.info(
      `Property ${propertyId} removed from favorites for user ${req.user._id}`
    );
    return responseUtil(
      res,
      STATUS.SUCCESS,
      ENTITY_MESSAGES.PROPERTY_REMOVED_FROM_FAVORITES,
      populatedUser.favorites
    );
  } catch (error) {
    logger.error("Error in removeFavorite:", error);
    return errorResponseUtil(res, error);
  }
};

// -------------------- Get User Favorites -------------------- //
export const getFavorites = async (req: Request, res: Response) => {
  try {
    if (!req.user)
      throw new CustomError(
        ENTITY_MESSAGES.USER_UNAUTHORIZED,
        STATUS.UNAUTHORIZED
      );

    const user = await User.findById(req.user._id)
      .populate({
        path: "favorites",
        select: "title price address profileImage isApproved location",
      })
      .select("favorites");

    if (!user)
      throw new CustomError(ENTITY_MESSAGES.USER_NOT_FOUND, STATUS.NOT_FOUND);

    logger.info(`Fetched favorites for user ${req.user._id}`);

    return responseUtil(
      res,
      STATUS.SUCCESS,
      ENTITY_MESSAGES.USER_FAVORITES_FETCHED,
      user.favorites
    );
  } catch (error) {
    logger.error("Error in getFavorites:", error);
    return errorResponseUtil(res, error);
  }
};

// -------------------- Delete User -------------------- //
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const userId = req.params.id;
    if (isInvalidObjectIds([userId])) {
      logger.warn("Invalid user ID format:", userId);
      throw new CustomError(
        ENTITY_MESSAGES.USER_INVALID_ID,
        STATUS.BAD_REQUEST
      );
    }

    const user: IUser | null = await User.findById(userId);
    if (!user) {
      logger.warn(ENTITY_MESSAGES.USER_NOT_FOUND_WITH_ID, userId);
      throw new CustomError(ENTITY_MESSAGES.USER_NOT_FOUND, STATUS.NOT_FOUND);
    }
    await User.findByIdAndDelete(userId);
    logger.info(`User ID: ${userId} deleted successfully`);
    return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.USER_DELETED);
  } catch (error) {
    logger.error("Error deleting user", { error });
    return errorResponseUtil(res, error);
  }
};

// -------------------- Get User Profile -------------------- //
export const getUserProfile = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      logger.warn(ENTITY_MESSAGES.UNAUTHORIZED_ACCESS);
      throw new CustomError(
        ENTITY_MESSAGES.USER_UNAUTHORIZED,
        STATUS.UNAUTHORIZED
      );
    }
    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
      logger.warn("User not found in getUserProfile:", req.user._id);
      throw new CustomError(ENTITY_MESSAGES.USER_NOT_FOUND, STATUS.NOT_FOUND);
    }

    const totalReview = await Review.countDocuments({ reviewerId: user._id });
    const uniqueProperties = await Review.distinct("propertyId", {
      reviewerId: user._id,
    });
    const twelveHoursAgo = new Date(Date.now() - 12 * 60 * 60 * 1000);
    const reviewLast12Hours = await Review.countDocuments({
      reviewerId: user._id,
      createdAt: { $gte: twelveHoursAgo },
    });
    logger.info(`User profile fetched successfully: ${user._id}`);
    return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.USER_FETCHED, {
      ...user.toObject(),
      totalReview,
      propertiesReviewed: uniqueProperties.length,
      reviewLast12Hours,
    });
  } catch (error) {
    logger.error("Error in getUserProfile:", error);
    return errorResponseUtil(res, error);
  }
};

// -------------------- Send Email OTP -------------------- //
export const sendEmailOtp = async (req: Request, res: Response) => {
  try {
    if (!req.user?.email) {
      logger.warn(ENTITY_MESSAGES.USER_EMAIL_NOT_FOUND_IN_SEND_EMAIL_OTP);
      throw new CustomError(
        ENTITY_MESSAGES.USER_EMAIL_NOT_FOUND,
        STATUS.BAD_REQUEST
      );
    }

    const otp = generateOtp();

    await Otp.findOneAndUpdate(
      { email: req.user.email, purpose: "emailVerification" },
      {
        otp,
        userId: req.user._id,
        email: req.user.email,
        createdAt: Date.now(),
      },
      { upsert: true, new: true }
    );

    const sent = await sendMail(
      req.user.email,
      `Your OTP is: ${otp}`,
      "Email Verification"
    );
    if (!sent) {
      logger.error(ENTITY_MESSAGES.FAILED_TO_SEND_EMAIL_OTP, req.user.email);
      throw new CustomError(
        ENTITY_MESSAGES.OTP_FAILED,
        STATUS.INTERNAL_SERVER_ERROR
      );
    }
    logger.info(ENTITY_MESSAGES.OTP_SENT_TO, req.user.email);
    return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.OTP_SENT);
  } catch (error) {
    logger.error("Error in sendEmailOtp:", error);
    return errorResponseUtil(res, error);
  }
};

// -------------------- Verify Email -------------------- //
export const verifyEmail = async (req: Request, res: Response) => {
  try {
    const { otp } = req.body;
    if (!req.user?._id) {
      logger.warn(ENTITY_MESSAGES.UNAUTHORIZED_ACCESS_TO_VERIFY_EMAIL);
      throw new CustomError(
        ENTITY_MESSAGES.USER_UNAUTHORIZED,
        STATUS.UNAUTHORIZED
      );
    }

    const record = await Otp.findOne({
      userId: req.user._id,
      purpose: "emailVerification",
    });
    if (!record) {
      logger.warn(ENTITY_MESSAGES.OTP_NOT_FOUND_OR_EXPIRED_FOR_USER, req.user._id);
      throw new CustomError(
        ENTITY_MESSAGES.OTP_NOT_FOUND_OR_EXPIRED,
        STATUS.BAD_REQUEST
      );
    }

    if (record.otp !== Number(otp)) {
      logger.warn(ENTITY_MESSAGES. OTP_INVALID_FOR_USER, req.user._id);
      throw new CustomError(ENTITY_MESSAGES.OTP_INVALID, STATUS.BAD_REQUEST);
    }

    await User.findByIdAndUpdate(req.user._id, { emailVerified: true });
    await Otp.deleteMany({
      userId: req.user._id,
      purpose: "emailVerification",
    });

    logger.info("Email verified successfully for user:", req.user._id);
    return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.EMAIL_VERIFIED);
  } catch (error) {
    logger.error("Error in verifyEmail:", error);
    return errorResponseUtil(res, error);
  }
};

// -------------------- Send Reset Password Email -------------------- //
export const sendResetPasswordEmail = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    if (!email) {
      throw new CustomError(
        ENTITY_MESSAGES.EMAIL_IS_REQUIRED,
        STATUS.BAD_REQUEST
      );
    }

    const user = await User.findOne({ email });
    if (!user) {
      throw new CustomError(ENTITY_MESSAGES.USER_NOT_FOUND, STATUS.NOT_FOUND);
    }

    // Generate 4-hour JWT Reset Token
    const resetToken = jwt.sign(
      { email: user.email, id: user._id },
      process.env.JWT_SECRET!,
      { expiresIn: "4h" }
    );

    const link = `${process.env.CLIENT_BASE_URL}/reset-password?token=${resetToken}`;

    const sent = await sendMail(
      email,
      `Click the link to reset your password: ${link}`,
      "Reset Password"
    );

    if (!sent) {
      throw new CustomError(
        ENTITY_MESSAGES.PASSWORD_RESET_FAILED,
        STATUS.INTERNAL_SERVER_ERROR
      );
    }

    return responseUtil(
      res,
      STATUS.SUCCESS,
      ENTITY_MESSAGES.PASSWORD_RESET_EMAIL_SENT
    );
  } catch (error) {
    return errorResponseUtil(res, error);
  }
};

// -------------------- Reset Password -------------------- //

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      throw new CustomError(
        ENTITY_MESSAGES.EMAIL_TOKEN_PASSWORD_REQUIRED,
        STATUS.BAD_REQUEST
      );
    }

    // Verify JWT token
    let decoded: any;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET!);
    } catch (err) {
      throw new CustomError(
        "Invalid or expired reset token",
        STATUS.UNAUTHORIZED
      );
    }

    const { email } = decoded;

    // Verify email from token exists in DB
    const user = await User.findOne({ email });
    if (!user) {
      throw new CustomError("No user found for this email", STATUS.NOT_FOUND);
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 10);

    await User.findOneAndUpdate({ email }, { password: hashedPassword });

    return responseUtil(
      res,
      STATUS.SUCCESS,
      ENTITY_MESSAGES.PASSWORD_UPDATE_SUCCESS,
      { email }
    );
  } catch (error) {
    return errorResponseUtil(res, error);
  }
};


// export const updateOwnerAvailability = async (req: Request, res: Response) => {
//   try {
//     const user = req.user as IUser;

//     if (!user) {
//       throw new CustomError("Unauthorized", 401);
//     }

//     if (user.role !== "owner") {
//       throw new CustomError("Only owners can update availability", 403);
//     }

//     const { availability,filed } = req.body;

//     if (!availability || !Array.isArray(availability)) {
//       throw new CustomError("Invalid availability format", 400);
//     }

//     const owner = await User.findById(user._id);
//     if (!owner) {
//       throw new CustomError("Owner not found", 404);
//     }

//     owner.availability = availability;


//     await owner.save();

//     return responseUtil(res, 200, "Availability updated successfully", owner.availability);
//   } catch (error) {
//     return errorResponseUtil(res, error);
//   }
// };


export const updateOwnerAvailability = async (req: Request, res: Response) => {
  try {
    const user = req.user as IUser;

    if (user.role !== "owner") {
      throw new CustomError("Unauthorized", 401);
    }

    const { availability, alwaysAvailable } = req.body;

    console.log("availability =============> ", availability);

    if (!Array.isArray(availability)) {
      console.log("availability =========>", availability);
      throw new CustomError("Invalid availability format", 400);
    }

    const owner = await User.findById(user._id);
    if (!owner) throw new CustomError("Owner not found", 404);

    owner.alwaysAvailable = !!alwaysAvailable;
    owner.availability = availability;

    await owner.save();

    return responseUtil(res, 200, "Availability updated", {
      alwaysAvailable: owner.alwaysAvailable,
      availability: owner.availability,
    });
  } catch (error) {
    return errorResponseUtil(res, error);
  }
};


