import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { getUserByUsername, createUser } from "../models/userModel.js";

export async function register(req, res) {
    const { username, password, user_type } = req.body;

    try {
        if (!username || !password) {
            return res.status(400).json({ message: "Username and password are required" });
        }

         const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\/~`]).{8,}$/;

        if (!passwordRegex.test(password)) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters, one uppercase letter, one digit and one special symbol"
            });
        }

        const hashedPassword = bcrypt.hashSync(password, 10);
        await createUser(username, hashedPassword, user_type || "student");

        return res.status(201).json({
            message: "User registered successfully"
        });
    } catch (error) {
        console.error(error);

        if (error.message === "User already exists") {
            return res.status(409).json({ message: "User already exists" });
        }

        return res.status(500).json({ message: "Error registering user" });
    }
}

export async function login(req, res) {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: "Username and password are required" });
        }

        const userN = await getUserByUsername(username);

        if (!userN) {
            return res.status(401).json({ message: "Invalid username or password" });
        }

        const hashedPassword = userN.password;
        const result = await bcrypt.compare(password, hashedPassword);

        if (result) {
            const token = jwt.sign(
                {
                    id: userN.id || username,
                    username: userN.username,
                    user_type: userN.user_type
                },
                process.env.JWT_SECRET || "default_jwt_secret",
                {
                    expiresIn: process.env.JWT_EXPIRY || "1h"
                }
            );

            return res.status(200).json({
                message: `Login successful ${username}`,
                token: token,
                user: {
                    id: userN.id,
                    username: userN.username,
                    user_type: userN.user_type
                }
            });
        } else {
            return res.status(401).json({
                message: "Invalid username or password"
            });
        }
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Cannot login for some reason"
        });
    }
}
