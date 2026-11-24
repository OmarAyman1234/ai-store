import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { generateToken } from "../utils/jwt.js";

const register = async (req, res) => {
    const { username, password } = req.validated.body;
    const userExists = await User.findOne({ username });
    if(userExists) {
        throw new AppError(`Username ${username} already exists, try another one.`, 409);
    }

    const user = new User({
        username,
        password,
    });
    await user.save();
    res.status(201).json({ user, message: `User ${user.username} registered successfully!`});
}

const login = async (req, res) => {
    const { username, password } = req.validated.body;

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

    res.status(200).json({ token, message: `User ${username} logged in successfully.`});
}

const getAuthUser = async (req, res) => {
    const userId = req.user.id;
    const user = await User.findOne({ _id: userId });
    if(!user) {
        throw new AppError("Unauthorized", 401)
    }
    res.status(200).json({ user, message: `User ${user.username} retreived successfully.`});
}
export default { login, register, getAuthUser }