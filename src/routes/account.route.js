import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { createAccountController, getBalanceController } from "../controllers/account.controller.js";

const accountRouter = Router();

/**
 * - POST /api/accounts/create-account
 * - Protected Route
 */
accountRouter.post("/", authMiddleware, createAccountController)
accountRouter.get("/balance", authMiddleware, getBalanceController)

export default accountRouter;