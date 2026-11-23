import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import jwt from "jsonwebtoken";

const register = async (req, res) => {
    const { username, password } = req.body;
    const modifiedUsername = username.toLowerCase().trim();
    const userExists = await User.findOne({ username: modifiedUsername });
    if(userExists) {
        throw new AppError(`Username ${modifiedUsername} already exists, try another one.`, 409);
    }

    const user = new User({
        username, // no need to put the modified, as in the schema its already made lowercase and trimmed
        password,
    });
    await user.save();
    res.status(201).json({ user, message: `User ${user.username} registered successfully!`});
}

const login = async (req, res) => {
    const { username, password } = req.body;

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

    const token = jwt.sign(
        payload,
        process.env.JWT_SECRET,
        { expiresIn: '2h' }
    )

    res.status(200).json({ token, message: `User ${username} logged in successfully.`});
}

export default { login, register }