
const express = require("express");
const router = express.Router();

const User = require("../models/User");
const { body, validationResult } = require("express-validator");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

require("dotenv").config();

const fetchUser = require("../middleware/fetchUser");
const JWT_SECRET = process.env.JWT_KEY;


// ROUTE 1: Create a new user
// POST: /api/auth/create

router.post(
    "/create",
    [
        body("name", "Name must be at least 3 characters")
            .trim()
            .isLength({ min: 3 }),

        body("email", "Enter a valid email")
            .trim()
            .isEmail(),

        body("password", "Password must be at least 5 characters")
            .isLength({ min: 5 })
    ],
    async (req, res) => {
        try {

            // Check JWT secret
            if (!JWT_SECRET) {
                console.error("JWT_KEY is missing");
                return res.status(500).json({
                    error: "Server configuration error"
                });
            }

            // Validate request
            const errors = validationResult(req);

            if (!errors.isEmpty()) {
                return res.status(400).json({
                    errors: errors.array()
                });
            }

            const { name, email, password } = req.body;

            // Normalize email
            const normalizedEmail = email.toLowerCase();

            // Check existing user
            let user = await User.findOne({
                email: normalizedEmail
            });

            if (user) {
                return res.status(400).json({
                    error: "User with this email already exists"
                });
            }

            // Generate salt and hash password
            const salt = await bcrypt.genSalt(10);
            const secPass = await bcrypt.hash(password, salt);

            // Create user
            user = await User.create({
                name: name.trim(),
                email: normalizedEmail,
                password: secPass
            });

            // Generate JWT token
            const data = {
                user: {
                    id: user.id
                }
            };

            const token = jwt.sign(data, JWT_SECRET, {
                expiresIn: "1d"
            });

            return res.status(201).json({
                success: true,
                token
            });

        } catch (error) {
            console.error(error.message);

            return res.status(500).json({
                error: "Internal server error"
            });
        }
    }
);


// ROUTE 2: Login existing user
// POST: /api/auth/login

router.post(
    "/login",
    [
        body("email", "Enter a valid email")
            .trim()
            .isEmail(),

        body("password", "Password must not be empty")
            .notEmpty()
    ],
    async (req, res) => {
        try {

            // Check JWT secret
            if (!JWT_SECRET) {
                console.error("JWT_KEY is missing");
                return res.status(500).json({
                    error: "Server configuration error"
                });
            }

            // Validate request
            const errors = validationResult(req);

            if (!errors.isEmpty()) {
                return res.status(400).json({
                    errors: errors.array()
                });
            }

            const { email, password } = req.body;

            // Normalize email
            const normalizedEmail = email.toLowerCase();

            // Find user
            const user = await User.findOne({
                email: normalizedEmail
            });

            if (!user) {
                return res.status(400).json({
                    error: "Please try to login with correct credentials"
                });
            }

            // Compare password
            const passwordCompare = await bcrypt.compare(
                password,
                user.password
            );

            if (!passwordCompare) {
                return res.status(400).json({
                    error: "Please try to login with correct credentials"
                });
            }

            // Generate JWT token
            const data = {
                user: {
                    id: user.id
                }
            };

            const token = jwt.sign(data, JWT_SECRET, {
                expiresIn: "1d"
            });

            return res.status(200).json({
                success: true,
                token
            });

        } catch (error) {
            console.error(error.message);

            return res.status(500).json({
                error: "Internal server error"
            });
        }
    }
);


// ROUTE 3: Get logged-in user details
// GET: /api/auth/profile

router.get(
    "/profile",
    fetchUser,
    async (req, res) => {
        try {

            const userId = req.user.id;

            const user = await User.findById(userId)
                .select("-password");

            if (!user) {
                return res.status(404).json({
                    error: "User not found"
                });
            }

            return res.status(200).json(user);

        } catch (error) {
            console.error(error.message);

            return res.status(500).json({
                error: "Internal server error"
            });
        }
    }
);


module.exports = router;
