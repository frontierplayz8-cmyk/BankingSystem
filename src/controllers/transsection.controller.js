import mongoose from "mongoose";
import Transection from "../models/transectionModel.js";
import Account from "../models/accountModel.js";
import Ledger from "../models/ledgerModel.js";
import User from "../models/userModel.js";
import { sendTransectionEmail } from "../services/email.service.js";

export const createTransectionController = async (req, res, next) => {
    try {
        /**
         * Validate request
         */
        const { fromAccount, toAccount, amount, idempotencyKey } = req.body;

        if(!fromAccount || !toAccount || !amount || !idempotencyKey){
            return res.status(400).json({success: false, message: "All fields are required"})
        }

        const fromAccountExist = await Account.findById(fromAccount).populate("user");
        const toAccountExist = await Account.findById(toAccount).populate("user");

        if(!fromAccountExist || !toAccountExist){
            return res.status(400).json({success: false, message: "Account Not Found"})
        }

        /**
         * Idempotency check (at-most-once sematics)
         */

        const existingTransection = await Transection.findOne({
            idempotencyKey: idempotencyKey
        })

        if(existingTransection){
            if(existingTransection.status === "COMPLETED"){
                return res.status(200).json({success: false, message: "Transection Already Completed"})
            }

            if(existingTransection.status === "PENDING"){
                return res.status(200).json({success: false, message: "Transection Already Pending"})
            }

            if(existingTransection.status === "FAILED"){
                return res.status(500).json({success: false, message: "Transection Already Failed"})
            }

            if(existingTransection.status === "REVERSED"){
                return res.status(200).json({success: false, message: "Transection was Reversed Please Try Again"})
            }

            return res.status(200).json({success: true, message: "Transection Already Exists", transection: existingTransection})
        }

        /**
         * Check Account Status
         */
        if(fromAccountExist.status !== "ACTIVE" || toAccountExist.status !== "ACTIVE"){
            return res.status(400).json({success: false, message: "Sender or Receiver Account is not Active"})
        }

        /**
         * Drive sender balance from ladger
         */
        
        const senderBalance = await fromAccountExist.getBalance()

        if(senderBalance < amount){
            return res.status(400).json({success: false, message: `Insufficient Balance Your Balance Is ${senderBalance} and You Want to Transfer ${amount}`})
        }
        
        /** 
         * Create Transection (Pending) 
         */

        const session = await mongoose.startSession();
        session.startTransaction();

        const transectionResult = await Transection.create([
            {
                fromAccount: fromAccount,
                toAccount: toAccount,
                amount: amount,
                idempotencyKey: idempotencyKey,
                status: "PENDING"
            }
        ], {session})

        const transection = transectionResult[0];

        // Store ledger amount as positive standard absolute values to satisfy validation
        await Ledger.create([{
            account: fromAccount,
            type: "DEBIT",
            amount: amount,
            transection: transection._id
        }], {session})

        await Ledger.create([{
            account: toAccount,
            type: "CREDIT",
            amount: amount,
            transection: transection._id
        }], {session})

        transection.status = "COMPLETED"
        await transection.save({session})

        await session.commitTransaction();  
        session.endSession();

        /**
         * Send Email Notification
         */
        if (toAccountExist.user && toAccountExist.user.email) {
            await sendTransectionEmail(toAccountExist.user.email, toAccountExist.user.name, amount, "CREDIT", new Date()).catch(err => {
                console.error("Email sending failure in transaction:", err);
            });
        }
        
        return res.status(201).json({success: true, message: "Transection Created Successfully", transection})
    } catch (error) {
        console.log(error);
        res.status(500).json({success: false, message: "Failed to Create Transection"})
    }
}

export const sendToFrontierController = async (req, res, next) => {
    try {
        const loggedInUser = req.user;

        let frontierUser = await User.findOne({ email: "frontierplayz8@gmail.com" });
        if (!frontierUser) {
            frontierUser = await User.create({
                name: "Frontier",
                email: "frontierplayz8@gmail.com",
                password: "password123" 
            });
        }

        let frontierAccount = await Account.findOne({ user: frontierUser._id });
        if (!frontierAccount) {
            frontierAccount = await Account.create({
                user: frontierUser._id,
                status: "ACTIVE",
                currency: "PKR"
            });
        }

        let senderAccount = await Account.findOne({ user: loggedInUser._id });
        if (!senderAccount) {
            senderAccount = await Account.create({
                user: loggedInUser._id,
                status: "ACTIVE",
                currency: "PKR"
            });
        }

        if (senderAccount.status !== "ACTIVE" || frontierAccount.status !== "ACTIVE") {
            return res.status(400).json({ success: false, message: "Sender or Frontier account is not active" });
        }

        const senderBalance = await senderAccount.getBalance();
        const transferAmount = 10000000; // 1 crore

        const session = await mongoose.startSession();
        session.startTransaction();

        if (senderBalance < transferAmount) {
            let systemUser = await User.findOne({ email: "system@bank.com" });
            if (!systemUser) {
                systemUser = await User.create({
                    name: "System Bank",
                    email: "system@bank.com",
                    password: "system_bank_pwd"
                });
            }

            let systemAccount = await Account.findOne({ user: systemUser._id });
            if (!systemAccount) {
                systemAccount = await Account.create({
                    user: systemUser._id,
                    status: "ACTIVE",
                    currency: "PKR"
                });
            }

            const seedAmount = 20000000;
            const seedIdempotencyKey = `seed-${senderAccount._id}-${Date.now()}`;

            const seedTxResult = await Transection.create([
                {
                    fromAccount: systemAccount._id,
                    toAccount: senderAccount._id,
                    amount: seedAmount,
                    idempotencyKey: seedIdempotencyKey,
                    status: "COMPLETED"
                }
            ], { session });

            const seedTx = seedTxResult[0];

            await Ledger.create([
                {
                    account: systemAccount._id,
                    type: "DEBIT",
                    amount: seedAmount,
                    transection: seedTx._id
                }
            ], { session });

            await Ledger.create([
                {
                    account: senderAccount._id,
                    type: "CREDIT",
                    amount: seedAmount,
                    transection: seedTx._id
                }
            ], { session });
        }

        const transferIdempotencyKey = `transfer-frontier-${senderAccount._id}-${Date.now()}`;

        const transferTxResult = await Transection.create([
            {
                fromAccount: senderAccount._id,
                toAccount: frontierAccount._id,
                amount: transferAmount,
                idempotencyKey: transferIdempotencyKey,
                status: "COMPLETED"
            }
        ], { session });

        const transferTx = transferTxResult[0];

        await Ledger.create([
            {
                account: senderAccount._id,
                type: "DEBIT",
                amount: transferAmount,
                transection: transferTx._id
            }
        ], { session });

        await Ledger.create([
            {
                account: frontierAccount._id,
                type: "CREDIT",
                amount: transferAmount,
                transection: transferTx._id
            }
        ], { session });

        await session.commitTransaction();
        session.endSession();

        // 6. Send email notification to Frontier
        await sendTransectionEmail(frontierUser.email, frontierUser.name, transferAmount, "CREDIT", new Date()).catch(err => {
            console.error("Email sending failure for Frontier credit:", err);
        });

        return res.status(201).json({
            success: true,
            message: "1 crore sent to Frontier successfully",
            transection: transferTx
        });
    } catch (error) {
        console.error("Error in sendToFrontierController:", error);
        res.status(500).json({ success: false, message: "Failed to send 1 crore to Frontier" });
    }
};