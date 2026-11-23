import jwt from 'jsonwebtoken';

export const generateToken = (payload, expiryTime) => {
    return jwt.sign(
        payload,
        process.env.JWT_SECRET,
        { expiresIn: expiryTime }
    )
}

export const verifyToken = (token) => {
    return jwt.verify(token, process.env.JWT_SECRET);
}