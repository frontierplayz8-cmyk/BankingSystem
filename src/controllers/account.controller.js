import Account from "../models/accountModel.js";
import User from "../models/userModel.js";

export const createAccountController = async (req, res) => {
    try {
        const user = req.user;

        const account = await Account.create({
            user: user._id
        })

        return res.status(201).json({ success: true, message: "Account Created Successfully", account });
    } catch (error) {
        console.error("Account Creation Error:", error);
        res.status(500).json({ success: false, message: "Failed to Create Account" });
    }
}

export const getBalanceController = async (req, res) => {
    try {
        const { accountId, email } = req.query;
        let account;

        if (accountId) {
            account = await Account.findById(accountId);
        } else if (email) {
            const user = await User.findOne({ email });
            if (!user) {
                return res.status(404).json({ success: false, message: "User not found" });
            }
            account = await Account.findOne({ user: user._id });
        } else {
            account = await Account.findOne({ user: req.user._id });
        }

        if (!account) {
            return res.status(200).json({ success: true, balance: 0, message: "No account found, balance is 0" });
        }

        const balance = await account.getBalance();
        return res.status(200).json({
            success: true,
            balance,
            account: {
                id: account._id,
                status: account.status,
                currency: account.currency
            }
        });
    } catch (error) {
        console.error("Error getting balance:", error);
        res.status(500).json({ success: false, message: "Failed to fetch balance" });
    }
};