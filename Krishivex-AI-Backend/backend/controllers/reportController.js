const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

const PDFDocument = require("pdfkit");
const ExcelJS = require("exceljs");
const { Parser } = require("json2csv");
const {
    Document,
    Packer,
    Paragraph,
    Table,
    TableRow,
    TableCell,
    TextRun
} = require("docx");

/* ===========================
   MODELS
=========================== */

const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");
const Activity = require("../models/Activity");

const ReportHistory = require("../models/ReportHistory");
const ReportExport = require("../models/ReportExport");
const ScheduledReport = require("../models/ScheduledReport");

/* ===========================
   REPORT DIRECTORY
=========================== */

const REPORT_FOLDER = path.join(
    __dirname,
    "../uploads/reports"
);

if (!fs.existsSync(REPORT_FOLDER)) {

    fs.mkdirSync(REPORT_FOLDER, {

        recursive: true

    });

}

/* ===========================
   HELPERS
=========================== */

const sendSuccess = (res, data = {}) => {

    return res.status(200).json({

        success: true,

        ...data

    });

};

const sendError = (res, error) => {

    console.error(error);

    return res.status(500).json({

        success: false,

        message: error.message || "Internal Server Error"

    });

};

const saveHistory = async (

    req,

    reportType,

    format,

    fileName = "",

    downloadUrl = ""

) => {

    try {

        await ReportHistory.create({

            reportType,

            format,

            generatedBy: req.user._id,

            fileName,

            downloadUrl,

            status: "Success"

        });

    }

    catch (err) {

        console.error(err);

    }

};

const saveExport = async (

    req,

    reportType,

    format,

    filePath

) => {

    try {

        await ReportExport.create({

            reportType,

            format,

            path: filePath,

            exportedBy: req.user._id

        });

    }

    catch (err) {

        console.error(err);

    }

};

const createFileName = (

    prefix,

    extension

) => {

    return `${prefix}-${Date.now()}.${extension}`;

};

/* ============================================================
   DASHBOARD REPORT
============================================================ */

exports.getDashboardReport = async (req, res) => {

    try {

        const [

            totalUsers,

            totalFarmers,

            totalSellers,

            totalProducts,

            totalOrders

        ] = await Promise.all([

            User.countDocuments(),

            User.countDocuments({

                role: "farmer"

            }),

            User.countDocuments({

                role: "seller"

            }),

            Product.countDocuments(),

            Order.countDocuments()

        ]);

        const deliveredOrders = await Order.countDocuments({

            status: "Delivered"

        });

        const pendingOrders = await Order.countDocuments({

            status: "Pending"

        });

        const cancelledOrders = await Order.countDocuments({

            status: "Cancelled"

        });

        const revenue = await Order.aggregate([

            {

                $match: {

                    paymentStatus: "Paid"

                }

            },

            {

                $group: {

                    _id: null,

                    totalRevenue: {

                        $sum: "$totalAmount"

                    }

                }

            }

        ]);

        const latestOrders = await Order.find()

            .sort({

                createdAt: -1

            })

            .limit(10)

            .populate(

                "user",

                "name email"

            )

            .populate(

                "seller",

                "name shopName"

            );

        const latestUsers = await User.find()

            .select(

                "name email role createdAt"

            )

            .sort({

                createdAt: -1

            })

            .limit(10);

        return sendSuccess(res, {

            dashboard: {

                totalUsers,

                totalFarmers,

                totalSellers,

                totalProducts,

                totalOrders,

                deliveredOrders,

                pendingOrders,

                cancelledOrders,

                totalRevenue:

                    revenue[0]?.totalRevenue || 0

            },

            latestUsers,

            latestOrders

        });

    }

    catch (error) {

        sendError(res, error);

    }

};
/* ============================================================
   FARMER REPORT
============================================================ */

exports.getFarmerReport = async (req, res) => {

    try {

        const {

            page = 1,

            limit = 10,

            search = "",

            state = "",

            district = "",

            status = "all",

            sort = "newest"

        } = req.query;

        const query = {

            role: "farmer"

        };

        /* ====================================
           SEARCH
        ==================================== */

        if (search) {

            query.$or = [

                {

                    name: {

                        $regex: search,

                        $options: "i"

                    }

                },

                {

                    email: {

                        $regex: search,

                        $options: "i"

                    }

                },

                {

                    phone: {

                        $regex: search,

                        $options: "i"

                    }

                }

            ];

        }

        /* ====================================
           STATE FILTER
        ==================================== */

        if (state) {

            query.state = state;

        }

        /* ====================================
           DISTRICT FILTER
        ==================================== */

        if (district) {

            query.district = district;

        }

        /* ====================================
           STATUS
        ==================================== */

        if (status === "active") {

            query.isBlocked = false;

        }

        if (status === "blocked") {

            query.isBlocked = true;

        }

        /* ====================================
           SORT
        ==================================== */

        let sortOption = {

            createdAt: -1

        };

        if (sort === "oldest") {

            sortOption = {

                createdAt: 1

            };

        }

        if (sort === "name") {

            sortOption = {

                name: 1

            };

        }

        /* ====================================
           TOTAL RECORDS
        ==================================== */

        const totalFarmers = await User.countDocuments(query);

        /* ====================================
           FARMERS
        ==================================== */

        const farmers = await User.find(query)

            .select("-password")

            .sort(sortOption)

            .skip(

                (Number(page) - 1) *

                Number(limit)

            )

            .limit(Number(limit));

        /* ====================================
           STATE ANALYTICS
        ==================================== */

        const stateAnalytics = await User.aggregate([

            {

                $match: {

                    role: "farmer"

                }

            },

            {

                $group: {

                    _id: "$state",

                    totalFarmers: {

                        $sum: 1

                    }

                }

            },

            {

                $sort: {

                    totalFarmers: -1

                }

            }

        ]);

        /* ====================================
           DISTRICT ANALYTICS
        ==================================== */

        const districtAnalytics = await User.aggregate([

            {

                $match: {

                    role: "farmer"

                }

            },

            {

                $group: {

                    _id: {

                        state: "$state",

                        district: "$district"

                    },

                    totalFarmers: {

                        $sum: 1

                    }

                }

            },

            {

                $sort: {

                    totalFarmers: -1

                }

            }

        ]);

        /* ====================================
           MONTHLY REGISTRATIONS
        ==================================== */

        const monthlyRegistrations = await User.aggregate([

            {

                $match: {

                    role: "farmer"

                }

            },

            {

                $group: {

                    _id: {

                        year: {

                            $year: "$createdAt"

                        },

                        month: {

                            $month: "$createdAt"

                        }

                    },

                    total: {

                        $sum: 1

                    }

                }

            },

            {

                $sort: {

                    "_id.year": 1,

                    "_id.month": 1

                }

            }

        ]);

        /* ====================================
           SUMMARY
        ==================================== */

        const summary = {

            totalFarmers:

                await User.countDocuments({

                    role: "farmer"

                }),

            activeFarmers:

                await User.countDocuments({

                    role: "farmer",

                    isBlocked: false

                }),

            blockedFarmers:

                await User.countDocuments({

                    role: "farmer",

                    isBlocked: true

                }),

            verifiedFarmers:

                await User.countDocuments({

                    role: "farmer",

                    isVerified: true

                })

        };

        /* ====================================
           PAGINATION
        ==================================== */

        const pagination = {

            page: Number(page),

            limit: Number(limit),

            totalPages: Math.ceil(

                totalFarmers /

                Number(limit)

            ),

            totalRecords: totalFarmers,

            hasNext:

                Number(page) <

                Math.ceil(

                    totalFarmers /

                    Number(limit)

                ),

            hasPrevious:

                Number(page) > 1

        };

        /* ====================================
           SAVE HISTORY
        ==================================== */

        await saveHistory(

            req,

            "Farmer Report",

            "API"

        );

        /* ====================================
           RESPONSE
        ==================================== */

        return sendSuccess(res, {

            summary,

            pagination,

            stateAnalytics,

            districtAnalytics,

            monthlyRegistrations,

            farmers

        });

    }

    catch (error) {

        sendError(res, error);

    }

};
/* ============================================================
   SELLER REPORT
============================================================ */

