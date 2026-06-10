import express from "express"
import { register, login, logout } from "../controllers/auth.controllers.js"
import { authMiddleware } from "../middlewares/auth.middleware.js"

const authRouter = express.Router()

/**
 * - Authentication Routes
 */
authRouter.post("/register", register)
authRouter.post("/login", login)
authRouter.post("/logout", authMiddleware, logout)

export default authRouter