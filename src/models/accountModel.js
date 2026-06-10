import mongoose from "mongoose";
import Ledger from "./ledgerModel.js";

const accountModel = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "User is required"],
        index: true
    },
    status: {
        type: String,
        enum: {
            values: ['ACTIVE', 'FROOZEN', 'CLOSED'],
            message: "Status must be ACTIVE, FROOZEN, or CLOSED",
            default: "ACTIVE",
        },
        required: [true, "Status is required"],
    },
    currency: {
        type: String,
        required: [true, "Currency is required"],
        default: "PKR",
    },
}, { timestamps: true }
)

accountModel.index({user: 1, status: 1})

accountModel.methods.getBalance = async function () {
    const ladger = await Ledger.aggregate([
        {
            $match: {
                account: this._id
            }
        },
        {
            $group: {
                _id: null,
                totalDebit: { 
                    $sum: {
                        $cond: [
                            { $eq: ["$type", "DEBIT"] },
                            "$amount",
                            0
                        ]
                    }
                },
                totalCredit: {
                    $sum: {
                        $cond: [
                            { $eq: ["$type", "CREDIT"] },
                            "$amount",
                            0
                        ]
                    }
                }
            }
        },
        {
            $project: {
                _id: 0,
                balance: { $subtract: ["$totalCredit", "$totalDebit"] }
            }
        }
    ])

    if(ladger.length === 0){
        return 0
    }

    return ladger[0].balance
}


const Account = mongoose.model("Account", accountModel);

export default Account