exports.getSellerReport = async (req, res) => {

    try {

        const {

            page = 1,
            limit = 10,
            search = "",
            state = "",
            status = "all",
            verified = "all",
            sort = "newest"

        } = req.query;

        const query = {

            role: "seller"

        };

        /* ====================================
           SEARCH
        ==================================== */

        if (search) {

            query.$or = [

                {

                    name: {

                        $regex: search,

                        $options: "i"

                    }

                },

                {

                    email: {

                        $regex: search,

                        $options: "i"

                    }

                },

                {

                    shopName: {

                        $regex: search,

                        $options: "i"

                    }

                },

                {

                    phone: {

                        $regex: search,

                        $options: "i"

                    }

                }

            ];

        }

        /* ====================================
           FILTERS
        ==================================== */

        if (state) {

            query.state = state;

        }

        if (status === "active") {

            query.isBlocked = false;

        }

        if (status === "blocked") {

            query.isBlocked = true;

        }

        if (verified === "verified") {

            query.isVerified = true;

        }

        if (verified === "unverified") {

            query.isVerified = false;

        }

        /* ====================================
           SORTING
        ==================================== */

        let sortOption = {

            createdAt: -1

        };

        if (sort === "oldest") {

            sortOption = {

                createdAt: 1

            };

        }

        if (sort === "name") {

            sortOption = {

                name: 1

            };

        }

        if (sort === "shop") {

            sortOption = {

                shopName: 1

            };

        }

        /* ====================================
           TOTAL SELLERS
        ==================================== */

        const totalRecords = await User.countDocuments(query);

        /* ====================================
           SELLERS
        ==================================== */

        const sellers = await User.find(query)

            .select("-password")

            .sort(sortOption)

            .skip(

                (Number(page) - 1) *

                Number(limit)

            )

            .limit(Number(limit));

        /* ====================================
           PRODUCT COUNTS
        ==================================== */

        const productStats = await Product.aggregate([

            {

                $group: {

                    _id: "$seller",

                    products: {

                        $sum: 1

                    },

                    stock: {

                        $sum: "$stock"

                    }

                }

            }

        ]);

        const productMap = {};

        productStats.forEach(item => {

            productMap[item._id?.toString()] = item;

        });

        /* ====================================
           ORDER COUNTS
        ==================================== */

        const orderStats = await Order.aggregate([

            {

                $group: {

                    _id: "$seller",

                    orders: {

                        $sum: 1

                    },

                    revenue: {

                        $sum: "$totalAmount"

                    }

                }

            }

        ]);

        const orderMap = {};

        orderStats.forEach(item => {

            orderMap[item._id?.toString()] = item;

        });

        /* ====================================
           FINAL DATA
        ==================================== */

        const sellerReport = sellers.map(seller => {

            const sellerId = seller._id.toString();

            return {

                ...seller.toObject(),

                totalProducts:

                    productMap[sellerId]?.products || 0,

                totalStock:

                    productMap[sellerId]?.stock || 0,

                totalOrders:

                    orderMap[sellerId]?.orders || 0,

                totalRevenue:

                    orderMap[sellerId]?.revenue || 0

            };

        });

        /* ====================================
           SUMMARY
        ==================================== */

        const summary = {

            totalSellers:

                await User.countDocuments({

                    role: "seller"

                }),

            verifiedSellers:

                await User.countDocuments({

                    role: "seller",

                    isVerified: true

                }),

            activeSellers:

                await User.countDocuments({

                    role: "seller",

                    isBlocked: false

                }),

            blockedSellers:

                await User.countDocuments({

                    role: "seller",

                    isBlocked: true

                }),

            totalRevenue:

                orderStats.reduce(

                    (sum, item) =>

                        sum + item.revenue,

                    0

                )

        };

        /* ====================================
           STATE ANALYTICS
        ==================================== */

        const stateAnalytics = await User.aggregate([

            {

                $match: {

                    role: "seller"

                }

            },

            {

                $group: {

                    _id: "$state",

                    sellers: {

                        $sum: 1

                    }

                }

            },

            {

                $sort: {

                    sellers: -1

                }

            }

        ]);

        /* ====================================
           MONTHLY REGISTRATIONS
        ==================================== */

        const monthlyRegistrations = await User.aggregate([

            {

                $match: {

                    role: "seller"

                }

            },

            {

                $group: {

                    _id: {

                        year: {

                            $year: "$createdAt"

                        },

                        month: {

                            $month: "$createdAt"

                        }

                    },

                    total: {

                        $sum: 1

                    }

                }

            },

            {

                $sort: {

                    "_id.year": 1,

                    "_id.month": 1

                }

            }

        ]);

        /* ====================================
           SAVE HISTORY
        ==================================== */

        await saveHistory(

            req,

            "Seller Report",

            "API"

        );

        /* ====================================
           RESPONSE
        ==================================== */

        return sendSuccess(res, {

            summary,

            pagination: {

                page: Number(page),

                limit: Number(limit),

                totalPages: Math.ceil(

                    totalRecords /

                    Number(limit)

                ),

                totalRecords,

                hasNext:

                    Number(page) <

                    Math.ceil(

                        totalRecords /

                        Number(limit)

                    ),

                hasPrevious:

                    Number(page) > 1

            },

            stateAnalytics,

            monthlyRegistrations,

            sellers: sellerReport

        });

    }

    catch (error) {

        sendError(res, error);

    }

};
/* ============================================================
   PRODUCT REPORT
============================================================ */

