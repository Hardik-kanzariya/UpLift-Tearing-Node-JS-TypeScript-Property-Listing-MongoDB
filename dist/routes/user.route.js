import express, { Router } from "express";
import * as userController from "../controllers/user.controller.js";
import { authorizeRoles, verifyToken } from "../middleware/auth.utils.js";
import { ROLES } from "../constants/roles.js";
const routes = express.Router();
// User routes
routes.get("/get-all", userController.getUserAll);
routes.get("/", verifyToken, userController.getUser);
routes.get("/get/:id", verifyToken, userController.getUserById);
routes.get("/all", authorizeRoles(ROLES.ADMIN), userController.getAllUsers);
routes.get("/profile", verifyToken, userController.getUserProfile);
// Review stats for logged-in user
routes.get("/profile/review-stats", verifyToken, userController.getUserProfile);
// Update & delete
routes.put("/update/:id", verifyToken, userController.updateUser);
routes.delete("/delete/:id", authorizeRoles(ROLES.ADMIN, ROLES.OWNER), userController.deleteUser);
// Email & password
routes.post("/send-email-otp", userController.sendEmailOtp);
routes.post("/verify-email", userController.verifyEmail);
routes.post("/send-reset-password-email", userController.sendResetPasswordEmail);
routes.post("/reset-password", userController.resetPassword);
// Favorites routes
routes.post("/favorites/add", verifyToken, userController.addFavorite);
routes.post("/favorites/remove", verifyToken, userController.removeFavorite);
routes.get("/favorites", verifyToken, userController.getFavorites);
routes.put("/availability", verifyToken, authorizeRoles(ROLES.OWNER), userController.updateOwnerAvailability);
export default routes;
//# sourceMappingURL=user.route.js.map