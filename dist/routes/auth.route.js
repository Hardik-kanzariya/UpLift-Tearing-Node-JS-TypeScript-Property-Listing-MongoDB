import express, { Router } from "express";
import { loginUser, logoutUser, registerUser } from "../controllers/auth.controller.js";
import { validate, userSignUpSchema, userSignInSchema } from "../validation/schemas.js";
const routes = express.Router();
routes.post('/signup', validate(userSignUpSchema), registerUser);
routes.post('/signin', validate(userSignInSchema), loginUser);
routes.post('/signout', logoutUser);
export default routes;
//# sourceMappingURL=auth.route.js.map