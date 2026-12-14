const multer = require("multer");
const path = require("path");
const fs = require("fs");

// ==============================
// Storage
// ==============================

const storage = multer.diskStorage({

  destination: function (req, file, cb) {

    const uploadPath = path.join(__dirname, "../uploads/products");

    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }

    cb(null, uploadPath);

  },

  filename: function (req, file, cb) {

    const uniqueName =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9);

    cb(
      null,
      uniqueName + path.extname(file.originalname)
    );

  }

});

// ==============================
// File Filter
// ==============================

const fileFilter = (req, file, cb) => {

  const allowed = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
  ];

  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed."), false);
  }

};

// ==============================
// Upload
// ==============================

const upload = multer({

  storage,

  fileFilter,

  limits: {
    fileSize: 5 * 1024 * 1024,
  },

});

module.exports = upload;