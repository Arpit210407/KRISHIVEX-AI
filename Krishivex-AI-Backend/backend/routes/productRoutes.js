const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");

const router = express.Router();

const productController = require("../controllers/productController");
const { auth } = require("../middleware/auth");



// ======================================================
// UPLOAD DIRECTORY
// ======================================================

const uploadDirectory = path.join(
  __dirname,
  "../uploads/products"
);

if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, {
    recursive: true,
  });
}


// ======================================================
// MULTER STORAGE
// ======================================================

const storage = multer.diskStorage({

  destination: function (req, file, cb) {
    cb(null, uploadDirectory);
  },

  filename: function (req, file, cb) {

    const extension =
      path.extname(file.originalname);

    const filename =
      "product-" +
      Date.now() +
      "-" +
      Math.round(Math.random() * 1000000) +
      extension;

    cb(null, filename);
  },

});


// ======================================================
// IMAGE FILTER
// ======================================================

const fileFilter = function (
  req,
  file,
  cb
) {

  if (
    file.mimetype &&
    file.mimetype.startsWith("image/")
  ) {

    cb(null, true);

  } else {

    cb(
      new Error(
        "Only image files are allowed."
      ),
      false
    );

  }

};


// ======================================================
// MULTER
// ======================================================

const upload = multer({

  storage,

  fileFilter,

  limits: {
    files: 5,
    fileSize: 5 * 1024 * 1024,
  },

});


// ======================================================
// PUBLIC MARKETPLACE
// ======================================================

router.get(
  "/",
  productController.getProducts
);


// ======================================================
// SINGLE PRODUCT
// ======================================================

router.get(
  "/:id",
  productController.getProduct
);


// ======================================================
// SELLER - MY PRODUCTS
// ======================================================

router.get(
  "/seller/my-products",
  auth,
  productController.sellerProducts
);


// ======================================================
// ADMIN - ALL PRODUCTS
// ======================================================

router.get(
  "/admin/all",
  auth,
  productController.getAdminProducts
);


// ======================================================
// ADMIN - PENDING PRODUCTS
// ======================================================

router.get(
  "/admin/pending",
  auth,
  productController.getPendingProducts
);


// ======================================================
// ADMIN - PRODUCT STATISTICS
// ======================================================

router.get(
  "/admin/statistics",
  auth,
  productController.getProductStatistics
);


// ======================================================
// ADMIN - APPROVE
// ======================================================

router.put(
  "/admin/:id/approve",
  auth,
  productController.approveProduct
);


// ======================================================
// ADMIN - REJECT
// ======================================================

router.put(
  "/admin/:id/reject",
  auth,
  productController.rejectProduct
);


// ======================================================
// ADMIN - BULK APPROVE
// ======================================================

router.put(
  "/admin/bulk/approve",
  auth,
  productController.bulkApproveProducts
);


// ======================================================
// ADMIN - BULK REJECT
// ======================================================

router.put(
  "/admin/bulk/reject",
  auth,
  productController.bulkRejectProducts
);


// ======================================================
// ADMIN - BULK DELETE
// ======================================================

router.delete(
  "/admin/bulk/delete",
  auth,
  productController.bulkDeleteProducts
);


// ======================================================
// SELLER - UPLOAD
// ======================================================

router.post(
  "/",
  auth,
  upload.array("images", 5),
  productController.uploadProduct
);


// ======================================================
// SELLER - UPDATE PRODUCT
// ======================================================

router.put(
  "/:id",
  auth,
  productController.updateProduct
);


// ======================================================
// SELLER - UPDATE STOCK
// ======================================================

router.put(
  "/:id/stock",
  auth,
  productController.updateProductStock
);


// ======================================================
// SELLER - UPDATE IMAGES
// ======================================================

router.put(
  "/:id/images",
  auth,
  upload.array("images", 5),
  productController.updateProductImages
);


// ======================================================
// SELLER - DELETE IMAGE
// ======================================================

router.delete(
  "/:id/images/:image",
  auth,
  productController.deleteProductImage
);


// ======================================================
// DELETE PRODUCT
// ======================================================

router.delete(
  "/:id",
  auth,
  productController.deleteProduct
);


// ======================================================
// TOGGLE STATUS
// ======================================================

router.patch(
  "/:id/status",
  auth,
  productController.toggleProductStatus
);


// ======================================================
// SEARCH
// ======================================================

router.get(
  "/search",
  productController.searchProducts
);


// ======================================================
// CATEGORY
// ======================================================

router.get(
  "/category/:category",
  productController.getProductsByCategory
);


// ======================================================
// LATEST
// ======================================================

router.get(
  "/latest",
  productController.latestProducts
);


// ======================================================
// FEATURED
// ======================================================

router.get(
  "/featured",
  productController.getFeaturedProducts
);


// ======================================================
// MULTER ERROR HANDLER
// ======================================================

router.use(
  function (
    error,
    req,
    res,
    next
  ) {

    console.error(
      "PRODUCT ROUTE ERROR:",
      error
    );


    if (
      error instanceof multer.MulterError
    ) {

      if (
        error.code === "LIMIT_FILE_SIZE"
      ) {

        return res.status(400).json({

          success: false,

          message:
            "Each image must be smaller than 5 MB.",

        });

      }


      if (
        error.code === "LIMIT_FILE_COUNT"
      ) {

        return res.status(400).json({

          success: false,

          message:
            "Maximum 5 images are allowed.",

        });

      }


      return res.status(400).json({

        success: false,

        message:
          error.message,

      });

    }


    if (
      error &&
      error.message ===
        "Only image files are allowed."
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Only image files are allowed.",

      });

    }


    next(error);

  }
);


module.exports = router;