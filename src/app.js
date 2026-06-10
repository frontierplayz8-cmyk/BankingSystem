import express from "express";
import dotenv from "dotenv";
import dns from "dns";
import path from "path";
import { fileURLToPath } from "url";
import authRouter from "./routes/auth.routes.js";
import cookieParser from "cookie-parser";
import accountRoutes from "./routes/account.route.js";
import transectionRouter from "./routes/transsection.route.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dns.setServers(["8.8.8.8", "8.8.4.4"]);
dotenv.config();

const app = express();

// all middleware
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "../public")));

// all Routes
app.use("/api/auth", authRouter);
app.use("/api/accounts", accountRoutes);
app.use("/api/transections", transectionRouter);

export default app;