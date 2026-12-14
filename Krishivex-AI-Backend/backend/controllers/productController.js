const Product = require("../models/Product");


// ======================================================
// HELPER FUNCTIONS
// ======================================================

const getSellerName = (user) => {
  return (
    user?.businessName ||
    user?.name ||
    "Seller"
  );
};


const isAdmin = (req) => {
  return req.user?.role === "admin";
};


const isProductOwner = (product, req) => {
  if (!product?.seller || !req.user?._id) {
    return false;
  }

  return (
    product.seller.toString() ===
    req.user._id.toString()
  );
};


const checkAdmin = (req, res) => {
  if (!isAdmin(req)) {
    res.status(403).json({
      success: false,
      message: "Admin access required.",
    });

    return false;
  }

  return true;
};


// ======================================================
// SELLER - UPLOAD PRODUCT
// IMPORTANT:
// Every new seller product starts as Pending.
// It cannot become live without admin approval.
// ======================================================

exports.uploadProduct = async (req, res) => {
  try {

    const images = req.files
      ? req.files.map(
          (file) =>
            "/uploads/products/" +
            file.filename
        )
      : [];


    const product = await Product.create({

      ...req.body,

      image:
        images[0] || "",

      images,

      seller:
        req.user._id,

      sellerName:
        getSellerName(req.user),

      // VERY IMPORTANT
      status: "Pending",

      isApproved: false,

    });


    return res.status(201).json({

      success: true,

      message:
        "Product uploaded successfully and sent for admin approval.",

      product,

    });

  } catch (error) {

    console.error(
      "UPLOAD PRODUCT ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message ||
        "Unable to upload product.",

    });

  }
};


// ======================================================
// ADD PRODUCT
// Also kept Pending.
// This prevents sellers from bypassing approval.
// ======================================================

exports.addProduct = async (req, res) => {
  try {

    const product =
      await Product.create({

        ...req.body,

        seller:
          req.user._id,

        sellerName:
          getSellerName(req.user),

        status:
          "Pending",

        isApproved:
          false,

      });


    return res.status(201).json({

      success: true,

      message:
        "Product added successfully and sent for admin approval.",

      product,

    });

  } catch (error) {

    console.error(
      "ADD PRODUCT ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message ||
        "Unable to add product.",

    });

  }
};


// ======================================================
// FARMER / PUBLIC MARKETPLACE
//
// ONLY:
// status = Active
// isApproved = true
//
// Pending and Rejected products NEVER appear here.
// ======================================================

exports.getProducts = async (req, res) => {
  try {

    const products =
      await Product.find({

        status: "Active",

        isApproved: true,

      })
      .populate(
        "seller",
        "name businessName email mobile"
      )
      .sort({
        createdAt: -1,
      });


    return res.json({

      success: true,

      count:
        products.length,

      products,

    });

  } catch (error) {

    console.error(
      "GET PRODUCTS ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Unable to fetch products.",

    });

  }
};


// ======================================================
// GET SINGLE PRODUCT
// ======================================================

exports.getProduct = async (req, res) => {
  try {

    const product =
      await Product.findById(
        req.params.id
      )
      .populate(
        "seller",
        "name businessName email mobile"
      );


    if (!product) {

      return res.status(404).json({

        success: false,

        message:
          "Product not found.",

      });

    }


    // Admin can see everything.
    if (isAdmin(req)) {

      return res.json({

        success: true,

        product,

      });

    }


    // Seller can see their own product.
    if (
      isProductOwner(
        product,
        req
      )
    ) {

      return res.json({

        success: true,

        product,

      });

    }


    // Farmers/public users can ONLY see
    // approved + active products.
    if (
      product.status !==
        "Active" ||
      product.isApproved !==
        true
    ) {

      return res.status(404).json({

        success: false,

        message:
          "Product is not available.",

      });

    }


    return res.json({

      success: true,

      product,

    });

  } catch (error) {

    console.error(
      "GET PRODUCT ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Unable to fetch product.",

    });

  }
};


// ======================================================
// SELLER - GET MY PRODUCTS
//
// Seller can see:
// Pending
// Active
// Rejected
// Inactive
// ======================================================

exports.sellerProducts = async (
  req,
  res
) => {

  try {

    const products =
      await Product.find({

        seller:
          req.user._id,

      })
      .sort({
        createdAt: -1,
      });


    return res.json({

      success: true,

      count:
        products.length,

      products,

    });

  } catch (error) {

    console.error(
      "SELLER PRODUCTS ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Unable to load seller products.",

    });

  }

};


