// import type { Request, Response } from "express";
// import mongoose from "mongoose";
// import Inquiry from "../models/inquiries.model.js";
// import Property from "../models/property.model.js";
// import { type IUser } from "../models/user.model.js";
import mongoose from "mongoose";
import Inquiry from "../models/inquiries.model.js";
import Property from "../models/property.model.js";
import User from "../models/user.model.js";
import {} from "../types/types.js";
import { CustomError } from "../utils/handler.js";
import { STATUS, ENTITY_MESSAGES } from "../config/index.js";
import { responseUtil, errorResponseUtil } from "../utils/respones.js";
import logger from "../utils/logger.js";
// -------------------- Send Message -------------------- //
export const sendMessage = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            logger.error("Unauthorized user tried to send a message.");
            throw new CustomError(ENTITY_MESSAGES.USER_UNAUTHORIZED, STATUS.UNAUTHORIZED);
        }
        const { from, to, propertyId, message } = req.body;
        if (![from, to, propertyId].every(id => mongoose.Types.ObjectId.isValid(id))) {
            logger.error("Invalid ObjectId(s) provided.");
            throw new CustomError(ENTITY_MESSAGES.INVALID_IDS, STATUS.BAD_REQUEST);
        }
        const newMsg = await Inquiry.create({ propertyId, from, to, message });
        if (!newMsg) {
            logger.error("Failed to create a new inquiry message.");
            throw new CustomError(ENTITY_MESSAGES.FAILED_TO_SEND_INQUIRY, STATUS.BAD_REQUEST);
        }
        logger.info(`New inquiry message sent from user ${from} to user ${to} regarding property ${propertyId}.`);
        return responseUtil(res, STATUS.CREATED, ENTITY_MESSAGES.INQUIRY_SENT, newMsg);
    }
    catch (error) {
        logger.error("Error occurred while sending inquiry message:", error);
        return errorResponseUtil(res, error);
    }
};
// -------------------- Get Messages -------------------- //
export const getMessages = async (req, res) => {
    try {
        const { propertyId, from, to } = req.body;
        if (!propertyId || !from || !to) {
            logger.error("All IDs are required to fetch messages.");
            throw new CustomError(ENTITY_MESSAGES.ALL_IDS_ARE_REQUIRED, STATUS.BAD_REQUEST);
        }
        if (![propertyId, from, to].every(id => mongoose.Types.ObjectId.isValid(id))) {
            logger.error("Invalid ObjectId(s) provided.");
            throw new CustomError(ENTITY_MESSAGES.INVALID_OBJECTID, STATUS.BAD_REQUEST);
        }
        const property = await Property.findById(propertyId);
        if (!property) {
            logger.error("Property not found.");
            throw new CustomError(ENTITY_MESSAGES.PROPERTY_NOT_FOUND, STATUS.NOT_FOUND);
        }
        const chat = await Inquiry.find({
            propertyId,
            $or: [
                { from, to },
                { from: to, to: from }
            ]
        })
            .populate("from")
            .populate("to")
            .populate("propertyId");
        if (!chat || chat.length === 0) {
            logger.error("No inquiry messages found.");
            throw new CustomError(ENTITY_MESSAGES.INQUIRY_NOT_FOUND, STATUS.NOT_FOUND);
        }
        logger.info(`Inquiry messages fetched for property ${propertyId} between users ${from} and ${to}.`);
        return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.INQUIRY_FETCHED, chat);
    }
    catch (error) {
        logger.error("Error occurred while fetching inquiry messages:", error);
        return errorResponseUtil(res, error);
    }
};
// -------------------- Update Message -------------------- //
export const updateMessage = async (req, res) => {
    try {
        const user = req.user;
        if (!user)
            throw new CustomError(ENTITY_MESSAGES.USER_UNAUTHORIZED, STATUS.UNAUTHORIZED);
        const { id } = req.params;
        const { message } = req.body;
        if (!message) {
            logger.error("Message content is required for update.");
            throw new CustomError(ENTITY_MESSAGES.MESSAGE_CONTENT_IS_REQUIRED, STATUS.BAD_REQUEST);
        }
        if (!mongoose.Types.ObjectId.isValid(id)) {
            logger.error("Invalid ObjectId provided.");
            throw new CustomError(ENTITY_MESSAGES.INVALID_OBJECTID, STATUS.BAD_REQUEST);
        }
        const filter = user.role === "admin"
            ? { _id: id } // admin can update any
            : { _id: id, $or: [{ from: user._id }, { to: user._id }] };
        const updatedMessage = await Inquiry.findOneAndUpdate(filter, { message }, { new: true });
        if (!updatedMessage) {
            logger.error("Inquiry message not found.");
            throw new CustomError(ENTITY_MESSAGES.INQUIRY_NOT_FOUND, STATUS.NOT_FOUND);
        }
        logger.info(`Inquiry message ${id} updated by user ${user._id}.`);
        return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.INQUIRY_UPDATED, updatedMessage);
    }
    catch (error) {
        logger.error("Error occurred while updating inquiry message:", error);
        return errorResponseUtil(res, error);
    }
};
// -------------------- Delete Message -------------------- //
export const deleteMessage = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            logger.error("User not found.");
            throw new CustomError(ENTITY_MESSAGES.USER_UNAUTHORIZED, STATUS.UNAUTHORIZED);
        }
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            logger.error("Invalid ObjectId provided.");
            throw new CustomError(ENTITY_MESSAGES.INVALID_OBJECTID, STATUS.BAD_REQUEST);
        }
        const existingMessage = await Inquiry.findById(id);
        if (!existingMessage) {
            logger.error("Inquiry message not found.");
            throw new CustomError(ENTITY_MESSAGES.INQUIRY_NOT_FOUND, STATUS.NOT_FOUND);
        }
        if (user.role !== "admin" && existingMessage.from.toString() !== user._id.toString()) {
            logger.error("User does not have permission to delete this message.");
            throw new CustomError(ENTITY_MESSAGES.USER_FORBIDDEN, STATUS.FORBIDDEN);
        }
        await Inquiry.findByIdAndDelete(id);
        logger.info(`Inquiry message ${id} deleted by user ${user._id}.`);
        return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.INQUIRY_DELETED, existingMessage);
    }
    catch (error) {
        logger.error("Error occurred while deleting inquiry message:", error);
        return errorResponseUtil(res, error);
    }
};
//# sourceMappingURL=inquiry.controller.js.map