import type { Request, Response } from "express";
import Service from "../models/service.model.js";
import Booking from "../models/booking.model.js";
import mongoose from "mongoose";
import type { IService, IBooking, IUser } from "../types/types.js";
import { responseUtil, errorResponseUtil } from "../utils/respones.js";
import { CustomError } from "../utils/handler.js";
import { AUTH_MESSAGES, ENTITY_MESSAGES, STATUS } from "../config/index.js";
import {
  availabilitySchema,
  bookAppointmentSchema,
  bookServiceSchema,
  serviceSchema,
  validate,
} from "../validation/schemas.js";
import logger from "../utils/logger.js";
import Property from "../models/property.model.js";
import User from "../models/user.model.js";
import { generate30MinRangeSlots } from "../utils/slots.js";
import Appointment from "../models/appointment.model.js";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);

/* -------------------- Get All Services -------------------- */
export const getAllServices = async (req: Request, res: Response) => {
  try {
    const services = await Service.find().populate(
      "serviceProviderId",
      "username email"
    );

    if (!services || services.length === 0) {
      logger.info("No services found in the database.");
      throw new CustomError(
        ENTITY_MESSAGES.SERVICE_NOT_FOUND,
        STATUS.NOT_FOUND
      );
    }

    logger.info("Fetched all services successfully.");
    return responseUtil(
      res,
      STATUS.SUCCESS,
      ENTITY_MESSAGES.ALL_SERVICES_FETCHED,
      services
    );
  } catch (error) {
    logger.error("Error occurred while fetching all services:", error);
    return errorResponseUtil(res, error);
  }
};

/* -------------------- Create Service -------------------- */
export const createService = async (req: Request, res: Response) => {
  try {
    const user = req.user as IUser;
    if (!user) {
      logger.warn("Unauthorized attempt to create a service.");
      throw new CustomError(AUTH_MESSAGES.UNAUTHORIZED, STATUS.UNAUTHORIZED);
    }

    // Validate request body
    const { error, value } = serviceSchema.validate(req.body);
    if (error) {
      logger.warn("Service creation validation failed:", error);
      throw new CustomError(
        ENTITY_MESSAGES.VALIDATION_ERROR,
        STATUS.BAD_REQUEST,
        error
      );
    }

    // Parse availability safely
    let availabilityArray: string[] = [];
    if (value.availability) {
      if (typeof value.availability === "string") {
        try {
          availabilityArray = JSON.parse(value.availability);
        } catch {
          logger.warn("Invalid availability format");
          throw new CustomError(
            "Invalid availability format",
            STATUS.BAD_REQUEST
          );
        }
      } else if (Array.isArray(value.availability)) {
        availabilityArray = value.availability;
      }
    }

    const newService = await Service.create({
      serviceProviderId: user._id,
      name: value.name,
      description: value.description,
      price: value.price,
      availability: availabilityArray,
    });

    logger.info(`Service created successfully with ID: ${newService._id}`);
    return responseUtil(
      res,
      STATUS.SUCCESS,
      ENTITY_MESSAGES.SERVICE_CREATED,
      newService
    );
  } catch (error) {
    logger.error("Error occurred while creating service:", error);
    return errorResponseUtil(res, error);
  }
};

