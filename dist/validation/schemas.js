// import Joi from "joi";
// import { ROLES } from "../constants/roles.js";
// import type { Request, Response, NextFunction } from "express";
// import { verifyToken } from "../middleware/auth.utils.js";
// /* COMMON VALIDATOR MIDDLEWARE */
// export const validate = (schema: Joi.ObjectSchema) => {
//   return (req: Request, res: Response, next: NextFunction) => {
//     const { error, value } = schema.validate(req.body, { abortEarly: false });
//     if (error) {
//       return res.status(400).json({
//         success: false,
//         errors: error.details.map((err) => ({
//           field: err.path.join("."),
//           message: err.message,
//         })),
//       });
//     }
//     // Add typed property to request
//     (req as any).validatedData = value;
//     next();
//   };
// };
// /* USER SCHEMAS */
// export const userSignUpSchema: Joi.ObjectSchema = Joi.object({
//   username: Joi.string().min(3).max(30).required(),
//   email: Joi.string().email().required(),
//   password: Joi.string()
//     .min(6)
//     .pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)
//     .required()
//     .messages({
//       "string.pattern.base": "Password must contain at least one letter and one number",
//     }),
//   role: Joi.string().valid(ROLES.ADMIN, ROLES.OWNER, ROLES.USER).default(ROLES.USER),
// });
// export const userSignInSchema = Joi.object({
//   email: Joi.string().email().required(),
//   password: Joi.string().min(6).required(),
// });
// export const resetPasswordSchema = Joi.object({
//   token: Joi.string().custom(async (val, helpers) => {
//     try {
//       await verifyToken(val); 
//       return val;
//     } catch {
//       return helpers.error("any.invalid", { message: "Invalid JWT Token" });
//     }
//   }),
//   password: Joi.string().min(6).required(),
// });
// /* PROPERTY SCHEMA */
// export const propertySchema = Joi.object({
//   ownerId: Joi.string().required(),
//   title: Joi.string().min(3).max(100).required(),
//   description: Joi.string().min(10).max(1000).required(),
//   location: Joi.object({
//     lat: Joi.number().min(-90).max(90).required(),
//     long: Joi.number().min(-180).max(180).required(),
//   }).required(),
//   address: Joi.string().min(5).max(200).required(),
//   price: Joi.number().min(0).required(),
//   profileImage: Joi.string().required(),
//   isActive: Joi.boolean().default(true),
// });
// /* VISIBILITY SCHEMA */
// export const visibilitySchema = Joi.object({
//   id: Joi.string().min(2).required().messages({
//     "string.min": "id is required",
//     "any.required": "id is required",
//   }),
//   active: Joi.boolean().required(),
// });
// /* WISHLIST SCHEMA */
// export const wishlistSchema = Joi.object({
//   userId: Joi.string().required(),
//   propertyId: Joi.string().required(),
// });
// /* INQUIRY SCHEMA */
// export const inquirySchema = Joi.object({
//   from: Joi.string().required(),
//   to: Joi.string().disallow(Joi.ref("from")).required(),
//   propertyId: Joi.string().required(),
//   message: Joi.string().min(5).max(1000).required(),
// });
// /* OTP SCHEMA */
// export const otpSchema = Joi.object({
//   otp: Joi.string().pattern(/^[0-9]{6}$/).required(),
//   email: Joi.string().email().required(),
//   userId: Joi.string().required(),
//   purpose: Joi.string().required(),
// });
// /* REVIEW SCHEMA */
// export const reviewValidation = Joi.object({
//   propertyId: Joi.string().required().messages({
//     "string.empty": "Property ID is required",
//   }),
//   rating: Joi.number()
//     .integer()
//     .min(1)
//     .max(10)
//     .required()
//     .messages({
//       "number.base": "Rating must be a number",
//       "number.min": "Rating must be at least 1",
//       "number.max": "Rating cannot be more than 10",
//       "any.required": "Rating is required",
//     }),
//   comment: Joi.string().min(5).max(500).optional().messages({
//     "string.min": "Comment must be at least 5 characters",
//     "string.max": "Comment cannot exceed 500 characters",
//   }),
//   isOwner: Joi.boolean().default(false),
// });
import Joi from "joi";
import { ROLES } from "../constants/roles.js";
import { verifyToken } from "../middleware/auth.utils.js";
/* ---------------- COMMON VALIDATOR MIDDLEWARE ---------------- */
export const validate = (schema) => {
    return (req, res, next) => {
        const { error, value } = schema.validate(req.body, {
            abortEarly: false,
        });
        if (error) {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: error.details.map((err) => ({
                    field: err.path.join("."),
                    message: err.message,
                })),
            });
        }
        // Attach validated data to the request (type-safe cast)
        req.validatedData = value;
        next();
    };
};
/* ---------------- USER SCHEMAS ---------------- */
export const userSignUpSchema = Joi.object({
    username: Joi.string().min(3).max(30).required().messages({
        "string.empty": "Username is required",
        "string.min": "Username must be at least 3 characters",
        "string.max": "Username cannot exceed 30 characters",
    }),
    email: Joi.string().email().required().messages({
        "string.empty": "Email is required",
        "string.email": "Email must be valid",
    }),
    password: Joi.string()
        .min(6)
        .pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)
        .required()
        .messages({
        "string.empty": "Password is required",
        "string.min": "Password must be at least 6 characters",
        "string.pattern.base": "Password must contain at least one letter and one number",
    }),
    role: Joi.string()
        .valid(ROLES.ADMIN, ROLES.OWNER, ROLES.USER, ROLES.SERVICE_PROVIDER)
        .default(ROLES.USER)
        .messages({
        "any.only": "Role must be one of ADMIN, OWNER, or USER",
    }),
});
/* ---------------- USER SIGNIN SCHEMA ---------------- */
export const userSignInSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
});
/* ---------------- SERVICE SCHEMA ---------------- */
export const serviceSchema = Joi.object({
    name: Joi.string().min(3).max(100).required(),
    description: Joi.string().min(10).max(1000).optional(),
    price: Joi.number().min(0).required(),
    availability: Joi.alternatives()
        .try(
    // Case 1: Proper JSON Array
    Joi.array().items(Joi.object({
        day: Joi.string()
            .valid("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday")
            .required(),
        slots: Joi.array()
            .items(Joi.object({
            start: Joi.string().required(),
            end: Joi.string().required(),
        }))
            .min(1)
            .required()
    })), 
    // Case 2: Form-data / urlencoded string JSON
    Joi.string().custom((value, helpers) => {
        try {
            const parsed = JSON.parse(value);
            if (!Array.isArray(parsed)) {
                return helpers.error("any.invalid");
            }
            return parsed;
        }
        catch {
            return helpers.error("any.invalid");
        }
    }))
        .required()
        .messages({
        "any.required": "Availability is required",
        "any.invalid": "Invalid availability format",
    })
});
/* ---------------- AVAILABILITY SCHEMA ---------------- */
export const availabilitySchema = Joi.object({
    availability: Joi.alternatives()
        .try(Joi.array().items(Joi.object({
        day: Joi.string()
            .valid("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday")
            .required(),
        slots: Joi.array()
            .items(Joi.object({
            start: Joi.string().required(),
            end: Joi.string().required(),
        }))
            .required()
    })), 
    // Allow JSON string and parse it
    Joi.string().custom((value, helpers) => {
        try {
            const parsed = JSON.parse(value);
            return parsed; // return parsed array
        }
        catch {
            return helpers.error("any.invalid");
        }
    }))
        .required()
});
/* ---------------- Service REVIEW SCHEMA ---------------- */
export const ServiceReviewSchema = Joi.object({
    reviewBy: Joi.string()
        .regex(/^[0-9a-fA-F]{24}$/)
        .required()
        .messages({
        "string.pattern.base": "Invalid reviewBy user ID",
        "any.required": "Reviewer ID is required",
    }),
    serviceProviderId: Joi.string()
        .regex(/^[0-9a-fA-F]{24}$/)
        .required()
        .messages({
        "string.pattern.base": "Invalid serviceProviderId",
        "any.required": "Service provider ID is required",
    }),
    ratings: Joi.number()
        .integer()
        .min(1)
        .max(5)
        .required()
        .messages({
        "number.base": "Ratings must be a number between 1 and 5",
        "number.min": "Ratings must be at least 1",
        "number.max": "Ratings cannot exceed 5",
        "any.required": "Ratings are required",
    }),
    message: Joi.string()
        .min(3)
        .max(1000)
        .required()
        .messages({
        "string.min": "Message must be at least 3 characters long",
        "string.max": "Message cannot exceed 1000 characters",
        "any.required": "Message is required",
    }),
});
/* ---------------- BOOKING SCHEMA ---------------- */
export const bookServiceSchema = Joi.object({
    propertyId: Joi.string()
        .regex(/^[0-9a-fA-F]{24}$/)
        .required()
        .messages({ "string.pattern.base": "Invalid propertyId" }),
    date: Joi.date().iso().required(), // ISO date
    time: Joi.string()
        .pattern(/^([0-1]\d|2[0-3]):([0-5]\d)$/) // HH:mm format
        .required()
        .messages({ "string.pattern.base": "Time must be in HH:mm format" }),
    message: Joi.string().max(500).optional(),
    userId: Joi.string()
        .regex(/^[0-9a-fA-F]{24}$/)
        .required()
        .messages({ "string.pattern.base": "Invalid userId" }),
});
// ---------------- BOOK APPOINTMENT SCHEMA ---------------- //
export const bookAppointmentSchema = Joi.object({
    propertyId: Joi.string()
        .regex(/^[0-9a-fA-F]{24}$/)
        .required()
        .messages({
        "string.pattern.base": "Invalid propertyId"
    }),
    day: Joi.string()
        .valid("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday")
        .required()
        .messages({
        "any.only": "Invalid day selected"
    }),
    slot: Joi.string()
        .required()
        .messages({
        "string.pattern.base": "Slot is required"
    }),
});
/* ---------------- RESET PASSWORD SCHEMA ---------------- */
export const resetPasswordSchema = Joi.object({
    token: Joi.string()
        .required()
        .custom(async (val, helpers) => {
        try {
            await verifyToken(val);
            return val;
        }
        catch {
            return helpers.error("any.invalid", { message: "Invalid or expired token" });
        }
    }),
    password: Joi.string().min(6).required(),
});
/* ---------------- PROPERTY SCHEMA ---------------- */
export const propertySchema = Joi.object({
    ownerId: Joi.string().required(),
    title: Joi.string().min(3).max(100).required(),
    description: Joi.string().min(10).max(1000).required(),
    location: Joi.object({
        lat: Joi.number().min(-90).max(90).required(),
        long: Joi.number().min(-180).max(180).required(),
    }).required(),
    address: Joi.string().min(5).max(200).required(),
    price: Joi.number().min(0).required(),
    profileImage: Joi.string().uri().optional(),
    isActive: Joi.boolean().default(true),
});
/* ---------------- VISIBILITY SCHEMA ---------------- */
export const visibilitySchema = Joi.object({
    id: Joi.string().min(2).required().messages({
        "string.empty": "ID is required",
    }),
    active: Joi.boolean().required(),
});
/* ---------------- WISHLIST SCHEMA ---------------- */
export const wishlistSchema = Joi.object({
    userId: Joi.string().required(),
    propertyId: Joi.string().required(),
});
/* ---------------- INQUIRY SCHEMA ---------------- */
export const inquirySchema = Joi.object({
    from: Joi.string().required(),
    to: Joi.string().disallow(Joi.ref("from")).required(),
    propertyId: Joi.string().required(),
    message: Joi.string().min(5).max(1000).required(),
});
/* ---------------- OTP SCHEMA ---------------- */
export const otpSchema = Joi.object({
    otp: Joi.string()
        .pattern(/^[0-9]{6}$/)
        .required()
        .messages({
        "string.pattern.base": "OTP must be exactly 6 digits",
    }),
    email: Joi.string().email().required(),
    userId: Joi.string().required(),
    purpose: Joi.string().required(),
});
/* ---------------- REVIEW SCHEMA ---------------- */
export const reviewValidation = Joi.object({
    propertyId: Joi.string().required().messages({
        "string.empty": "Property ID is required",
    }),
    rating: Joi.number().integer().min(1).max(10).required().messages({
        "number.base": "Rating must be a number",
        "number.min": "Rating must be at least 1",
        "number.max": "Rating cannot be more than 10",
    }),
    comment: Joi.string().min(5).max(500).optional().messages({
        "string.min": "Comment must be at least 5 characters",
        "string.max": "Comment cannot exceed 500 characters",
    }),
    isOwner: Joi.boolean().default(false),
});
/* ---------------- EXPORT ALL ---------------- */
export default {
    validate,
    userSignUpSchema,
    userSignInSchema,
    resetPasswordSchema,
    propertySchema,
    visibilitySchema,
    wishlistSchema,
    inquirySchema,
    otpSchema,
    reviewValidation,
};
//# sourceMappingURL=schemas.js.map