// Alias
exports.getSellerProducts =
  exports.sellerProducts;


// ======================================================
// ADMIN - GET ALL PRODUCTS
//
// This is what Admin Products page uses.
// It returns REAL MongoDB products.
// ======================================================

exports.getAdminProducts = async (
  req,
  res
) => {

  try {

    if (!checkAdmin(req, res)) {
      return;
    }


    const products =
      await Product.find()

      .populate(
        "seller",
        "name businessName email mobile"
      )

      .sort({
        createdAt: -1,
      });


    return res.json({

      success: true,

      count:
        products.length,

      products,

    });

  } catch (error) {

    console.error(
      "ADMIN PRODUCTS ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Unable to load admin products.",

    });

  }

};


// ======================================================
// ADMIN - GET PENDING PRODUCTS
// ======================================================

exports.getPendingProducts = async (
  req,
  res
) => {

  try {

    if (!checkAdmin(req, res)) {
      return;
    }


    const products =
      await Product.find({

        status:
          "Pending",

      })

      .populate(
        "seller",
        "name businessName email mobile"
      )

      .sort({
        createdAt: -1,
      });


    return res.json({

      success: true,

      count:
        products.length,

      products,

    });

  } catch (error) {

    console.error(
      "PENDING PRODUCTS ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Unable to load pending products.",

    });

  }

};


// ======================================================
// ADMIN - APPROVE PRODUCT
//
// Pending
//   ↓
// Active
//   ↓
// Farmer Marketplace
// ======================================================

exports.approveProduct = async (
  req,
  res
) => {

  try {

    if (!checkAdmin(req, res)) {
      return;
    }


    const product =
      await Product.findById(
        req.params.id
      );


    if (!product) {

      return res.status(404).json({

        success: false,

        message:
          "Product not found.",

      });

    }


    product.status =
      "Active";

    product.isApproved =
      true;


    // Save approval time only if
    // your schema supports this field.
    if (
      Object.prototype.hasOwnProperty.call(
        product.toObject(),
        "approvedAt"
      )
    ) {

      product.approvedAt =
        new Date();

    }


    // Clear rejection reason if field exists.
    if (
      Object.prototype.hasOwnProperty.call(
        product.toObject(),
        "rejectionReason"
      )
    ) {

      product.rejectionReason =
        "";

    }


    await product.save();


    const updatedProduct =
      await Product.findById(
        product._id
      )
      .populate(
        "seller",
        "name businessName email mobile"
      );


    return res.json({

      success: true,

      message:
        "Product approved successfully.",

      product:
        updatedProduct,

    });

  } catch (error) {

    console.error(
      "APPROVE PRODUCT ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Unable to approve product.",

    });

  }

};


// ======================================================
// ADMIN - REJECT PRODUCT
// ======================================================

exports.rejectProduct = async (
  req,
  res
) => {

  try {

    if (!checkAdmin(req, res)) {
      return;
    }


    const product =
      await Product.findById(
        req.params.id
      );


    if (!product) {

      return res.status(404).json({

        success: false,

        message:
          "Product not found.",

      });

    }


    product.status =
      "Rejected";

    product.isApproved =
      false;


    if (
      req.body &&
      typeof req.body.reason ===
        "string"
    ) {

      product.rejectionReason =
        req.body.reason.trim();

    }


    await product.save();


    return res.json({

      success: true,

      message:
        "Product rejected.",

      product,

    });

  } catch (error) {

    console.error(
      "REJECT PRODUCT ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Unable to reject product.",

    });

  }

};


// ======================================================
// SELLER - UPDATE PRODUCT
//
// IMPORTANT:
// If seller edits a product,
// it goes back to Pending.
//
// This prevents:
// Active → Edit → Active
//
// Instead:
// Active → Edit → Pending → Admin Approves → Active
// ======================================================

