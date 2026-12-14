const bcrypt = require("bcryptjs");
const User = require("../models/User");

// =====================================================
// Helper Response Functions
// =====================================================

const successResponse = (
    res,
    message,
    data = {},
    status = 200
) => {
    return res.status(status).json({
        success: true,
        message,
        ...data,
    });
};

const errorResponse = (
    res,
    message,
    status = 500
) => {
    return res.status(status).json({
        success: false,
        message,
    });
};

// =====================================================
// GET DASHBOARD STATISTICS
// =====================================================

exports.getStatistics = async (req, res) => {
    try {

        const [
            totalUsers,
            totalAdmins,
            totalFarmers,
            totalSellers,
            activeAdmins,
            blockedAdmins,
            superAdmins,
            approvedUsers,
            pendingUsers,
        ] = await Promise.all([

            User.countDocuments(),

            User.countDocuments({
                role: "admin",
            }),

            User.countDocuments({
                role: "farmer",
            }),

            User.countDocuments({
                role: "seller",
            }),

            User.countDocuments({
                role: "admin",
                isBlocked: false,
            }),

            User.countDocuments({
                role: "admin",
                isBlocked: true,
            }),

            User.countDocuments({
                role: "admin",
                adminLevel: "super",
            }),

            User.countDocuments({
                isApproved: true,
            }),

            User.countDocuments({
                isApproved: false,
            }),

        ]);

        return successResponse(
            res,
            "Dashboard statistics fetched successfully.",
            {
                statistics: {
                    totalUsers,
                    totalAdmins,
                    totalFarmers,
                    totalSellers,
                    activeAdmins,
                    blockedAdmins,
                    superAdmins,
                    approvedUsers,
                    pendingUsers,
                },
            }
        );

    } catch (err) {

        console.error(err);

        return errorResponse(
            res,
            err.message
        );

    }
};

// =====================================================
// GET ALL ADMINS
// =====================================================

exports.getAdmins = async (req, res) => {

    try {

        const page = Number(req.query.page) || 1;

        const limit = Number(req.query.limit) || 10;

        const search = req.query.search || "";

        const sortField =
            req.query.sortField || "createdAt";

        const sortOrder =
            req.query.sortOrder === "asc"
                ? 1
                : -1;

        const query = {
            role: "admin",
        };

        if (search) {

            query.$or = [

                {
                    name: {
                        $regex: search,
                        $options: "i",
                    },
                },

                {
                    email: {
                        $regex: search,
                        $options: "i",
                    },
                },

                {
                    mobile: {
                        $regex: search,
                        $options: "i",
                    },
                },

                {
                    businessName: {
                        $regex: search,
                        $options: "i",
                    },
                },

            ];

        }

        const totalAdmins =
            await User.countDocuments(query);

        const admins =
            await User.find(query)

                .select("-password")

                .sort({
                    [sortField]: sortOrder,
                })

                .skip((page - 1) * limit)

                .limit(limit);

        return successResponse(
            res,
            "Admins fetched successfully.",
            {

                total: totalAdmins,

                page,

                limit,

                totalPages: Math.ceil(
                    totalAdmins / limit
                ),

                admins,

            }
        );

    } catch (err) {

        console.error(err);

        return errorResponse(
            res,
            err.message
        );

    }

};

// =====================================================
// GET SINGLE ADMIN
// =====================================================

exports.getAdmin = async (req, res) => {

    try {

        const admin =
            await User.findById(req.params.id)
                .select("-password");

        if (!admin || admin.role !== "admin") {

            return errorResponse(
                res,
                "Admin not found.",
                404
            );

        }

        return successResponse(
            res,
            "Admin fetched successfully.",
            {
                admin,
            }
        );

    } catch (err) {

        console.error(err);

        return errorResponse(
            res,
            err.message
        );

    }

};
// =====================================================
// CREATE ADMIN
// =====================================================

