import express, { Router } from "express";
import { verifyToken, authorizeRoles } from "../middleware/auth.utils.js";
import * as serviceController from "../controllers/service.controller.js";
import { ROLES } from "../constants/roles.js";

const routes: Router = express.Router();

routes.get("/get-all", serviceController.getAllServices);

routes.post(
  "/",
  verifyToken,
  authorizeRoles(ROLES.OWNER, ROLES.SERVICE_PROVIDER),
  serviceController.createService
);

routes.post(
  "/book",
  verifyToken,
  authorizeRoles(ROLES.USER),
  serviceController.bookService
);

routes.put(
  "/update-availability",
  verifyToken,
  authorizeRoles(ROLES.OWNER, ROLES.SERVICE_PROVIDER),
  serviceController.updateAvailability
);

routes.get("/popular", serviceController.getPopularServices);


routes.get(
  "/availability/:propertyId",
  verifyToken,
  serviceController.getAvailabilityForProperty
);

routes.post(
  "/book-appointment",
  verifyToken,
  authorizeRoles(ROLES.USER),
  serviceController.bookAppointment
);

routes.get(
  "/my-appointments",
  verifyToken,
  authorizeRoles(ROLES.USER),
  serviceController.getUserAppointments
);


export default routes;
