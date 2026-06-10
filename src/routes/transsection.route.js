import { Router } from "express";
import { createTransectionController, sendToFrontierController } from "../controllers/transsection.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const transectionRouter = Router();

/**
 * - Create Transection
 * - POST : /api/transections
 */

transectionRouter.post("/", authMiddleware, createTransectionController)
transectionRouter.post("/send-to-frontier", authMiddleware, sendToFrontierController)

export default transectionRouter;