exports.getProductReport = async (req, res) => {

    try {

        const {

            page = 1,
            limit = 10,
            search = "",
            category = "",
            seller = "",
            stock = "all",
            minPrice = 0,
            maxPrice = 99999999,
            sort = "newest"

        } = req.query;

        const query = {};

        /* ====================================
           SEARCH
        ==================================== */

        if (search) {

            query.$or = [

                {
                    name: {
                        $regex: search,
                        $options: "i"
                    }
                },

                {
                    description: {
                        $regex: search,
                        $options: "i"
                    }
                }

            ];

        }

        /* ====================================
           CATEGORY
        ==================================== */

        if (category) {

            query.category = category;

        }

        /* ====================================
           SELLER
        ==================================== */

        if (seller) {

            query.seller = seller;

        }

        /* ====================================
           PRICE
        ==================================== */

        query.price = {

            $gte: Number(minPrice),

            $lte: Number(maxPrice)

        };

        /* ====================================
           STOCK
        ==================================== */

        if (stock === "available") {

            query.stock = {

                $gt: 0

            };

        }

        if (stock === "low") {

            query.stock = {

                $gt: 0,

                $lte: 10

            };

        }

        if (stock === "out") {

            query.stock = 0;

        }

        /* ====================================
           SORT
        ==================================== */

        let sortOption = {

            createdAt: -1

        };

        if (sort === "priceLow") {

            sortOption = {

                price: 1

            };

        }

        if (sort === "priceHigh") {

            sortOption = {

                price: -1

            };

        }

        if (sort === "name") {

            sortOption = {

                name: 1

            };

        }

        if (sort === "bestSelling") {

            sortOption = {

                sold: -1

            };

        }

        /* ====================================
           TOTAL
        ==================================== */

        const totalProducts = await Product.countDocuments(query);

        /* ====================================
           PRODUCTS
        ==================================== */

        const products = await Product.find(query)

            .populate(

                "seller",

                "name shopName email phone"

            )

            .sort(sortOption)

            .skip(

                (Number(page) - 1) *

                Number(limit)

            )

            .limit(Number(limit));

        /* ====================================
           CATEGORY ANALYTICS
        ==================================== */

        const categoryAnalytics = await Product.aggregate([

            {

                $group: {

                    _id: "$category",

                    totalProducts: {

                        $sum: 1

                    },

                    totalStock: {

                        $sum: "$stock"

                    },

                    averagePrice: {

                        $avg: "$price"

                    }

                }

            },

            {

                $sort: {

                    totalProducts: -1

                }

            }

        ]);

        /* ====================================
           INVENTORY ANALYTICS
        ==================================== */

        const inventory = {

            totalProducts:

                await Product.countDocuments(),

            availableProducts:

                await Product.countDocuments({

                    stock: {

                        $gt: 0

                    }

                }),

            lowStockProducts:

                await Product.countDocuments({

                    stock: {

                        $gt: 0,

                        $lte: 10

                    }

                }),

            outOfStockProducts:

                await Product.countDocuments({

                    stock: 0

                })

        };

        /* ====================================
           TOP PRODUCTS
        ==================================== */

        const bestSellingProducts = await Product.find()

            .sort({

                sold: -1

            })

            .limit(10)

            .populate(

                "seller",

                "shopName"

            );

        /* ====================================
           LOW STOCK
        ==================================== */

        const lowStockProducts = await Product.find({

            stock: {

                $gt: 0,

                $lte: 10

            }

        })

        .populate(

            "seller",

            "shopName"

        )

        .sort({

            stock: 1

        });

        /* ====================================
           OUT OF STOCK
        ==================================== */

        const outOfStockProducts = await Product.find({

            stock: 0

        })

        .populate(

            "seller",

            "shopName"

        );

        /* ====================================
           REVENUE
        ==================================== */

        const revenueAnalytics = await Order.aggregate([

            {

                $unwind: "$items"

            },

            {

                $group: {

                    _id: "$items.product",

                    revenue: {

                        $sum: {

                            $multiply: [

                                "$items.price",

                                "$items.quantity"

                            ]

                        }

                    },

                    quantitySold: {

                        $sum: "$items.quantity"

                    }

                }

            },

            {

                $sort: {

                    revenue: -1

                }

            }

        ]);

        /* ====================================
           HISTORY
        ==================================== */

        await saveHistory(

            req,

            "Product Report",

            "API"

        );

        /* ====================================
           RESPONSE
        ==================================== */

        return sendSuccess(res, {

            inventory,

            categoryAnalytics,

            revenueAnalytics,

            bestSellingProducts,

            lowStockProducts,

            outOfStockProducts,

            pagination: {

                page: Number(page),

                limit: Number(limit),

                totalPages: Math.ceil(

                    totalProducts /

                    Number(limit)

                ),

                totalRecords: totalProducts,

                hasNext:

                    Number(page) <

                    Math.ceil(

                        totalProducts /

                        Number(limit)

                    ),

                hasPrevious:

                    Number(page) > 1

            },

            products

        });

    }

    catch (error) {

        sendError(res, error);

    }

};
/* ============================================================
   ORDER REPORT
============================================================ */

