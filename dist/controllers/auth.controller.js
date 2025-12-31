// import type { IUser } from "../types/types.js";
// import User from "../models/user.model.js";
// import bcrypt from "bcrypt"
// import { sendToken } from "../middleware/auth.utils.js";
// import type { Request, Response } from "express";
import User from "../models/user.model.js";
import bcrypt from "bcrypt";
import { sendToken } from "../middleware/auth.utils.js";
import { userSignUpSchema, userSignInSchema } from "../validation/schemas.js";
import { STATUS, ENTITY_MESSAGES } from "../config/index.js";
import { responseUtil, errorResponseUtil } from "../utils/respones.js";
import { CustomError } from "../utils/handler.js";
import logger from "../utils/logger.js";
import { ROLES } from "../constants/roles.js";
// --------------------- Register User --------------------- //
export const registerUser = async (req, res) => {
    try {
        console.log("Register Request Body:", req.body);
        const { error, value } = userSignUpSchema.validate(req.body);
        if (error) {
            logger.error("Validation error in registerUser:", error);
            throw new CustomError(ENTITY_MESSAGES.VALIDATION_ERROR, STATUS.BAD_REQUEST, error);
        }
        let user = await User.findOne({ email: value.email });
        console.log("🔍 Existing User:", user);
        if (user) {
            logger.warn("User already exists with this email:", value.email);
            throw new CustomError(ENTITY_MESSAGES.USER_ALREADY_EXISTS, STATUS.BAD_REQUEST);
        }
        const hashedPassword = await bcrypt.hash(value.password, 10);
        user = await User.create({ ...value, password: hashedPassword });
        console.log(" User Created:", user);
        logger.info("User registered successfully:", user.email);
        return responseUtil(res, STATUS.CREATED, ENTITY_MESSAGES.USER_REGISTERED, {
            id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
        });
    }
    catch (err) {
        logger.error("Error occurred during user registration:", err);
        return errorResponseUtil(res, err);
    }
};
// --------------------- Login User --------------------- //
export const loginUser = async (req, res) => {
    try {
        console.log("Login → Incoming Body:", req.body);
        const { error, value } = userSignInSchema.validate(req.body);
        if (error) {
            logger.error("Validation error in loginUser:", error);
            throw new CustomError(ENTITY_MESSAGES.VALIDATION_ERROR, STATUS.BAD_REQUEST, error);
        }
        const user = await User.findOne({ email: value.email });
        console.log("User found:", user);
        console.log("Email received:", `'${value.email}'`);
        if (!user) {
            logger.warn("Invalid email or password attempt for email:", value.email);
            throw new CustomError(ENTITY_MESSAGES.INVALID_EMAIL_OR_PASSWORD, STATUS.UNAUTHORIZED);
        }
        const isMatch = await bcrypt.compare(value.password, user.password);
        console.log("Password match:", isMatch);
        console.log(bcrypt);
        if (!isMatch) {
            console.log("Password does not match", isMatch);
            logger.warn("Invalid email or password attempt for email:", value.email);
            throw new CustomError(ENTITY_MESSAGES.INVALID_EMAIL_OR_PASSWORD, STATUS.UNAUTHORIZED);
        }
        const token = sendToken(String(user._id), res);
        logger.info("User logged in successfully:", user.email);
        return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.USER_LOGGED_IN, { token, role: user.role });
    }
    catch (err) {
        logger.error("Error occurred during user login:", err);
        return errorResponseUtil(res, err);
    }
};
// --------------------- Logout User --------------------- //
export const logoutUser = async (req, res) => {
    try {
        logger.info("User logged out successfully");
        return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.USER_LOGGED_OUT);
    }
    catch (err) {
        logger.error("Error occurred during user logout:", err);
        return errorResponseUtil(res, err);
    }
};
//# sourceMappingURL=auth.controller.js.map