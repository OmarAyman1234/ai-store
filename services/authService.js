import { User } from "../models/User.js";
import { generateToken } from "../utils/jwt.js";
import { AppError } from "../utils/AppError.js";

export const registerSvc = async (username, password) => {
    const userExists = await User.findOne({ username });
    if(userExists) {
        throw new AppError(`Username ${username} already exists, try another one.`, 409);
    }

    const user = new User({
        username,
        password,
    });
    await user.save();
    return user;
}

export const loginSvc = async (username, password) => {
    const user = await User.findOne({ username: username.toLowerCase().trim() }).select("+password");
    if(!user) {
        throw new AppError("Username or password is incorrect.", 400);
    }

    const passOk = await user.comparePassword(password);
    if(!passOk) {
        throw new AppError("Username or password is incorrect.", 400);
    }

    const payload = {
        id: user.id,
        username: user.username,
        role: user.role
    }
    const token = generateToken(payload, '2h')

    return token;
}

export const getAuthUserSvc = async (userId) => {
    const user = await User.findOne({ _id: userId });
    if(!user) {
        throw new AppError("User account no longer exists or is unavailable.", 401)
    }
    return user;
}