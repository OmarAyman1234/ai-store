import { getAuthUserSvc, loginSvc, registerSvc } from "../services/authService.js";

const register = async (req, res) => {
    const { username, password } = req.validated.body;
    const user = await registerSvc(username, password)
    res.status(201).json({ user, message: `User ${user.username} registered successfully!`});
}

const login = async (req, res) => {
    const { username, password } = req.validated.body;
    const token = await loginSvc(username, password);
    res.status(200).json({ token, message: `User ${username} logged in successfully.`});
}

const getAuthUser = async (req, res) => {
    const userId = req.user.id;
    const user = await getAuthUserSvc(userId);
    res.status(200).json({ user, message: `User ${user.username} retreived successfully.`});
}
export default { login, register, getAuthUser }