exports.updateProduct = async (
  req,
  res
) => {

  try {

    const product =
      await Product.findById(
        req.params.id
      );


    if (!product) {

      return res.status(404).json({

        success: false,

        message:
          "Product not found.",

      });

    }


    if (
      !isProductOwner(
        product,
        req
      )
    ) {

      return res.status(403).json({

        success: false,

        message:
          "Unauthorized.",

      });

    }


    const updateData = {
      ...req.body,
    };


    // NEVER allow seller to modify
    // protected marketplace fields.

    delete updateData._id;

    delete updateData.seller;

    delete updateData.sellerName;

    delete updateData.status;

    delete updateData.isApproved;

    delete updateData.approvedAt;

    delete updateData.rejectionReason;

    delete updateData.images;

    delete updateData.image;


    Object.assign(
      product,
      updateData
    );


    // Seller editing = fresh approval required.
    product.status =
      "Pending";

    product.isApproved =
      false;


    await product.save();


    return res.json({

      success: true,

      message:
        "Product updated successfully and sent for admin approval.",

      product,

    });

  } catch (error) {

    console.error(
      "UPDATE PRODUCT ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message ||
        "Unable to update product.",

    });

  }

};


// ======================================================
// DELETE PRODUCT
// Seller -> own product
// Admin -> any product
// ======================================================

exports.deleteProduct = async (
  req,
  res
) => {

  try {

    const product =
      await Product.findById(
        req.params.id
      );


    if (!product) {

      return res.status(404).json({

        success: false,

        message:
          "Product not found.",

      });

    }


    if (
      !isAdmin(req) &&
      !isProductOwner(
        product,
        req
      )
    ) {

      return res.status(403).json({

        success: false,

        message:
          "Unauthorized.",

      });

    }


    await Product.findByIdAndDelete(
      req.params.id
    );


    return res.json({

      success: true,

      message:
        "Product deleted successfully.",

    });

  } catch (error) {

    console.error(
      "DELETE PRODUCT ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Unable to delete product.",

    });

  }

};


// ======================================================
// SEARCH ACTIVE PRODUCTS
// ======================================================

exports.searchProducts = async (
  req,
  res
) => {

  try {

    const keyword =
      req.query.keyword ||
      "";


    const products =
      await Product.find({

        name: {
          $regex:
            keyword,
          $options:
            "i",
        },

        status:
          "Active",

        isApproved:
          true,

      })

      .populate(
        "seller",
        "name businessName"
      )

      .sort({
        createdAt: -1,
      });


    return res.json({

      success: true,

      count:
        products.length,

      products,

    });

  } catch (error) {

    console.error(
      "SEARCH PRODUCTS ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Search failed.",

    });

  }

};


// ======================================================
// CATEGORY PRODUCTS
// ACTIVE + APPROVED ONLY
// ======================================================

exports.getProductsByCategory =
  async (
    req,
    res
  ) => {

    try {

      const products =
        await Product.find({

          category:
            req.params.category,

          status:
            "Active",

          isApproved:
            true,

        })

        .populate(
          "seller",
          "name businessName"
        )

        .sort({
          createdAt: -1,
        });


      return res.json({

        success: true,

        count:
          products.length,

        products,

      });

    } catch (error) {

      console.error(
        "CATEGORY PRODUCTS ERROR:",
        error
      );

      return res.status(500).json({

        success: false,

        message:
          "Unable to fetch category products.",

      });

    }

  };


// ======================================================
// LATEST PRODUCTS
// ACTIVE + APPROVED ONLY
// ======================================================

exports.latestProducts = async (
  req,
  res
) => {

  try {

    const products =
      await Product.find({

        status:
          "Active",

        isApproved:
          true,

      })

      .populate(
        "seller",
        "name businessName"
      )

      .sort({
        createdAt: -1,
      })

      .limit(10);


    return res.json({

      success: true,

      products,

    });

  } catch (error) {

    console.error(
      "LATEST PRODUCTS ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Unable to load latest products.",

    });

  }

};


// ======================================================
// FEATURED PRODUCTS
// ======================================================

exports.getFeaturedProducts =
  async (
    req,
    res
  ) => {

    try {

      const products =
        await Product.find({

          status:
            "Active",

          isApproved:
            true,

          featured:
            true,

        })

        .populate(
          "seller",
          "name businessName"
        )

        .sort({
          createdAt: -1,
        })

        .limit(8);


      return res.json({

        success: true,

        products,

      });

    } catch (error) {

      console.error(
        "FEATURED PRODUCTS ERROR:",
        error
      );

      return res.status(500).json({

        success: false,

        message:
          "Unable to load featured products.",

      });

    }

  };


// ======================================================
// ADMIN - PRODUCT STATISTICS
// ======================================================

