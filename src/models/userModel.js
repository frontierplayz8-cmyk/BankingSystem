import mongoose from "mongoose";
import bcrypt from "bcryptjs"

const userModel = mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        trim: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address'],
        lowercase: true
    },
    password: {
        type: String,
        required: [true, "Password is required"],
        minlength: [8, "Password must be at least 8 characters long"],
        maxlength: [20, "Password must be at most 20 characters long"],
        select: false
    },
}, {
    timestamps: true
}
)

userModel.pre("save", async function () {

    if (!this.isModified("password")) {
        return
    }

    const salt = await bcrypt.genSalt(10)
    this.password = await bcrypt.hash(this.password, salt)

    return
})

userModel.methods.matchPassword = async function (password) {

    return bcrypt.compare(password, this.password)

}

const User = mongoose.model("User", userModel)

export default User