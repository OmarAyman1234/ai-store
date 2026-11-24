import { AppError } from "../utils/AppError.js";
import { verifyToken } from "../utils/jwt.js";

const authUser = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if(!authHeader)
        return next(new AppError('Unauthorized!', 401));

    const match = authHeader.match(/^Bearer\s+(\S+)$/i);
    if(!match) {
        return next(new AppError('Unauthorized!', 401));
    }

    const decoded = verifyToken(match[1]);
    if(!decoded) {
        return next(new AppError('Unauthorized!', 401))
    }

    req.user = {
        id: decoded.id,
        username: decoded.username,
        role: decoded.role
    }
    
    next();
}

const authAdmin = async (req, res, next) =>  {
    const authHeader = req.headers.authorization;

    if(!authHeader) {
        return next(new AppError('Unauthorized!', 401));
    }

    const match = authHeader.match(/^Bearer\s+(\S+)$/i);
    if(!match) {
        return next(new AppError('Unauthorized!', 401));
    }

    const decoded = verifyToken(match[1]);
    if(!decoded) {
        return next(new AppError('Unauthorized!', 401))
    }

    if(decoded.role !== "admin") {
        return next(new AppError('Forbidden!', 403))      
    }

    req.user = {
        id: decoded.id,
        username: decoded.username,
        role: decoded.role
    }

    next();
}
export default { authUser, authAdmin };