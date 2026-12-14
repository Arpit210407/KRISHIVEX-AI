const express = require("express");

const router = express.Router();

const {

    auth,

    isAdmin

} = require("../middleware/auth");

const {

    exportReport

} = require("../controllers/exportController");

router.get(

    "/",

    auth,

    isAdmin,

    exportReport

);

module.exports = router;