import type { Document } from "mongoose";
import type { ROLES } from "../constants/roles.js";
import type mongoose from "mongoose";

// User Types
export interface IUser extends Document {
  username: string;
  email: string;
  password: string;
  role: ROLES;
  services?: string[];
  availability?: {
    day: string;
    slots: { start: string; end: string;}[];
  }[];
  favorites: string[];
  lastReviewedAt?: Date | null;
  recentReviewCount: number;
  createdAt?: Date;
  updatedAt?: Date;
  alwaysAvailable: boolean;
}

// Service Types
export interface IService extends Document {
  serviceProviderId: mongoose.Types.ObjectId;
  name: string;
  description: string;
  price: number;
  availability: {
    day: string;
    slots: {
      start: string;
      end: string;
    }[];
  }[];

  bookingsCount: number;
}


// Booking Types
export interface IBooking extends Document {
  buyerId: mongoose.Types.ObjectId;
  serviceId: mongoose.Types.ObjectId;
  date: Date;
  time: string;
  message?: string;
}
// Service Review Types
export interface IReviewService extends Document {
  reviewBy: mongoose.Types.ObjectId; // User who gives review
  serviceProviderId: mongoose.Types.ObjectId; // The service provider being reviewed
  ratings: number;
  message?: string;
}

// Property Types
export interface IProperty extends Document {
    ownerId: mongoose.Types.ObjectId,
    serviceId?: mongoose.Types.ObjectId;
    title: String;
    description: String;
    price: number;
    location: { type: "Point"; coordinates: [number, number]; };
    isAvailable: boolean;
    profileImage?: string;
    // favorites?: mongoose.Types.ObjectId[];
    address: string;
    createdAt?: Date;
    updatedAt?: Date;
    isApproved: boolean;
};

// Inquiry Types
export interface IInquiry extends Document {
    from: mongoose.Types.ObjectId;
    to: mongoose.Types.ObjectId;
    propertyId: mongoose.Types.ObjectId;
    message: string;
    createdAt?: Date;
    updatedAt?: Date;

};

// Review Types
export interface IReview extends Document {
    propertyId: IProperty["_id"];
    reviewerId: IUser["_id"];
    rating: number;
    comment?: string;
    isOwner: boolean;
    createdAt?: Date;
    updatedAt?: Date;
};

// Wishlist Types
export interface IWishlist extends Document {
    userId: mongoose.Types.ObjectId,
    propertyId: mongoose.Types.ObjectId
};

// Otp Types
export interface IOtp extends Document {
    otp: number;
    email: string;
    userId: IUser["_id"];
    purpose: "emailVerification" | "resetPassword" | "twoFactor";
    createdAt?: Date;
    updatedAt?: Date;
}


interface SlotRange {
  start: string;
  end: string;
}

interface DayAvailability {
  day: string;
  slots: SlotRange[];
}