exports.getOrderReport = async (req, res) => {

    try {

        const {

            page = 1,
            limit = 10,
            search = "",
            status = "",
            paymentStatus = "",
            paymentMethod = "",
            startDate = "",
            endDate = "",
            seller = "",
            customer = "",
            sort = "newest"

        } = req.query;

        const query = {};

        /* ==========================================
           STATUS
        ========================================== */

        if (status) {

            query.status = status;

        }

        if (paymentStatus) {

            query.paymentStatus = paymentStatus;

        }

        if (paymentMethod) {

            query.paymentMethod = paymentMethod;

        }

        if (seller) {

            query.seller = seller;

        }

        if (customer) {

            query.user = customer;

        }

        /* ==========================================
           DATE FILTER
        ========================================== */

        if (startDate || endDate) {

            query.createdAt = {};

            if (startDate) {

                query.createdAt.$gte = new Date(startDate);

            }

            if (endDate) {

                query.createdAt.$lte = new Date(endDate);

            }

        }

        /* ==========================================
           SEARCH ORDER ID
        ========================================== */

        if (search) {

            query.orderId = {

                $regex: search,

                $options: "i"

            };

        }

        /* ==========================================
           SORT
        ========================================== */

        let sortOption = {

            createdAt: -1

        };

        if (sort === "oldest") {

            sortOption = {

                createdAt: 1

            };

        }

        if (sort === "amountHigh") {

            sortOption = {

                totalAmount: -1

            };

        }

        if (sort === "amountLow") {

            sortOption = {

                totalAmount: 1

            };

        }

        /* ==========================================
           TOTAL
        ========================================== */

        const totalOrders = await Order.countDocuments(query);

        /* ==========================================
           ORDERS
        ========================================== */

        const orders = await Order.find(query)

            .populate(

                "user",

                "name email phone"

            )

            .populate(

                "seller",

                "name shopName"

            )

            .populate(

                "items.product",

                "name image"

            )

            .sort(sortOption)

            .skip(

                (Number(page)-1) *

                Number(limit)

            )

            .limit(Number(limit));

        /* ==========================================
           SUMMARY
        ========================================== */

        const summary = {

            totalOrders:

                await Order.countDocuments(),

            pendingOrders:

                await Order.countDocuments({

                    status:"Pending"

                }),

            confirmedOrders:

                await Order.countDocuments({

                    status:"Confirmed"

                }),

            packedOrders:

                await Order.countDocuments({

                    status:"Packed"

                }),

            shippedOrders:

                await Order.countDocuments({

                    status:"Shipped"

                }),

            deliveredOrders:

                await Order.countDocuments({

                    status:"Delivered"

                }),

            cancelledOrders:

                await Order.countDocuments({

                    status:"Cancelled"

                })

        };

        /* ==========================================
           PAYMENT ANALYTICS
        ========================================== */

        const paymentAnalytics = await Order.aggregate([

            {

                $group:{

                    _id:"$paymentMethod",

                    totalOrders:{

                        $sum:1

                    },

                    revenue:{

                        $sum:"$totalAmount"

                    }

                }

            },

            {

                $sort:{

                    revenue:-1

                }

            }

        ]);

        /* ==========================================
           PAYMENT STATUS
        ========================================== */

        const paymentStatusAnalytics = await Order.aggregate([

            {

                $group:{

                    _id:"$paymentStatus",

                    orders:{

                        $sum:1

                    }

                }

            }

        ]);

        /* ==========================================
           MONTHLY ORDERS
        ========================================== */

        const monthlyOrders = await Order.aggregate([

            {

                $group:{

                    _id:{

                        year:{

                            $year:"$createdAt"

                        },

                        month:{

                            $month:"$createdAt"

                        }

                    },

                    orders:{

                        $sum:1

                    },

                    revenue:{

                        $sum:"$totalAmount"

                    }

                }

            },

            {

                $sort:{

                    "_id.year":1,

                    "_id.month":1

                }

            }

        ]);

        /* ==========================================
           DAILY ORDERS
        ========================================== */

        const dailyOrders = await Order.aggregate([

            {

                $group:{

                    _id:{

                        year:{

                            $year:"$createdAt"

                        },

                        month:{

                            $month:"$createdAt"

                        },

                        day:{

                            $dayOfMonth:"$createdAt"

                        }

                    },

                    totalOrders:{

                        $sum:1

                    },

                    revenue:{

                        $sum:"$totalAmount"

                    }

                }

            },

            {

                $sort:{

                    "_id.year":1,

                    "_id.month":1,

                    "_id.day":1

                }

            }

        ]);

        /* ==========================================
           TOP CUSTOMERS
        ========================================== */

        const topCustomers = await Order.aggregate([

            {

                $group:{

                    _id:"$user",

                    totalOrders:{

                        $sum:1

                    },

                    totalSpent:{

                        $sum:"$totalAmount"

                    }

                }

            },

            {

                $lookup:{

                    from:"users",

                    localField:"_id",

                    foreignField:"_id",

                    as:"customer"

                }

            },

            {

                $unwind:"$customer"

            },

            {

                $project:{

                    customerName:"$customer.name",

                    email:"$customer.email",

                    totalOrders:1,

                    totalSpent:1

                }

            },

            {

                $sort:{

                    totalSpent:-1

                }

            },

            {

                $limit:10

            }

        ]);

        /* ==========================================
           HISTORY
        ========================================== */

        await saveHistory(

            req,

            "Order Report",

            "API"

        );

        /* ==========================================
           RESPONSE
        ========================================== */

        return sendSuccess(res,{

            summary,

            paymentAnalytics,

            paymentStatusAnalytics,

            monthlyOrders,

            dailyOrders,

            topCustomers,

            pagination:{

                page:Number(page),

                limit:Number(limit),

                totalPages:Math.ceil(

                    totalOrders/

                    Number(limit)

                ),

                totalRecords:totalOrders,

                hasNext:

                    Number(page)<

                    Math.ceil(

                        totalOrders/

                        Number(limit)

                    ),

                hasPrevious:

                    Number(page)>1

            },

            orders

        });

    }

    catch(error){

        sendError(res,error);

    }

};
/* ============================================================
   ORDER REPORT
============================================================ */

