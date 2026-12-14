const bcrypt = require("bcryptjs");
const User = require("../models/User");

// =========================================
// GET PROFILE
// =========================================

exports.getProfile = async (req, res) => {

    try {

        const admin = await User.findById(req.user._id)
            .select("-password");

        res.json({
            success: true,
            admin
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

};

// =========================================
// UPDATE PROFILE
// =========================================

exports.updateProfile = async (req, res) => {

    try {

        const {
            name,
            email,
            mobile
        } = req.body;

        const admin = await User.findById(req.user._id);

        admin.name = name;
        admin.email = email;
        admin.mobile = mobile;

        await admin.save();

        res.json({
            success: true,
            message: "Profile Updated Successfully",
            admin
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

};

// =========================================
// CHANGE PASSWORD
// =========================================

exports.changePassword = async (req, res) => {

    try {

        const {
            currentPassword,
            newPassword
        } = req.body;

        const admin = await User.findById(req.user._id);

        const match = await bcrypt.compare(
            currentPassword,
            admin.password
        );

        if (!match) {

            return res.status(400).json({

                success:false,

                message:"Current Password Incorrect"

            });

        }

        admin.password = await bcrypt.hash(
            newPassword,
            10
        );

        await admin.save();

        res.json({

            success:true,

            message:"Password Changed"

        });

    } catch(err){

        res.status(500).json({

            success:false,

            message:err.message

        });

    }

};