import User from "../models/userModel.js";
import jwt from "jsonwebtoken";
import config from "../config/config.js";
import { sendWelcomeEmail } from "../services/email.service.js";
import Blacklist from "../models/blacklistModel.js";

/**
 * - user register controller
 * - POST /api/auth/register
 */

export const register = async (req, res) => {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
        return res.status(400).json({ message: "All fields are required" })
    }

    const existUser = await User.findOne({ email })

    if (existUser) {
        return res.status(400).json({ message: "User already exists" })
    }

    const user = await User.create({ name, email, password })

    const accessToken = jwt.sign({ id: user._id }, config.JWT_TOKEN, { expiresIn: "1h" })
    const refreshToken = jwt.sign({ id: user._id }, config.JWT_TOKEN, { expiresIn: "7d" })

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000
    })

    return res.status(201).json({ message: "User registered successfully", accessToken })
}

/**
 * - user login controller
 * - POST /api/auth/login
 */

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const user = await User.findOne({ email }).select("+password");
        if (!user) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        const isPasswordCorrect = await user.matchPassword(password);
        if (!isPasswordCorrect) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        const accessToken = jwt.sign({ id: user._id }, config.JWT_TOKEN, { expiresIn: "1h" });
        const refreshToken = jwt.sign({ id: user._id }, config.JWT_TOKEN, { expiresIn: "7d" });

        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production", // Dynamic secure flag for local development
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });


        res.status(200).json({ message: "User logged in successfully", accessToken });

        sendWelcomeEmail(user.email, user.name).catch(emailError => {
            console.error("Welcome Email Error:", emailError);
        });
    } catch (error) {
        console.error("Login Controller Error:", error);
        return res.status(500).json({ message: "Internal server error occurred" });
    }
}

/**
 * - user logout controller
 * - POST /api/auth/logout
 */
export const logout = async (req, res) => {
    try {
        const token = req.cookies.token || 
                      req.headers.authorization?.split(" ")[1] || 
                      req.headers.authorisation?.split(" ")[1];
        
        const refreshToken = req.cookies.refreshToken;

        if (token) {
            await Blacklist.create({ token }).catch(err => {
                if (err.code !== 11000) console.error("Blacklist Error:", err);
            });
        }

        if (refreshToken) {
            await Blacklist.create({ token: refreshToken }).catch(err => {
                if (err.code !== 11000) console.error("Blacklist Error (Refresh):", err);
            });
        }

        res.clearCookie("token");
        res.clearCookie("refreshToken");

        return res.status(200).json({ success: true, message: "Logged out successfully" });
    } catch (error) {
        console.error("Logout Controller Error:", error);
        return res.status(500).json({ success: false, message: "Internal server error occurred during logout" });
    }
}

/**
 * user register controller
 * POST /api/auth/
 */