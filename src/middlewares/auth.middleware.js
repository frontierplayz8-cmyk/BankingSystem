import jwt from "jsonwebtoken";
import User from "../models/userModel.js";
import Blacklist from "../models/blacklistModel.js";

export const authMiddleware = async (req, res, next) => {
    try {
        const token = req.cookies.token ||
                      req.headers.authorization?.split(" ")[1];

        if (!token) {
            return res.status(401).json({ success: false, message: "Unauthorized Please Login" });
        }

        // Check blacklist
        const isBlacklisted = await Blacklist.findOne({ token });
        if (isBlacklisted) {
            return res.status(401).json({ success: false, message: "Session expired or logged out. Please login again." });
        }

        const secret = process.env.JWT_TOKEN || process.env.JWT_SECRET;
        const decoded = jwt.verify(token, secret);

        const userId = decoded.id || decoded._id;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: "User Not Found" });
        }

        req.user = user;

        next();
    } catch (error) {
        console.error("Authorization Error:", error);
        res.status(401).json({ success: false, message: "Unauthorized Please Login Again" });
    }
}