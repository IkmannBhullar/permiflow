// this is middleware, we will need a valid JWT token to allow access

import jwt from "jsonwebtoken";
import "dotenv/config"; //this will help load JWT_SECRET from .env

export const requireAuth = (req, res, next) => {
    const header = req.headers.authorization; //reads the authorization header

    if (!header) {
        return res.status(401).json({ error: "Authorization header missing" });
    }

    const [type, token] = header.split(" "); // will split the Bearer token into parts

    if (type !== "Bearer" || !token) { //validates the format of the authorization
        return res.status(401).json({ error: "Invalid authorization format. Use: Bearer <token>" });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET); //verifies the token using the secret key
        
        req.user = {
            id: payload.userId,
            role: payload.role,
            email: payload.email, 
        };
        return next(); //if the token is valid, we attach the payload to req.user and call next() to proceed to the route handler

    } catch (err) {
        return res.status(401).json({ error: "Invalid or expired token" });
    }
}