exports.getOrderReport = async (req, res) => {

    try {

        const {

            page = 1,
            limit = 10,
            search = "",
            status = "",
            paymentStatus = "",
            paymentMethod = "",
            startDate = "",
            endDate = "",
            seller = "",
            customer = "",
            sort = "newest"

        } = req.query;

        const query = {};

        /* ==========================================
           STATUS
        ========================================== */

        if (status) {

            query.status = status;

        }

        if (paymentStatus) {

            query.paymentStatus = paymentStatus;

        }

        if (paymentMethod) {

            query.paymentMethod = paymentMethod;

        }

        if (seller) {

            query.seller = seller;

        }

        if (customer) {

            query.user = customer;

        }

        /* ==========================================
           DATE FILTER
        ========================================== */

        if (startDate || endDate) {

            query.createdAt = {};

            if (startDate) {

                query.createdAt.$gte = new Date(startDate);

            }

            if (endDate) {

                query.createdAt.$lte = new Date(endDate);

            }

        }

        /* ==========================================
           SEARCH ORDER ID
        ========================================== */

        if (search) {

            query.orderId = {

                $regex: search,

                $options: "i"

            };

        }

        /* ==========================================
           SORT
        ========================================== */

        let sortOption = {

            createdAt: -1

        };

        if (sort === "oldest") {

            sortOption = {

                createdAt: 1

            };

        }

        if (sort === "amountHigh") {

            sortOption = {

                totalAmount: -1

            };

        }

        if (sort === "amountLow") {

            sortOption = {

                totalAmount: 1

            };

        }

        /* ==========================================
           TOTAL
        ========================================== */

        const totalOrders = await Order.countDocuments(query);

        /* ==========================================
           ORDERS
        ========================================== */

        const orders = await Order.find(query)

            .populate(

                "user",

                "name email phone"

            )

            .populate(

                "seller",

                "name shopName"

            )

            .populate(

                "items.product",

                "name image"

            )

            .sort(sortOption)

            .skip(

                (Number(page)-1) *

                Number(limit)

            )

            .limit(Number(limit));

        /* ==========================================
           SUMMARY
        ========================================== */

        const summary = {

            totalOrders:

                await Order.countDocuments(),

            pendingOrders:

                await Order.countDocuments({

                    status:"Pending"

                }),

            confirmedOrders:

                await Order.countDocuments({

                    status:"Confirmed"

                }),

            packedOrders:

                await Order.countDocuments({

                    status:"Packed"

                }),

            shippedOrders:

                await Order.countDocuments({

                    status:"Shipped"

                }),

            deliveredOrders:

                await Order.countDocuments({

                    status:"Delivered"

                }),

            cancelledOrders:

                await Order.countDocuments({

                    status:"Cancelled"

                })

        };

        /* ==========================================
           PAYMENT ANALYTICS
        ========================================== */

        const paymentAnalytics = await Order.aggregate([

            {

                $group:{

                    _id:"$paymentMethod",

                    totalOrders:{

                        $sum:1

                    },

                    revenue:{

                        $sum:"$totalAmount"

                    }

                }

            },

            {

                $sort:{

                    revenue:-1

                }

            }

        ]);

        /* ==========================================
           PAYMENT STATUS
        ========================================== */

        const paymentStatusAnalytics = await Order.aggregate([

            {

                $group:{

                    _id:"$paymentStatus",

                    orders:{

                        $sum:1

                    }

                }

            }

        ]);

        /* ==========================================
           MONTHLY ORDERS
        ========================================== */

        const monthlyOrders = await Order.aggregate([

            {

                $group:{

                    _id:{

                        year:{

                            $year:"$createdAt"

                        },

                        month:{

                            $month:"$createdAt"

                        }

                    },

                    orders:{

                        $sum:1

                    },

                    revenue:{

                        $sum:"$totalAmount"

                    }

                }

            },

            {

                $sort:{

                    "_id.year":1,

                    "_id.month":1

                }

            }

        ]);

        /* ==========================================
           DAILY ORDERS
        ========================================== */

        const dailyOrders = await Order.aggregate([

            {

                $group:{

                    _id:{

                        year:{

                            $year:"$createdAt"

                        },

                        month:{

                            $month:"$createdAt"

                        },

                        day:{

                            $dayOfMonth:"$createdAt"

                        }

                    },

                    totalOrders:{

                        $sum:1

                    },

                    revenue:{

                        $sum:"$totalAmount"

                    }

                }

            },

            {

                $sort:{

                    "_id.year":1,

                    "_id.month":1,

                    "_id.day":1

                }

            }

        ]);

        /* ==========================================
           TOP CUSTOMERS
        ========================================== */

        const topCustomers = await Order.aggregate([

            {

                $group:{

                    _id:"$user",

                    totalOrders:{

                        $sum:1

                    },

                    totalSpent:{

                        $sum:"$totalAmount"

                    }

                }

            },

            {

                $lookup:{

                    from:"users",

                    localField:"_id",

                    foreignField:"_id",

                    as:"customer"

                }

            },

            {

                $unwind:"$customer"

            },

            {

                $project:{

                    customerName:"$customer.name",

                    email:"$customer.email",

                    totalOrders:1,

                    totalSpent:1

                }

            },

            {

                $sort:{

                    totalSpent:-1

                }

            },

            {

                $limit:10

            }

        ]);

        /* ==========================================
           HISTORY
        ========================================== */

        await saveHistory(

            req,

            "Order Report",

            "API"

        );

        /* ==========================================
           RESPONSE
        ========================================== */

        return sendSuccess(res,{

            summary,

            paymentAnalytics,

            paymentStatusAnalytics,

            monthlyOrders,

            dailyOrders,

            topCustomers,

            pagination:{

                page:Number(page),

                limit:Number(limit),

                totalPages:Math.ceil(

                    totalOrders/

                    Number(limit)

                ),

                totalRecords:totalOrders,

                hasNext:

                    Number(page)<

                    Math.ceil(

                        totalOrders/

                        Number(limit)

                    ),

                hasPrevious:

                    Number(page)>1

            },

            orders

        });

    }

    catch(error){

        sendError(res,error);

    }

};
/* ============================================================
   MONTHLY REVENUE
============================================================ */

exports.getMonthlyRevenue = async (req, res) => {

    try {

        const revenue = await Order.aggregate([

            {
                $match: {
                    paymentStatus: "Paid"
                }
            },

            {
                $group: {

                    _id: {

                        year: {
                            $year: "$createdAt"
                        },

                        month: {
                            $month: "$createdAt"
                        }

                    },

                    revenue: {
                        $sum: "$totalAmount"
                    },

                    orders: {
                        $sum: 1
                    }

                }

            },

            {
                $sort: {
                    "_id.year": 1,
                    "_id.month": 1
                }
            }

        ]);

        return sendSuccess(res, {

            chart: revenue

        });

    }

    catch (error) {

        sendError(res, error);

    }

};

/* ============================================================
   ORDER STATUS CHART
============================================================ */

exports.getOrderStatusChart = async (req, res) => {

    try {

        const chart = await Order.aggregate([

            {

                $group: {

                    _id: "$status",

                    value: {

                        $sum: 1

                    }

                }

            },

            {

                $sort: {

                    value: -1

                }

            }

        ]);

        return sendSuccess(res, {

            chart

        });

    }

    catch (error) {

        sendError(res, error);

    }

};

/* ============================================================
   DAILY SALES
============================================================ */

exports.getDailySales = async (req, res) => {

    try {

        const days = Number(req.query.days) || 30;

        const startDate = new Date();

        startDate.setDate(

            startDate.getDate() - days

        );

        const sales = await Order.aggregate([

            {

                $match: {

                    paymentStatus: "Paid",

                    createdAt: {

                        $gte: startDate

                    }

                }

            },

            {

                $group: {

                    _id: {

                        year: {

                            $year: "$createdAt"

                        },

                        month: {

                            $month: "$createdAt"

                        },

                        day: {

                            $dayOfMonth: "$createdAt"

                        }

                    },

                    revenue: {

                        $sum: "$totalAmount"

                    },

                    orders: {

                        $sum: 1

                    }

                }

            },

            {

                $sort: {

                    "_id.year": 1,

                    "_id.month": 1,

                    "_id.day": 1

                }

            }

        ]);

        return sendSuccess(res, {

            sales

        });

    }

    catch (error) {

        sendError(res, error);

    }

};