/* -------------------- Book Service -------------------- */
export const bookService = async (req: Request, res: Response) => {
  try {
    const user = req.user as IUser;
    if (!user) {
      logger.warn("Unauthorized attempt to book a service.");
      throw new CustomError(AUTH_MESSAGES.UNAUTHORIZED, STATUS.UNAUTHORIZED);
    }

    const { error, value } = bookServiceSchema.validate(req.body);
    if (error) {
      logger.warn("Service booking validation failed:", error);
      throw new CustomError(
        ENTITY_MESSAGES.VALIDATION_ERROR,
        STATUS.BAD_REQUEST,
        error
      );
    }

    const service = await Service.findById(value.serviceId);
    if (!service) {
      logger.warn(`Service not found with ID: ${value.serviceId}`);
      throw new CustomError(
        ENTITY_MESSAGES.SERVICE_NOT_FOUND,
        STATUS.NOT_FOUND
      );
    }

    // Check if requested time exists in availability
    if (!service.availability.includes(value.time)) {
      logger.warn(
        `Requested time slot ${value.time} is not available for service ID: ${value.serviceId}`
      );
      throw new CustomError(
        ENTITY_MESSAGES.REQUESTED_TIME_SLOT_NOT_AVAILABLE,
        STATUS.BAD_REQUEST
      );
    }

    // Remove booked time from availability
    service.availability = service.availability.filter(
      (slot) => slot !== value.time
    );
    await service.save();

    const booking = await Booking.create({
      buyerId: user._id,
      serviceId: value.serviceId,
      date: value.date,
      time: value.time,
      message: value.message,
    });

    logger.info(`Service booked successfully with Booking ID: ${booking._id}`);
    return responseUtil(
      res,
      STATUS.SUCCESS,
      ENTITY_MESSAGES.SERVICE_BOOKED,
      booking
    );
  } catch (error) {
    logger.error("Error occurred while booking service:", error);
    return errorResponseUtil(res, error);
  }
};

/* -------------------- Update Availability -------------------- */
export const updateAvailability = async (req: Request, res: Response) => {
  try {
    const user = req.user as IUser;
    if (!user) {
      logger.warn("Unauthorized attempt to update availability.");
      throw new CustomError(AUTH_MESSAGES.UNAUTHORIZED, STATUS.UNAUTHORIZED);
    }

    const { error, value } = availabilitySchema.validate(req.body);
    if (error) {
      logger.warn("Availability update validation failed:", error);
      throw new CustomError(
        ENTITY_MESSAGES.VALIDATION_ERROR,
        STATUS.BAD_REQUEST,
        error
      );
    }

    user.availability = value.availability;
    await user.save();

    logger.info(`Availability updated successfully for user ID: ${user._id}`);
    return responseUtil(
      res,
      STATUS.SUCCESS,
      ENTITY_MESSAGES.AVAILABILITY_UPDATED,
      user.availability
    );
  } catch (error) {
    logger.error("Error occurred while updating availability:", error);
    return errorResponseUtil(res, error);
  }
};

/* -------------------- Get Popular Services -------------------- */

export const getPopularServices = async (req: Request, res: Response) => {
  try {
    const popularServices = await Booking.aggregate([
      { $group: { _id: "$serviceId", totalBookings: { $sum: 1 } } },
      { $sort: { totalBookings: -1 } },
      { $limit: 3 },
      {
        $lookup: {
          from: "services", // collection name in MongoDB
          localField: "_id", // serviceId from Booking group
          foreignField: "_id", // _id in services collection
          as: "service",
        },
      },
      { $unwind: "$service" },
      {
        $project: {
          _id: "$service._id",
          name: "$service.name",
          description: "$service.description",
          price: "$service.price",
          totalBookings: 1,
        },
      },
    ]);

    logger.info("Fetched popular services successfully.");
    return responseUtil(
      res,
      STATUS.SUCCESS,
      ENTITY_MESSAGES.ALL_SERVICES_FETCHED,
      popularServices
    );
  } catch (error) {
    logger.error("Error occurred while fetching popular services:", error);
    return errorResponseUtil(res, error);
  }
};

/* -------------------- Book Appointment -------------------- */

