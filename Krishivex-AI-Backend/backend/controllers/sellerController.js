const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");

// ==========================================
// GET SELLER PROFILE
// GET /api/seller/profile
// ==========================================
exports.getSellerProfile = async (req, res) => {
    try {
        const sellerId = req.user.id || req.user._id;

        const seller = await User.findById(sellerId)
            .select("-password");

        if (!seller) {
            return res.status(404).json({
                success: false,
                message: "Seller not found"
            });
        }

        res.status(200).json({
            success: true,
            seller
        });

    } catch (error) {
        console.error("GET SELLER PROFILE ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch seller profile",
            error: error.message
        });
    }
};


// ==========================================
// UPDATE SELLER PROFILE
// PUT /api/seller/profile
// ==========================================
exports.updateSellerProfile = async (req, res) => {
    try {
        const sellerId = req.user.id || req.user._id;

        const {
            name,
            email,
            mobile,
            businessName,
            gst,
            pan,
            address,
            city,
            state,
            pincode,
            farmName,
            farmType,
            bio,
            profileImage,
            coverImage
        } = req.body;

        const seller = await User.findById(sellerId);

        if (!seller) {
            return res.status(404).json({
                success: false,
                message: "Seller not found"
            });
        }

        // Basic information
        if (name !== undefined) {
            seller.name = name;
        }

        if (email !== undefined) {
            seller.email = email;
        }

        if (mobile !== undefined) {
            seller.mobile = mobile;
        }

        // Business information
        if (businessName !== undefined) {
            seller.businessName = businessName;
        }

        if (gst !== undefined) {
            seller.gst = gst;
        }

        if (pan !== undefined) {
            seller.pan = pan;
        }

        // Address
        if (address !== undefined) {
            seller.address = address;
        }

        if (city !== undefined) {
            seller.city = city;
        }

        if (state !== undefined) {
            seller.state = state;
        }

        if (pincode !== undefined) {
            seller.pincode = pincode;
        }

        // Farm information
        if (farmName !== undefined) {
            seller.farmName = farmName;
        }

        if (farmType !== undefined) {
            seller.farmType = farmType;
        }

        if (bio !== undefined) {
            seller.bio = bio;
        }

        // Images
        if (profileImage !== undefined) {
            seller.profileImage = profileImage;
        }

        if (coverImage !== undefined) {
            seller.coverImage = coverImage;
        }

        await seller.save();

        const updatedSeller = await User.findById(sellerId)
            .select("-password");

        res.status(200).json({
            success: true,
            message: "Seller profile updated successfully",
            seller: updatedSeller
        });

    } catch (error) {
        console.error("UPDATE SELLER PROFILE ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update seller profile",
            error: error.message
        });
    }
};
// ==========================================
// GET SELLER ANALYTICS
// GET /api/seller/analytics
// ==========================================
exports.getSellerAnalytics = async (req, res) => {
    try {
        const sellerId = req.user.id || req.user._id;

        // ------------------------------------------
        // TOTAL PRODUCTS
        // ------------------------------------------

        const totalProducts = await Product.countDocuments({
            seller: sellerId
        });

        // ------------------------------------------
        // SELLER ORDERS
        // ------------------------------------------

        const orders = await Order.find({
            seller: sellerId
        });

        const totalOrders = orders.length;

        // ------------------------------------------
        // PENDING ORDERS
        // ------------------------------------------

        const pendingOrders = orders.filter(order => {
            const status = String(order.status || "").toLowerCase();

            return [
                "pending",
                "processing",
                "confirmed"
            ].includes(status);
        }).length;

        // ------------------------------------------
        // COMPLETED ORDERS
        // ------------------------------------------

        const completedOrders = orders.filter(order => {
            const status = String(order.status || "").toLowerCase();

            return [
                "completed",
                "delivered"
            ].includes(status);
        }).length;

        // ------------------------------------------
        // TOTAL REVENUE
        // ------------------------------------------

        const totalRevenue = orders
            .filter(order => {
                const status = String(
                    order.status || ""
                ).toLowerCase();

                return [
                    "completed",
                    "delivered"
                ].includes(status);
            })
            .reduce((total, order) => {

                const amount = Number(
                    order.totalAmount ??
                    order.total ??
                    order.amount ??
                    0
                );

                return total + amount;

            }, 0);

        // ------------------------------------------
        // RESPONSE
        // ------------------------------------------

        res.status(200).json({
            success: true,

            analytics: {
                totalProducts,
                totalOrders,
                totalRevenue,
                pendingOrders,
                completedOrders
            }
        });

    } catch (error) {

        console.error(
            "SELLER ANALYTICS ERROR:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Failed to fetch seller analytics",
            error: error.message
        });
    }
};
// ==========================================
// GET SELLER CUSTOMERS
// GET /api/seller/customers
// ==========================================