/* ============================================================
   TOP PRODUCTS
============================================================ */

exports.getTopProducts = async (req, res) => {

    try {

        const limit = Number(req.query.limit) || 10;

        const products = await Product.find()

            .populate(

                "seller",

                "name shopName"

            )

            .sort({

                sold: -1,

                rating: -1

            })

            .limit(limit);

        return sendSuccess(res, {

            products

        });

    }

    catch (error) {

        sendError(res, error);

    }

};

/* ============================================================
   TOP SELLERS
============================================================ */

exports.getTopSellers = async (req, res) => {

    try {

        const limit = Number(req.query.limit) || 10;

        const sellers = await Order.aggregate([

            {

                $match: {

                    paymentStatus: "Paid"

                }

            },

            {

                $group: {

                    _id: "$seller",

                    revenue: {

                        $sum: "$totalAmount"

                    },

                    totalOrders: {

                        $sum: 1

                    }

                }

            },

            {

                $lookup: {

                    from: "users",

                    localField: "_id",

                    foreignField: "_id",

                    as: "seller"

                }

            },

            {

                $unwind: "$seller"

            },

            {

                $project: {

                    sellerId: "$seller._id",

                    sellerName: "$seller.name",

                    shopName: "$seller.shopName",

                    email: "$seller.email",

                    phone: "$seller.phone",

                    revenue: 1,

                    totalOrders: 1

                }

            },

            {

                $sort: {

                    revenue: -1

                }

            },

            {

                $limit: limit

            }

        ]);

        return sendSuccess(res, {

            sellers

        });

    }

    catch (error) {

        sendError(res, error);

    }

};
/* ============================================================
   EXPORT PDF REPORT
============================================================ */

exports.exportPDF = async (req, res) => {

    try {

        const reportType = req.query.type || "dashboard";

        let reportData = {};

        switch (reportType) {

            case "farmers":

                reportData = await User.find({

                    role: "farmer"

                }).select("-password");

                break;

            case "sellers":

                reportData = await User.find({

                    role: "seller"

                }).select("-password");

                break;

            case "products":

                reportData = await Product.find()

                    .populate(

                        "seller",

                        "name shopName"

                    );

                break;

            case "orders":

                reportData = await Order.find()

                    .populate(

                        "user",

                        "name"

                    )

                    .populate(

                        "seller",

                        "shopName"

                    );

                break;

            default:

                reportData = {

                    users: await User.countDocuments(),

                    farmers: await User.countDocuments({

                        role: "farmer"

                    }),

                    sellers: await User.countDocuments({

                        role: "seller"

                    }),

                    products: await Product.countDocuments(),

                    orders: await Order.countDocuments()

                };

        }

        const fileName = createFileName(

            reportType,

            "pdf"

        );

        const filePath = path.join(

            REPORT_FOLDER,

            fileName

        );

        const doc = new PDFDocument({

            margin: 40,

            size: "A4"

        });

        const stream = fs.createWriteStream(

            filePath

        );

        doc.pipe(stream);

        /* =============================
           HEADER
        ============================= */

        doc

            .fontSize(24)

            .fillColor("#0B5ED7")

            .text(

                "Krishivex AI",

                {

                    align: "center"

                }

            );

        doc.moveDown();

        doc

            .fontSize(18)

            .fillColor("black")

            .text(

                reportType.toUpperCase() +

                " REPORT",

                {

                    align: "center"

                }

            );

        doc.moveDown();

        doc

            .fontSize(10)

            .text(

                "Generated : " +

                new Date().toLocaleString()

            );

        doc.moveDown();

        /* =============================
           DASHBOARD REPORT
        ============================= */

        if (!Array.isArray(reportData)) {

            Object.entries(reportData).forEach(

                ([key, value]) => {

                    doc

                        .fontSize(12)

                        .text(

                            `${key} : ${value}`

                        );

                }

            );

        }

        /* =============================
           TABLE REPORTS
        ============================= */

        else {

            reportData.forEach(

                (row, index) => {

                    doc

                        .fontSize(11)

                        .fillColor("blue")

                        .text(

                            `Record ${index + 1}`

                        );

                    doc.moveDown(0.2);

                    Object.entries(

                        row.toObject ?

                        row.toObject() :

                        row

                    ).forEach(

                        ([key, value]) => {

                            if (

                                typeof value ===

                                "object"

                            ) return;

                            doc

                                .fillColor("black")

                                .text(

                                    `${key}: ${value}`

                                );

                        }

                    );

                    doc.moveDown();

                    doc.moveTo(

                        40,

                        doc.y

                    )

                    .lineTo(

                        560,

                        doc.y

                    )

                    .stroke();

                    doc.moveDown();

                }

            );

        }

        doc.end();

        stream.on(

            "finish",

            async () => {

                await saveHistory(

                    req,

                    reportType,

                    "PDF",

                    fileName,

                    "/uploads/reports/" +

                    fileName

                );

                await saveExport(

                    req,

                    reportType,

                    "PDF",

                    "/uploads/reports/" +

                    fileName

                );

                return res.download(

                    filePath

                );

            }

        );

    }

    catch (error) {

        sendError(

            res,

            error

        );

    }

};
/* ============================================================
   EXPORT EXCEL REPORT
============================================================ */

