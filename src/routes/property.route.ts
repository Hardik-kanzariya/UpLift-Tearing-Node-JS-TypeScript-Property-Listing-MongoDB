import express, { Router } from "express";
import { authorizeRoles, verifyToken } from "../middleware/auth.utils.js";
import uploadImage from "../middleware/uploadImage.js";
import { validate, visibilitySchema } from "../validation/schemas.js";
import * as propertyController from "../controllers/property.controller.js";
import { ROLES } from "../constants/roles.js";

const routes: Router = express.Router();

routes.get("/", propertyController.getAllProperties);
routes.get(
  "/provider/favorites",
  authorizeRoles(ROLES.SERVICE_PROVIDER, ROLES.OWNER),
  propertyController.getProviderFavoritedProperties
);

routes.get(
  "/:id",
  authorizeRoles(ROLES.ADMIN, ROLES.OWNER),
  propertyController.getPropertyById
);
routes.put(
  "/approve/:id",
  authorizeRoles(ROLES.ADMIN, ROLES.OWNER),
  propertyController.approveProperty
);

// ✅ Protected routes (need login)
routes.post(
  "/",
  authorizeRoles(ROLES.ADMIN, ROLES.OWNER),
  uploadImage.single("profileImage"),
  propertyController.addProperty
);
routes.put(
  "/:id",
  authorizeRoles(ROLES.ADMIN, ROLES.OWNER),
  uploadImage.single("profileImage"),
  propertyController.updateProperty
);
routes.delete(
  "/:id",
  authorizeRoles(ROLES.ADMIN, ROLES.OWNER),
  propertyController.deleteProperty
);
routes.patch(
  "/visibility",
  authorizeRoles(ROLES.ADMIN, ROLES.OWNER),
  validate(visibilitySchema),
  propertyController.changeVisibility
);
routes.get(
  "/owner/me",
  authorizeRoles(ROLES.ADMIN, ROLES.OWNER),
  propertyController.getAllPropertiesOfOwner
);

export default routes;
