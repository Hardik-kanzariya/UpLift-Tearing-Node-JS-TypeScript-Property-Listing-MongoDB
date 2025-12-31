import express, { Router } from "express";
import * as wishlistController from "../controllers/wishlist.controller.js";
import { verifyToken } from "../middleware/auth.utils.js";
const routes = express.Router();
routes.post("/add", verifyToken, wishlistController.addToWishlist);
routes.get("/", verifyToken, wishlistController.getToWishlist);
routes.delete('/remove/:id', verifyToken, wishlistController.deleteToWishlist);
export default routes;
//# sourceMappingURL=wishlist.route.js.map