exports.createAdmin = async (req, res) => {
    try {

        const {
            name,
            email,
            mobile,
            password,
            permissions = {},
        } = req.body;

        if (!name || !email || !mobile || !password) {
            return errorResponse(
                res,
                "Name, Email, Mobile and Password are required.",
                400
            );
        }

        const existingUser = await User.findOne({
            $or: [
                { email: email.toLowerCase() },
                { mobile },
            ],
        });

        if (existingUser) {
            return errorResponse(
                res,
                "Email or Mobile already exists.",
                400
            );
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const admin = await User.create({

            name,

            email: email.toLowerCase(),

            mobile,

            password: hashedPassword,

            role: "admin",

            adminLevel: "admin",

            permissions: {
                manageUsers: true,
                manageSellers: true,
                manageProducts: true,
                manageOrders: true,
                manageWallet: true,
                manageReports: true,
                manageSettings: false,
                manageAdmins: false,
                ...permissions,
            },

            createdBy: req.user._id,

            isApproved: true,

            isActive: true,

            isBlocked: false,

        });

        const result = admin.toObject();

        delete result.password;

        return successResponse(
            res,
            "Admin created successfully.",
            {
                admin: result,
            },
            201
        );

    } catch (err) {

        console.error(err);

        return errorResponse(res, err.message);

    }
};

// =====================================================
// UPDATE ADMIN
// =====================================================

exports.updateAdmin = async (req, res) => {

    try {

        const admin = await User.findById(req.params.id);

        if (!admin || admin.role !== "admin") {

            return errorResponse(
                res,
                "Admin not found.",
                404
            );

        }

        if (admin.adminLevel === "super") {

            return errorResponse(
                res,
                "Super Admin cannot be modified.",
                403
            );

        }

        if (
            admin._id.toString() ===
            req.user._id.toString()
        ) {

            return errorResponse(
                res,
                "You cannot edit your own account here.",
                400
            );

        }

        const {
            name,
            email,
            mobile,
            isActive,
            isApproved,
        } = req.body;

        if (
            email &&
            email !== admin.email
        ) {

            const exists =
                await User.findOne({

                    email: email.toLowerCase(),

                    _id: {
                        $ne: admin._id,
                    },

                });

            if (exists) {

                return errorResponse(
                    res,
                    "Email already exists.",
                    400
                );

            }

            admin.email =
                email.toLowerCase();

        }

        if (
            mobile &&
            mobile !== admin.mobile
        ) {

            const exists =
                await User.findOne({

                    mobile,

                    _id: {
                        $ne: admin._id,
                    },

                });

            if (exists) {

                return errorResponse(
                    res,
                    "Mobile already exists.",
                    400
                );

            }

            admin.mobile = mobile;

        }

        if (name !== undefined)
            admin.name = name;

        if (isActive !== undefined)
            admin.isActive = isActive;

        if (isApproved !== undefined)
            admin.isApproved = isApproved;

        admin.updatedBy = req.user._id;

        admin.updatedAt = new Date();

        await admin.save();

        const result =
            admin.toObject();

        delete result.password;

        return successResponse(
            res,
            "Admin updated successfully.",
            {
                admin: result,
            }
        );

    } catch (err) {

        console.error(err);

        return errorResponse(
            res,
            err.message
        );

    }

};
// =====================================================
// UPDATE ADMIN PERMISSIONS
// =====================================================

exports.updatePermissions = async (req, res) => {
    try {

        const admin = await User.findById(req.params.id);

        if (!admin || admin.role !== "admin") {
            return errorResponse(
                res,
                "Admin not found.",
                404
            );
        }

        if (admin.adminLevel === "super") {
            return errorResponse(
                res,
                "Super Admin permissions cannot be modified.",
                403
            );
        }

        if (
            admin._id.toString() ===
            req.user._id.toString()
        ) {
            return errorResponse(
                res,
                "You cannot change your own permissions.",
                400
            );
        }

        admin.permissions = {
            ...admin.permissions,
            ...req.body.permissions,
        };

        admin.updatedBy = req.user._id;
        admin.updatedAt = new Date();

        await admin.save();

        return successResponse(
            res,
            "Permissions updated successfully.",
            {
                permissions: admin.permissions,
            }
        );

    } catch (err) {

        console.error(err);

        return errorResponse(
            res,
            err.message
        );

    }
};

// =====================================================
// RESET ADMIN PASSWORD
// =====================================================

exports.resetAdminPassword = async (req, res) => {

    try {

        const {
            password,
        } = req.body;

        if (!password) {
            return errorResponse(
                res,
                "Password is required.",
                400
            );
        }

        const admin =
            await User.findById(req.params.id);

        if (!admin || admin.role !== "admin") {
            return errorResponse(
                res,
                "Admin not found.",
                404
            );
        }

        if (admin.adminLevel === "super") {
            return errorResponse(
                res,
                "Super Admin password cannot be reset.",
                403
            );
        }

        const hashedPassword =
            await bcrypt.hash(password, 12);

        admin.password = hashedPassword;

        admin.updatedBy = req.user._id;
        admin.updatedAt = new Date();

        await admin.save();

        return successResponse(
            res,
            "Password reset successfully."
        );

    } catch (err) {

        console.error(err);

        return errorResponse(
            res,
            err.message
        );

    }

};

// =====================================================
// BLOCK / UNBLOCK ADMIN
// =====================================================

exports.toggleBlock = async (req, res) => {

    try {

        const admin =
            await User.findById(req.params.id);

        if (!admin || admin.role !== "admin") {
            return errorResponse(
                res,
                "Admin not found.",
                404
            );
        }

        if (admin.adminLevel === "super") {
            return errorResponse(
                res,
                "Super Admin cannot be blocked.",
                403
            );
        }

        if (
            admin._id.toString() ===
            req.user._id.toString()
        ) {
            return errorResponse(
                res,
                "You cannot block your own account.",
                400
            );
        }

        admin.isBlocked = !admin.isBlocked;

        admin.updatedBy = req.user._id;
        admin.updatedAt = new Date();

        await admin.save();

        return successResponse(
            res,
            admin.isBlocked
                ? "Admin blocked successfully."
                : "Admin unblocked successfully.",
            {
                isBlocked: admin.isBlocked,
            }
        );

    } catch (err) {

        console.error(err);

        return errorResponse(
            res,
            err.message
        );

    }

};
// =====================================================
// DELETE ADMIN
// =====================================================

exports.deleteAdmin = async (req, res) => {
    try {

        const admin = await User.findById(req.params.id);

        if (!admin || admin.role !== "admin") {
            return errorResponse(
                res,
                "Admin not found.",
                404
            );
        }

        if (admin.adminLevel === "super") {
            return errorResponse(
                res,
                "Super Admin cannot be deleted.",
                403
            );
        }

        if (
            admin._id.toString() ===
            req.user._id.toString()
        ) {
            return errorResponse(
                res,
                "You cannot delete your own account.",
                400
            );
        }

        await admin.deleteOne();

        return successResponse(
            res,
            "Admin deleted successfully."
        );

    } catch (err) {

        console.error(err);

        return errorResponse(
            res,
            err.message
        );

    }

};

// =====================================================
// CHANGE ADMIN STATUS
// =====================================================

exports.changeStatus = async (req, res) => {

    try {

        const admin =
            await User.findById(req.params.id);

        if (!admin || admin.role !== "admin") {
            return errorResponse(
                res,
                "Admin not found.",
                404
            );
        }

        if (admin.adminLevel === "super") {
            return errorResponse(
                res,
                "Super Admin status cannot be changed.",
                403
            );
        }

        admin.isActive = !admin.isActive;

        admin.updatedBy = req.user._id;
        admin.updatedAt = new Date();

        await admin.save();

        return successResponse(
            res,
            admin.isActive
                ? "Admin activated successfully."
                : "Admin deactivated successfully.",
            {
                isActive: admin.isActive,
            }
        );

    } catch (err) {

        console.error(err);

        return errorResponse(
            res,
            err.message
        );

    }

};

// =====================================================
// BULK BLOCK / UNBLOCK
// =====================================================

exports.bulkBlock = async (req, res) => {

    try {

        const {
            ids,
            block,
        } = req.body;

        if (!Array.isArray(ids) || ids.length === 0) {
            return errorResponse(
                res,
                "No admin ids provided.",
                400
            );
        }

        await User.updateMany(
            {
                _id: { $in: ids },
                role: "admin",
                adminLevel: { $ne: "super" },
            },
            {
                $set: {
                    isBlocked: !!block,
                    updatedBy: req.user._id,
                    updatedAt: new Date(),
                },
            }
        );

        return successResponse(
            res,
            "Bulk operation completed successfully."
        );

    } catch (err) {

        console.error(err);

        return errorResponse(
            res,
            err.message
        );

    }

};

// =====================================================
// BULK DELETE
// =====================================================

exports.bulkDelete = async (req, res) => {

    try {

        const { ids } = req.body;

        if (!Array.isArray(ids) || ids.length === 0) {
            return errorResponse(
                res,
                "No admin ids provided.",
                400
            );
        }

        await User.deleteMany({
            _id: { $in: ids },
            role: "admin",
            adminLevel: { $ne: "super" },
        });

        return successResponse(
            res,
            "Selected admins deleted successfully."
        );

    } catch (err) {

        console.error(err);

        return errorResponse(
            res,
            err.message
        );

    }

};

// =====================================================
// RECENT ADMINS
// =====================================================

exports.getRecentAdmins = async (req, res) => {

    try {

        const admins =
            await User.find({
                role: "admin",
            })
                .select("-password")
                .sort({
                    createdAt: -1,
                })
                .limit(10);

        return successResponse(
            res,
            "Recent admins fetched successfully.",
            {
                admins,
            }
        );

    } catch (err) {

        console.error(err);

        return errorResponse(
            res,
            err.message
        );

    }

};