exports.exportExcel = async (req, res) => {

    try {

        const reportType = req.query.type || "dashboard";

        let data = [];

        switch (reportType) {

            case "farmers":

                data = await User.find({
                    role: "farmer"
                }).select("-password");

                break;

            case "sellers":

                data = await User.find({
                    role: "seller"
                }).select("-password");

                break;

            case "products":

                data = await Product.find()
                    .populate(
                        "seller",
                        "name shopName"
                    );

                break;

            case "orders":

                data = await Order.find()
                    .populate(
                        "user",
                        "name"
                    )
                    .populate(
                        "seller",
                        "shopName"
                    );

                break;

            default:

                data = [{
                    TotalUsers:
                        await User.countDocuments(),

                    TotalFarmers:
                        await User.countDocuments({
                            role: "farmer"
                        }),

                    TotalSellers:
                        await User.countDocuments({
                            role: "seller"
                        }),

                    TotalProducts:
                        await Product.countDocuments(),

                    TotalOrders:
                        await Order.countDocuments()
                }];

        }

        const workbook = new ExcelJS.Workbook();

        workbook.creator = "Krishivex AI";

        workbook.created = new Date();

        const worksheet = workbook.addWorksheet(

            reportType.toUpperCase()

        );

        /* =====================================
           TITLE
        ===================================== */

        worksheet.mergeCells("A1:H1");

        worksheet.getCell("A1").value =

            "Krishivex AI Report";

        worksheet.getCell("A1").font = {

            size: 18,

            bold: true

        };

        worksheet.getCell("A1").alignment = {

            horizontal: "center"

        };

        worksheet.addRow([]);

        /* =====================================
           HEADERS
        ===================================== */

        if (data.length > 0) {

            const headers = Object.keys(

                data[0].toObject ?

                data[0].toObject() :

                data[0]

            );

            const headerRow = worksheet.addRow(

                headers

            );

            headerRow.font = {

                bold: true

            };

            headerRow.eachCell(cell => {

                cell.fill = {

                    type: "pattern",

                    pattern: "solid",

                    fgColor: {

                        argb: "0B5ED7"

                    }

                };

                cell.font = {

                    bold: true,

                    color: {

                        argb: "FFFFFF"

                    }

                };

            });

            /* ==========================
               DATA
            ========================== */

            data.forEach(item => {

                const row = [];

                Object.values(

                    item.toObject ?

                    item.toObject() :

                    item

                ).forEach(value => {

                    if (

                        typeof value ===

                        "object"

                    ) {

                        row.push(

                            JSON.stringify(value)

                        );

                    }

                    else {

                        row.push(value);

                    }

                });

                worksheet.addRow(row);

            });

        }

        /* =====================================
           AUTO WIDTH
        ===================================== */

        worksheet.columns.forEach(column => {

            let max = 15;

            column.eachCell(cell => {

                max = Math.max(

                    max,

                    String(

                        cell.value || ""

                    ).length + 3

                );

            });

            column.width = max;

        });

        /* =====================================
           SAVE
        ===================================== */

        const fileName = createFileName(

            reportType,

            "xlsx"

        );

        const filePath = path.join(

            REPORT_FOLDER,

            fileName

        );

        await workbook.xlsx.writeFile(

            filePath

        );

        await saveHistory(

            req,

            reportType,

            "Excel",

            fileName,

            "/uploads/reports/" +

            fileName

        );

        await saveExport(

            req,

            reportType,

            "Excel",

            "/uploads/reports/" +

            fileName

        );

        return res.download(

            filePath

        );

    }

    catch (error) {

        sendError(

            res,

            error

        );

    }

};
/* ============================================================
   EXPORT CSV REPORT
============================================================ */

exports.exportCSV = async (req, res) => {

    try {

        const reportType = req.query.type || "dashboard";

        let data = [];

        switch (reportType) {

            case "farmers":

                data = await User.find({

                    role: "farmer"

                }).select("-password");

                break;

            case "sellers":

                data = await User.find({

                    role: "seller"

                }).select("-password");

                break;

            case "products":

                data = await Product.find()

                    .populate(

                        "seller",

                        "shopName"

                    );

                break;

            case "orders":

                data = await Order.find()

                    .populate(

                        "user",

                        "name"

                    )

                    .populate(

                        "seller",

                        "shopName"

                    );

                break;

            default:

                data = [{

                    totalUsers:

                        await User.countDocuments(),

                    totalFarmers:

                        await User.countDocuments({

                            role: "farmer"

                        }),

                    totalSellers:

                        await User.countDocuments({

                            role: "seller"

                        }),

                    totalProducts:

                        await Product.countDocuments(),

                    totalOrders:

                        await Order.countDocuments()

                }];

        }

        const json = data.map(item =>

            item.toObject ?

            item.toObject() :

            item

        );

        const parser = new Parser();

        const csv = parser.parse(json);

        const fileName = createFileName(

            reportType,

            "csv"

        );

        const filePath = path.join(

            REPORT_FOLDER,

            fileName

        );

        fs.writeFileSync(

            filePath,

            csv

        );

        await saveHistory(

            req,

            reportType,

            "CSV",

            fileName,

            "/uploads/reports/" +

            fileName

        );

        await saveExport(

            req,

            reportType,

            "CSV",

            "/uploads/reports/" +

            fileName

        );

        return res.download(

            filePath

        );

    }

    catch (error) {

        sendError(

            res,

            error

        );

    }

};
/* ============================================================
   EXPORT WORD REPORT
============================================================ */

exports.exportWord = async (req, res) => {

    try {

        const reportType = req.query.type || "dashboard";

        let data = [];

        switch (reportType) {

            case "farmers":

                data = await User.find({
                    role: "farmer"
                }).select("-password");

                break;

            case "sellers":

                data = await User.find({
                    role: "seller"
                }).select("-password");

                break;

            case "products":

                data = await Product.find()
                    .populate(
                        "seller",
                        "shopName"
                    );

                break;

            case "orders":

                data = await Order.find()
                    .populate(
                        "user",
                        "name"
                    )
                    .populate(
                        "seller",
                        "shopName"
                    );

                break;

            default:

                data = [{
                    TotalUsers:
                        await User.countDocuments(),

                    TotalFarmers:
                        await User.countDocuments({
                            role: "farmer"
                        }),

                    TotalSellers:
                        await User.countDocuments({
                            role: "seller"
                        }),

                    TotalProducts:
                        await Product.countDocuments(),

                    TotalOrders:
                        await Order.countDocuments()
                }];

        }

        const children = [];

        children.push(

            new Paragraph({

                children: [

                    new TextRun({

                        text: "Krishivex AI",

                        bold: true,

                        size: 36

                    })

                ]

            })

        );

        children.push(

            new Paragraph({

                children: [

                    new TextRun({

                        text: reportType.toUpperCase() + " REPORT",

                        bold: true,

                        size: 28

                    })

                ]

            })

        );

        children.push(new Paragraph(""));

        data.forEach(item => {

            const obj = item.toObject
                ? item.toObject()
                : item;

            Object.entries(obj).forEach(

                ([key, value]) => {

                    if (typeof value === "object")
                        return;

                    children.push(

                        new Paragraph({

                            children: [

                                new TextRun({

                                    text:

                                        key + " : " + value

                                })

                            ]

                        })

                    );

                }

            );

            children.push(new Paragraph(""));

        });

        const doc = new Document({

            sections: [

                {

                    children

                }

            ]

        });

        const fileName = createFileName(

            reportType,

            "docx"

        );

        const filePath = path.join(

            REPORT_FOLDER,

            fileName

        );

        const buffer = await Packer.toBuffer(doc);

        fs.writeFileSync(

            filePath,

            buffer

        );

        await saveHistory(

            req,

            reportType,

            "Word",

            fileName,

            "/uploads/reports/" +

            fileName

        );

        await saveExport(

            req,

            reportType,

            "Word",

            "/uploads/reports/" +

            fileName

        );

        return res.download(filePath);

    }

    catch (error) {

        sendError(res, error);

    }

};
/* ============================================================
   REPORT HISTORY
============================================================ */

