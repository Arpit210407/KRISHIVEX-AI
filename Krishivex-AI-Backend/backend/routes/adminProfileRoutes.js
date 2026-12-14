const express=require("express");

const router=express.Router();

const adminAuth=require("../middleware/adminAuth");

const controller=require("../controllers/adminProfileController");

router.get(
"/",
adminAuth,
controller.getProfile
);

router.put(
"/",
adminAuth,
controller.updateProfile
);

router.put(
"/password",
adminAuth,
controller.changePassword
);

module.exports=router;