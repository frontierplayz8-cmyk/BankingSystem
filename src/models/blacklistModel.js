import mongoose from "mongoose";

const blacklistSchema = new mongoose.Schema({
    token: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 7 * 24 * 60 * 60 // 7 days in seconds for auto-cleanup (TTL index)
    }
});

const Blacklist = mongoose.model("Blacklist", blacklistSchema);

export default Blacklist;
