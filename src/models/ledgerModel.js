import mongoose from "mongoose";

const ledgerModel = new mongoose.Schema({
    account: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Account",
        required: [true, "Account is required"],
        index: true,
        immutable: true
    },
    type: {
        type: String,
        enum: {
            values: ['CREDIT', 'DEBIT'],
            message: "Type must be CREDIT or DEBIT",
            default: "CREDIT",
        },
        required: [true, "Type is required"],
        immutable: true
    },
    amount: {
        type: Number,
        required: [true, "Amount is required"],
        min: [0, "Amount must be positive"],
        immutable: true
    },
    transection: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Transection",
        required: [true, "Transection is required"],
        index: true,
        immutable: true
    },
}, {
    timestamps: true
})

const preventLedgerModification = function(next) {
    if (process.env.ALLOW_LEDGER_CLEANUP === "true") {
        if (typeof next === "function") next();
        return;
    }
    if (this && this.isNew) {
        if (typeof next === "function") next();
        return;
    }
    throw new Error("Ledger cannot be modified");
}

const structuralLedgerHooks = [
  "save", 
  "remove",

  "updateOne", 
  "updateMany", 
  "findOneAndUpdate", 
  "replaceOne",

  "deleteOne", 
  "deleteMany", 
  "findOneAndDelete",
  "findOneAndUpdateAndRemove"
];

structuralLedgerHooks.forEach((hook) => {
  ledgerModel.pre(hook, preventLedgerModification);
});

const Ledger = mongoose.model("Ledger", ledgerModel)

export default Ledger