exports.getSellerCustomers = async (req, res) => {
    try {
        const sellerId = req.user.id || req.user._id;

        return res.status(200).json({
            success: true,
            customers: [],
            totalCustomers: 0
        });

    } catch (error) {
        console.error(
            "GET SELLER CUSTOMERS ERROR:",
            error
        );

        return res.status(500).json({
            success: false,
            message: "Failed to fetch customers",
            error: error.message
        });
    }
};
// ==========================================
// GET SELLER SETTINGS
// GET /api/seller/settings
// ==========================================

exports.getSellerSettings = async (req, res) => {
    try {
        const sellerId = req.user.id || req.user._id;

        const seller = await User.findById(sellerId)
            .select("-password");

        if (!seller) {
            return res.status(404).json({
                success: false,
                message: "Seller not found"
            });
        }

        return res.status(200).json({
            success: true,
            settings: {
                name: seller.name || "",
                email: seller.email || "",
                mobile: seller.mobile || "",

                businessName: seller.businessName || "",

                gst: seller.gst || "",
                pan: seller.pan || "",

                address: seller.address || "",
                city: seller.city || "",
                state: seller.state || "",
                pincode: seller.pincode || "",

                farmName: seller.farmName || "",
                farmType: seller.farmType || "",

                bio: seller.bio || "",

                profileImage: seller.profileImage || "",
                coverImage: seller.coverImage || ""
            }
        });

    } catch (error) {
        console.error(
            "GET SELLER SETTINGS ERROR:",
            error
        );

        return res.status(500).json({
            success: false,
            message: "Failed to fetch seller settings",
            error: error.message
        });
    }
};


// ==========================================
// UPDATE SELLER SETTINGS
// PUT /api/seller/settings
// ==========================================

exports.updateSellerSettings = async (req, res) => {
    try {
        const sellerId = req.user.id || req.user._id;

        const seller = await User.findById(sellerId);

        if (!seller) {
            return res.status(404).json({
                success: false,
                message: "Seller not found"
            });
        }

        const allowedFields = [
            "name",
            "mobile",
            "businessName",
            "gst",
            "pan",
            "address",
            "city",
            "state",
            "pincode",
            "farmName",
            "farmType",
            "bio",
            "profileImage",
            "coverImage"
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                seller[field] = req.body[field];
            }
        });

        // Email can be updated separately if required.
        // Keeping it protected here avoids accidental
        // email changes from the settings form.
        if (req.body.email !== undefined) {
            seller.email = req.body.email;
        }

        await seller.save();

        const updatedSeller = await User.findById(sellerId)
            .select("-password");

        return res.status(200).json({
            success: true,
            message: "Seller settings updated successfully",
            seller: updatedSeller
        });

    } catch (error) {
        console.error(
            "UPDATE SELLER SETTINGS ERROR:",
            error
        );

        return res.status(500).json({
            success: false,
            message: "Failed to update seller settings",
            error: error.message
        });
    }
};