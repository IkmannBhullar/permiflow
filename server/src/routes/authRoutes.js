//authRoute.js defines routes for logging in users and registering new users. It uses the authController to handle the logic for these routes.

import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import { prisma } from '../utils/prisma.js'; 

const router = express.Router(); //will make a instance for router

function createToken(user) {
    return jwt.sign(
        { userId: user.id, role: user.role }, //used for paylaod
        process.env.JWT_SECRET,
        { expiresIn: '8h' } //token will expire in 8 hour
    );
}

router.post(
    '/register',
    //rules for validating the input data
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Invalid email format"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters long"),
    body("role").optional().isIn(["ADMIN", "PM", "VIEWER"]).withMessage(" Role is invalid"),
    async (req, res) => {
        const errors = validationResult(req); //this will collect the validation results
        if (!errors.isEmpty()) { //if any errors are found, return them 
            return res.status(400).json({ errors: errors.array() 
            });
        }

        const { name, email, password, role } = req.body; //reads the request values of body

        const existing = await prisma.user.findUnique({ where: { email } }); //checks if the user is already there

        if (existing) {
            return res.status(409).json({ error: "User with this email is already registered"})
        }

        const passwordHash = await bcrypt.hash(password, 10); //hashes the password before storing it in the database

        const user = await prisma.user.create({ //user record is created in the database
            data: {
                name,
                email,
                passwordHash,
                role: role || "VIEWER", //if no role is provided, it will default to VIEWER
            }
        });

        const token = createToken(user); //creates a token for immediate login once registered

        return res.status(201).json({ message: "User registered successfully", token, 
            user: { id: user.id, name: user.name, email: user.email, role: user.role } });
        }
    );

    router.post(
        '/login',
        body("email").isEmail().withMessage("Invalid email format"),
        body("password").notEmpty().withMessage("Password is required"),
        async (req, res) => { 
            const errors = validationResult(req); //collects the validation results
            
            if (!errors.isEmpty()) { //if any errors are found, return them
                return res.status(400).json({ errors: errors.array() });
            }

            const { email, password } = req.body; //reads the request values of body

            const user = await prisma.user.findUnique({ where: { email } }); //finds the user in the database by email

            if (!user) {
                return res.status(401).json({ error: "Invalid email or password" });
            }

            const ok = await bcrypt.compare(password, user.passwordHash); //compares the provided password with the stored hash
            
            if (!ok) {
                return res.status(401).json({ error: "Invalid email or password" });
            }
            const token = createToken(user); //creates a token for the user

            return res.json({
                message: "Login successful",
                token,
                user: { id: user.id, name: user.name, email: user.email, role: user.role }
            });
        }
    );

    export default router; //exports the router for the use in the index.js
    
