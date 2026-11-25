import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, "Username is required"],
        lowercase: true,
        unique: true,
        trim: true,
        minLength: [4, 'Username must be at least 4 characters long'],
        validate: {
            validator: function(v) {
                return /^[^0-9]/.test(v); // Ensures it doesn't start with a number
            },
            message: props => `Username cannot start with a number.`
        }
    },
    password: {
        type: String,
        required: [true, "Password is required"],
        minLength: [6, "Password should be at least 6 characters long."],
        select: false
    },
    role: { 
        type: String, 
        enum: ["user", "admin"], 
        default: "user"
    },
    isDeleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true,
    toJSON: {
        transform(doc, ret) {
            ret.id = ret._id.toString();
            delete ret._id;
            delete ret.password;
            delete ret.__v;
            return ret;
        }
    }
})

userSchema.pre('save', async function() {
    if(!this.isModified("password")) return; // exits early if the password wasn't changed when updating a data for the user.
    this.password = await bcrypt.hash(this.password, 10);
})

userSchema.methods.comparePassword = async function(candidate) {
    return await bcrypt.compare(candidate, this.password);
}

export const User = mongoose.model("User", userSchema);