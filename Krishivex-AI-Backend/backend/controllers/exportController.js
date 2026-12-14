const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");

const { generatePDF } = require("../services/exportPDF");
const { generateExcel } = require("../services/exportExcel");
const { generateCSV } = require("../services/exportCSV");

const { generateWord } = require("../services/exportWord");

/* ==========================================================
   GET REPORT DATA
========================================================== */

async function getReportData(type) {

    switch (type) {

        case "farmers":

            return await User.find({
                role: "farmer"
            }).lean();

        case "sellers":

            return await User.find({
                role: "seller"
            }).lean();

        case "products":

            return await Product.find()
                .populate("seller", "shopName")
                .lean();

        case "orders":

            return await Order.find()
                .populate("user", "name")
                .populate("seller", "shopName")
                .lean();

        case "dashboard":

            return [

                {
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

                }

            ];

        default:

            return [];

    }

}

/* ==========================================================
   EXPORT REPORT
========================================================== */

exports.exportReport = async (req, res) => {

    try {

        const {

            type,

            format

        } = req.query;

        if (!type || !format) {

            return res.status(400).json({

                success: false,

                message:
                    "type and format are required."

            });

        }

        const data =
            await getReportData(type);

        switch (format.toLowerCase()) {

            case "pdf":

                return generatePDF(
                    res,
                    `${type} Report`,
                    `${type}_report`,
                    data
                );

            case "excel":

                return generateExcel(
                    res,
                    `${type} Report`,
                    `${type}_report`,
                    data
                );

            case "csv":

                return generateCSV(
                    res,
                    `${type}_report`,
                    data
                );

           
                case "word":

    return generateWord(

        res,

        `${type} Report`,

        `${type}_report`,

        data

    );

            default:

                return res.status(400).json({

                    success: false,

                    message:
                        "Unsupported export format"

                });

        }

    }

    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message: err.message

        });

    }

};