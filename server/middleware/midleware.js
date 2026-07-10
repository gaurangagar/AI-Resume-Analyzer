const jwt = require("jsonwebtoken");
const Blacklist = require("../models/blacklist.model");

const authUser = async (req, res, next) => {
    try {
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({
                message: "Authentication required",
            });
        }

        // Check if the token has been blacklisted
        const blacklistedToken = await Blacklist.findOne({ token });

        if (blacklistedToken) {
            return res.status(401).json({
                message: "Token has been invalidated. Please log in again.",
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Contains userId or other JWT payload
        next();
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token",
        });
    }
};

module.exports = authUser;