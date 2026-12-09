const express = require("express");
const authController = require("../controllers/auth.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { uploadProfilePhoto } = require("../middlewares/upload.middleware");

const router = express.Router();

router.post("/login", authController.login);

router.get("/me", authenticate, authController.getMe);
router.get("/avatar/:id", authController.getAvatar);
router.put("/profile", authenticate, authController.updateProfile);
router.put(
  "/profile/photo",
  authenticate,
  uploadProfilePhoto,
  authController.updateProfilePhoto
);
router.delete("/profile/photo", authenticate, authController.deleteProfilePhoto);
router.put("/password", authenticate, authController.changePassword);

module.exports = router;
