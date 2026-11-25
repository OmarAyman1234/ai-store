process.loadEnvFile();
import mongoose from "mongoose";
import { User } from "../models/User.js";

await mongoose.connect(process.env.MONGO_URI);

const exists = await User.findOne({ username: "admin" });
if (!exists) {
    await new User({
        username: "admin",
        password: process.env.ADMIN_PASSWORD,
        role: "admin",
    }).save();
    console.log("Admin created");
} else {
    console.log("Admin already exists");
}

const userExists = await User.findOne({ username: "user" });
if (!userExists) {
    await new User({
        username: "user",
        password: process.env.SEED_USER_PASSWORD,
        role: "user",
    }).save();
    console.log("User created");
} else {
    console.log("User already exists");
}

await mongoose.disconnect();