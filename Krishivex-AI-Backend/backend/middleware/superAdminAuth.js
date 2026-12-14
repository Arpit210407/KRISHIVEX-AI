const User = require("../models/User");

module.exports = async (req, res, next) => {

    try {

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        if (user.adminLevel !== "super") {
            return res.status(403).json({
                success: false,
                message: "Only Super Admin can perform this action."
            });
        }

        next();

    } catch (err) {

        return res.status(500).json({
            success: false,
            message: err.message
        });

    }

};