exports.getProductStatistics =
  async (
    req,
    res
  ) => {

    try {

      if (
        !checkAdmin(
          req,
          res
        )
      ) {

        return;

      }


      const [

        totalProducts,

        activeProducts,

        pendingProducts,

        rejectedProducts,

        inactiveProducts,

      ] = await Promise.all([

        Product.countDocuments(),

        Product.countDocuments({

          status:
            "Active",

          isApproved:
            true,

        }),

        Product.countDocuments({

          status:
            "Pending",

        }),

        Product.countDocuments({

          status:
            "Rejected",

        }),

        Product.countDocuments({

          status:
            "Inactive",

        }),

      ]);


      return res.json({

        success: true,

        statistics: {

          totalProducts,

          activeProducts,

          pendingProducts,

          rejectedProducts,

          inactiveProducts,

        },

      });

    } catch (error) {

      console.error(
        "PRODUCT STATISTICS ERROR:",
        error
      );

      return res.status(500).json({

        success: false,

        message:
          "Unable to load product statistics.",

      });

    }

  };


// ======================================================
// SELLER - UPDATE PRODUCT IMAGES
//
// Image changes also require admin approval.
// ======================================================

exports.updateProductImages =
  async (
    req,
    res
  ) => {

    try {

      const product =
        await Product.findById(
          req.params.id
        );


      if (!product) {

        return res.status(404).json({

          success: false,

          message:
            "Product not found.",

        });

      }


      if (
        !isProductOwner(
          product,
          req
        )
      ) {

        return res.status(403).json({

          success: false,

          message:
            "Unauthorized.",

        });

      }


      const images =
        req.files
          ? req.files.map(
              (file) =>
                "/uploads/products/" +
                file.filename
            )
          : [];


      if (
        images.length === 0
      ) {

        return res.status(400).json({

          success: false,

          message:
            "Please upload at least one image.",

        });

      }


      product.images =
        images;

      product.image =
        images[0];


      product.status =
        "Pending";

      product.isApproved =
        false;


      await product.save();


      return res.json({

        success: true,

        message:
          "Product images updated and sent for admin approval.",

        product,

      });

    } catch (error) {

      console.error(
        "UPDATE PRODUCT IMAGES ERROR:",
        error
      );

      return res.status(500).json({

        success: false,

        message:
          "Unable to update product images.",

      });

    }

  };


// ======================================================
// SELLER - DELETE PRODUCT IMAGE
// ======================================================

exports.deleteProductImage =
  async (
    req,
    res
  ) => {

    try {

      const product =
        await Product.findById(
          req.params.id
        );


      if (!product) {

        return res.status(404).json({

          success: false,

          message:
            "Product not found.",

        });

      }


      if (
        !isProductOwner(
          product,
          req
        )
      ) {

        return res.status(403).json({

          success: false,

          message:
            "Unauthorized.",

        });

      }


      const image =
        decodeURIComponent(
          req.params.image
        );


      const currentImages =
        Array.isArray(
          product.images
        )
          ? product.images
          : [];


      const updatedImages =
        currentImages.filter(
          item =>
            item !== image
        );


      product.images =
        updatedImages;

      product.image =
        updatedImages[0] ||
        "";


      // Image change requires approval.
      product.status =
        "Pending";

      product.isApproved =
        false;


      await product.save();


      return res.json({

        success: true,

        message:
          "Product image deleted successfully.",

        product,

      });

    } catch (error) {

      console.error(
        "DELETE PRODUCT IMAGE ERROR:",
        error
      );

      return res.status(500).json({

        success: false,

        message:
          "Unable to delete product image.",

      });

    }

  };


// ======================================================
// UPDATE PRODUCT STOCK
//
// Stock change does NOT require re-approval.
// ======================================================

exports.updateProductStock =
  async (
    req,
    res
  ) => {

    try {

      const numericStock =
        Number(
          req.body?.stock
        );


      if (
        !Number.isFinite(
          numericStock
        ) ||
        numericStock < 0
      ) {

        return res.status(400).json({

          success: false,

          message:
            "Stock must be a valid non-negative number.",

        });

      }


      const product =
        await Product.findById(
          req.params.id
        );


      if (!product) {

        return res.status(404).json({

          success: false,

          message:
            "Product not found.",

        });

      }


      if (
        !isProductOwner(
          product,
          req
        )
      ) {

        return res.status(403).json({

          success: false,

          message:
            "Unauthorized.",

        });

      }


      product.stock =
        Math.floor(
          numericStock
        );


      await product.save();


      return res.json({

        success: true,

        message:
          "Stock updated successfully.",

        product,

      });

    } catch (error) {

      console.error(
        "UPDATE STOCK ERROR:",
        error
      );

      return res.status(500).json({

        success: false,

        message:
          "Unable to update stock.",

      });

    }

  };


