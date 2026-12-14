const express = require("express");

const router = express.Router();

const adminAuth = require("../middleware/adminAuth");

const controller = require("../controllers/userAdminController");

router.get("/", adminAuth, controller.getUsers);

router.get("/:role", adminAuth, controller.getByRole);

router.put("/block/:id", adminAuth, controller.toggleBlock);

router.delete("/:id", adminAuth, controller.deleteUser);

module.exports = router;