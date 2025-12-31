import express, { Router } from "express";
import * as InquiryController from "../controllers/inquiry.controller.js";
import { verifyToken } from "../middleware/auth.utils.js";
const routes = express.Router();
routes.post("/send-message", InquiryController.sendMessage);
routes.get("/get-messages", InquiryController.getMessages);
routes.put("/:id", verifyToken, InquiryController.updateMessage);
routes.delete("/:id", verifyToken, InquiryController.deleteMessage);
export default routes;
//# sourceMappingURL=inquiry.route.js.map