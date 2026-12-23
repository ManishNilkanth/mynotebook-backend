
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_KEY;

const fetchUser = (req, res, next) => {

    // Check if JWT secret exists
    if (!JWT_SECRET) {
        console.error("JWT_KEY is missing from environment variables");

        return res.status(500).json({
            error: "Server configuration error"
        });
    }

    // Get token from request header
    const token = req.header("auth-token");

    // Check if token exists
    if (!token) {
        return res.status(401).json({
            error: "Please authenticate using a valid token"
        });
    }

    try {

        // Verify JWT token
        const data = jwt.verify(token, JWT_SECRET);

        // Add user information to request object
        req.user = data.user;

        // Continue to next middleware
        next();

    } catch (error) {

        return res.status(401).json({
            error: "Invalid or expired token"
        });

    }
};

module.exports = fetchUser;
