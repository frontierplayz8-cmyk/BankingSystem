import dotenv from "dotenv"

dotenv.config()

const config = {
    PORT: process.env.PORT,
    MONGODB_URI: process.env.MONGODB_URI,
    JWT_TOKEN: process.env.JWT_TOKEN,
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
    GOOGLE_CLIENT_REFRESH_TOKEN: process.env.GOOGLE_CLIENT_REFRESH_TOKEN,
    GOOGLE_CLIENT_ACCESS_TOKEN: process.env.GOOGLE_CLIENT_ACCESS_TOKEN,
    GOOGLE_USER_EMAIL: process.env.GOOGLE_USER_EMAIL
}

export default config;