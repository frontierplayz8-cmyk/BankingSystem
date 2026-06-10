import mongoose from "mongoose";

const transectionModel = new mongoose.Schema({
    fromAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Account",
        required: [true, "From Account is required"],
        index: true
    },
    toAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Account",
        required: [true, "To Account is required"],
        index: true
    },
    status: {
        type: String,
        enum: {
            values: ['PENDING', 'COMPLETED', 'FAILED', 'REVERSED'],
            message: "Status must be PENDING, COMPLETED, FAILED, or REVERSED",
            default: "PENDING",
        },
        required: [true, "Status is required"],
    },
    amount: {
        type: Number,
        required: [true, "Amount is required"],
        min: [0, "Amount must be positive"]
    },
    idempotencyKey: {
        type: String,
        required: [true, "Idempotency Key is required"],
        unique: true,
        index: true
    },
}, {
    timestamps: true
})



const Transection = mongoose.model("Transection", transectionModel)

export default Transection