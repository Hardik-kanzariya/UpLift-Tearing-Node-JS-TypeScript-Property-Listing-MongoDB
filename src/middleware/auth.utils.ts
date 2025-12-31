import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import type { IUser } from "../types/types.js";
import { MESSAGES, STATUS } from "../config/index.js";
import { responseUtil } from "../utils/respones.js";

// Extend Request type to include user
declare module "express-serve-static-core" {
  interface Request {
    user?: IUser;
  }
}

// 1 Create JWT token
export const createToken = (userId: string): string => {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET not defined");
  return jwt.sign({ id: userId }, process.env.JWT_SECRET);
};

// 2 Send token in HttpOnly cookie
export const sendToken = (userId: string, res: Response): string => {
  const token = createToken(userId);
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 25 * 24 * 60 * 60 * 1000, // 25 days
  });
  return token;
};

// 3 Verify JWT token
export const verifyToken = async (reqOrToken: Request | string,res?: Response,next?: NextFunction): Promise<IUser | void> => {
  try {
    let token: string;

    console.log("running");
    

    if (typeof reqOrToken !== "string") {
      
      // Middleware usage
      const req = reqOrToken as Request;
      token = req.headers["authorization"]?.startsWith("Bearer ")
        ? req.headers["authorization"]!.split(" ")[1]
        : req.cookies?.token || "";

        // console.log("token",token);

      if (!token) {
        res!.status(403).json({ message: "No token provided" });
        return;
      }

      const payload = jwt.verify(token, process.env.JWT_SECRET!) as { id: string };
      const user = await User.findById(payload.id);
      if (!user) {
        res!.status(404).json({ message: "User not found" });
        return;
      }

      req.user = user;
      next!();
      return;
    }

    // Utility usage
    token = reqOrToken;
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as { id: string };
    const user = await User.findById(payload.id);
    if (!user) throw new Error("User not found");

    return user as IUser;
  } catch {
    if (res) {
      res.status(401).json({ message: "Invalid or expired token" });
      return;
    }
    throw new Error("Invalid or expired token");
  }
};

// 4 Role-based authorization middleware
export const authorizeRoles = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    verifyToken(req, res, () => {
      if (!req.user) {
        return responseUtil(
          res,
          STATUS.UNAUTHORIZED,
          MESSAGES.UNAUTHORIZED,
          null
        );
      }

      if (!roles.includes(req.user.role)) {
        return responseUtil(
          res,
          STATUS.UNAUTHORIZED,
          MESSAGES.UNAUTHORIZED,
          null
        );
      }

      next();
    });
  };
};