export const bookAppointment = async (req: Request, res: Response) => {
  try {
    const user = req.user as IUser;

    const { error, value } = bookAppointmentSchema.validate(req.body);
    if (error) {
      throw new CustomError("Validation error", 400, error);
    }

    const { propertyId, day, slot } = value;

    if (!propertyId || !day || !slot) {
      throw new CustomError("Missing booking details", 400);
    }

    const property = await Property.findById(propertyId);
    if (!property) throw new CustomError("Property not found", 404);

    // Timezones
    const userTZ = req.query.userTZ || "Asia/Kolkata";
    const ownerTZ = "Asia/Kolkata";
    const fixedDate = dayjs().format("YYYY-MM-DD");

    // Convert USER slot → OWNER slot
    const [startUser, endUser] = slot.split(" - ");

    const ownerStart = dayjs
      .tz(`${fixedDate} ${startUser}`, "YYYY-MM-DD hh:mm A", userTZ)
      .tz(ownerTZ)
      .format("hh:mm A");

    const ownerEnd = dayjs
      .tz(`${fixedDate} ${endUser}`, "YYYY-MM-DD hh:mm A", userTZ)
      .tz(ownerTZ)
      .format("hh:mm A");

    const ownerSlot = `${ownerStart} - ${ownerEnd}`;

    console.log("User selected slot:", slot);
    console.log("Converted to owner slot:", ownerSlot);

    // Check if already booked (in owner timezone)
    const already = await Appointment.findOne({
      propertyId,
      day,
      slot: ownerSlot,
    });

    if (already) {
      throw new CustomError("Slot already booked", 400);
    }

    // Save booking (owner timezone slot)
    const appointment = await Appointment.create({
      userId: user._id,
      propertyId,
      day,
      slot: ownerSlot,
    });

    return responseUtil(res, 200, "Appointment booked successfully", appointment);

  } catch (error) {
    return errorResponseUtil(res, error);
  }
};

// -------------------- Get Availability For Property -------------------- //
export const getAvailabilityForProperty = async (req : Request , res: Response) => {
  try {
    const { propertyId } = req.params;

    const property = await Property.findById(propertyId);
    if (!property) throw new CustomError("Property not found", 404);

    const owner = await User.findById(property.ownerId);
    if (!owner) throw new CustomError("Owner not found", 404);

    if (!owner.availability || owner.availability.length === 0) {
      throw new CustomError("Owner has not set availability", 400);
    }

    const userTZ = req.query.userTZ || "Asia/Kolkata";
    const ownerTZ = "Asia/Kolkata";

    const bookings = await Appointment.find({ propertyId });

    const response = owner.availability.map((dayObj) => {
      let ranges: string[] = [];
      // console.log("RESPONSE SO FAR: ", response);
      // console.log("owner availability ============> ",owner.availability);
      // console.log("OWNER AVAILABILITY DAY OBJ =====> ", dayObj);

      // 1) Generate OWNER timezone ranges
      dayObj.slots.forEach((slot) => {
        ranges.push(...generate30MinRangeSlots(slot.start, slot.end, ownerTZ));
      });

      // 2) Remove booked (owner timezone)
      const booked = bookings
        .filter((b) => b.day === dayObj.day)
        .map((b) => b.slot);

      const available = ranges.filter((r) => !booked.includes(r));

      // 3) Convert to USER timezone
      const fixedDate = dayjs().format("YYYY-MM-DD");

      const finalSlots = available.map((range) => {
        const [s, e] = range.split(" - ");

        const startUser = dayjs
          .tz(`${fixedDate} ${s}`, "YYYY-MM-DD hh:mm A", ownerTZ)
          .tz(userTZ)
          .format("hh:mm A");

        const endUser = dayjs
          .tz(`${fixedDate} ${e}`, "YYYY-MM-DD hh:mm A", ownerTZ)
          .tz(userTZ)
          .format("hh:mm A");

        return `${startUser} - ${endUser}`;
      });

      return {
        day: dayObj.day,
        slots: finalSlots,
      };
    });

    return responseUtil(res, 200, "Availability loaded", response);
  } catch (error) {
    return errorResponseUtil(res, error);
  }
};

// -------------------- Get My Appointments -------------------- //

export const getUserAppointments = async (req: Request, res: Response) => {
  try {
    const user = req.user;

    if (!user) {
      throw new CustomError("Unauthorized", 401);
    }

    // Fetch appointments of logged-in user
    const appointments = await Appointment.find({ userId: user._id })
       .populate({
        path: "propertyId",
        select: "title address profileImage price ownerId",
        populate: {
          path: "ownerId",
          select: "username email profileImage",
        },
      })
      .sort({ createdAt: -1 });

    return responseUtil(res, 200, "User appointments loaded", appointments);
  } catch (error) {
    return errorResponseUtil(res, error);
  }
};
