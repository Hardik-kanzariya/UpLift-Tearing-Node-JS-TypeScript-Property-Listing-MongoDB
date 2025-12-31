// import Property, { type IProperty } from "../models/property.model.js";
// import uploadImage from "../middleware/uploadImage.js";
// import mongoose from "mongoose";
// import type { Response, Request } from "express"
// import { type IUser } from "../models/user.model.js";
// import { title } from "process";
// // ----------------------- Create Property (Owner & Admin) ---------------- //
// export const addProperty = async (req: Request, res: Response): Promise<Response> => {
//   try {
//     const user = req.user;
//     if (!user) return res.status(401).json({ message: "Unauthorized" });
//     if (user.role !== "admin" && user.role !== "owner") {
//       return res.status(403).json({ message: "Only owners or admins can add properties" });
//     }
//     if (!req.file) {
//       return res.status(400).json({ message: "Image is required" });
//     }
//     const { title, description, address, price, lat, long } = req.body;
//     const property = await Property.create({
//       ownerId: user._id,
//       title,
//       description,
//       profileImage: req.file.path ? `/${req.file.path}` : undefined,
//       location: { type: "Point", coordinates: [parseFloat(long), parseFloat(lat)] },
//       address,
//       price: parseInt(price),
//       isAvailable: true
//     });
//     return res.status(200).json({ message: "Property Created Successfully", property });
//   } catch (error: any) {
//     console.log("Error creating property:", error);
//     return res.status(500).json({ message: error.message || " Server Error " });
//   }
// };
// // ---------------------- Update Property -------------------- //
// export const updateProperty = async (req: Request, res: Response): Promise<Response> => {
//   try {
//     const user = req.user as IUser | undefined;
//     const file = req.file as Express.Multer.File | undefined;
//     if (!user) return res.status(401).json({ message: "Unauthorized" });
//     const { title, description, price, address, long, lat } = req.body;
//     const { id } = req.params;
//     const property = await Property.findById(id);
//     if (!property) return res.status(404).json({ message: "Property not found" });
//     //  Use ownerId (not owner)
//     if (user.role !== "admin") {
//       const isOwner = user._id.toString() === property.ownerId.toString();
//       if (!isOwner) {
//         return res.status(403).json({ message: "You do not have permission to update this property" });
//       }
//     }
//     const updatedProperty = await Property.findByIdAndUpdate(
//       id,
//       {
//         title: title || property.title,
//         description: description || property.description,
//         address: address || property.address,
//         price: price ? parseFloat(price) : property.price,
//         location: {
//           type: "Point",
//           coordinates: [
//             long ? parseFloat(long) : property.location.coordinates[0],
//             lat ? parseFloat(lat) : property.location.coordinates[1],
//           ],
//         },
//         profileImage: file ? file.path : property.profileImage,
//       },
//       { new: true }
//     );
//     return res.status(200).json({ message: "Property updated successfully", property: updatedProperty });
//   } catch (error: any) {
//     console.error(error);
//     return res.status(500).json({ message: error.message || "Server Error" });
//   }
// };
// //  --------------------- Get All Properties ------------------- //
// interface GetAllPropertiesQuery {
//   page?: string;
//   limit?: string;
//   search?: string;
//   sortBy?: string;
//   priceMin?: string;
//   priceMax?: string;
// }
// export const getAllProperties = async (req: Request<{}, {}, {}, GetAllPropertiesQuery>, res: Response): Promise<Response> => {
//   try {
//     const {
//       page = "1",
//       limit = "10",
//       search = "",
//       sortBy = "asc",
//       priceMin = "0",
//       priceMax = String(Number.MAX_SAFE_INTEGER),
//     } = req.query;
//     const pageNum = parseInt(page, 10);
//     const limitNum = parseInt(limit, 10);
//     const priceMinNum = parseFloat(priceMin);
//     const priceMaxNum = parseFloat(priceMax);
//     const sortOrder = sortBy.toLowerCase() === "desc" ? -1 : 1;
//     const regex = new RegExp(search, "i");
//     const filter: any = {
//       $or: [
//         { title: { $regex: regex } },
//         { description: { $regex: regex } },
//         { address: { $regex: regex } },
//       ],
//       price: { $gte: priceMinNum, $lte: priceMaxNum },
//     };
//     const skip = (pageNum - 1) * limitNum;
//     const [properties, totalCount] = await Promise.all([
//       Property.find(filter)
//         .skip(skip)
//         .limit(limitNum)
//         .sort({ title: sortOrder })
//         .populate("ownerId", "-password"), 
//       Property.countDocuments(filter),
//     ]);
//     const totalPages = Math.ceil(totalCount / limitNum);
//     return res.status(200).json({
//       page: pageNum,
//       limit: limitNum,
//       totalPages,
//       totalCount,
//       properties,
//     });
//   } catch (error: any) {
//     console.error(error);
//     return res.status(500).json({ message: error.message || "Server Error" });
//   }
// };
// //  ---------------------------- Get Property By ID ----------------- //
// export const getPropertyById = async (req: Request, res: Response): Promise<Response> => {
//   try {
//     const { id } = req.params;
//     if (!id.match(/^[0-9a-fA-F]{24}$/)) {
//       return res.status(400).json({ message: "Invalid property ID" });
//     }
//     const property: IProperty | null = await Property.findById(id).populate('ownerId');
//     if (!property) {
//       return res.status(400).json({ message: "Property not Found " });
//     }
//     return res.status(200).json({ message: "Property Fetched Successfully", property });
//   } catch (error: any) {
//     console.log(error);
//     return res.status(500).json({ message: error.message || "Server Error" });
//   }
// };
// //  ----------------------- Delete Property ------------------------ //
// export const deleteProperty = async (req: Request, res: Response): Promise<Response> => {
//   try {
//     const { id } = req.params;
//     // Validate ID
//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return res.status(400).json({ message: "Invalid property ID" });
//     }
//     const property: IProperty | null = await Property.findById(id);
//     if (!property) {
//       return res.status(404).json({ message: "Property not found" });
//     }
//     const user = req.user;
//     if (!user) {
//       return res.status(401).json({ message: "Unauthorized" });
//     }
//     // Only admin or owner can delete
//     if (user.role !== "admin") {
//       const isOwner = user._id.toString() === property.ownerId.toString();
//       if (!isOwner) {
//         return res.status(403).json({
//           message: "You do not have permission to delete this property",
//         });
//       }
//     }
//     await Property.findByIdAndDelete(id);
//     return res.status(200).json({
//       message: "Property deleted successfully",
//       property,
//     });
//   } catch (error: any) {
//     return res.status(500).json({ message: error.message || "Server Error" });
//   }
// };
// //  ---------------------- Change Visibility ---------------------------- //
// export const changeVisibility = async (
//   req: Request,
//   res: Response
// ): Promise<Response> => {
//   try {
//     const { id, active } = req.body;
//     if (!id || active === undefined) {
//       return res.status(400).json({ message: "id and active fields are required" });
//     }
//     const property: IProperty | null = await Property.findById(id);
//     if (!property) {
//       return res.status(404).json({ message: "Property not found" });
//     }
//     const user = req.user;
//     if (!user) {
//       return res.status(401).json({ message: "Unauthorized" });
//     }
//     // Only admin or owner can change visibility
//     if (user.role !== "admin") {
//       const isOwner = user._id.toString() === property.ownerId.toString();
//       if (!isOwner) {
//         return res.status(403).json({
//           message: "You do not have permission to change visibility",
//         });
//       }
//     }
//     const updatedProperty = await Property.findByIdAndUpdate(
//       id,
//       { isAvailable: active },
//       { new: true }
//     );
//     return res.status(200).json({
//       message: "Visibility updated successfully",
//       updated: updatedProperty,
//     });
//   } catch (error: any) {
//     return res.status(500).json({ message: error.message || "Server Error" });
//   }
// };
// //  ------------------------- getAllPropertiesOfOwner -------------- //
// interface GetAllPropertiesQuery {
//   page?: string;
//   limit?: string;
//   search?: string;
//   sortBy?: string;
//   priceMin?: string;
//   priceMax?: string;
// }
// export const getAllPropertiesOfOwner = async (req: Request<{}, {}, {}, GetAllPropertiesQuery>, res: Response): Promise<Response> => {
//   try {
//     const user = req.user;
//     if (!user) return res.status(401).json({ message: "Unauthorized" });
//     const {
//       page = "1",
//       limit = "10",
//       search = "",
//       sortBy = "asc",
//       priceMin = "0",
//       priceMax = `${Number.MAX_SAFE_INTEGER}`,
//     } = req.query;
//     const pageNum = parseInt(page, 10);
//     const limitNum = parseInt(limit, 10);
//     const minPrice = parseFloat(priceMin);
//     const maxPrice = parseFloat(priceMax);
//     const sortOrder = sortBy.toLowerCase() === "desc" ? -1 : 1;
//     const regex = new RegExp(search, "i");
//     const filter: any = {
//       $or: [
//         { title: { $regex: regex } },
//         { description: { $regex: regex } },
//         { address: { $regex: regex } },
//       ],
//       price: { $gte: minPrice, $lte: maxPrice },
//     };
//     if (user.role === "owner") {
//       filter.ownerId = user._id;
//     }
//     const startIndex = (pageNum - 1) * limitNum;
//     const [properties, totalCount] = await Promise.all([
//       Property.find(filter)
//         .skip(startIndex)
//         .limit(limitNum)
//         .sort({ title: sortOrder })
//         .populate("ownerId"),
//       Property.countDocuments(filter),
//     ]);
//     const totalPages = Math.ceil(totalCount / limitNum);
//     return res.status(200).json({
//       page: pageNum,
//       limit: limitNum,
//       totalPages,
//       totalCount,
//       properties,
//     });
//   } catch (error: any) {
//     return res.status(500).json({ message: error.message || "Server Error" });
//   }
// };
import "dotenv/config";
import Property from "../models/property.model.js";
import mongoose from "mongoose";
import { responseUtil, errorResponseUtil } from "../utils/respones.js";
import { CustomError } from "../utils/handler.js";
import { STATUS, ENTITY_MESSAGES } from "../config/index.js";
import logger from "../utils/logger.js";
import User from "../models/user.model.js";
import { ROLES } from "../constants/roles.js";
// -------------------- Add Property -------------------- //
export const addProperty = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            logger.error("Unauthorized user tried to add property");
            throw new CustomError(ENTITY_MESSAGES.USER_UNAUTHORIZED, STATUS.UNAUTHORIZED);
        }
        if (![ROLES.ADMIN, ROLES.OWNER].includes(user.role)) {
            logger.error("User is not authorized to add properties");
            throw new CustomError(ENTITY_MESSAGES.ONLY_OWNERS_OR_ADMINS_CAN_ADD_PROPERTIES, STATUS.FORBIDDEN);
        }
        if (!req.file) {
            logger.error("Property image is required");
            throw new CustomError(ENTITY_MESSAGES.PROPERTY_IMAGE_REQUIRED, STATUS.BAD_REQUEST);
        }
        const { title, description, address, price, lat, long } = req.body;
        // console.log(req.file.path)
        const property = await Property.create({
            ownerId: user._id,
            title,
            description,
            profileImage: req.file
                ? `${process.env.CLIENT_BASE_URL}/uploads/${req.file.filename}`
                : undefined,
            location: { type: "Point", coordinates: [parseFloat(long), parseFloat(lat)] },
            address,
            price: parseFloat(price),
            isAvailable: true,
            serviceId: req.body.serviceId,
        });
        logger.info(`New property created by user ${user._id}`);
        return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.PROPERTY_CREATED, property);
    }
    catch (error) {
        logger.error("Error occurred while creating property:", error);
        return errorResponseUtil(res, error);
    }
};
// -------------------- Update Property -------------------- //
export const updateProperty = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            logger.error("Unauthorized user tried to update property");
            throw new CustomError(ENTITY_MESSAGES.USER_UNAUTHORIZED, STATUS.UNAUTHORIZED);
        }
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            logger.error("Invalid property ID provided for update");
            throw new CustomError(ENTITY_MESSAGES.PROPERTY_INVALID_ID, STATUS.BAD_REQUEST);
        }
        const property = await Property.findById(id);
        if (!property) {
            logger.error("Property not found");
            throw new CustomError(ENTITY_MESSAGES.PROPERTY_NOT_FOUND, STATUS.NOT_FOUND);
        }
        if (user.role !== ROLES.ADMIN && user._id.toString() !== property.ownerId.toString()) {
            logger.error("User does not have permission to update this property");
            throw new CustomError(ENTITY_MESSAGES.USER_FORBIDDEN, STATUS.FORBIDDEN);
        }
        const { title, description, address, price, lat, long } = req.body;
        const file = req.file;
        const updatedProperty = await Property.findByIdAndUpdate(id, {
            title: title || property.title,
            description: description || property.description,
            address: address || property.address,
            price: price ? parseFloat(price) : property.price,
            location: {
                type: "Point",
                coordinates: [
                    long ? parseFloat(long) : property.location.coordinates[0],
                    lat ? parseFloat(lat) : property.location.coordinates[1],
                ],
            },
            profileImage: file ? file.path : property.profileImage,
        }, { new: true });
        logger.info(`Property ${id} updated by user ${user._id}`);
        return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.PROPERTY_UPDATED, updatedProperty);
    }
    catch (error) {
        logger.error("Error occurred while updating property:", error);
        return errorResponseUtil(res, error);
    }
};
// -------------------- Get All Properties -------------------- //
export const getAllProperties = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search || "";
        // Dynamic sorting setup
        const sortBy = req.query.sortBy || "createdAt";
        const sortOrder = req.query.sortOrder?.toLowerCase() === "asc" ? 1 : -1;
        // Numeric filters
        const priceMin = isNaN(parseFloat(req.query.priceMin))
            ? 0
            : parseFloat(req.query.priceMin);
        const priceMax = isNaN(parseFloat(req.query.priceMax))
            ? Number.MAX_SAFE_INTEGER
            : parseFloat(req.query.priceMax);
        //  Search filter
        const filter = {
            price: { $gte: priceMin, $lte: priceMax },
        };
        if (search) {
            const regex = new RegExp(search, "i");
            filter.$or = [
                { title: { $regex: regex } },
                { description: { $regex: regex } },
                { address: { $regex: regex } },
            ];
        }
        const skip = (page - 1) * limit;
        // Sorting setup: alphabetic fields sorted by localeCompare
        const sortField = {};
        sortField[sortBy] = sortOrder;
        // Fetch and sort
        const [properties, totalCount] = await Promise.all([
            Property.find(filter)
                .skip(skip)
                .limit(limit)
                .sort(sortField)
                .populate("ownerId", "-password"),
            Property.countDocuments(filter),
        ]);
        // console.log([ properties, totalCount ]);
        return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.PROPERTY_FETCHED, {
            properties,
            totalCount,
            page,
            limit,
            sortBy,
            sortOrder: sortOrder === 1 ? "asc" : "desc",
        });
    }
    catch (error) {
        logger.error("Error occurred while fetching properties:", error);
        return errorResponseUtil(res, error);
    }
};
// -------------------- Get Property By ID -------------------- //
export const getPropertyById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            logger.error(`Invalid property ID: ${id}`);
            throw new CustomError(ENTITY_MESSAGES.PROPERTY_INVALID_ID, STATUS.BAD_REQUEST);
        }
        const property = await Property.findById(id).populate("ownerId");
        if (!property) {
            logger.error(`Property not found with ID: ${id}`);
            throw new CustomError(ENTITY_MESSAGES.PROPERTY_NOT_FOUND, STATUS.NOT_FOUND);
        }
        logger.info(`Fetched property by ID: ${id}`);
        return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.PROPERTY_FETCHED, property);
    }
    catch (error) {
        logger.error("Error occurred while fetching property by ID:", error);
        return errorResponseUtil(res, error);
    }
};
// -------------------- Approve Property (Admin Only) -------------------- //
export const approveProperty = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            throw new CustomError(ENTITY_MESSAGES.USER_UNAUTHORIZED, STATUS.UNAUTHORIZED);
        }
        if (user.role !== "admin") {
            throw new CustomError(ENTITY_MESSAGES.USER_FORBIDDEN, STATUS.FORBIDDEN);
        }
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new CustomError(ENTITY_MESSAGES.PROPERTY_INVALID_ID, STATUS.BAD_REQUEST);
        }
        const property = await Property.findById(id);
        if (!property) {
            throw new CustomError(ENTITY_MESSAGES.PROPERTY_NOT_FOUND, STATUS.NOT_FOUND);
        }
        // Toggle approval
        property.isApproved = !property.isApproved;
        await property.save();
        const message = property.isApproved
            ? "Property Approved Successfully"
            : "Property Marked as Pending";
        return responseUtil(res, STATUS.SUCCESS, message, property);
    }
    catch (error) {
        return errorResponseUtil(res, error);
    }
};
// -------------------- Get Provider Favorited Properties -------------------- //
export const getProviderFavoritedProperties = async (req, res) => {
    try {
        if (!req.user)
            throw new CustomError("Unauthorized", 401);
        // Only service-provider or owner
        if (![ROLES.SERVICE_PROVIDER, ROLES.OWNER].includes(req.user.role))
            throw new CustomError("Access denied", 403);
        // Find all properties of this provider
        const properties = await Property.find({ ownerId: req.user._id });
        const propertyIds = properties.map((p) => p._id);
        // Count favorites
        const users = await User.find({
            favorites: { $in: propertyIds },
        }).select("favorites");
        const result = properties.map((property) => {
            const count = users.filter((u) => u.favorites.includes(String(property._id))).length;
            return {
                ...property.toObject(),
                favoritesCount: count,
            };
        });
        return responseUtil(res, 200, "Fetched provider favorites", result);
    }
    catch (error) {
        return errorResponseUtil(res, error);
    }
};
// -------------------- Delete Property -------------------- //
export const deleteProperty = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            logger.error("Unauthorized user tried to delete property");
            throw new CustomError(ENTITY_MESSAGES.USER_UNAUTHORIZED, STATUS.UNAUTHORIZED);
        }
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            logger.error(`Invalid property ID: ${id}`);
            throw new CustomError(ENTITY_MESSAGES.PROPERTY_INVALID_ID, STATUS.BAD_REQUEST);
        }
        const property = await Property.findById(id);
        if (!property) {
            logger.error(`Property not found with ID: ${id}`);
            throw new CustomError(ENTITY_MESSAGES.PROPERTY_NOT_FOUND, STATUS.NOT_FOUND);
        }
        if (user.role !== ROLES.ADMIN && user._id.toString() !== property.ownerId.toString()) {
            logger.error("User does not have permission to delete this property");
            throw new CustomError(ENTITY_MESSAGES.USER_FORBIDDEN, STATUS.FORBIDDEN);
        }
        await Property.findByIdAndDelete(id);
        logger.info(`Property ${id} deleted by user ${user._id}`);
        return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.PROPERTY_DELETED, property);
    }
    catch (error) {
        logger.error("Error occurred while deleting property:", error);
        return errorResponseUtil(res, error);
    }
};
// -------------------- Change Visibility -------------------- //
export const changeVisibility = async (req, res) => {
    try {
        const user = req.user;
        if (!user)
            throw new CustomError(ENTITY_MESSAGES.USER_UNAUTHORIZED, STATUS.UNAUTHORIZED);
        const { id, active } = req.body;
        if (!id || active === undefined)
            throw new CustomError(ENTITY_MESSAGES.ID_AND_ACTIVE_ARE_REQUIRED, STATUS.BAD_REQUEST);
        const property = await Property.findById(id);
        if (!property)
            throw new CustomError(ENTITY_MESSAGES.PROPERTY_NOT_FOUND, STATUS.NOT_FOUND);
        if (user.role !== ROLES.ADMIN && user._id.toString() !== property.ownerId.toString()) {
            throw new CustomError(ENTITY_MESSAGES.USER_FORBIDDEN, STATUS.FORBIDDEN);
        }
        property.isAvailable = active;
        await property.save();
        return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.PROPERTY_UPDATED, property);
    }
    catch (error) {
        return errorResponseUtil(res, error);
    }
};
// -------------------- Get All Properties of Owner -------------------- //
export const getAllPropertiesOfOwner = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            logger.error("Unauthorized user tried to access properties");
            throw new CustomError(ENTITY_MESSAGES.USER_UNAUTHORIZED, STATUS.UNAUTHORIZED);
        }
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search || "";
        const priceMin = parseFloat(req.query.priceMin) || 0;
        const priceMax = parseFloat(req.query.priceMax) || Number.MAX_SAFE_INTEGER;
        const regex = new RegExp(search, "i");
        const filter = {
            $or: [
                { title: { $regex: regex } },
                { description: { $regex: regex } },
                { address: { $regex: regex } },
            ],
            price: { $gte: priceMin, $lte: priceMax },
        };
        if (user.role === "owner")
            filter.ownerId = user._id;
        const skip = (page - 1) * limit;
        const [properties, totalCount] = await Promise.all([
            Property.find(filter).skip(skip).limit(limit).populate("ownerId"),
            Property.countDocuments(filter),
        ]);
        logger.info(`Fetched properties for user ${user._id}`);
        return responseUtil(res, STATUS.SUCCESS, ENTITY_MESSAGES.PROPERTY_FETCHED, { properties, totalCount, page, limit });
    }
    catch (error) {
        logger.error("Error occurred while fetching properties of owner:", error);
        return errorResponseUtil(res, error);
    }
};
//# sourceMappingURL=property.controller.js.map