exports.getReportHistory = async (req, res) => {

    try {

        const {

            page = 1,

            limit = 10,

            reportType = "",

            format = ""

        } = req.query;

        const query = {};

        if (reportType) {

            query.reportType = reportType;

        }

        if (format) {

            query.format = format;

        }

        const totalRecords = await ReportHistory.countDocuments(query);

        const history = await ReportHistory.find(query)

            .populate(

                "generatedBy",

                "name email role"

            )

            .sort({

                createdAt: -1

            })

            .skip(

                (Number(page) - 1) *

                Number(limit)

            )

            .limit(

                Number(limit)

            );

        const summary = {

            totalReports:

                await ReportHistory.countDocuments(),

            pdfReports:

                await ReportHistory.countDocuments({

                    format: "PDF"

                }),

            excelReports:

                await ReportHistory.countDocuments({

                    format: "Excel"

                }),

            csvReports:

                await ReportHistory.countDocuments({

                    format: "CSV"

                }),

            wordReports:

                await ReportHistory.countDocuments({

                    format: "Word"

                })

        };

        return sendSuccess(res, {

            summary,

            pagination: {

                page: Number(page),

                limit: Number(limit),

                totalPages: Math.ceil(

                    totalRecords /

                    Number(limit)

                ),

                totalRecords,

                hasNext:

                    Number(page) <

                    Math.ceil(

                        totalRecords /

                        Number(limit)

                    ),

                hasPrevious:

                    Number(page) > 1

            },

            history

        });

    }

    catch (error) {

        sendError(res, error);

    }

};
/* ============================================================
   ADMIN STATISTICS
============================================================ */

exports.getAdminStatistics = async (req, res) => {

    try {

        const [

            users,
            farmers,
            sellers,
            products,
            orders

        ] = await Promise.all([

            User.countDocuments(),

            User.countDocuments({

                role: "farmer"

            }),

            User.countDocuments({

                role: "seller"

            }),

            Product.countDocuments(),

            Order.countDocuments()

        ]);

        const revenue = await Order.aggregate([

            {

                $match: {

                    paymentStatus: "Paid"

                }

            },

            {

                $group: {

                    _id: null,

                    revenue: {

                        $sum: "$totalAmount"

                    }

                }

            }

        ]);

        const activities = await Activity.find()

            .sort({

                createdAt: -1

            })

            .limit(15);

        return sendSuccess(res, {

            statistics: {

                users,

                farmers,

                sellers,

                products,

                orders,

                revenue:

                    revenue[0]?.revenue || 0

            },

            activities

        });

    }

    catch (error) {

        sendError(res, error);

    }

};
/* ============================================================
   REVENUE FORECAST
============================================================ */

exports.getRevenueForecast = async (req, res) => {

    try {

        const monthlyRevenue = await Order.aggregate([

            {

                $match: {

                    paymentStatus: "Paid"

                }

            },

            {

                $group: {

                    _id: {

                        year: {

                            $year: "$createdAt"

                        },

                        month: {

                            $month: "$createdAt"

                        }

                    },

                    revenue: {

                        $sum: "$totalAmount"

                    }

                }

            },

            {

                $sort: {

                    "_id.year": 1,

                    "_id.month": 1

                }

            }

        ]);

        const averageRevenue =

            monthlyRevenue.length

                ? monthlyRevenue.reduce(

                    (sum, item) =>

                        sum + item.revenue,

                    0

                ) /

                monthlyRevenue.length

                : 0;

        return sendSuccess(res, {

            monthlyRevenue,

            forecast: {

                nextMonth:

                    Math.round(

                        averageRevenue

                    ),

                yearlyForecast:

                    Math.round(

                        averageRevenue * 12

                    )

            }

        });

    }

    catch (error) {

        sendError(res, error);

    }

};
/* ============================================================
   DOWNLOAD REPORT
============================================================ */

exports.downloadReport = async (req, res) => {

    try {

        const exportFile =

            await ReportExport.findById(

                req.params.id

            );

        if (!exportFile) {

            return res.status(404).json({

                success: false,

                message: "Report not found."

            });

        }

        const file = path.join(

            __dirname,

            "..",

            exportFile.path

        );

        return res.download(file);

    }

    catch (error) {

        sendError(res, error);

    }

};
/* ============================================================
   DELETE EXPORTED REPORT
============================================================ */

exports.deleteExport = async (req, res) => {

    try {

        const report =

            await ReportExport.findById(

                req.params.id

            );

        if (!report) {

            return res.status(404).json({

                success: false,

                message: "Export not found."

            });

        }

        const filePath = path.join(

            __dirname,

            "..",

            report.path

        );

        if (

            fs.existsSync(filePath)

        ) {

            fs.unlinkSync(filePath);

        }

        await report.deleteOne();

        return sendSuccess(res, {

            message:

                "Export deleted successfully."

        });

    }

    catch (error) {

        sendError(res, error);

    }

};
/* ============================================================
   CLEANUP REPORTS
============================================================ */

exports.cleanupReports = async (req, res) => {

    try {

        const days =

            Number(

                req.query.days

            ) || 30;

        const cutoff =

            new Date();

        cutoff.setDate(

            cutoff.getDate() - days

        );

        const reports =

            await ReportExport.find({

                createdAt: {

                    $lt: cutoff

                }

            });

        for (

            const report of reports

        ) {

            const file = path.join(

                __dirname,

                "..",

                report.path

            );

            if (

                fs.existsSync(file)

            ) {

                fs.unlinkSync(file);

            }

            await report.deleteOne();

        }

        return sendSuccess(res, {

            deleted:

                reports.length

        });

    }

    catch (error) {

        sendError(res, error);

    }

};
exports.getFinanceReport = async (req, res) => {
    return res.json({
        success: true,
        message: "Finance report placeholder"
    });
};

exports.getScheduledReports = async (req, res) => {
    return res.json({
        success: true,
        reports: []
    });
};

exports.createScheduledReport = async (req, res) => {
    return res.json({
        success: true,
        message: "Created"
    });
};

exports.updateScheduledReport = async (req, res) => {
    return res.json({
        success: true,
        message: "Updated"
    });
};

exports.deleteScheduledReport = async (req, res) => {
    return res.json({
        success: true,
        message: "Deleted"
    });
};