// ======================================================
// TOGGLE PRODUCT STATUS
//
// Seller can only toggle an already approved product.
// Seller cannot use this to bypass approval.
// ======================================================

exports.toggleProductStatus =
  async (
    req,
    res
  ) => {

    try {

      const product =
        await Product.findById(
          req.params.id
        );


      if (!product) {

        return res.status(404).json({

          success: false,

          message:
            "Product not found.",

        });

      }


      if (
        !isAdmin(req) &&
        !isProductOwner(
          product,
          req
        )
      ) {

        return res.status(403).json({

          success: false,

          message:
            "Unauthorized.",

        });

      }


      // Seller cannot activate
      // Pending or Rejected products.
      if (
        !isAdmin(req)
      ) {

        if (
          product.isApproved !==
            true ||
          product.status ===
            "Pending" ||
          product.status ===
            "Rejected"
        ) {

          return res.status(400).json({

            success: false,

            message:
              "Only an approved product can be activated or deactivated.",

          });

        }

      }


      product.status =
        product.status ===
          "Active"

          ? "Inactive"

          : "Active";


      if (
        product.status ===
        "Active"
      ) {

        product.isApproved =
          true;

      }


      await product.save();


      return res.json({

        success: true,

        message:
          "Product status updated successfully.",

        product,

      });

    } catch (error) {

      console.error(
        "TOGGLE STATUS ERROR:",
        error
      );

      return res.status(500).json({

        success: false,

        message:
          "Unable to update product status.",

      });

    }

  };


// ======================================================
// ADMIN - BULK APPROVE
// ======================================================

exports.bulkApproveProducts =
  async (
    req,
    res
  ) => {

    try {

      if (
        !checkAdmin(
          req,
          res
        )
      ) {

        return;

      }


      const ids =
        req.body?.ids;


      if (
        !Array.isArray(ids) ||
        ids.length === 0
      ) {

        return res.status(400).json({

          success: false,

          message:
            "Please provide product IDs.",

        });

      }


      await Product.updateMany(

        {
          _id: {
            $in: ids,
          },
        },

        {
          $set: {

            status:
              "Active",

            isApproved:
              true,

          },
        }

      );


      return res.json({

        success: true,

        message:
          "Products approved successfully.",

      });

    } catch (error) {

      console.error(
        "BULK APPROVE ERROR:",
        error
      );

      return res.status(500).json({

        success: false,

        message:
          "Bulk approval failed.",

      });

    }

  };


// ======================================================
// ADMIN - BULK REJECT
// ======================================================

exports.bulkRejectProducts =
  async (
    req,
    res
  ) => {

    try {

      if (
        !checkAdmin(
          req,
          res
        )
      ) {

        return;

      }


      const ids =
        req.body?.ids;


      if (
        !Array.isArray(ids) ||
        ids.length === 0
      ) {

        return res.status(400).json({

          success: false,

          message:
            "Please provide product IDs.",

        });

      }


      await Product.updateMany(

        {
          _id: {
            $in: ids,
          },
        },

        {
          $set: {

            status:
              "Rejected",

            isApproved:
              false,

          },
        }

      );


      return res.json({

        success: true,

        message:
          "Products rejected successfully.",

      });

    } catch (error) {

      console.error(
        "BULK REJECT ERROR:",
        error
      );

      return res.status(500).json({

        success: false,

        message:
          "Bulk rejection failed.",

      });

    }

  };


// ======================================================
// ADMIN - BULK DELETE
// ======================================================

exports.bulkDeleteProducts =
  async (
    req,
    res
  ) => {

    try {

      if (
        !checkAdmin(
          req,
          res
        )
      ) {

        return;

      }


      const ids =
        req.body?.ids;


      if (
        !Array.isArray(ids) ||
        ids.length === 0
      ) {

        return res.status(400).json({

          success: false,

          message:
            "Please provide product IDs.",

        });

      }


      await Product.deleteMany({

        _id: {
          $in: ids,
        },

      });


      return res.json({

        success: true,

        message:
          "Products deleted successfully.",

      });

    } catch (error) {

      console.error(
        "BULK DELETE ERROR:",
        error
      );

      return res.status(500).json({

        success: false,

        message:
          "Bulk delete failed.",

      });

    }

  };